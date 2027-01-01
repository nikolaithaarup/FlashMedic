// The owner-approved theory release and the protected narration pilot are
// independent. Never enable the preview flag on production Vercel.
export const NARRATION_PREVIEW_ENABLED = process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true";
export const THEORY_ENABLED = NARRATION_PREVIEW_ENABLED || process.env.EXPO_PUBLIC_THEORY_RELEASE === "true";

export function publicLearningHash(hash: string): string {
  const [route, query] = hash.split("?");
  if (!THEORY_ENABLED) {
    if (route === "#/theory") return "";
    if (route === "#/ekg/intro") return "#/ekg";
    if (route === "#/question-bank" && (new URLSearchParams(query ?? "").has("lesson") || new URLSearchParams(query ?? "").has("practiceSubject"))) return route;
  }
  if (!NARRATION_PREVIEW_ENABLED && route === "#/theory" && new URLSearchParams(query ?? "").has("pilot")) {
    return "#/theory?subject=heart";
  }
  return hash;
}
