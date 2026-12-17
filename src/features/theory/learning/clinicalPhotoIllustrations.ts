import type { MedicalIllustration } from "./illustrations";

/**
 * Source-traceable photographs and microscopy. Visible findings support observation,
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
  "microbe-staphylococci": {
    id: "microbe-staphylococci", title: "Gule stafylokokker på en hvid blodcelle",
    image: require("../../../../assets/theory/microbe-staphylococci.jpg"),
    width: 299, height: 199, assessmentUse: "exploration-only",
    alt: "To gule, runde bakterier mellem de blå udløbere på en hvid blodcelle. Farverne er tilføjet ved billedbehandling; de er ikke cellernes naturlige farver.",
    attribution: { creator: "NIAID / NIH", title: "Staphylococcus aureus Bacteria.jpg", sourceUrl: "https://commons.wikimedia.org/wiki/File:Staphylococcus_aureus_Bacteria.jpg", license: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/File:Staphylococcus_aureus_Bacteria.jpg#Licensing", changes: "Originalfilen er uændret og ubeskåret. Dansk titel og alttekst er tilføjet." },
    regions: [],
  },
  "microbe-influenza": {
    id: "microbe-influenza", title: "Influenzavirus A i elektronmikroskop",
    image: require("../../../../assets/theory/microbe-influenza.jpg"),
    width: 642, height: 500, assessmentUse: "exploration-only",
    alt: "Gråtonet transmissionselektronmikroskopi med runde og aflange viruspartikler. Billedet viser ikke virussets størrelse i forhold til bakteriefotoet, da forstørrelsen er forskellig.",
    attribution: { creator: "CDC / Dr. Erskine Palmer", title: "Influenza A virus - early passage TEM PHIL 279 lores.jpg", sourceUrl: "https://commons.wikimedia.org/wiki/File:Influenza_A_virus_-_early_passage_TEM_PHIL_279_lores.jpg", license: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/File:Influenza_A_virus_-_early_passage_TEM_PHIL_279_lores.jpg#Licensing", changes: "Originalfilen er uændret og ubeskåret. Dansk titel og alttekst er tilføjet." },
    regions: [],
  },
  "microbe-candida": {
    id: "microbe-candida", title: "Candida: gærceller og pseudohyfer",
    image: require("../../../../assets/theory/microbe-candida.jpg"),
    width: 700, height: 460, assessmentUse: "exploration-only",
    alt: "Lysmikroskopi af Candida albicans fra opspyt. Runde til ovale gærceller og kæder af aflange celler (pseudohyfer). Fundet i prøven er ikke alene bevis for aktiv infektion.",
    attribution: { creator: "CDC", title: "Candida albicans 1964.jpg", sourceUrl: "https://commons.wikimedia.org/wiki/File:Candida_albicans_1964.jpg", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", changes: "Originalfilen er uændret og ubeskåret. Dansk titel og alttekst er tilføjet." },
    regions: [],
  },
  "microbe-phagocytosis": {
    id: "microbe-phagocytosis", title: "En hvid blodcelle møder MRSA",
    image: require("../../../../assets/theory/microbe-phagocytosis.jpg"),
    width: 1051, height: 1100, assessmentUse: "exploration-only",
    alt: "Farvelagt scanningselektronmikroskopi, hvor en hvid blodcelle optager runde, resistente stafylokokbakterier. Billedet viser samspillet mellem fagocyt og bakterier, ikke resistensens molekylære mekanisme.",
    attribution: { creator: "NIAID / NIH", title: "White blood cell with MRSA.jpg", sourceUrl: "https://commons.wikimedia.org/wiki/File:White_blood_cell_with_MRSA.jpg", license: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/File:White_blood_cell_with_MRSA.jpg#Licensing", changes: "Originalens farvelægning er bevaret. Billedet er nedskaleret til 1051×1100 og JPEG-genkodet, ikke beskåret. Dansk titel og alttekst er tilføjet." },
    regions: [],
  },
} satisfies Record<string, MedicalIllustration>;

export type ClinicalPhotoIllustrationId = keyof typeof clinicalPhotoIllustrations;

export const clinicalPhotoIllustrationIntegrity = {
  "clinical-burn-blister": { sha256: "bc24062cea26008bab9412a10a85f2842fb97f6ecd73da42e07c119cd5ec1670", width: 1808, height: 1228, bytes: 294108 },
  "clinical-leg-redness": { sha256: "ae006dcd0297c8a9c773c2705ec88d335094fc4cdc79e91450dfb84393e93cff", width: 1632, height: 1224, bytes: 289820 },
  "microbe-staphylococci": { sha256: "3976cf8b58cf4b9674535d737acbff578735270fae140f7f0b4a742fcd06e603", width: 299, height: 199, bytes: 34938 },
  "microbe-influenza": { sha256: "29a198cd7d31a9679c632be3d4cb0c40f9c4e47854be6cd05c8c789d344a3c4d", width: 642, height: 500, bytes: 97901 },
  "microbe-candida": { sha256: "47e812f21b4c376076d1fa730f65b96f7b69793da91793a50af5db9e65ea612c", width: 700, height: 460, bytes: 65613 },
  "microbe-phagocytosis": { sha256: "66ae14a8de1fd499c3579e5fb98f2a73b6de24fa8065ad70211eb86b230af487", width: 1051, height: 1100, bytes: 218852 },
} as const;
