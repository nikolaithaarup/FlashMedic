import { sha256 } from "@noble/hashes/sha2";
import { bytesToHex } from "@noble/hashes/utils";
import {
  createResolvedWeeklyBundle, weeklyCandidatesForKey,
  type WeeklyGameKind, type WeeklyIndexCurrent, type ResolvedWeeklyBundle,
} from "./weeklyKeyResolution";
import type { WeeklyPacks } from "./weeklyPackParsing";
import { publishedOrScheduled, type WeeklyDocumentReader } from "./weeklySeason";

export type WeeklySelection<K extends WeeklyGameKind> = {
  weekKey: string;
  pack: WeeklyPacks[K];
  resolution: ResolvedWeeklyBundle & { packVersion: string };
};

// The shared parser emits fields in a fixed order on native, web and server.
// This is a content identifier. Only the server can authorize a pack for a week.
export function weeklyPackVersion(game: WeeklyGameKind, key: string, pack: WeeklyPacks[WeeklyGameKind]) {
  return bytesToHex(sha256(JSON.stringify([game, key, pack])));
}

export async function selectWeeklyGame<K extends WeeklyGameKind>(
  canonical: string, game: K, index: WeeklyIndexCurrent | null,
  read: WeeklyDocumentReader, allowOffline = false,
): Promise<WeeklySelection<K> | null> {
  let readFailed = false;
  for (const candidate of weeklyCandidatesForKey(canonical, index)) {
    let pack;
    try {
      pack = await publishedOrScheduled(candidate.key, game, read, allowOffline, canonical);
    } catch (error) {
      // Only a client may bypass an unreachable override to play offline.
      if (!allowOffline) throw error;
      readFailed = true;
      continue;
    }
    if (!pack) continue;
    return {
      weekKey: candidate.key,
      pack,
      resolution: {
        ...createResolvedWeeklyBundle(canonical, candidate, [game]),
        packVersion: weeklyPackVersion(game, candidate.key, pack),
      },
    };
  }
  if (readFailed) throw new Error("Ugens indhold kunne ikke kontrolleres. Tjek forbindelsen og prøv igen.");
  return null;
}

/** Bundled games can be verified without a network handshake, even after rollover. */
export async function calendarGame<K extends WeeklyGameKind>(canonical: string, game: K) {
  const pack = await publishedOrScheduled(canonical, game, async () => null);
  return pack && { pack, packVersion: weeklyPackVersion(game, canonical, pack) };
}
