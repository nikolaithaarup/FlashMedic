import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { AdminOverview } from "../features/admin/contract";

const audience = "flashmedic:aggregates:v1";
const deadlineMs = 3_500;
const headers = {
  "Cache-Control": "private, no-store", "Content-Type": "application/json",
  "Cross-Origin-Resource-Policy": "same-origin", "X-Content-Type-Options": "nosniff",
};

type Services = {
  projectId: string;
  isOwnerActive: (uid: string) => Promise<boolean>;
  claim: (nonceHash: string) => Promise<boolean>;
  overview: () => Promise<AdminOverview>;
};

function sign(key: Buffer, purpose: string, value: string) {
  return createHmac("sha256", key).update(purpose + "\n" + value).digest("hex");
}

function verified(input: unknown, expected: string) {
  return typeof input === "string" && /^[0-9a-f]{64}$/.test(input)
    && timingSafeEqual(Buffer.from(input), Buffer.from(expected));
}

// One bounded product-side guard document. No operator, activity or account fields.
// The database transaction must call this on every retry with trusted current time.
export function claimWindow(raw: unknown, hash: string, now: number): Record<string, number> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !/^[0-9a-f]{64}$/.test(hash)) return null;
  const retained: Record<string, number> = {};
  for (const [digest, expires] of Object.entries(raw)) {
    if (!/^[0-9a-f]{64}$/.test(digest) || !Number.isSafeInteger(expires)) return null;
    if (expires > now) retained[digest] = expires;
  }
  if (Object.prototype.hasOwnProperty.call(retained, hash) || Object.keys(retained).length >= 8) return null;
  retained[hash] = now + 60_000;
  return retained;
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  try {
    let size = 0;
    const chunks: Uint8Array[] = [];
    for (;;) {
      const part = await reader.read();
      if (part.done) return Buffer.concat(chunks).toString("utf8");
      size += part.value.byteLength;
      if (size > 1_024) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(part.value);
    }
  } finally { reader.releaseLock(); }
}

function count(value?: number | null) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

// Positive projection. Future fields on the owner-only model cannot cross the boundary.
export function projectOverview(overview: AdminOverview) {
  const { accounts, activity, weeks, supportNew } = overview;
  const week = weeks[0];
  return {
    asOf: new Date(overview.generatedAt).toISOString(),
    partialAccounts: accounts?.partial === true,
    counts: {
      registered: count(accounts?.registered), signedInRegistered30d: count(accounts?.signedInRegistered30d),
      newRegistered30d: count(accounts?.newRegistered30d), likelyAnonymous: count(accounts?.likelyAnonymous),
      unknown: count(accounts?.unknown), disabled: count(accounts?.disabled),
      participants: count(week?.participants), submissions: count(week?.submissions), supportNew: count(supportNew),
      drug: count(activity.drug), vgas: count(activity.vgas), ekg: count(activity.ekg),
      cases: count(activity.cases), flashcards: count(activity.flashcards),
    },
  };
}

type Config = { key?: string; ownerUid?: string; enabled?: string; environment?: string; projectId?: string };

export function servePortalAggregates(request: Request, config: Config, services: () => Services) {
  return handleAggregates(request, config, services, "production");
}

// Only callable by the synthetic integration harness. The real POST route
// never accepts a caller-selected environment, Firebase project or issuer.
export function serveReviewAggregates(request: Request, config: Config, services: () => Services) {
  if (process.env.NODE_ENV !== "test") return Promise.resolve(new Response(null, { status: 404, headers }));
  return handleAggregates(request, config, services, "review");
}

async function handleAggregates(
  request: Request, config: Config, services: () => Services, environment: "production" | "review",
): Promise<Response> {
  const review = environment === "review";
  const project = review ? "demo-flashmedic" : "flashmedic-edf96";
  const portal = review ? "urn:synapse:portal:review" : "https://portal.synapsestudio.dk";
  const endpoint = review ? "https://flashmedic.invalid/api/portal-aggregates"
    : "https://flashmedic.synapsestudio.dk/api/portal-aggregates";
  const deny = () => new Response(null, { status: 404, headers });
  const { key: credential, ownerUid } = config;
  if (config.enabled !== "enabled" || config.environment !== environment || config.projectId !== project ||
      !credential || !/^[0-9a-f]{64}$/.test(credential) || !ownerUid || ownerUid === "local-guest" ||
      request.method !== "POST" || request.url !== endpoint ||
      request.headers.has("origin") || request.headers.has("sec-fetch-site") || request.headers.has("cookie") ||
      request.headers.get("content-type") !== "application/json" || Number(request.headers.get("content-length")) > 1_024 ||
      !request.headers.has("x-portal-mac")) return deny();

  let expired = false;
  const handle = async () => {
    const key = Buffer.from(credential, "hex");
    const text = await readBody(request);
    if (!text || !verified(request.headers.get("x-portal-mac"), sign(key, "request", text))) return deny();
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length !== 11 ||
        data.v !== 1 || data.issuer !== portal || data.audience !== audience || data.environment !== environment ||
        data.project !== project || data.role !== "PLATFORM_OPERATOR" || data.scope !== "overview.read" ||
        !verified(data.owner, sign(key, "owner", ownerUid)) || typeof data.nonce !== "string" ||
        !/^[0-9a-f]{48}$/.test(data.nonce) || ![7, 30, 90].includes(data.days) ||
        !Number.isSafeInteger(data.issued) || Math.abs(Date.now() - data.issued) > 20_000 || expired) return deny();

    const source = services();
    if (source.projectId !== project ||
        !await source.claim(createHash("sha256").update(data.nonce).digest("hex")) || expired ||
        !await source.isOwnerActive(ownerUid) || expired) return deny();

    const result = projectOverview(await source.overview());
    const body = JSON.stringify({
      v: 1, project, environment, audience: portal, issuer: audience, nonce: data.nonce, ...result,
    });
    return new Response(body, {
      status: 200, headers: { ...headers, "X-Product-Mac": sign(key, "response", body) },
    });
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([handle(), new Promise<Response>(resolve => {
      timer = setTimeout(() => { expired = true; resolve(deny()); }, deadlineMs);
    })]);
  } catch { return deny(); }
  finally { clearTimeout(timer); }
}
