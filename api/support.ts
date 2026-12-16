import { isIP } from "node:net";
import { getAdminServices } from "../src/server/firebaseAdmin";
import { parseSupportPayload, saveSupportMessage, SUPPORT_BODY_LIMIT, type SupportStoreResult } from "../src/server/supportStore";
import { SUPPORT_CATEGORIES, SUPPORT_EMAIL, SUPPORT_INBOX, type SupportPayload } from "../src/features/contact/support";

const reply = (body: object, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
async function boundedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("invalid_body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > SUPPORT_BODY_LIMIT) { await reader.cancel(); throw new Error("too_large"); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

// Optional notification using a scoped server-only Resend key. The private inbox
// remains authoritative even if notification is disabled or fails.
async function notifyOwner(reference: string, category: SupportPayload["category"]) {
  const key = process.env.FLASHMEDIC_SUPPORT_RESEND_KEY;
  const from = process.env.FLASHMEDIC_SUPPORT_FROM;
  if (!key || !from) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `flashmedic-support/${reference}` },
      body: JSON.stringify({ from, to: [SUPPORT_EMAIL], subject: "[FlashMedic] Ny henvendelse", text: `Kategori: ${SUPPORT_CATEGORIES.find(c => c.id === category)?.label}\nReference: ${reference}\nÅbn den private supportindbakke: ${SUPPORT_INBOX}` }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) console.warn("Support notification failed", response.status);
  } catch { console.warn("Support notification unavailable"); }
}

// Dependency injection permits isolated emulator/HTTP tests without enabling a
// preview or development write to the real production inbox.
export function createSupportHandler(deps: { clientIp: (request: Request) => string | null; save: (payload: SupportPayload, ip: string) => Promise<SupportStoreResult>; notify?: (reference: string, category: SupportPayload["category"]) => Promise<void> }) {
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return reply({ error: "origin_not_allowed" }, 403);
    if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") return reply({ error: "invalid_type" }, 415);
    if (Number(request.headers.get("content-length") ?? 0) > SUPPORT_BODY_LIMIT) return reply({ error: "too_large" }, 413);
    let payload: SupportPayload | null;
    try { payload = parseSupportPayload(await boundedBody(request)); }
    catch (error) { return reply({ error: "invalid_body" }, error instanceof Error && error.message === "too_large" ? 413 : 400); }
    if (!payload) return reply({ error: "invalid_fields" }, 400);
    const ip = deps.clientIp(request);
    if (!ip) return reply({ error: "unavailable" }, 503);
    try {
      const result = await deps.save(payload, ip);
      if (result.status === "rate_limit") return reply({ error: "rate_limit" }, 429);
      if (result.status !== "received") return reply({ error: "conflict" }, 409);
      if (result.created && deps.notify) {
        try { await deps.notify(result.reference, payload.category); } catch { console.warn("Support notification unavailable"); }
      }
      return reply({ status: "received", reference: result.reference }, 200);
    } catch { console.warn("Support inbox unavailable"); return reply({ error: "unavailable" }, 503); }
  };
}

export const POST = createSupportHandler({
  clientIp: request => {
    // Vercel overwrites x-forwarded-for with the client IP. Fail closed outside production.
    if (process.env.VERCEL !== "1" || process.env.VERCEL_ENV !== "production") return null;
    const ip = request.headers.get("x-forwarded-for")?.trim() ?? "";
    return isIP(ip) ? ip : null;
  },
  save: (payload, ip) => saveSupportMessage(getAdminServices().db, payload, ip),
  notify: notifyOwner,
});
