// Deliberately hidden from the public product until its pedagogy and visuals are reviewed.
// Explicit opt-in for local development and isolated CI preview builds only.
// Never enable this flag in production Vercel settings.
export const THEORY_PREVIEW_ENABLED = process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true";
export function publicLearningHash(hash: string): string {
  if (THEORY_PREVIEW_ENABLED) return hash;
  const [route, query] = hash.split("?");
  if (route === "#/theory") return "";
  if (route === "#/ekg/intro") return "#/ekg";
  if (route === "#/question-bank" && new URLSearchParams(query ?? "").has("lesson")) return route;
  return hash;
}
