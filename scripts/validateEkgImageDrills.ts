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
import { legacyEkgRecordingPaths } from "../src/data/ekg/legacyRecordings";
import { ekgImageLookup } from "../src/data/ekg/imageLookup";

function extractStringValues(source: string, key: string) {
  const pattern = new RegExp(`\\b${key}\\s*:\\s*["']([^"']+)["']`, "g");
  return [...source.matchAll(pattern)].map((match) => match[1]);
}

const billederSource = fs.readFileSync(
  path.join(process.cwd(), "src", "data", "ekg", "billeder.ts"),
  "utf8",
);
const localImageIds = extractStringValues(billederSource, "id");
const lookupKeys = new Set(Object.keys(legacyEkgRecordingPaths));
if (Object.keys(ekgImageLookup).length) throw Error("Held recordings resolved at runtime");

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
  Object.entries(legacyEkgRecordingPaths).map(([key, file]) => [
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
const localImages = [...billederSource.matchAll(/id:\s*"([^"]+)",\s*answer:\s*"([^"]+)",[^}]*?sourceFile:\s*"([^"]+)"/g)];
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
if (pool.length !== 0) throw Error("Held ECG recording escaped the drill");
const genuineAlias = { ...fixtureCards[0], id: "new-reviewed-alias", reviewStatus: "reviewed" as const, image: fakeLookup[localImageIds[0]] };
if (buildEkgImageDrillPool([genuineAlias], { imageLookup: fakeLookup }).length) throw Error("Held recording resurfaced by alias or supplied image");
if (selectEkgImageDrillCards(fixtureCards,{imageLookup:fakeLookup}).length) throw Error("Held ECG in selected practice");
const seededA = shuffleEkgImageDrillCards(fixtureCards,"ekg-seed").map(card=>card.id);
const seededB = shuffleEkgImageDrillCards(fixtureCards,"ekg-seed").map(card=>card.id);
const seededC = shuffleEkgImageDrillCards(fixtureCards,"ekg-other-seed").map(card=>card.id);
if (seededA.join("|") !== seededB.join("|") || seededA.join("|") === seededC.join("|"))
  throw Error("Seeded EKG shuffle lost deterministic behavior");
if (shuffleEkgImageDrillCards([], "empty").length) throw Error("Empty shuffle failed");
const fallback = buildEkgImageAssessment(fixtureCards[0]);
if (fallback.source !== "flashcard-fallback" || fallback.likelyRhythm !== fixtureCards[0].answer ||
  fallback.rateDescription !== "Ikke angivet i nuværende kortmetadata." ||
  fallback.regularity !== "Ikke angivet i nuværende kortmetadata.") throw Error("Fallback assessment invented metadata");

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
    "ekg_img_lbbb_2 must remain duplicate-free in the preserved source catalogue; identical trace is represented by ekg_img_lbbb_af.",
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
if (interactivePool.length !== 0) throw Error("Held interactive recording leaked");
for (const assessment of ekgInteractiveAssessments) {
  const card = fixtureCards.find(item=>item.id===assessment.cardId)!;
  if (canScoreImageDrill({ ...card, imageKey: card.imageKey!, image: fakeLookup[card.imageKey!],
    reviewStatus: "reviewed", interactiveAssessment: { ...assessment, reviewed: true } }))
    throw Error("Held assessment was marked gradable");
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
  `Validated ${localImageIds.length} held image card IDs, ${ekgInteractiveAssessments.length} held interactive assessments (${expectedLbbbCaseIds.length} LBBB and ${expectedRbbbCaseIds.length} RBBB), deterministic shuffle, guided BBB examples, viewer rotation/reset state, fallback assessment, empty pool handling, and annotation coordinate guards.`,
);


// Only explicitly bundled source-verified discussion items bypass the trainer's
// original-image hold, never general review pools or score recording.
import { getEkgStepOptions } from "../src/features/ekgTraining/ekgInteractiveAssessments";
import { replacementRecordings, replacementDrills } from "../src/features/ekgTraining/replacementAssessments";
const replacementFixture = Object.fromEntries(replacementRecordings.map(r => [r.assetKey, 1]));
const replacements = replacementDrills(replacementFixture);
if (replacements.length !== replacementRecordings.length || new Set(replacements.map(r => r.id)).size !== replacements.length)
  throw Error("Incomplete or duplicate ECG replacements");
for (const record of replacementRecordings) {
  const item = replacements.find(r => r.id === record.id)!;
  if (!localImageIds.includes(record.id) || canScoreImageDrill(item) || item.interactiveAssessment.reviewed)
    throw Error("ECG replacement must retain historic ID and remain ungraded");
  if (!["CC BY 4.0", "CC BY 3.0", "CC BY-NC-SA 4.0"].includes(record.license) || !/^[a-f0-9]{64}$/.test(record.sourceDataSha256))
    throw Error("Missing open replacement provenance");
  if (record.publicationCredit && (!record.publicationCredit.includes(record.license) || !record.articleUrl?.startsWith("https://doi.org/") || !record.rateObservation)) throw Error("Missing publication-specific attribution or rate observation");
  if (record.sourceDocumentSha256 && !/^[a-f0-9]{64}$/.test(record.sourceDocumentSha256)) throw Error("Invalid source document checksum");
  if (record.sourceHeaderSha256 && !/^[a-f0-9]{64}$/.test(record.sourceHeaderSha256)) throw Error("Invalid source header checksum");
  if (record.license === "CC BY-NC-SA 4.0" && (!record.articleUrl?.startsWith("https://litfl.com/") || !record.sourceUrl.startsWith("https://litfl.com/") || record.sourceDataSha256 !== imageHashes.get(record.id))) throw Error("NC source must match exact previously held publisher file");
  if (createHash("sha256").update(fs.readFileSync("assets/ekg/replacements/" + record.assetKey + ".png")).digest("hex") !== record.derivativeSha256)
    throw Error("Replacement bytes differ from reviewed derivative");
  for (const step of ekgAssessmentStepOrder) {
    if (!getEkgStepOptions(step, true).some(o => o.id === item.interactiveAssessment.steps[step].correctOptionId))
      throw Error("Unknown replacement option");
  }
}
if (replacementDrills().length || buildEkgImageDrillPool(replacements, {imageLookup: replacementFixture}).length)
  throw Error("Replacement escaped the isolated discussion trainer");
console.log("Verified attributed ECG replacement discussions:", replacements.length);
if (process.env.FLASHMEDIC_COMMERCIAL_RELEASE === "true" && replacementRecordings.some(r => r.license === "CC BY-NC-SA 4.0")) throw Error("Remove NC ECG assets and replace with commercial-use licensed equivalents before commercial release");

if (getEkgStepOptions("prInterval").some(o => o.id === "short") || getEkgStepOptions("rhythm").some(o => o.id === "ventricular-preexcitation")) throw Error("Ungraded vocabulary must not alter graded options");
