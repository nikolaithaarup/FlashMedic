import type { LearningTopic, Source } from "./types";

const checked = "2026-12-17";
const curriculum: Source = { id: "operations-unord-beredskabet3", title: "U/NORD · Lokal undervisningsplan for ambulancebehandler, august 2024, s. 48 og 60", url: "https://unord.dk/files/media/document/LUP%20Ambulancebehandler%20af%2001.08.2024%20vers%201.0.pdf", scope: "professional", checked };
const cooperation: Source = { id: "operations-brs-coordination", title: "Beredskabsstyrelsen · Indsatsledelse og indsatstaktik: aktørernes roller", url: "https://www.brs.dk/da/redningsberedskab-myndighed/dimensionering-og-indsats/Indsatsledelse-og-taktik/", scope: "national", checked };
const investigation: Source = { id: "operations-refil-spor", title: "Beredskabsstyrelsen · REFIL, oktober 2023, afsnit 4.8.2–4.8.3 (s. 60–62)", url: "https://www.brs.dk/globalassets/brs---beredskabsstyrelsen/dokumenter/indsats---retningslinjer-o.l/2023/-retningslinjer-for-indsatsledelse-.pdf", scope: "national", checked };
const police: Source = { id: "operations-police-role", title: "Politiet · Politiets brug af personoplysninger (kerneopgaver)", url: "https://politi.dk/om-politiet/om-hjemmesiden/politiets-brug-af-personoplysninger", scope: "national", checked };

export const preparednessPolice: LearningTopic = {
  id: "operations-police-cooperation", title: "Taktisk medicin: faglige rammer og samarbejde med politiet",
  objective: "Skeln mellem klinisk ansvar, politiets efterforskningsopgave og de særlige uddannelseskrav. Forklar hvordan livreddende hjælp og sporbevaring kan forenes på et overordnet niveau.",
  level: "Elev", minutes: 5, legacyLessonIds: ["scene-safety", "triage-and-radio"],
  prerequisites: ["operations-scene-safety", "operations-cooperation"],
  steps: [
    {
      id: "operations-police-roles", title: "Sammen om hændelsen, med forskellige opgaver",
      body: ["Politiet koordinerer den samlede indsats i samarbejde med de øvrige indsatsledere og har ansvaret for eventuel strafferetlig efterforskning. Redningsberedskabet har ansvar for den tekniske indsats; sundhedsberedskabets opgave er sundhedsfaglig.", "Ambulancens kliniske ansvar bliver ikke til en efterforskningsopgave, fordi politiet er til stede."],
      illustration: { id: "operations-police", caption: "Dansk politibil. De tre beredskaber har hver deres faglige opgaver; samarbejdet binder dem sammen." },
      sourceIds: [cooperation.id, investigation.id, police.id],
    },
    {
      id: "operations-police-training", title: "Taktisk medicin kræver særskilt uddannelse",
      body: ["Taktisk medicin omhandler sundhedsfaglig indsats under særlige sikkerhedsmæssige vilkår. U/NORDs Beredskabet 3 omfatter begrebet, uddannelseskrav og samarbejde med andre aktører.", "Afklar altid hvilke godkendte uddannelser, kompetencer og lokale instrukser der gælder for din funktion. Et teoriforløb erstatter ikke praktisk uddannelse, instruktion eller godkendelse."],
      illustration: { id: "operations-triage", caption: "En udenlandsk beredskabsøvelse med simuleret patient. Fotoet illustrerer behovet for fælles øvelse, ikke dansk taktisk uddannelse eller en godkendt procedure." },
      sourceIds: [curriculum.id, cooperation.id],
    },
    {
      id: "operations-police-care", title: "Patienten har brug for behandling, ikke efterforskning",
      body: ["Livreddende indsats har forrang. Samarbejde om at undgå unødvendige ændringer af et muligt gerningssted må ikke forsinke nødvendig livreddende hjælp.", "Politiet vurderer behovet for strafferetlig efterforskning og foretager de relevante undersøgelser. Ambulancepersonalet skal ikke selv overtage politiets opgave."],
      illustration: { id: "operation-ambulance", caption: "Ambulancepersonalets opgave er klinisk vurdering og hjælp inden for kompetencerne. Afgrænsningen af politiets opgave sker i samarbejde." },
      sourceIds: [investigation.id, cooperation.id],
    },
    {
      id: "operations-police-information", title: "Skeln mellem fund og antagelser",
      body: ["Gør det tydeligt, om en oplysning stammer fra din egen observation, patientens udsagn eller en anden person. Journalfør relevante sundhedsfaglige oplysninger og handlinger.", "Videregivelse til politiet følger de gældende regler om tavshedspligt; et ønske om oplysninger er ikke i sig selv samtykke eller en ubegrænset hjemmel."],
      illustration: { id: "law-source-confidential", caption: "Sundhedslovens § 40, stk. 1 (LBK 896/2026). Læs emnet om tavshedspligt for reglerne om videregivelse." },
      sourceIds: [investigation.id, police.id, "law-health-2026"],
    },
    {
      id: "operations-police-check", title: "Hvem har ansvaret?",
      body: [], sourceIds: [investigation.id, cooperation.id],
      check: { id: "theory-ops-police-duty", kind: "choice", prompt: "En akut syg patient befinder sig på et sted, politiet skal undersøge. Hvilket overordnet princip gælder?", options: [{ id: "care", text: "Nødvendig livreddende hjælp har forrang; politiet håndterer efterforskningen" }, { id: "wait", text: "Vent med livreddende hjælp, indtil efterforskningen er afsluttet" }, { id: "investigate", text: "Ambulancepersonalet overtager efterforskningen" }], correct: "care", explanation: "Sundhedsfaglig hjælp og politiets efterforskning har forskellige formål. Nødvendig livreddende indsats må ikke afvente politiets undersøgelser.", concept: "Livreddende hjælp og politiets rolle", revisitStepId: "operations-police-care", sourceIds: [investigation.id, cooperation.id] },
    },
  ],
  assessment: [
    { id: "theory-ops-police-match", kind: "match", prompt: "Par aktøren med den overordnede faglige opgave.", left: [{ id: "police", text: "Politi" }, { id: "rescue", text: "Redningsberedskab" }, { id: "health", text: "Sundhedsberedskab" }], right: [{ id: "clinical", text: "Sundhedsfaglig vurdering og indsats" }, { id: "investigation", text: "Eventuel strafferetlig efterforskning" }, { id: "technical", text: "Teknisk redningsindsats" }], correct: { police: "investigation", rescue: "technical", health: "clinical" }, explanation: "Fagligt ansvar er fordelt, mens opgaver og prioriteringer afstemmes mellem indsatslederne.", concept: "Tværfagligt ansvar", revisitStepId: "operations-police-roles", sourceIds: [cooperation.id, investigation.id] },
    { id: "theory-ops-police-training", kind: "multi", prompt: "Hvilke to forhold skal du afklare om en særlig sundhedsfaglig funktion, inden du kan varetage den?", options: [{ id: "competence", text: "Hvilken godkendt uddannelse og kompetence funktionen kræver" }, { id: "local", text: "Hvilke aktuelle lokale instrukser og ansvarsrammer der gælder" }, { id: "reading", text: "Om du har bestået en almindelig quiz om beredskab" }, { id: "assumption", text: "Om andre på holdet tidligere har udført funktionen" }], correct: ["competence", "local"], explanation: "Beredskabet 3 giver et læringsgrundlag; konkret funktionsgodkendelse og lokale instrukser skal afklares særskilt. En quiz udvider ikke beføjelsen.", concept: "Godkendt kompetence og lokal instruks", revisitStepId: "operations-police-training", sourceIds: [curriculum.id, cooperation.id] },
    { id: "theory-ops-police-confidential", kind: "choice", prompt: "Politiet beder en ambulancebehandler om patientens fulde journal. Hvilket princip skal afklares først?", options: [{ id: "basis", text: "Det konkrete retlige grundlag og hvilke oplysninger der eventuelt må videregives" }, { id: "all", text: "Politiets tilstedeværelse giver automatisk adgang til alle helbredsoplysninger" }, { id: "none", text: "Ingen oplysninger må under nogen omstændigheder videregives" }], correct: "basis", explanation: "Tavshedspligt er udgangspunktet; eventuelle undtagelser og omfang skal vurderes konkret efter gældende regler. Kontakt relevant faglig ansvarlig ved tvivl.", concept: "Fortrolighed og myndighedssamarbejde", revisitStepId: "operations-police-information", sourceIds: ["law-health-2026", police.id] },
    { id: "theory-ops-police-oral", kind: "oral", prompt: "Forklar til en medelev, hvordan patientens behov, politiets rolle og kravet om særskilt uddannelse hænger sammen.", points: ["Livreddende hjælp har forrang; adskil sundhedsfagligt ansvar fra politiets efterforskning.", "Forklar egne kompetencegrænser og behovet for godkendt uddannelse og aktuelle instrukser.", "Beskriv fund neutralt og respekter reglerne om videregivelse."], explanation: "Et fælles formål ændrer ikke faggrænser eller retlige krav. Emnet forbereder en samtale og kan ikke erstatte undervisning, øvelser eller godkendelse.", concept: "Faggrænser og ansvar", revisitStepId: "operations-police-roles", sourceIds: [curriculum.id, investigation.id, cooperation.id, "law-health-2026"] },
  ],
  sources: [curriculum, cooperation, investigation, police, { id: "law-health-2026", title: "Retsinformation · Sundhedsloven, LBK 896/2026, §§ 15–21 og 40–43", url: "https://www.retsinformation.dk/eli/lta/2026/896", scope: "law", checked: "2026-12-14" }],
  review: { status: "independent-review-required", notes: ["Forberedende emne om rollefordeling, kompetencegrænser og samarbejde; ingen operative faser, taktiske procedurer, udstyrsinstrukser eller algoritmer. Aktuelle uddannelseskrav og praktisk kompetence skal verificeres hos skole og præhospital arbejdsgiver. Juridisk review af konkret videregivelse og samarbejde med politiet udestår."] },
};
