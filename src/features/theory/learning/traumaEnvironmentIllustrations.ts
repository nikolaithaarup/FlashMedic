import type { MedicalIllustration } from "./illustrations";

const credit = (title: string) => ({
  creator: "FlashMedic · original undervisningsgrafik",
  title,
  sourceUrl: "https://github.com/nikolaithaarup/FlashMedic/blob/main/scripts/buildTheoryTraumaEnvironmentFigures.py",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  changes: "Original principskitse tegnet programmatisk til FlashMedic. Ingen patientdata eller gengivet forlagsillustration. Faglige kilder og begrænsninger er dokumenteret i THEORY_TRAUMA_ENVIRONMENT_ILLUSTRATIONS.md.",
});

/**
 * Original qualitative schematics, not photographs or patient measurements.
 * All baked labels are accessible in alt text and therefore exploration-only.
 * No anatomical hit targets: broad conceptual shapes are not anatomical regions.
 */
export const traumaEnvironmentIllustrations = {
  "trauma-energy-graph": {
    id: "trauma-energy-graph", title: "Hastighed og bevægelsesenergi",
    image: require("../../../../assets/theory/trauma-energy-graph.png"),
    width: 1000, height: 600, assessmentUse: "exploration-only",
    alt: "Søjlediagram for samme masse: hastighed v giver relativ energi 1, hastighed 2v giver 4 og hastighed 3v giver 9. Søjlernes højder følger præcist forholdet 1 til 4 til 9. Det er bevægelsesenergi, ikke en beregnet skadesrisiko, en kraft eller en forudsigelse om en patients skader.",
    attribution: credit("Bevægelsesenergi ved samme masse"), regions: [],
  },
  "trauma-bleeding-flow": {
    id: "trauma-bleeding-flow", title: "Blodtab, fyldning og slagvolumen",
    image: require("../../../../assets/theory/trauma-bleeding-flow.png"),
    width: 1000, height: 600, assessmentUse: "exploration-only",
    alt: "Tre felter med pile ned gennem figuren: blodvolumen falder, ventriklernes fyldning kan falde, og slagvolumen kan falde. Modellen forenkler forbindelsen gennem venøst tilbageløb. Den viser ingen måleværdier, tidsfrister eller kompensation med puls og karregulering.",
    attribution: credit("Kvalitativ model af blodtab og fyldning"), regions: [],
  },
  "trauma-pleural-comparison": {
    id: "trauma-pleural-comparison", title: "Luft og blod i pleurarummet",
    image: require("../../../../assets/theory/trauma-pleural-comparison.png"),
    width: 1000, height: 600, assessmentUse: "exploration-only",
    alt: "To adskilte principskitser, ikke et samlet tværsnit af en brystkasse. Til venstre fylder luft uden om et mindre felt med lungevæv. Til højre er blod samlet under lungevævet. Det lyse område i højre skitse angiver ingen målt luftansamling. Rum, former og væskeniveau er stærkt forenklede; billedet viser hverken trykpneumothorax, patientens side eller et indstikssted.",
    attribution: credit("Pleurarummet: to kvalitative skitsemodeller"), regions: [],
  },
  "environment-heat-balance": {
    id: "environment-heat-balance", title: "Kroppens varmebalance",
    image: require("../../../../assets/theory/environment-heat-balance.png"),
    width: 1000, height: 600, assessmentUse: "exploration-only",
    alt: "Balancefigur med produktion og optag af varme på den ene side og varmeafgivelse på den anden. Overskud af varme kan gøre kroppen varmere; underskud kan gøre den koldere. Figuren viser et princip, ikke faktisk varmeproduktion, en temperaturgrænse eller en bestemt patients udvikling.",
    attribution: credit("Produktion, optag og afgivelse af varme"), regions: [],
  },
  "environment-drowning-flow": {
    id: "environment-drowning-flow", title: "Respiration og iltmangel ved drukning",
    image: require("../../../../assets/theory/environment-drowning-flow.png"),
    width: 1000, height: 600, assessmentUse: "exploration-only",
    alt: "Tre felter med pile: respirationen svigter, blodets iltning kan falde, og organernes ilttilførsel kan blive utilstrækkelig. Det er et muligt forløb, som hjælp kan afbryde. Skitsen angiver ikke en varighed, prognose eller komplet genoplivningsalgoritme.",
    attribution: credit("Muligt respiratorisk forløb ved drukning"), regions: [],
  },
  "environment-crush-flow": {
    id: "environment-crush-flow", title: "Muskelskade kan påvirke hjerte og nyrer",
    image: require("../../../../assets/theory/environment-crush-flow.png"),
    width: 1000, height: 600, assessmentUse: "exploration-only",
    alt: "Et felt med muskelcelleskade forgrener sig. Den ene vej viser frigivelse af kalium og mulig risiko for hjerterytmeforstyrrelse. Den anden viser frigivelse af myoglobin og muligt bidrag til nyreskade. Væskeforskydning, perfusion og øvrige mekanismer er udeladt. Pilene betyder mulige sammenhænge, ikke sikker skade hos enhver patient.",
    attribution: credit("Kalium og myoglobin efter muskelcelleskade"), regions: [],
  },
} satisfies Record<string, MedicalIllustration>;

export type TraumaEnvironmentIllustrationId = keyof typeof traumaEnvironmentIllustrations;

export const traumaEnvironmentIllustrationIntegrity = {
  "trauma-energy-graph": { sha256: "0272bb67b9ec19d2d0b25e2fda8fde61c64627b805d133b3f2925cb14540b657", width: 1000, height: 600, bytes: 18447 },
  "trauma-bleeding-flow": { sha256: "e1bbd3325977087a6796cce184d3f4e794a7f27d01f9ef881233020d400e1a71", width: 1000, height: 600, bytes: 24015 },
  "trauma-pleural-comparison": { sha256: "2dcfd6795b50edcc67bffcda3f2acfcb11f93976bb0cb8cfa49f4f5c28832c1b", width: 1000, height: 600, bytes: 25341 },
  "environment-heat-balance": { sha256: "05788da541e2591090488767e44d323428f139f5f4f0d8c2356810ee460cf831", width: 1000, height: 600, bytes: 32614 },
  "environment-drowning-flow": { sha256: "ce02d3caf5ca93cf0381bbce52d72145aa779518f46d28747e7c54c99a626f12", width: 1000, height: 600, bytes: 26136 },
  "environment-crush-flow": { sha256: "2fb189cb03410ce30858a511bbd81ed93eeb4c0d12917ba120541bc528e25060", width: 1000, height: 600, bytes: 31619 },
} as const;
