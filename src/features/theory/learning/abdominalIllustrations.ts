import type { MedicalIllustration } from "./illustrations";

/** Individually licensed 2013 original; not an image from the current book edition. */
export const abdominalIllustrations = {
  "gi-peritoneum": {
    id: "gi-peritoneum", title: "Bugvæggens og organernes bughinde",
    image: require("../../../../assets/theory/peritoneum-openstax-2013.jpg"),
    width: 826, height: 589, assessmentUse: "exploration-only",
    alt: "Skematisk tværsnit gennem bughulen. To tynde bughindeflader og rummet mellem dem er fremhævet omkring bugvæg og organer. Originalen har engelske labels. Organerne er samlet for at forklare bughinden; tegningen viser ikke et præcist anatomisk snitniveau.",
    attribution: {
      creator: "OpenStax College", title: "2403 The PeritoneumN · Anatomy & Physiology (2013)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:2403_The_PeritoneumN.jpg",
      license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      changes: "Originalfilen fra 2013 er uændret og ubeskåret. Danske markeringer, alttekst og forklaringer er tilføjet i FlashMedic.",
    },
    regions: [
      { id: "parietal", label: "Parietale bughinde", x: 63, y: 82, description: "Den ydre membran langs bugvæggens inderside nederst til højre.", detail: "Den parietale bughinde beklæder bugvæggen. Irritation her kan give skarpere, mere lokaliserbar smerte, som forværres ved bevægelse." },
      { id: "visceral", label: "Viscerale bughinde", x: 34.5, y: 81, description: "Membranen på organets overflade nederst til venstre, inden for rummet mellem fladerne.", detail: "Den viscerale bughinde følger organoverfladen. Viscerale smertesignaler fra bugorganerne er ofte mere diffuse end smerte fra bugvæggens bughinde." },
      { id: "cavity", label: "Peritonealhulen", x: 49.3, y: 84, description: "Det smalle fremhævede mellemrum ved den nederste midterste labelstreg.", detail: "Mellem bughindefladerne er normalt kun lidt væske, så de kan glide mod hinanden. Figuren overdriver afstanden for at gøre sammenhængen synlig." },
    ],
  },
} satisfies Record<string, MedicalIllustration>;

export type AbdominalIllustrationId = keyof typeof abdominalIllustrations;
export const abdominalIllustrationIntegrity = {
  "gi-peritoneum": { sha256: "465731f09d40e2bf5ad8db4cdd1fbd47a95f70a41811152d907194b9bcba1d22", width: 826, height: 589, bytes: 299303 },
} as const;
