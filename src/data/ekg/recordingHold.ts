import type { Flashcard } from "../../types/Flashcard";

// Fail closed for legacy recording IDs, aliases, and newly supplied ECG images.
// A server "reviewed" flag cannot supply evidence of rights or trace identity.
export function isHeldEkgRecordingKey(key?: string): boolean {
  return typeof key === "string" && /^ekg_img_/i.test(key.trim());
}

export function isHeldEkgRecordingCard(card: Flashcard): boolean {
  return [card.id, card.imageKey, card.media?.imageKey, card.media?.annotatedImageKey]
    .some(isHeldEkgRecordingKey) ||
    card.media?.kind === "ekg" ||
    (card.subject.trim().toLowerCase() === "ekg" &&
      (card.topic?.trim().toLowerCase() === "billeder" || !!card.imageKey ||
        !!card.image || !!card.media || card.kind === "media" ||
        !!card.tags?.some(tag => tag.trim().toLowerCase() === "billede")));
}
