import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "@google-cloud/firestore";
import type { AdminRequest } from "../src/features/admin/contract";
import { readAdminHistory, readAdminOverview, readAdminUsers } from "../src/server/adminStore";
import { getAdminServices } from "../src/server/firebaseAdmin";

const MAX_BODY_BYTES = 2_048;
type Services = { auth: Pick<Auth, "verifyIdToken" | "listUsers" | "getUser">; db: Firestore };

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Referrer-Policy": "no-referrer",
  } });
}

// In particular, never accept a client-selected UID, an admin flag or an
// arbitrary database path. Searches stay out of request URLs and access logs.
function parseOperation(input: unknown): AdminRequest | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const { operation, query, page } = input as Record<string, unknown>;
  const keys = Object.keys(input);
  if (operation === "overview" || operation === "capability") return keys.length === 1 ? { operation } : null;
  if (page !== undefined && (typeof page !== "number" || !Number.isSafeInteger(page) || page < 1 || page > 10_000)) return null;
  if (operation === "history") return keys.every(k => k === "operation" || k === "page") ? { operation, page } : null;
  if (operation !== "users" || keys.some(k => !["operation", "query", "page"].includes(k))) return null;
  if (query !== undefined && (typeof query !== "string" || query.length > 254)) return null;
  return { operation, query, page };
}

async function readOperation(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error();
  const bytes: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError();
      }
      bytes.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
  return parseOperation(JSON.parse(Buffer.concat(bytes).toString("utf8")));
}

type AdminConfig = { uid?: string; email?: string };

function exactEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return /^[^\s@,]+@[^\s@,]+$/.test(normalized) ? normalized : null;
}

export function createAdminHandler(getServices: () => Services, getConfig: () => AdminConfig) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
    const origin = request.headers.get("origin");
    const site = request.headers.get("sec-fetch-site");
    if ((origin !== null && origin !== new URL(request.url).origin) || (site && site !== "same-origin")) {
      return reply({ error: "invalid_origin" }, 403);
    }
    if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
      return reply({ error: "invalid_type" }, 415);
    }
    if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return reply({ error: "too_large" }, 413);
    const token = request.headers.get("authorization")?.match(/^Bearer ([^\s,]{1,8192})$/)?.[1];
    if (!token) return reply({ error: "unauthenticated" }, 401);
    const config = getConfig();
    const adminUid = config.uid?.trim();
    const adminEmail = exactEmail(config.email);
    if ((!adminUid && !adminEmail) || adminUid === "local-guest") return reply({ error: "forbidden" }, 403);

    let operation;
    try { operation = await readOperation(request); }
    catch (error) { return reply({ error: "invalid_body" }, error instanceof RangeError ? 413 : 400); }
    if (!operation) return reply({ error: "invalid_request" }, 400);

    let services: Services;
    try { services = getServices(); }
    catch { return reply({ error: "unavailable" }, 503); }

    let identity;
    try { identity = await services.auth.verifyIdToken(token, true); }
    catch { return reply({ error: "unauthenticated" }, 401); }
    if (!identity.uid || identity.uid === "local-guest" || identity.firebase?.sign_in_provider !== "custom" ||
        identity.synapse_email_verified !== true || identity.synapse_portal_user_id !== identity.uid) {
      return reply({ error: "forbidden" }, 403);
    }
    // A configured UID always wins. The email fallback requires both a verified
    // token and a current account lookup, including on the capability probe.
    if (adminUid) {
      if (identity.uid !== adminUid) return reply({ error: "forbidden" }, 403);
    } else {
      if (!adminEmail || identity.email_verified !== true || exactEmail(identity.email) !== adminEmail) {
        return reply({ error: "forbidden" }, 403);
      }
      try {
        const current = await services.auth.getUser(identity.uid);
        if (current.uid !== identity.uid || current.disabled || !current.emailVerified ||
            exactEmail(current.email) !== adminEmail) return reply({ error: "forbidden" }, 403);
      } catch { return reply({ error: "forbidden" }, 403); }
    }
    if (operation.operation === "capability") return reply({ allowed: true });
    try {
      const { auth, db } = services;
      if (operation.operation === "history") return reply(await readAdminHistory(db, operation.page));
      return reply(operation.operation === "users"
        ? await readAdminUsers(auth, operation.page, operation.query)
        : await readAdminOverview(auth, db));
    } catch { return reply({ error: "unavailable" }, 503); }
  };
}

export const POST = createAdminHandler(getAdminServices, () => ({
  uid: process.env.FLASHMEDIC_ADMIN_UID,
  email: process.env.FLASHMEDIC_ADMIN_EMAIL,
}));
