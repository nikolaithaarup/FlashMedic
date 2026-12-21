import { getCurrentIsoWeekInfo } from "../utils/week";

export type WeeklyGameKind = "mcq" | "match" | "word";
export type WeeklyKeySource =
  | "override"
  | "iso"
  | "pointer-weekKey"
  | "pointer-weekId"
  | "legacy-week"
  | "legacy-W"
  | "legacy-number";

export type WeeklyKeyCandidate = { key: string; source: WeeklyKeySource };
export type WeeklyIndexCurrent = {
  weekId?: string;
  weekKey?: string;
  overrideWeekKey?: string;
};

export type ResolvedWeeklyBundle = {
  canonicalWeekKey: string;
  contentKey: string;
  resultKey: string;
  packVersion?: string;
  source: WeeklyKeySource;
  isFallback: boolean;
  availableGames: WeeklyGameKind[];
};

function cleanKey(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const key = value.trim();
  // Index entries must be one Firestore document ID, never a path.
  return key && key.length <= 128 && !key.includes("/") && key !== "." && key !== ".."
    && !/^__.*__$/.test(key) ? key : null;
}

export function buildWeeklyKeyCandidates(
  date = new Date(),
  index: WeeklyIndexCurrent | null = null,
): WeeklyKeyCandidate[] {
  return weeklyCandidatesForKey(getCurrentIsoWeekInfo(date).weekKey, index);
}

export function weeklyCandidatesForKey(
  canonicalWeekKey: string,
  index: WeeklyIndexCurrent | null,
): WeeklyKeyCandidate[] {
  const override = cleanKey(index?.overrideWeekKey);
  const legacyNumber = canonicalWeekKey.slice(-2);
  const pointerWeekKey = cleanKey(index?.weekKey);
  const pointerWeekId = cleanKey(index?.weekId);
  const candidates: (WeeklyKeyCandidate | null)[] = [
    override ? { key: override, source: "override" } : null,
    { key: canonicalWeekKey, source: "iso" },
    pointerWeekKey
      ? { key: pointerWeekKey, source: "pointer-weekKey" }
      : null,
    pointerWeekId ? { key: pointerWeekId, source: "pointer-weekId" } : null,
    { key: "week_" + legacyNumber, source: "legacy-week" },
    { key: "W" + legacyNumber, source: "legacy-W" },
    { key: legacyNumber, source: "legacy-number" },
  ];

  const seen = new Set<string>();
  return candidates.filter((candidate): candidate is WeeklyKeyCandidate => {
    if (!candidate || seen.has(candidate.key)) return false;
    seen.add(candidate.key);
    return true;
  });
}

export function createResolvedWeeklyBundle(
  canonicalWeekKey: string,
  candidate: WeeklyKeyCandidate,
  availableGames: WeeklyGameKind[],
): ResolvedWeeklyBundle {
  return {
    canonicalWeekKey,
    contentKey: candidate.key,
    resultKey: canonicalWeekKey,
    source: candidate.source,
    isFallback: candidate.source !== "iso" && candidate.source !== "override",
    availableGames,
  };
}

export function createDirectWeeklyBundle(
  weekKey: string,
  game: WeeklyGameKind,
): ResolvedWeeklyBundle {
  return {
    canonicalWeekKey: weekKey,
    contentKey: weekKey,
    resultKey: weekKey,
    source: "override",
    isFallback: false,
    availableGames: [game],
  };
}
