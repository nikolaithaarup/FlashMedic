import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Firestore } from "@google-cloud/firestore";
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

// Report only a small, fixed, known status vocabulary. Never inspect a
// provider's message, stack, details, payload or arbitrary string value.
type ClaimPhase = "initialize" | "read" | "prepare" | "finish";
type ClaimStatus =
  | "grpc_1" | "grpc_2" | "grpc_3" | "grpc_4" | "grpc_5" | "grpc_6" | "grpc_7" | "grpc_8"
  | "grpc_9" | "grpc_10" | "grpc_11" | "grpc_12" | "grpc_13" | "grpc_14" | "grpc_15" | "grpc_16"
  | "http_400" | "http_401" | "http_403" | "http_404" | "http_408" | "http_409" | "http_412"
  | "http_429" | "http_500" | "http_502" | "http_503" | "http_504" | "unknown";
type ClaimExceptionCategory = `claim_exception_${ClaimPhase}_${ClaimStatus}`;
const grpcCodes = new Map<number, ClaimStatus>([
  [1,"grpc_1"],[2,"grpc_2"],[3,"grpc_3"],[4,"grpc_4"],[5,"grpc_5"],[6,"grpc_6"],[7,"grpc_7"],[8,"grpc_8"],
  [9,"grpc_9"],[10,"grpc_10"],[11,"grpc_11"],[12,"grpc_12"],[13,"grpc_13"],[14,"grpc_14"],[15,"grpc_15"],[16,"grpc_16"],
]);
const httpCodes = new Map<number, ClaimStatus>([
  [400,"http_400"],[401,"http_401"],[403,"http_403"],[404,"http_404"],[408,"http_408"],[409,"http_409"],
  [412,"http_412"],[429,"http_429"],[500,"http_500"],[502,"http_502"],[503,"http_503"],[504,"http_504"],
]);

function ownData(value: unknown, key: string): unknown {
  if (!value || typeof value !== "object") return undefined;
  try { return Object.getOwnPropertyDescriptor(value, key)?.value; } catch { return undefined; }
}

function numericStatus(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) ? value
    : typeof value === "string" && /^[1-9]\d{0,2}$/.test(value) ? Number(value) : -1;
}

function claimStatus(error: unknown): ClaimStatus {
  const code = numericStatus(ownData(error, "code"));
  return grpcCodes.get(code) ?? httpCodes.get(code)
    ?? httpCodes.get(numericStatus(ownData(error, "status")))
    ?? httpCodes.get(numericStatus(ownData(ownData(error, "response"), "status")))
    ?? "unknown";
}

class PortalClaimFailure extends Error {
  readonly category: ClaimExceptionCategory;
  constructor(phase: ClaimPhase, status: ClaimStatus) {
    super("Portal aggregate replay guard failed.");
    this.category = `claim_exception_${phase}_${status}`;
  }
}

// Track the last observed stage of the existing SDK transaction, not the
// provider's inferred failing RPC. On retry the callback resets the stage.
// The SDK still handles contention, commit and rollback exactly as before.
export async function claimPortalOverview(db: Firestore, hash: string): Promise<boolean> {
  let phase: ClaimPhase = "initialize";
  try {
    return await db.runTransaction(async tx => {
      phase = "read";
      const ref = db.doc("portalAggregateGuards/overview");
      const current = await tx.get(ref);
      phase = "prepare";
      const window = claimWindow(current.exists ? current.get("window") : {}, hash, Date.now());
      if (window) tx.set(ref, { window });
      phase = "finish"; // SDK commit/rollback or final retry bookkeeping.
      return !!window;
    }, { maxAttempts: 2 });
  } catch (error) {
    // Sanitize only AFTER the SDK has completed its own retry handling.
    throw new PortalClaimFailure(phase, claimStatus(error));
  }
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

export type AggregateDenialCategory =
  | "configuration" | "request_target" | "request_headers" | "request_payload"
  | "request_contract" | "owner_proof" | "request_clock" | "source_initialization"
  | "source_project" | "claim_denied" | "claim_exception" | "owner_inactive"
  | "owner_exception" | "overview_exception" | "deadline" | "internal" | ClaimExceptionCategory;
type ReportDenial = (category: AggregateDenialCategory) => void;

export function servePortalAggregates(
  request: Request, config: Config, services: () => Services, reportDenial?: ReportDenial,
) {
  return handleAggregates(request, config, services, "production", reportDenial);
}

// Only callable by the synthetic integration harness. The real POST route
// never accepts a caller-selected environment, Firebase project or issuer.
export function serveReviewAggregates(request: Request, config: Config, services: () => Services) {
  if (process.env.NODE_ENV !== "test") return Promise.resolve(new Response(null, { status: 404, headers }));
  return handleAggregates(request, config, services, "review");
}

async function handleAggregates(
  request: Request, config: Config, services: () => Services, environment: "production" | "review",
  reportDenial?: ReportDenial,
): Promise<Response> {
  const review = environment === "review";
  const project = review ? "demo-flashmedic" : "flashmedic-edf96";
  const portal = review ? "urn:synapse:portal:review" : "https://portal.synapsestudio.dk";
  const endpoint = review ? "https://flashmedic.invalid/api/portal-aggregates"
    : "https://flashmedic.synapsestudio.dk/api/portal-aggregates";
  let authenticated = false;
  let reported = false;
  const deny = (category?: AggregateDenialCategory) => {
    // All callers see exactly the same empty, private denial. Only an
    // independently verified MAC can produce one fixed-category operator log.
    // Preview/review environments and unauthenticated callers never log.
    if (category && authenticated && !reported && !review && config.environment === "production") {
      reported = true;
      try { reportDenial?.(category); } catch { /* Diagnostics cannot affect access. */ }
    }
    return new Response(null, { status: 404, headers });
  };
  const { key: credential, ownerUid } = config;
  // Keep the method, key and size checks before reading any body. The other
  // checks still precede JSON parsing or product access where applicable; they
  // follow MAC validation only so authenticated denials can be diagnosed.
  if (!credential || !/^[0-9a-f]{64}$/.test(credential) || request.method !== "POST" ||
      Number(request.headers.get("content-length")) > 1_024 ||
      !request.headers.has("x-portal-mac")) return deny();

  let expired = false;
  const handle = async () => {
    const key = Buffer.from(credential, "hex");
    const text = await readBody(request);
    if (text === null || !verified(request.headers.get("x-portal-mac"), sign(key, "request", text))) return deny();
    authenticated = true;
    if (expired) return deny("deadline");
    if (config.enabled !== "enabled" || config.environment !== environment || config.projectId !== project ||
        !ownerUid || ownerUid === "local-guest") return deny("configuration");
    if (request.url !== endpoint) return deny("request_target");
    if (request.headers.has("origin") || request.headers.has("sec-fetch-site") || request.headers.has("cookie") ||
        request.headers.get("content-type") !== "application/json") return deny("request_headers");

    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { return deny("request_payload"); }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return deny("request_contract");
    const data = parsed as Record<string, unknown>;
    if (Object.keys(data).length !== 11 ||
        data.v !== 1 || data.issuer !== portal || data.audience !== audience || data.environment !== environment ||
        data.project !== project || data.role !== "PLATFORM_OPERATOR" || data.scope !== "overview.read" ||
        typeof data.nonce !== "string" || !/^[0-9a-f]{48}$/.test(data.nonce) ||
        typeof data.days !== "number" || ![7, 30, 90].includes(data.days)) {
      return deny("request_contract");
    }
    if (!verified(data.owner, sign(key, "owner", ownerUid))) return deny("owner_proof");
    if (typeof data.issued !== "number" || !Number.isSafeInteger(data.issued) ||
        Math.abs(Date.now() - data.issued) > 20_000) {
      return deny("request_clock");
    }
    if (expired) return deny("deadline");

    let source: Services;
    try { source = services(); } catch { return deny("source_initialization"); }
    if (source.projectId !== project) return deny("source_project");

    let claimed: boolean;
    try { claimed = await source.claim(createHash("sha256").update(data.nonce).digest("hex")); }
    catch (error) {
      return deny(expired ? "deadline" : error instanceof PortalClaimFailure ? error.category : "claim_exception");
    }
    if (expired) return deny("deadline");
    if (!claimed) return deny("claim_denied");

    let active: boolean;
    try { active = await source.isOwnerActive(ownerUid); }
    catch { return deny(expired ? "deadline" : "owner_exception"); }
    if (expired) return deny("deadline");
    if (!active) return deny("owner_inactive");

    let result: ReturnType<typeof projectOverview>;
    try { result = projectOverview(await source.overview()); }
    catch { return deny(expired ? "deadline" : "overview_exception"); }
    if (expired) return deny("deadline");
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
      timer = setTimeout(() => { expired = true; resolve(deny("deadline")); }, deadlineMs);
    })]);
  } catch { return deny(expired ? "deadline" : "internal"); }
  finally { clearTimeout(timer); }
}
