import type { NarrationSource, NarrationStage } from "../src/features/theory/narration/types";

/** Test-only words and timing. This is not a voice, lesson, or approval record. */
export const fixtureStages: readonly NarrationStage[] = [
  "overview", "sinus", "atria", "av", "his", "branches", "purkinje", "contraction",
].map((id, index) => ({
  id: id as NarrationStage["id"],
  title: `Testtrin ${index + 1}`,
  takeaway: `Kontrol af trin ${index + 1}`,
  transcript: `Testafsnit ${index + 1}. To testlinjer.`,
}));

export const fixtureScriptVersion = "synthetic-media-test-script-v1";
export const fixtureDuration = 8;

export function fixtureSource(url = "/test-only-tone.wav"): NarrationSource {
  return {
    url,
    cueMap: {
      schemaVersion: 1,
      scriptVersion: fixtureScriptVersion,
      audioVersion: "synthetic-pcm-8s-v1",
      alignment: "verified-against-audio",
      duration: fixtureDuration,
      cues: fixtureStages.flatMap((stage, index) => [
        { id: `test-${index}-a`, stage: stage.id, start: index, end: index + 0.5, text: `Testafsnit ${index + 1}.` },
        { id: `test-${index}-b`, stage: stage.id, start: index + 0.5, end: index + 1, text: "To testlinjer." },
      ]),
    },
  };
}
