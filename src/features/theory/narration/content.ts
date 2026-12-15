import type { NarrationSourceResolver, NarrationStage } from "./types";

export const NARRATION_SCRIPT_VERSION = "heart-impulse-da-v1";
export const NARRATION_AUDIO_LABEL = "AI-genereret oplæsning baseret på Nikolais stemme.";
export const NARRATION_AUDIO_FILENAME = "flashmedic-fra-impuls-til-hjerteslag-da-v1.mp3";

/** Deliberately absent: no approved MP3 or measured cue map has been supplied. */
export const heartNarrationSource: NarrationSourceResolver | undefined = undefined;

export const heartNarrationStages: readonly NarrationStage[] = [
  { id: "overview", title: "Et elektrisk startsignal", takeaway: "Elektrisk aktivitet starter et normalt hjerteslag.", transcript: "Se først hjertet som en helhed. Et normalt hjerteslag begynder med elektrisk aktivitet, som sætter musklen i gang. Følg impulsens vej gennem ledningssystemet." },
  { id: "sinus", title: "Sinusknuden", takeaway: "Sinusknuden starter normalt impulsen.", transcript: "Her, øverst i højre forkammer, ligger sinusknuden. Den starter normalt impulsen." },
  { id: "atria", title: "Gennem forkamrene", takeaway: "Impulsen spreder sig gennem begge forkamre.", transcript: "Impulsen breder sig gennem begge forkamre, atrierne, og udløser deres sammentrækning." },
  { id: "av", title: "En kort forsinkelse", takeaway: "AV-knuden forsinker impulsen kort.", transcript: "Så når den AV-knuden. Her går ledningen kortvarigt langsommere, så forkamrene kan afslutte deres sammentrækning, før hjertekamrene aktiveres. Pausen på tegningen er ikke vist i virkelig tid." },
  { id: "his", title: "His’ bundt", takeaway: "His’ bundt fører impulsen videre mod hjertekamrene.", transcript: "Derefter fortsætter impulsen gennem His’ bundt ned i skillevæggen." },
  { id: "branches", title: "To ledningsgrene", takeaway: "Højre og venstre ledningsgren fordeler impulsen.", transcript: "Bundtet deler sig i en højre og en venstre ledningsgren, én mod hvert hjertekammer." },
  { id: "purkinje", title: "Ud i muskelcellerne", takeaway: "Purkinjefibrene fordeler impulsen til hjertekamrenes muskelceller.", transcript: "Via Purkinjefibrene fordeles impulsen hurtigt til hjertekamrenes muskelceller. Det gør den elektriske aktivering af de to hjertekamre hurtig og koordineret." },
  { id: "contraction", title: "Fra signal til arbejde", takeaway: "Elektrisk aktivering kommer før sammentrækningen.", transcript: "Læg mærke til forskellen: Først aktiveres muskelcellerne elektrisk. Derefter trækker de sig sammen. Den elektriske impuls er signalet; selve sammentrækningen er hjertets mekaniske arbejde." },
];

/** Phrase boundaries only. No estimated timestamps masquerade as an aligned map. */
export const heartNarrationDraft = {
  schemaVersion: 1,
  scriptVersion: NARRATION_SCRIPT_VERSION,
  alignment: "awaiting-approved-audio",
  phrases: [
    ["overview", "Se først hjertet som en helhed."],
    ["overview", "Et normalt hjerteslag begynder med elektrisk aktivitet, som sætter musklen i gang."],
    ["overview", "Følg impulsens vej gennem ledningssystemet."],
    ["overview", "Her, øverst i højre forkammer,"],
    ["sinus", "ligger sinusknuden."],
    ["sinus", "Den starter normalt impulsen."],
    ["atria", "Impulsen breder sig gennem begge forkamre, atrierne,"],
    ["atria", "og udløser deres sammentrækning."],
    ["av", "Så når den AV-knuden."],
    ["av", "Her går ledningen kortvarigt langsommere,"],
    ["av", "så forkamrene kan afslutte deres sammentrækning, før hjertekamrene aktiveres."],
    ["av", "Pausen på tegningen er ikke vist i virkelig tid."],
    ["his", "Derefter fortsætter impulsen gennem His’ bundt ned i skillevæggen."],
    ["branches", "Bundtet deler sig i en højre og en venstre ledningsgren,"],
    ["branches", "én mod hvert hjertekammer."],
    ["purkinje", "Via Purkinjefibrene fordeles impulsen hurtigt til hjertekamrenes muskelceller."],
    ["purkinje", "Det gør den elektriske aktivering af de to hjertekamre hurtig og koordineret."],
    ["contraction", "Læg mærke til forskellen: Først aktiveres muskelcellerne elektrisk."],
    ["contraction", "Derefter trækker de sig sammen."],
    ["contraction", "Den elektriske impuls er signalet;"],
    ["contraction", "selve sammentrækningen er hjertets mekaniske arbejde."],
  ],
} as const;

export const heartNarrationSources = [
  { title: "NHLBI · How the Heart Beats", url: "https://www.nhlbi.nih.gov/health/heart/heart-beats" },
  { title: "OpenStax · Cardiac Muscle and Electrical Activity", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity" },
  { title: "OpenStax · Cardiac Cycle", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle" },
] as const;
