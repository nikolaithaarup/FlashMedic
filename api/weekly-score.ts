import { getAdminServices } from "../src/server/firebaseAdmin";
import {
  getRawScoreLimit,
  normalizeWeeklyScore,
  sanitizeLeaderboardName,
} from "../src/services/weeklyCompetition";
import {
  findExistingWeeklyScore,
  recordWeeklyScore,
} from "../src/server/weeklyScoreStore";
import type { WeeklyGameKind } from "../src/services/weeklyKeyResolution";
import { recentWeekKeys } from "../src/utils/week";
import { loadScorePack, prepareWeeklyPack } from "../src/server/weeklyScorePacks";
import { recomputeWeeklyScore } from "../src/services/weeklyEvidence";

function response(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin == null || origin === new URL(request.url).origin;
}

function parseGame(value: unknown): WeeklyGameKind | null {
  return value === "mcq" || value === "match" || value === "word" ? value : null;
}

export async function OPTIONS(request: Request): Promise<Response> {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const origin = request.headers.get("origin");
  return new Response(null, {
    status: 204,
    headers: {
      ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
      "Access-Control-Allow-Headers": "authorization, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameOrigin(request)) return response({ error: "origin_not_allowed" }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > 8_192) {
    return response({ error: "request_too_large" }, 413);
  }

  try {
    const authorization = request.headers.get("authorization") ?? "";
    if (!authorization.startsWith("Bearer ")) return response({ error: "unauthenticated" }, 401);
    const { auth, db } = getAdminServices();
    let identity;
    try {
      identity = await auth.verifyIdToken(authorization.slice(7));
    } catch {
      return response({ error: "unauthenticated" }, 401);
    }
    if (
      identity.firebase?.sign_in_provider === "anonymous" ||
      identity.synapse_email_verified !== true ||
      identity.synapse_portal_user_id !== identity.uid
    ) {
      return response({ error: "trusted_portal_account_required" }, 403);
    }

    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") return response({ error: "invalid_submission" }, 400);
    const game = parseGame(body.game);
    const rawScore = body.score;
    const submissionId = typeof body.submissionId === "string" ? body.submissionId.trim() : "";
    const recent = recentWeekKeys(4);
    const currentWeekKey = recent[0];
    const acceptedWeekKeys = new Set(recent);
    const canonicalWeekKey = typeof body.weekKey === "string" ? body.weekKey : "";
    if (!game || !acceptedWeekKeys.has(canonicalWeekKey)) {
      return response({ error: "invalid_submission" }, 400);
    }
    const packVersion = typeof body.packVersion === "string" ? body.packVersion : undefined;
    if (body.action === "prepare") {
      if (!packVersion) return response({ error: "invalid_pack_version" }, 400);
      await prepareWeeklyPack(db, { weekKey: canonicalWeekKey, game, packVersion }, currentWeekKey);
      return response({ status: "prepared" });
    }
    if (typeof rawScore !== "number" || !Number.isSafeInteger(rawScore)) {
      return response({ error: "invalid_submission" }, 400);
    }
    if (!submissionId || submissionId.length > 200) {
      return response({ error: "invalid_submission_id" }, 400);
    }

    const existing = await findExistingWeeklyScore(db, {
      uid: identity.uid,
      weekKey: canonicalWeekKey,
      game,
      submissionId,
      rawScore,
    });
    if (existing) return response({ status: "accepted", casualScore: true, ...existing });

    // Older queued scores have no answers. Bound this compatibility path to
    // games played before the season (the four-week retry window still applies).
    const legacy = canonicalWeekKey < "2026-W53" && body.packVersion === undefined && body.evidence === undefined;
    const suffix = `:${identity.uid}:${game}`;
    if (!submissionId.endsWith(suffix) || (!legacy && submissionId !== canonicalWeekKey + suffix)) {
      return response({ error: "invalid_submission_id" }, 400);
    }
    if (!legacy && !packVersion) return response({ error: "update_required" }, 422);
    const pack = await loadScorePack(db, {
      weekKey: canonicalWeekKey, game, packVersion,
      legacyContentKey: legacy ? submissionId.slice(0, -suffix.length) : undefined,
    }, currentWeekKey);
    const verifiedScore = legacy ? rawScore : recomputeWeeklyScore(game, pack, body.evidence);
    if (verifiedScore !== rawScore) return response({ error: "score_mismatch" }, 422);
    const rawLimit = getRawScoreLimit(game, pack);
    const points = normalizeWeeklyScore(verifiedScore, rawLimit);
    const nickname = sanitizeLeaderboardName(body.nickname, identity.uid);

    const result = await recordWeeklyScore(db, {
      uid: identity.uid,
      nickname,
      weekKey: canonicalWeekKey,
      game,
      submissionId,
      rawScore,
      rawLimit,
      packVersion,
      points,
    });

    return response({ status: "accepted", casualScore: true, ...result });
  } catch (error) {
    const code = error instanceof Error ? error.message : "internal_error";
    if (code === "duplicate_submission" || code === "duplicate_game") {
      return response({ error: "already_submitted" }, 409);
    }
    if (code === "invalid_score" || code === "score_out_of_range") {
      return response({ error: code }, 400);
    }
    if (code === "invalid_pack_version" || code === "invalid_evidence" || code === "weekly_pack_changed") {
      return response({ error: code }, 422);
    }
    if (code === "weekly_content_missing") return response({ error: code }, 404);
    console.error("Weekly score submission failed", { code });
    return response({ error: "internal_error" }, 500);
  }
}
