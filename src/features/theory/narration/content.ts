import { batchPreviewEnabled, guidedHeartId, lessonPlaybackUrl } from "./batchPreview";
import type { AlignedNarrationCueMap, HeartStageId, NarrationSourceResolver, NarrationStage } from "./types";

export const NARRATION_SCRIPT_VERSION = "heart-impulse-da-owner-v1";
export const NARRATION_AUDIO_LABEL = "Indtalt af Nikolai.";
export const NARRATION_AUDIO_FILENAME = "flashmedic-fra-impuls-til-hjerteslag-da-v1.mp3";
export const RECORDING_SHA256 = "f535600a4e8de68ba192c8f9e193723bbbf6b955171f90a3fa07869e4962496e";

const steps = [
  { id: "overview", title: "Et elektrisk startsignal", takeaway: "Elektrisk aktivitet starter et normalt hjerteslag." },
  { id: "sinus", title: "Sinusknuden", takeaway: "Sinusknuden starter normalt impulsen." },
  { id: "atria", title: "Gennem forkamrene", takeaway: "Impulsen spreder sig gennem begge forkamre." },
  { id: "av", title: "En kort forsinkelse", takeaway: "AV-knuden forsinker impulsen kort." },
  { id: "his", title: "His’ bundt", takeaway: "His’ bundt fører impulsen videre mod hjertekamrene." },
  { id: "branches", title: "To ledningsgrene", takeaway: "Højre og venstre ledningsgren fordeler impulsen." },
  { id: "purkinje", title: "Ud i muskelcellerne", takeaway: "Purkinjefibrene fordeler impulsen til hjertekamrenes muskelceller." },
  { id: "contraction", title: "Fra signal til arbejde", takeaway: "Elektrisk aktivering kommer før sammentrækningen." },
] as const;

// Caption starts on the decoded MP3 clock. Hold text through short breaths.
const phrases: readonly [string, HeartStageId, number, string][] = [
  ["overview-01", "overview", 1.78, "Se først hjertet som en helhed."],
  ["overview-02", "overview", 4.62, "Et normalt hjerteslag begynder med elektrisk aktivitet,"],
  ["overview-02b", "overview", 8.24, "som sætter musklen i gang."],
  ["overview-03", "overview", 10.69, "Følg impulsens vej igennem ledningssystemet."],
  ["sinus-01", "sinus", 15.03, "Her, øverst i højre forkammer,"],
  ["sinus-02", "sinus", 17.63, "ligger sinusknuden."],
  ["sinus-03", "sinus", 19.83, "Den starter normalt impulsen."],
  ["atria-01", "atria", 22.13, "Impulsen breder sig igennem begge forkamre, atrierne,"],
  ["atria-02", "atria", 26.69, "og udløser deres sammentrækningen."],
  ["av-01", "av", 29.88, "Så når den AV-knuden."],
  ["av-02", "av", 32.62, "Her går ledningen kortvarigt langsommere,"],
  ["av-03", "av", 36.03, "så forkamrene kan afslutte deres sammentrækning,"],
  ["av-03b", "av", 38.83, "før hjertekamrene aktiveres."],
  ["av-04", "av", 41.54, "Pausen på tegningen er ikke vist i virkelig tid."],
  ["his-01", "his", 45.91, "Derefter fortsætter impulserne"],
  ["his-01b", "his", 47.95, "igennem His’ bundt ned i skillevæggen."],
  ["branches-01", "branches", 51.93, "Bundtet deler sig i en højre og en venstre ledningsgren,"],
  ["branches-02", "branches", 55.65, "én mod hvert hjertekammer."],
  ["purkinje-01", "purkinje", 58.9, "Via Purkinjefibrene fordeles impulsen"],
  ["purkinje-01b", "purkinje", 61.82, "hurtigt til hjertekamrenes muskelceller."],
  ["purkinje-02", "purkinje", 65.19, "Det gør den elektriske aktivering"],
  ["purkinje-02b", "purkinje", 67.38, "af de to hjertekamre hurtig og koordineret."],
  ["contraction-01", "contraction", 71.56, "Læg mærke til forskellen."],
  ["contraction-01b", "contraction", 73.41, "Først aktiveres muskelcellerne elektrisk."],
  ["contraction-02", "contraction", 76.87, "Derefter trækker de sig sammen."],
  ["contraction-03", "contraction", 79.36, "Den elektriske impuls er signalet."],
  ["contraction-04", "contraction", 82.3, "Selve sammentrækningen er hjertets mekaniske arbejde."],
];

export const heartNarrationStages: readonly NarrationStage[] = steps.map(step => ({
  ...step,
  transcript: phrases.filter(([, stage]) => stage === step.id).map(([, , , text]) => text).join(" "),
}));

const duration = 88.368; // encoded duration, including MP3 padding
export const ownerMap: AlignedNarrationCueMap = {
  schemaVersion: 1, scriptVersion: NARRATION_SCRIPT_VERSION,
  audioVersion: "owner-voice-" + RECORDING_SHA256.slice(0, 16),
  alignment: "verified-against-audio", duration,
  cues: phrases.map(([id, stage, start, text], index) => ({
    id, stage, start: index === 0 ? 0 : start, end: phrases[index + 1]?.[2] ?? duration, text,
  })),
};

export function speaking(time: number) {
  return time >= phrases[0][2] && time < 85.9;
}

// Sentence boundaries and the spoken names differ. Recompute on every seek,
// including the final contrast between electrical and mechanical activity.
const highlights: readonly [number, HeartStageId][] = [
  [0, "overview"], [18.02, "sinus"], [24.12, "atria"], [31.24, "av"],
  [48.73, "his"], [53.29, "branches"], [59.37, "purkinje"],
  [77.6, "contraction"], [79.36, "purkinje"], [82.56, "contraction"],
];
export const activationTime = 63.53;
const guidedStart = (start: number, stage: HeartStageId) => stage === "atria" ? 22.13 : start;
export const guidedDiagramTimes = [...highlights.map(([start, stage]) => guidedStart(start, stage)), activationTime].sort((a, b) => a - b);
export function diagramAt(time: number, guided = false) {
  let focus: HeartStageId = "overview";
  for (const [start, stage] of highlights) {
    if (time < (guided ? guidedStart(start, stage) : start)) break;
    focus = stage;
  }
  return focus;
}


// Short takeaways for the owner-recorded guided lesson. Only advance once the
// idea is introduced in the recording; each new stage clears the prior bullet.
const heartPoints: Partial<Record<HeartStageId, readonly (readonly [number, string])[]>> = {
  overview: [[4.62, "Et hjerteslag begynder med elektrisk aktivitet."], [10.69, "Følg impulsen gennem ledningssystemet."]],
  sinus: [[18.02, "Sinusknuden ligger øverst i højre forkammer."], [19.83, "Her starter impulsen normalt."]],
  atria: [[22.13, "Impulsen breder sig gennem begge forkamre."], [26.69, "Forkamrene trækker sig sammen."]],
  av: [[32.62, "AV-knuden forsinker impulsen kort."], [36.03, "Forkamrene trækker sig færdige, før kamrene aktiveres."], [41.54, "Forsinkelsen er ikke vist i virkelig tid."]],
  his: [[45.91, "Efter forsinkelsen fortsætter impulsen."], [48.73, "His’ bundt fører impulsen ned i skillevæggen."]],
  branches: [[53.29, "Bundtet deler sig i en højre og en venstre gren."], [55.65, "Én ledningsgren mod hvert hjertekammer."]],
  purkinje: [[59.37, "Purkinjefibrene fordeler impulsen."], [65.19, "Kamrenes elektriske aktivering er hurtig og koordineret."]],
  contraction: [[73.41, "Først: elektrisk aktivering."], [77.6, "Derefter: sammentrækning."], [79.36, "Den elektriske impuls er signalet."], [82.56, "Sammentrækningen er det mekaniske arbejde."]],
};
export function heartPointsAt(time: number, stage?: HeartStageId) {
  return (stage ? heartPoints[stage] ?? [] : []).filter(([start]) => time >= start).map(([, text]) => text);
}
export const previewMode = process.env.EXPO_PUBLIC_THEORY_PREVIEW === "true"
  ? process.env.EXPO_PUBLIC_NARRATION_MODE : undefined;
export const heartNarrationSource: NarrationSourceResolver | undefined =
  batchPreviewEnabled ? async () => ({ url: lessonPlaybackUrl(guidedHeartId)!, cueMap: ownerMap })
  : previewMode === "loopback" && typeof location !== "undefined" && location.hostname === "127.0.0.1"
    ? async () => ({ url: "/private-narration/heart.mp3", cueMap: ownerMap })
    : undefined;

export const heartNarrationSources = [
  { title: "NHLBI · How the Heart Beats", url: "https://www.nhlbi.nih.gov/health/heart/heart-beats" },
  { title: "OpenStax · Cardiac Muscle and Electrical Activity", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity" },
  { title: "OpenStax · Cardiac Cycle", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle" },
] as const;
