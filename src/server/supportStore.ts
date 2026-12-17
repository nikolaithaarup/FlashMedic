import { createHash } from "node:crypto";
import type { Firestore } from "@google-cloud/firestore";
import { SUPPORT_CATEGORIES, SUPPORT_MESSAGE_LIMIT, supportEmailValid, type SupportPayload } from "../features/contact/support";

export const SUPPORT_BODY_LIMIT = 24_576;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export const RECEIVED_LIMIT_PER_DAY = 100;
export const RECEIVED_LIMIT_PER_IP = 8;

export function parseSupportPayload(value: unknown): SupportPayload | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const keys = ["category", "email", "message", "requestId", "appVersion", "platform"];
  if (Object.keys(raw).length !== keys.length || keys.some(k => typeof raw[k] !== "string")) return null;
  const body = raw as SupportPayload;
  const email = body.email.trim();
  const message = body.message.trim();
  if (!SUPPORT_CATEGORIES.some(c => c.id === body.category) || body.email.length > 254 || !supportEmailValid(email) || !message || body.message.length > SUPPORT_MESSAGE_LIMIT || !/^[a-zA-Z0-9-]{16,96}$/.test(body.requestId) || !/^[a-zA-Z0-9.+-]{1,40}$/.test(body.appVersion) || !["web", "ios", "android", "windows", "macos"].includes(body.platform)) return null;
  return { category: body.category, email, message, requestId: body.requestId, appVersion: body.appVersion, platform: body.platform };
}

export type SupportStoreResult = { status: "received"; reference: string; created: boolean } | { status: "rate_limit" | "conflict" };
export async function saveSupportMessage(db: Firestore, payload: SupportPayload, clientIp: string, now = new Date()): Promise<SupportStoreResult> {
  const reference = hash(`support:${payload.requestId}`).slice(0, 24);
  const fields = { category: payload.category, email: payload.email, message: payload.message, appVersion: payload.appVersion, platform: payload.platform };
  const digest = hash(JSON.stringify(fields));
  const today = now.toISOString().slice(0, 10);
  // Only short-lived, day-scoped IP digests are retained in the single private rate document.
  const ipKey = hash(`${today}:${clientIp}`);
  const messageRef = db.doc(`support_messages/${reference}`);
  const limitRef = db.doc("support_internal/daily_limit");
  return db.runTransaction(async tx => {
    const existing = await tx.get(messageRef);
    if (existing.exists) return existing.get("digest") === digest ? { status: "received", reference, created: false } : { status: "conflict" };
    const limit = (await tx.get(limitRef)).data();
    const current = limit?.day === today;
    const total = current ? Number(limit?.total ?? 0) : 0;
    const ips: Record<string, number> = current ? { ...limit?.ips } : {};
    if (total >= RECEIVED_LIMIT_PER_DAY || (ips[ipKey] ?? 0) >= RECEIVED_LIMIT_PER_IP) return { status: "rate_limit" };
    tx.create(messageRef, { ...fields, email: fields.email || null, categoryLabel: SUPPORT_CATEGORIES.find(c => c.id === fields.category)?.label, reference, digest, receivedAt: now, status: "new" });
    tx.set(limitRef, { day: today, total: total + 1, ips: { ...ips, [ipKey]: (ips[ipKey] ?? 0) + 1 } });
    return { status: "received", reference, created: true };
  });
}
