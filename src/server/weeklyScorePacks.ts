import type { Firestore } from "firebase-admin/firestore";
import type { WeeklyGameKind } from "../services/weeklyKeyResolution";
import { parseWeeklyPack } from "../services/weeklyPackParsing";
import { calendarGame, selectWeeklyGame, weeklyPackVersion } from "../services/weeklySelection";

import calendarMcq2027 from "./calendarMcq2027.json";

// Frozen output of calendarGame(key, "mcq").packVersion for each season key
// at 0cea6746. Offline clients could start that edition without preparation.
// Never replace these fingerprints when changing an explanation or reference.
const originalMcqVersions: Readonly<Record<string, string>> = calendarMcq2027;

type Game = { weekKey: string; game: WeeklyGameKind };
type VersionedGame = Game & { packVersion: string };

function archive(db: Firestore, { weekKey, game, packVersion }: VersionedGame) {
  if (!/^[a-f0-9]{64}$/.test(packVersion)) throw new Error("invalid_pack_version");
  return db.doc(`weekly_score_packs/${weekKey}_${game}_${packVersion}`);
}

async function resolveServerGame(db: Firestore, { weekKey, game }: Game, current: string) {
  const read = async (path: string) => (await db.doc(path).get()).data() ?? null;
  // Never apply today's index to a previous competition.
  const index = weekKey === current ? await read("weekly_index/current") : null;
  return selectWeeklyGame(weekKey, game, index, read);
}

/** Save a single immutable server-selected edition, shared across participants.
 * No submitted pack, answers, scores or account identifiers enter this archive.
 */
export async function prepareWeeklyPack(db: Firestore, input: VersionedGame, current: string) {
  if (input.weekKey !== current) throw new Error("weekly_pack_changed");
  const ref = archive(db, input);
  const selected = await resolveServerGame(db, input, current);
  if (!selected || selected.resolution.packVersion !== input.packVersion) {
    throw new Error("weekly_pack_changed");
  }
  if ((await calendarGame(current, input.game))?.packVersion === input.packVersion) return;
  await db.runTransaction(async tx => {
    if ((await tx.get(ref)).exists) return;
    tx.create(ref, {
      contentKey: selected.resolution.contentKey,
      pack: JSON.stringify(selected.pack),
    });
  });
}

export async function loadScorePack(
  db: Firestore, input: Game & { packVersion?: string; legacyContentKey?: string }, current: string,
) {
  const { weekKey, game, packVersion } = input;
  if (packVersion !== undefined) {
    const ref = archive(db, { weekKey, game, packVersion });
    // An offline player may have received the built-in edition even if a
    // different pack is now published. Score exactly the edition they played.
    const calendar = await calendarGame(weekKey, game);
    if (calendar?.packVersion === packVersion) return calendar.pack;
    // The full version includes editorial text. Reuse the server calendar
    // only when *every* field used by recomputeWeeklyScore/getRawScoreLimit
    // matches the original six rounds. Keep the requested version on the receipt.
    if (game === "mcq" && originalMcqVersions[weekKey] === packVersion &&
        calendar && "questions" in calendar.pack && calendar.pack.timeLimitSec === 30 &&
        calendar.pack.questions.length === 6 && calendar.pack.questions.every(({ options }) =>
          options.length === 4 && options.every((option, i) => !!option.isCorrect === (i === 0)))) {
      return calendar.pack;
    }
    const saved = (await ref.get()).data();
    if (saved) {
      const pack = parseWeeklyPack(game, JSON.parse(saved.pack), saved.contentKey);
      if (weeklyPackVersion(game, saved.contentKey, pack) !== packVersion) {
        throw new Error("weekly_pack_changed");
      }
      return pack;
    }
  }

  // Also covers cached custom content played while the prepare call was offline.
  const selected = await resolveServerGame(db, input, current);
  if (!selected) throw new Error("weekly_content_missing");
  if (packVersion !== undefined ? selected.resolution.packVersion !== packVersion
    : selected.resolution.contentKey !== input.legacyContentKey) {
    throw new Error("weekly_pack_changed");
  }
  return selected.pack;
}
