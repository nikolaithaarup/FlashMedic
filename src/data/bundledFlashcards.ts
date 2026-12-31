import akutteTilstande from "../../Backend/data/subjects/akutte_tilstande.json";
import anatomiOgFysiologi from "../../Backend/data/subjects/anatomi_og_fysiologi.json";
import ekg from "../../Backend/data/subjects/ekg.json";
import farmakologi from "../../Backend/data/subjects/farmakologi.json";
import kliniskeParametre from "../../Backend/data/subjects/kliniske_parametre.json";
import koerekort from "../../Backend/data/subjects/kørekort.json";
import mikrobiologi from "../../Backend/data/subjects/mikrobiologi.json";
import psykologi from "../../Backend/data/subjects/psykologi.json";
import sygdomslaere from "../../Backend/data/subjects/sygdomslaere.json";
import traumatologiOgItls from "../../Backend/data/subjects/traumatologi_og_itls.json";

import { validateFlashcardDocuments } from "../services/flashcardValidation";
import type { Flashcard } from "../types/Flashcard";

const rawBundledCards = [
  ...akutteTilstande,
  ...anatomiOgFysiologi,
  ...ekg,
  ...farmakologi,
  ...kliniskeParametre,
  ...koerekort,
  ...mikrobiologi,
  ...psykologi,
  ...sygdomslaere,
  ...traumatologiOgItls,
];

/**
 * The validated Backend subject exports are the repository's authoritative
 * 1,994-card inventory. Keeping them in the application bundle makes the core
 * learning modes available without a network connection; Firestore may still
 * supply newer revisions at runtime.
 */
export const bundledFlashcards: Flashcard[] = validateFlashcardDocuments(
  rawBundledCards.map((data, index) => ({
    data,
    fallbackId: `bundled-${index}`,
    source: "bundled subject exports",
  })),
);

export const BUNDLED_FLASHCARD_COUNT = bundledFlashcards.length;

// Hold conflicting temperature or phase labels and a possible fourth mismatch.
// Retain the IDs and history, but keep both IDs and image aliases out of
// practice until the findings in docs/FLASHCARD_MANUAL_REVIEW_EKG.md are resolved.
const disputedImages = new Set([
  "ekg_img_osborn_wave",
  "ekg_img_hyperacute_anteroseptal_3",
  "ekg_img_hyperacute_anteroseptal_4",
  "ekg_img_hyperacute_anteroseptal_5",
]);

/**
 * A cached Firestore snapshot may predate a bundled correction. Only a higher
 * explicit revision can supersede an existing answer. A withdrawal wins even
 * for a minimal document without the question and answer required by validation.
 * Suppressing a card here does not delete the learner's historical attempts.
 */
export function mergeCatalogue(
  bundled: readonly Flashcard[],
  remote: readonly Flashcard[],
  retiredIds: readonly string[] = [],
): Flashcard[] {
  const active = new Map(bundled.map((card) => [card.id, card]));
  const retired = new Set(retiredIds);
  // Content revisions update exercises. Releasing a draft for exams requires
  // a reviewed bundle, including for a new ID reusing a provisional image.
  const drafts = bundled.filter(card => card.reviewStatus === "draft");
  const heldIds = new Set(drafts.map(card => card.id));
  const heldImages = new Set(drafts.flatMap(card => card.imageKey ? [card.imageKey] : []));
  for (const card of remote) {
    const current = active.get(card.id);
    if (card.reviewStatus === "retired") retired.add(card.id);
    if (!current || (current.reviewStatus !== "retired" &&
        (card.contentRevision ?? 0) > (current.contentRevision ?? 0))) {
      const held = heldIds.has(card.id) || (card.imageKey && heldImages.has(card.imageKey));
      active.set(card.id, held && card.reviewStatus !== "retired"
        ? { ...card, reviewStatus: "draft", reviewedAt: undefined }
        : card);
    }
  }
  return [...active.values()].filter((card) =>
    card.reviewStatus !== "retired" && !retired.has(card.id) &&
    !disputedImages.has(card.id) && !disputedImages.has(card.imageKey ?? ""));
}
