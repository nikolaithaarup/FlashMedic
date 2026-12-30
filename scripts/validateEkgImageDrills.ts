import fs from "fs";
import { createHash } from "node:crypto";
import path from "path";

import {
  buildEkgImageAssessment,
  canScoreImageDrill,
  buildEkgImageDrillPool,
  buildEkgInteractiveImageDrillPool,
  isPercentageAnnotation,
  selectEkgImageDrillCards,
  selectEkgInteractiveImageDrillCards,
  shuffleEkgImageDrillCards,
  type EkgImageAnnotation,
} from "../src/features/ekgTraining/ekgImageDrills";
import {
  ekgAssessmentStepOrder,
  ekgInteractiveAssessments,
  ekgStepOptions,
} from "../src/features/ekgTraining/ekgInteractiveAssessments";
import {
  createDefaultEkgImageViewState,
  nextEkgImageRotation,
  rotateEkgImageViewState,
} from "../src/features/ekgTraining/ekgImageViewerState";
import { ekgRhythmExamples } from "../src/features/ekgTraining/ekgRhythmExamples";
import type { Flashcard } from "../src/types/Flashcard";

function extractStringValues(source: string, key: string) {
  const pattern = new RegExp(`\\b${key}\\s*:\\s*["']([^"']+)["']`, "g");
  return [...source.matchAll(pattern)].map((match) => match[1]);
}

const billederSource = fs.readFileSync(
  path.join(process.cwd(), "src", "data", "ekg", "billeder.ts"),
  "utf8",
);
const lookupSource = fs.readFileSync(
  path.join(process.cwd(), "src", "data", "ekg", "imageLookup.ts"),
  "utf8",
);

const localImageIds = extractStringValues(billederSource, "id");
const lookupKeys = new Set(
  [...lookupSource.matchAll(/\b(ekg_img_[a-zA-Z0-9_]+)\s*:/g)].map(
    (match) => match[1],
  ),
);

if (localImageIds.length === 0) {
  throw new Error("No local EKG image card IDs were found.");
}

const missingLookupKeys = localImageIds.filter((id) => !lookupKeys.has(id));
if (missingLookupKeys.length > 0) {
  throw new Error(`Missing EKG image lookup keys: ${missingLookupKeys.join(", ")}`);
}

// Group by the bytes actually displayed through the RN image lookup, not by
// filenames or card IDs. Older decks use English answers, so compare like with like.
const imageHashes = new Map(
  [...lookupSource.matchAll(/\b(ekg_img_\w+)\s*:\s*require\(["']([^"']+)["']\)/g)].map(([, key, file]) => [
    key, createHash("sha256").update(fs.readFileSync(path.resolve("src/data/ekg", file))).digest("hex"),
  ]),
);
const verifiedLbbb = "f736f44dbde41d1e46f7a6f222e069999ffe826f33fceb9515ce0e6933f64bdd";
function validateMediaKeys(name: string, records: { id: string; imageKey: string; answer: string }[]) {
  const keys = new Map<string, { id: string; answer: string }>();
  for (const { id, imageKey, answer } of records) {
    const hash = imageHashes.get(imageKey);
    if (!hash || !answer?.trim()) throw new Error(`${name}: missing EKG asset/answer for ${id} (${imageKey})`);
    if (hash === verifiedLbbb && name !== "interactive" && answer !== "Venstresidigt grenblok med atrieflimren") {
      throw new Error(`${name}: recheck LITFL example 2 rhythm and conduction finding for ${id}`);
    }
    const previous = keys.get(hash);
    if (previous && previous.answer !== answer.trim()) {
      throw new Error(`${name}: identical media ${hash} has conflicting answers: ${previous.id} and ${id}`);
    }
    keys.set(hash, { id, answer: answer.trim() });
  }
}
for (const name of ["Backend/data/subjects/ekg.json", "data/subjects/ekg.json"]) {
  const media = JSON.parse(fs.readFileSync(name, "utf8")).filter((c: Flashcard) => c.topic === "Billeder");
  if (media.length !== localImageIds.length) throw new Error(`Incomplete EKG deck: ${name}`);
  validateMediaKeys(name, media);
}
const localImages = [...billederSource.matchAll(/id:\s*"([^"]+)",\s*answer:\s*"([^"]+)",[^}]*?image:\s*require\("([^"]+)"\)/g)];
if (localImages.length !== localImageIds.length) throw new Error("Missing local EKG definitions");
validateMediaKeys("billeder.ts", localImages.map(([, id, answer, file]) => {
  const hash = createHash("sha256").update(fs.readFileSync(path.resolve("src/data/ekg", file))).digest("hex");
  if (hash !== imageHashes.get(id)) throw new Error(`EKG image does not match lookup: ${id}`);
  return { id, imageKey: id, answer };
}));
for (const { cardId, imageKey, steps } of ekgInteractiveAssessments) {
  if (imageHashes.get(imageKey ?? cardId) === verifiedLbbb &&
    (steps.rhythm.correctOptionId !== "atrial-fibrillation-with-lbbb" ||
      steps.regularity.correctOptionId !== "irregularly-irregular" ||
      steps.qrsWidth.correctOptionId !== "wide" || steps.pWaves.correctOptionId !== "none-clear")) {
    throw new Error(`Recheck LITFL example 2 interactive findings: ${cardId}`);
  }
}
validateMediaKeys("interactive", ekgInteractiveAssessments.map(({ cardId, imageKey, steps }) => ({
  id: cardId, imageKey: imageKey ?? cardId, answer: ekgAssessmentStepOrder.map(key => steps[key].correctOptionId).join("|"),
})));

const fixtureCards: Flashcard[] = [
  ...localImageIds.map((id, index) => ({
    id,
    subject: "EKG",
    topic: "Billeder",
    subtopic: index % 2 === 0 ? "Rytmer" : "Blokke og ledning",
    question: "Hvilken rytme/tilstand ses på dette EKG?",
    answer: `Svar ${index + 1}`,
    difficulty: "medium" as const,
    tags: ["ekg", "billede"],
    imageKey: id,
  })),
  {
    id: localImageIds[0],
    subject: "EKG",
    topic: "Billeder",
    question: "Duplicate should be skipped",
    answer: "Duplicate",
    difficulty: "medium",
    tags: ["ekg", "billede"],
    imageKey: localImageIds[0],
  },
  {
    id: "ekg_theory_with_image",
    subject: "EKG",
    topic: "Grundlæggende EKG",
    question: "Theory card with imageKey should not enter image drill.",
    answer: "Theory",
    difficulty: "medium",
    imageKey: localImageIds[0],
  },
  {
    id: "ekg_malformed_image",
    subject: "EKG",
    topic: "Billeder",
    question: "Malformed image key should be skipped.",
    answer: "Malformed",
    difficulty: "medium",
    tags: ["ekg", "billede"],
    imageKey: "missing_key",
  },
  {
    id: "non_ekg_image",
    subject: "Akutte tilstande",
    topic: "Billeder",
    question: "Non-EKG image should be skipped.",
    answer: "Other",
    difficulty: "medium",
    tags: ["billede"],
    imageKey: localImageIds[1],
  },
];

const fakeLookup = Object.fromEntries(
  localImageIds.map((id) => [id, { uri: `fixture://${id}` }]),
);

const pool = buildEkgImageDrillPool(fixtureCards, { imageLookup: fakeLookup });
if (pool.length !== localImageIds.length) {
  throw new Error(
    `Expected ${localImageIds.length} usable EKG image cards, got ${pool.length}.`,
  );
}
if (new Set(pool.map((card) => card.id)).size !== pool.length) {
  throw new Error("EKG image drill pool returned duplicate card IDs.");
}
if (pool.some((card) => !card.imageKey || !card.image)) {
  throw new Error("EKG image drill pool returned a card without imageKey/image.");
}
if (pool.some((card) => card.subject !== "EKG" || card.topic !== "Billeder")) {
  throw new Error("EKG image drill pool included a non-image or non-EKG card.");
}

const seededA = selectEkgImageDrillCards(fixtureCards, {
  imageLookup: fakeLookup,
  seed: "ekg-seed",
}).map((card) => card.id);
const seededB = selectEkgImageDrillCards(fixtureCards, {
  imageLookup: fakeLookup,
  seed: "ekg-seed",
}).map((card) => card.id);
const seededC = selectEkgImageDrillCards(fixtureCards, {
  imageLookup: fakeLookup,
  seed: "ekg-other-seed",
}).map((card) => card.id);

if (seededA.join("|") !== seededB.join("|")) {
  throw new Error("Seeded EKG image shuffle is not deterministic.");
}
if (seededA.join("|") === seededC.join("|") && seededA.length > 1) {
  throw new Error("Different EKG image shuffle seeds produced identical order.");
}
if (shuffleEkgImageDrillCards([], "empty").length !== 0) {
  throw new Error("Empty EKG image shuffle was not handled safely.");
}

const fallback = buildEkgImageAssessment(pool[0]);
if (fallback.source !== "flashcard-fallback") {
  throw new Error("Fallback assessment did not report flashcard-fallback source.");
}
if (fallback.likelyRhythm !== pool[0].answer) {
  throw new Error("Fallback assessment did not use card answer as rhythm suggestion.");
}
if (
  fallback.rateDescription !== "Ikke angivet i nuværende kortmetadata." ||
  fallback.regularity !== "Ikke angivet i nuværende kortmetadata."
) {
  throw new Error("Fallback assessment invented structured rhythm fields.");
}

const validAnnotation: EkgImageAnnotation = {
  annotationId: "a1",
  label: "QRS",
  target: { type: "box", x: 10, y: 20, width: 30, height: 40 },
  relatedStep: "qrsWidth",
};
const invalidAnnotation: EkgImageAnnotation = {
  annotationId: "a2",
  label: "Outside",
  target: { type: "point", x: 101, y: 20 },
};
if (!isPercentageAnnotation(validAnnotation)) {
  throw new Error("Valid percentage annotation was rejected.");
}
if (isPercentageAnnotation(invalidAnnotation)) {
  throw new Error("Invalid percentage annotation was accepted.");
}

const interactiveIds = new Set<string>();
for (const assessment of ekgInteractiveAssessments) {
  if (interactiveIds.has(assessment.cardId)) {
    throw new Error(`Duplicate interactive EKG assessment ID: ${assessment.cardId}`);
  }
  interactiveIds.add(assessment.cardId);
  if (!localImageIds.includes(assessment.cardId)) {
    throw new Error(
      `Interactive EKG assessment references missing image card: ${assessment.cardId}`,
    );
  }
  if (assessment.imageKey && assessment.imageKey !== assessment.cardId) {
    throw new Error(
      `Interactive EKG assessment imageKey mismatch for ${assessment.cardId}`,
    );
  }
  const resolvedImageKey = assessment.imageKey ?? assessment.cardId;
  if (!lookupKeys.has(resolvedImageKey)) {
    throw new Error(
      `Interactive EKG assessment imageKey does not resolve: ${resolvedImageKey}`,
    );
  }
  if (!assessment.rhythmName.trim()) {
    throw new Error(`Interactive EKG assessment missing rhythmName: ${assessment.cardId}`);
  }
  if (
    assessment.keyFindings.length === 0 ||
    assessment.keyFindings.some((finding) => !finding.trim())
  ) {
    throw new Error(`Interactive EKG assessment missing key findings: ${assessment.cardId}`);
  }
  if (!assessment.ambulanceRelevance.trim()) {
    throw new Error(`Interactive EKG assessment missing ambulance relevance: ${assessment.cardId}`);
  }

  for (const stepName of ekgAssessmentStepOrder) {
    const stepAssessment = assessment.steps[stepName];
    if (!stepAssessment) {
      throw new Error(`Missing ${stepName} step for ${assessment.cardId}`);
    }
    if (stepAssessment.step !== stepName) {
      throw new Error(`Step key mismatch for ${assessment.cardId} ${stepName}`);
    }
    if (!stepAssessment.explanation.trim()) {
      throw new Error(`Missing explanation for ${assessment.cardId} ${stepName}`);
    }
    if (
      !ekgStepOptions[stepName].some(
        (option) => option.id === stepAssessment.correctOptionId,
      )
    ) {
      throw new Error(
        `Invalid correctOptionId ${stepAssessment.correctOptionId} for ${assessment.cardId} ${stepName}`,
      );
    }
  }
}

const expectedLbbbCaseIds = [
  "ekg_img_lbbb_1",
  "ekg_img_lbbb_3",
  "ekg_img_lbbb_af",
];
const expectedRbbbCaseIds = [
  "ekg_img_rbbb",
  "ekg_img_rbbb_2",
  "ekg_img_rbbb_lafb",
];
for (const cardId of [...expectedLbbbCaseIds, ...expectedRbbbCaseIds]) {
  if (!interactiveIds.has(cardId)) {
    throw new Error(`Missing curated bundle-branch-block case: ${cardId}`);
  }
  if (!localImageIds.includes(cardId) || !lookupKeys.has(cardId)) {
    throw new Error(`Bundle-branch-block case does not resolve locally: ${cardId}`);
  }
}
if (interactiveIds.has("ekg_img_lbbb_2")) {
  throw new Error(
    "ekg_img_lbbb_2 must stay out of scored training because its identical trace is already scored as ekg_img_lbbb_af.",
  );
}
for (const rhythmId of ["lbbb", "rbbb"]) {
  if (!ekgRhythmExamples.some((example) => example.id === rhythmId)) {
    throw new Error(`Missing guided rhythm-analysis example: ${rhythmId}`);
  }
}

let rotation = createDefaultEkgImageViewState().rotation;
const rotationCycle = [90, 180, 270, 0];
for (const expectedRotation of rotationCycle) {
  rotation = nextEkgImageRotation(rotation);
  if (rotation !== expectedRotation) {
    throw new Error(
      `Unexpected image rotation step: expected ${expectedRotation}, got ${rotation}.`,
    );
  }
}
const transformedView = {
  rotation: 270 as const,
  scale: 4,
  panX: 120,
  panY: -80,
};
const rotatedView = rotateEkgImageViewState(transformedView);
if (rotatedView.rotation !== 0 || rotatedView.scale !== transformedView.scale) {
  throw new Error("Rotation did not wrap to zero while preserving zoom.");
}
if (rotatedView.panX !== 0 || rotatedView.panY !== 0) {
  throw new Error("Rotation did not recenter the EKG image.");
}
const resetView = createDefaultEkgImageViewState();
if (
  resetView.rotation !== 0 ||
  resetView.scale !== 1 ||
  resetView.panX !== 0 ||
  resetView.panY !== 0
) {
  throw new Error("EKG image reset did not restore fit, zero rotation, and centered pan.");
}
const identityBeforeViewerChanges = ekgInteractiveAssessments[0].cardId;
rotateEkgImageViewState(transformedView);
if (ekgInteractiveAssessments[0].cardId !== identityBeforeViewerChanges) {
  throw new Error("Image rotation changed EKG case identity/scoring metadata.");
}

const interactivePool = buildEkgInteractiveImageDrillPool(fixtureCards, {
  imageLookup: fakeLookup,
});
if (interactivePool.length !== ekgInteractiveAssessments.length) {
  throw new Error(
    `Expected ${ekgInteractiveAssessments.length} interactive EKG cards, got ${interactivePool.length}.`,
  );
}
if (new Set(interactivePool.map((card) => card.id)).size !== interactivePool.length) {
  throw new Error("Interactive EKG image drill pool returned duplicate IDs.");
}
for (const card of interactivePool) {
  const validated = { ...card, interactiveAssessment: { ...card.interactiveAssessment, reviewed: true as const } };
  if (canScoreImageDrill(card) || canScoreImageDrill({ ...validated, reviewStatus: "draft" }) ||
      canScoreImageDrill({ ...card, reviewStatus: "reviewed", interactiveAssessment: { ...card.interactiveAssessment, reviewed: undefined } }) ||
      !canScoreImageDrill({ ...validated, reviewStatus: "reviewed" })) {
    throw new Error(`Only separately reviewed EKG image and step keys may generate marks: ${card.id}`);
  }
}
if (interactivePool.some((card) => !card.interactiveAssessment)) {
  throw new Error("Interactive EKG image drill pool returned a card without metadata.");
}
if (interactivePool.some((card) => !interactiveIds.has(card.id))) {
  throw new Error("Interactive EKG image drill pool included a non-curated card.");
}

const interactiveSeededA = selectEkgInteractiveImageDrillCards(fixtureCards, {
  imageLookup: fakeLookup,
  seed: "interactive-seed",
}).map((card) => card.id);
const interactiveSeededB = selectEkgInteractiveImageDrillCards(fixtureCards, {
  imageLookup: fakeLookup,
  seed: "interactive-seed",
}).map((card) => card.id);
if (interactiveSeededA.join("|") !== interactiveSeededB.join("|")) {
  throw new Error("Seeded interactive EKG image shuffle is not deterministic.");
}
if (
  buildEkgInteractiveImageDrillPool([], { imageLookup: fakeLookup }).length !== 0
) {
  throw new Error("Empty interactive EKG image pool was not handled safely.");
}

console.log(
  `Validated ${pool.length} usable EKG image drill cards, ${interactivePool.length} interactive assessments (${expectedLbbbCaseIds.length} LBBB and ${expectedRbbbCaseIds.length} RBBB), deterministic shuffle, guided BBB examples, viewer rotation/reset state, fallback assessment, empty pool handling, and annotation coordinate guards.`,
);
