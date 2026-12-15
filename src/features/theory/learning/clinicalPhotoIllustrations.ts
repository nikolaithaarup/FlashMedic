import type { MedicalIllustration } from "./illustrations";

/**
 * Unaltered, uncropped published originals. Visible findings support observation,
 * not an image-only diagnosis or burn-depth grade. No scored image targets.
 * Provenance, file hashes and clinical caption sources: THEORY_CLINICAL_PHOTOS.md.
 */
export const clinicalPhotoIllustrations = {
  "clinical-burn-blister": {
    id: "clinical-burn-blister", title: "En blære ved håndleddet",
    image: require("../../../../assets/theory/clinical-burn-blister.jpg"),
    width: 1808, height: 1228, assessmentUse: "exploration-only",
    alt: "Nærbillede af en hånd og et håndled med en stor, spændt, gullig blære og rødme langs kanten. Fotoet viser hudens overflade; smerte, følesans og skadens dybde kan ikke aflæses sikkert.",
    attribution: {
      creator: "Nalimilan", title: "Blister2.jpg",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Blister2.jpg",
      license: "Public domain",
      licenseUrl: "https://commons.wikimedia.org/wiki/File:Blister2.jpg#Licensing",
      changes: "Fotografen har frigivet ophavsretten (PD-self). Originalfilen er uændret og ubeskåret. Dansk titel og alttekst er tilføjet i FlashMedic.",
    },
    regions: [],
  },
  "clinical-leg-redness": {
    id: "clinical-leg-redness", title: "Rødme på et ben",
    image: require("../../../../assets/theory/clinical-leg-redness.jpg"),
    width: 1632, height: 1224, assessmentUse: "exploration-only",
    alt: "Foto af begge ben. Benet til højre i billedet har et udbredt rødt hudområde. Fotoet kan ikke vise varme, ømhed eller almen tilstand og kan ikke alene afgøre årsagen til rødmen.",
    attribution: {
      creator: "RafaelLopez at the English-language Wikipedia", title: "Cellulitis1.jpg",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Cellulitis1.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      changes: "Den publicerede originalfil er uændret og ubeskåret. Dansk titel og alttekst er tilføjet i FlashMedic.",
    },
    regions: [],
  },
} satisfies Record<string, MedicalIllustration>;

export type ClinicalPhotoIllustrationId = keyof typeof clinicalPhotoIllustrations;

export const clinicalPhotoIllustrationIntegrity = {
  "clinical-burn-blister": { sha256: "bc24062cea26008bab9412a10a85f2842fb97f6ecd73da42e07c119cd5ec1670", width: 1808, height: 1228, bytes: 294108 },
  "clinical-leg-redness": { sha256: "ae006dcd0297c8a9c773c2705ec88d335094fc4cdc79e91450dfb84393e93cff", width: 1632, height: 1224, bytes: 289820 },
} as const;
