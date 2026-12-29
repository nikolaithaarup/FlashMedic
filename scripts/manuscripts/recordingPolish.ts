import { createHash } from "node:crypto";
import type { Cue, Manuscript } from "./catalogue";
import reviewedCopy from "./recordingPolish.json";

type ReviewedClip = { sourceSha256: string; parts: (string | null)[] };
const reviewed = reviewedCopy as Record<string, ReviewedClip>;

// This is an offline recording-only overlay. The app's display text, existing
// manuscripts and published media remain unchanged. Preserve marker-bearing
// parts and original source indices; an unmarked redundant title can be omitted.
// Source drift must be reviewed deliberately before recording a changed clip.
export function reviewedRecordingQueue(lessons: Manuscript[]): Manuscript[] {
  const seen = new Set<string>();
  const polish = (lessonId: string, cue: Cue): Cue => {
    const id = lessonId + "/" + cue.stepId;
    const review = reviewed[id];
    if (!review) throw Error("Narration copy requires review: " + id);
    if (seen.has(id)) throw Error("Duplicate narration clip: " + id);
    seen.add(id);
    const originalParts = cue.parts.map(({ text, regions }) => ({ text, regions }));
    const digest = createHash("sha256").update(JSON.stringify(originalParts)).digest("hex");
    if (digest !== review.sourceSha256 || review.parts.length !== cue.parts.length)
      throw Error("Narration source changed; re-review this clip before recording: " + id);
    const parts = cue.parts.flatMap((part, sourceIndex) => {
      const replacement = review.parts[sourceIndex];
      if (replacement === null) {
        if (sourceIndex !== 0 || part.regions.length || cue.parts.length < 2)
          throw Error("Cannot drop a spoken prompt or visual cue: " + id);
        return [];
      }
      if (!replacement.trim() || replacement !== replacement.trim())
        throw Error("Invalid reviewed narration paragraph: " + id);
      return [{ ...part, text: replacement, sourcePartIndex: sourceIndex }];
    });
    if (!parts.length) throw Error("Empty reviewed narration clip: " + id);
    return { ...cue, parts };
  };
  const result = lessons.map(lesson => ({
    ...lesson,
    steps: lesson.steps.map(cue => polish(lesson.id, cue)),
    assessment: lesson.assessment.map(cue => polish(lesson.id, cue)),
  }));
  for (const id of Object.keys(reviewed))
    if (!seen.has(id)) throw Error("Recording review no longer matches the queue: " + id);
  return result;
}
