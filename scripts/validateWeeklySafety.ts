import {
  buildWeeklyKeyCandidates,
  createResolvedWeeklyBundle,
} from "../src/services/weeklyKeyResolution";
import {
  validateWeeklyMatchPack,
  validateWeeklyMcqPack,
  validateWeeklyWordPack,
} from "../src/services/weeklyPackValidation";
import { normalizeWeeklyGuess, scrambleWord } from "../src/features/weekly/weeklyData";
import {
  elapsedRoundSeconds, remainingRoundSeconds, quizAnswerPoints, matchRoundPoints,
  emptyMatchBoard, selectMatchTile, wordAnswerPoints,
} from "../src/features/weekly/weeklyRoundLogic";
import { mergeWeeklyResult } from "../src/services/weeklyResultMerge";
import {
  applyWeeklyAttemptEvent,
  scopedWeeklyLockKey, ownsWeeklyAttempt, claimWeeklyAttempt,
  getWeeklyLockKey,
  persistWeeklyAttemptLock,
  readWeeklyAttemptLock,
  shouldIgnoreWeeklyLocks,
} from "../src/features/weekly/weeklyLockModel";
import {
  createPendingWeeklyResult,
  parsePendingWeeklyResults,
  replacePendingWeeklyNickname,
} from "../src/storage/weeklyPendingModel";

const date = new Date("2026-07-02T12:00:00Z");
const candidates = buildWeeklyKeyCandidates(date, {
  weekKey: "week_27",
  weekId: "W27",
});
const keys = candidates.map((candidate) => candidate.key);
const expectedKeys = ["2026-W27", "week_27", "W27", "27"];
if (JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
  throw new Error(`Unexpected weekly fallback order: ${keys.join(", ")}`);
}

const lockKeys = [
  getWeeklyLockKey("mcq", "2026-W27"),
  getWeeklyLockKey("match", "2026-W27"),
  getWeeklyLockKey("word", "2026-W27"),
  getWeeklyLockKey("mcq", "2026-W28"),
];
if (new Set(lockKeys).size !== lockKeys.length) {
  throw new Error("Weekly lock keys must be isolated by game and week.");
}
if (
  lockKeys[0] !== "weekly_lock_mcq_2026-W27" ||
  lockKeys[3] !== "weekly_lock_mcq_2026-W28"
) {
  throw new Error("Weekly lock key serialization changed unexpectedly.");
}
if (applyWeeklyAttemptEvent(false, "view")) {
  throw new Error("Viewing a weekly game must not create an attempt lock.");
}
for (const event of ["start", "complete", "abandon"] as const) {
  if (!applyWeeklyAttemptEvent(false, event)) {
    throw new Error(`${event} must create a weekly attempt lock.`);
  }
  if (!applyWeeklyAttemptEvent(true, event)) {
    throw new Error(`${event} must preserve an existing weekly attempt lock.`);
  }
}

const storageValidation = (async () => {
  const simulatedStorageValues = new Map<string, string>();
  const simulatedStorage = {
    getItem: async (key: string) => simulatedStorageValues.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      simulatedStorageValues.set(key, value);
    },
  };
  const alice = scopedWeeklyLockKey(lockKeys[0], "alice");
  const bob = scopedWeeklyLockKey(lockKeys[0], "bob");
  const guest = scopedWeeklyLockKey(lockKeys[0], null);
  if (new Set([alice, bob, guest, lockKeys[0]]).size !== 4) throw Error("Weekly scopes collided");
  const atomic = {
    updateItem: async (key: string, update: (raw: string | null) => string) => {
      const next = update(simulatedStorageValues.get(key) ?? null);
      simulatedStorageValues.set(key, next);
      return next;
    },
  };
  let rejected = false;
  try {
    await claimWeeklyAttempt(atomic, alice, () => false);
  } catch {
    rejected = true;
  }
  if (!rejected || simulatedStorageValues.size) throw Error("A stale weekly screen consumed an attempt after account change");
  const races = await Promise.all([1, 2].map(() => claimWeeklyAttempt(atomic, alice, () => true)));
  if (races.filter(Boolean).length !== 1 || !await claimWeeklyAttempt(atomic, bob, () => true)
      || !await claimWeeklyAttempt(atomic, guest, () => true)) throw Error("Attempt isolation failed");
  const board = { uid: "alice", weekKey: "2026-W27", gamePoints: { mcq: 0 } };
  if (!ownsWeeklyAttempt(lockKeys[0], "alice", [], board)
      || ownsWeeklyAttempt(lockKeys[0], "bob", [], board)
      || ownsWeeklyAttempt(lockKeys[1], "alice", [], board)
      || ownsWeeklyAttempt(lockKeys[3], "alice", [], board)
      || ownsWeeklyAttempt(lockKeys[0], null, [], board)
      || !ownsWeeklyAttempt(lockKeys[0], "bob", [], undefined, { uid: "bob", mcqScore: 0 })) {
    throw Error("Incorrect weekly history reconciliation");
  }
  await persistWeeklyAttemptLock(simulatedStorage, lockKeys[0]);
  if (!(await readWeeklyAttemptLock(simulatedStorage, lockKeys[0]))) {
    throw new Error("Started attempt lock did not survive a simulated reload.");
  }
  if (
    (await readWeeklyAttemptLock(simulatedStorage, lockKeys[1])) ||
    (await readWeeklyAttemptLock(simulatedStorage, lockKeys[3]))
  ) {
    throw new Error("Attempt lock leaked to another game or ISO week.");
  }
  if (shouldIgnoreWeeklyLocks(false, true)) {
    throw new Error("Normal weekly gameplay must never honor the dev bypass.");
  }
})();

const resolution = createResolvedWeeklyBundle(
  "2026-W27",
  candidates[1],
  ["mcq", "match", "word"],
);
if (
  resolution.contentKey !== "week_27" ||
  resolution.resultKey !== "2026-W27" ||
  !resolution.isFallback
) {
  throw new Error("Fallback content must retain the canonical competition week.");
}

const firstMerge = mergeWeeklyResult(
  { uid: "uid", nickname: "User", mcqScore: 100, totalScore: 100 },
  {
    uid: "uid",
    nickname: "User",
    matchScore: 200,
    attemptId: "week_27:uid:match",
    completedAt: "2026-07-02T12:00:00Z",
  },
);
if (
  firstMerge.mcqScore !== 100 ||
  firstMerge.matchScore !== 200 ||
  firstMerge.wordScore != null ||
  firstMerge.totalScore !== 300
) {
  throw new Error("Atomic merge did not preserve unspecified scores.");
}
const replayMerge = mergeWeeklyResult(firstMerge, {
  uid: "uid",
  nickname: "User",
  matchScore: 200,
  attemptId: "week_27:uid:match",
});
if (replayMerge.totalScore !== 300) {
  throw new Error("Idempotent result replay changed the total.");
}

const pending = createPendingWeeklyResult({
  uid: "uid",
  nickname: "User",
  resolution,
  game: "match",
  score: 200,
  completedAt: "2026-07-02T12:00:00Z",
});
const parsedPending = parsePendingWeeklyResults([pending, { broken: true }]);
if (parsedPending.length !== 1 || parsedPending[0].id !== pending.id) {
  throw new Error("Pending result serialization validation failed.");
}
const renamedPending = replacePendingWeeklyNickname(
  [pending, { ...pending, id: "other", uid: "other-uid" }],
  "uid",
  "Bruger1234",
);
if (
  renamedPending[0].nickname !== "Bruger1234" ||
  renamedPending[1].nickname !== "User"
) {
  throw new Error("Pending result nickname removal was not scoped to the active UID.");
}

if (
  validateWeeklyMcqPack({
    weekKey: "2026-W27",
    rounds: ["Test"],
    questions: [
      {
        id: "q1",
        text: "Question",
        options: [
          { id: "a", text: "A", isCorrect: true },
          { id: "b", text: "B", isCorrect: false },
        ],
      },
    ],
  }).length ||
  validateWeeklyMatchPack({
    weekKey: "2026-W27",
    rounds: [
      { round: 1, topic: "Test", pairs: [{ id: "p1", left: "A", right: "B" }] },
    ],
  }).length ||
  validateWeeklyWordPack({
    weekKey: "2026-W27",
    rounds: [
      { round: 1, topic: "Test", minLength: 3, maxLength: 8, words: ["SEPSIS"] },
    ],
  }).length
) {
  throw new Error("Valid weekly packs were rejected.");
}

storageValidation
  .then(() => {
    console.log(
      "Validated weekly key resolution, per-game/per-week locks, persisted attempt lifecycle, dev-bypass isolation, pack schemas, atomic merge, and pending-result serialization.",
    );
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });

if(normalizeWeeklyGuess('  KAPILLÆR  ')!=='kapillær'||normalizeWeeklyGuess('A\u030A')!=='å'||normalizeWeeklyGuess('Ø')!=='ø')throw new Error('Danish word input normalization failed');
for(const word of ['RESPIRATION','KAPILLÆR','AAAA','']){const result=scrambleWord(word);if([...result].sort().join('')!==[...word].sort().join(''))throw new Error('Scramble changed letters');if(new Set(word).size>1&&result===word)throw new Error('Word not scrambled');}

if(remainingRoundSeconds(1000,30,32000)!==0||remainingRoundSeconds(1000,30,6500)!==25||elapsedRoundSeconds(1000,66000)!==65||elapsedRoundSeconds(1000,500)!==0)throw new Error('Round clock must follow elapsed wall time');
if(quizAnswerPoints(true,25,30)!==1000||quizAnswerPoints(true,24,30)!==968||quizAnswerPoints(true,0,30)!==0||quizAnswerPoints(false,30,30)!==0||quizAnswerPoints(true,1,90)!==200)throw new Error('Quiz scoring changed');
if(matchRoundPoints(3,10)!==2500||matchRoundPoints(1,100)!==0)throw new Error('Match scoring changed');
let board=emptyMatchBoard();
board=selectMatchTile(board,'right','B');board=selectMatchTile(board,'left','A');
if(board.matches.A!=='B'||board.left!==null||board.right!==null)throw new Error('Right-first pairing failed');
board=selectMatchTile(board,'left','C');board=selectMatchTile(board,'right','B');
if(board.matches.A||board.matches.C!=='B')throw new Error('A right item must not belong to two left items');
board=selectMatchTile(board,'right','B');board=selectMatchTile(board,'left','C');
if(Object.keys(board.matches).length)throw new Error('Selecting an existing pair must undo it');
board=selectMatchTile(board,'left','A');board=selectMatchTile(board,'left','A');if(board.left!==null)throw new Error('Selection cannot be cleared');
console.log('Weekly elapsed clock, unchanged scoring, bidirectional pairing, reassignment and undo validated.');

if(wordAnswerPoints(true,25,30)!==5000||wordAnswerPoints(true,24,30)!==4840||wordAnswerPoints(true,0,30)!==0||wordAnswerPoints(false,30,30)!==0)throw new Error('Word scoring changed');
