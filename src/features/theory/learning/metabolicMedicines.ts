import type { Mechanism } from "./mechanismModels";
import type { LearningTopic, Source } from "./types";
import type { Scene } from "./visuals/types";

function source(key: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source {
  return { id: "pharm-metabolic-" + key, title, url, scope, checked: "2026-12-21" };
}

const S = {
  acute: source("acute", "Lægehåndbogen · Hypoglykæmi, akut behandling", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/endokrinologi/hypoglykaemi-akut-behandling/"),
  gliclazide: source("gliclazide", "DLI Medicin · Gliclazid og risiko for hypoglykæmi", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6078"),
  abcde: source("abcde", "Resuscitation Council UK · ABCDE og revurdering", "https://www.resus.org.uk/library/abcde-approach"),
  swallow: source("swallow", "Resuscitation Council UK · Sikker synkning og ny måling ved hypoglykæmi", "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"),
  gut: source("gut", "NCBI Bookshelf · Optagelse af glukose i tyndtarmen", "https://www.ncbi.nlm.nih.gov/books/NBK532263/", "physiology"),
  rescue: source("rescue", "EMA · Glukagon, leverens glykogen og bivirkninger, pkt. 4.4, 4.8 og 5.1", "https://www.ema.europa.eu/en/documents/product-information/baqsimi-epar-product-information_en.pdf"),
  tissue: source("tissue", "NHS · Tegn på ekstravasation ved intravenøs behandling", "https://www.ashfordstpeters.nhs.uk/leaflets/3736-intravenous-therapy-leaflet-adult-extravasation"),
  wernicke: source("wernicke", "Lægehåndbogen · Wernicke-Korsakoff syndrom", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/alkoholrelaterede-sygdomme/wernicke-korsakoff-syndrom/"),
  triad: source("triad", "DHSC · Wernickes encefalopati og ufuldstændig triade, afsnit 20.2.2", "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/20-people-with-alcohol-related-brain-damage"),
  vitamin: source("vitamin", "NIH · Thiamin, optagelse og omsætning", "https://ods.od.nih.gov/factsheets/Thiamin-HealthProfessional/", "physiology"),
  energy: source("energy", "Wernickes encefalopati · Thiamin og nervecellernes energistofskifte", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7780320/", "physiology"),
  injection: source("injection", "DLI Medicin · Thiamin, vitamin B₁", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5731"),
  urgency: source("urgency", "Schabelman og Kuo · Glukose og thiamin ved akut hypoglykæmi, litteraturgennemgang", "https://pubmed.ncbi.nlm.nih.gov/22104258/"),
  nnbv: {...source("nnbv", "National Neurologisk Behandlingsvejledning · Bevidstløshed, modtagelse og primær udredning", "https://nnbv.dk/bevisdtloshed-modtagelse-og-prim%C3%A6r-udredning/"), checked:"2026-12-29"},
  consciousness: {...source("consciousness", "Lægehåndbogen · Bevidsthedspåvirkning", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/symptomer-og-tegn/bevidsthedspaavirkning/"), checked:"2026-12-29"},
};

export const metabolicModels = {
  "glucose-rescue": {
    title: "Hvor kommer glukosen fra?",
    task: "Sammenlign de to veje til blodet.",
    note: "Markeringerne viser organer. Størrelsen af leverens lager kan ikke ses på tegningen.",
    frames: [
      {
        label: "Druesukker", takeaway: "Druesukker gennem munden kræver, at patienten er vågen og kan synke sikkert.",
        description: "De centrale tyndtarmsslynger i fordøjelseskanalen.",
        visual: { kind: "art", id: "gi-digestive", caption: "Glukose optages gennem tarmvæggen.", focus: { x: 48, y: 80, radius: 16, label: "Tyndtarm" } },
      },
      {
        label: "Glukagon", takeaway: "Hormonet får leveren til at nedbryde glykogen og frigive glukose.",
        description: "Levervæv over den grønne galdeblære.",
        visual: { kind: "art", id: "gi-liver", caption: "Effekten kræver et lager af glykogen.", focus: { x: 31, y: 27, radius: 15, label: "Lever" } },
      },
    ],
  },
  "thiamin-energy": {
    title: "Når nerveceller mangler thiamin",
    task: "Skift fra en enkelt nervecelle til hjernen.",
    note: "Markeringerne viser normal anatomi. En vitaminmangel kan ikke ses på figuren.",
    frames: [
      {
        label: "Nervecelle", takeaway: "Enzymer i mitokondrierne bruger den aktive form af thiamin.",
        description: "Et lilla mitokondrie med indre folder under nervecellens kerne.",
        visual: { kind: "art", id: "neuro-neuron", caption: "Her danner cellen ATP.", focus: { x: 53.6, y: 38.4, radius: 5.2, label: "Mitokondrie" } },
      },
      {
        label: "Hjerne", takeaway: "Svær mangel kan skade flere områder i hjernen, blandt andet thalamus.",
        description: "Thalamus ses som et rødt, ovalt område midt i hjernesnittet.",
        visual: { kind: "art", id: "neuro-brain-sagittal", caption: "Et af de sårbare områder.", focus: { x: 52, y: 45, radius: 8, label: "Thalamus" } },
      },
    ],
  },
} as const satisfies Record<string, Mechanism>;

const glucose: LearningTopic = {
  id: "pharm-glucose-glucagon", title: "Glukose og glukagon i ambulancen",
  objective: "Forklar, hvorfor glukagon kan svigte, og vurdér både blodsukker og bevidsthed efter behandling.",
  level: "Elev", minutes: 7, legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-drug-groups"],
  steps: [
    {
      id: "pharm-glucose-swallow", title: "Kan patienten synke sikkert?",
      body: ["En patient med diabetes er svær at vække. Blodsukkeret er lavt. En pårørende står klar med et glas juice. Giv intet gennem munden, før patienten er vågen og kan synke sikkert. Juicen kan ende i luftvejene.",
        "Vurdér og behandl efter ABCDE. Svær hypoglykæmi kræver straks behandling efter lokal instruks. Mulighederne omfatter glukose i en vene eller glukagon i en muskel."],
      illustration: { id: "resp-airways", focus: ["pharynx", "larynx"], caption: "Find svælget og strubehovedet. Indgangen til luftvejen skal beskyttes under synkning." },
      terms: [{ term: "Aspiration", definition: "Når fx væske, mad eller opkast trænger ned i luftvejene." }],
      sourceIds: [S.acute.id, S.abcde.id, S.swallow.id],
    },
    {
      id: "pharm-glucose-stores", title: "Hvornår kan glukagon svigte?",
      body: ["Glukose tilfører sukker udefra. Glukagon er et hormon, der aktiverer receptorer på levercellerne.",
        "Efter langvarig faste kan der være så lidt glykogen tilbage, at glukagon næsten ingen effekt har. Spørg, hvornår patienten sidst har spist."],
      diagram: { kind: "comparison", mechanism: "glucose-rescue", title: "Tilførsel eller frigivelse", items: [
        { label: "Druesukker", detail: "Tilfører glukose via tarmen ved sikker synkning" },
        { label: "Glukagon", detail: "Får leveren til at frigive glukose fra glykogen" },
      ] },
      terms: [{ term: "Glykogen", definition: "Et lager af sammenkædede glukoseenheder. Leveren kan nedbryde det og frigive glukose til blodet." }],
      sourceIds: [S.acute.id, S.gut.id, S.rescue.id, S.swallow.id],
    },
    {
      id: "pharm-glucose-check", title: "Stadig svær at vække", body: [], sourceIds: [S.rescue.id, S.swallow.id],
      check: {
        id: "theory-pharm-glucose-fast", kind: "choice", prompt: "Blodsukkeret er stadig lavt efter glukagon. Hvad kan svække virkningen?",
        options: [{ id: "gut", text: "Patienten har nedsat synkeevne" }, { id: "fast", text: "Patienten har fastet i flere døgn" }, { id: "sleep", text: "Patienten sov ved indgiften" }],
        correct: "fast", explanation: "Efter lang faste kan leveren mangle glykogen. Vedvarende hypoglykæmi kræver straks behandling efter instruks. Glukose i en vene virker uafhængigt af lageret.",
        concept: "Glukagon og faste", revisitStepId: "pharm-glucose-stores", sourceIds: [S.rescue.id, S.acute.id],
      },
    },
    {
      id: "pharm-glucose-vein", title: "Når glukose gives i en vene",
      body: ["Intravenøs glukose kommer direkte ind i blodbanen og virker uafhængigt af leverens glykogenlager.",
        "Hold øje med indstiksstedet. Smerte eller hævelse kan betyde, at væsken løber ud i vævet. Koncentreret glukose kan give vævsskade. Stop indgiften gennem den mistænkte adgang og følg lokal instruks."],
      terms: [{ term: "Ekstravasation", definition: "Væske eller medicin løber fra en vene ud i det omgivende væv." }],
      sourceIds: [S.acute.id, S.tissue.id, S.rescue.id],
    },
    {
      id: "pharm-glucose-response", title: "Blodsukkeret stiger. Vågner patienten?",
      body: ["Glukagon kan give kvalme og opkast. Beskyt luftvejen. Mål blodsukkeret igen og revurdér bevidstheden. Er patienten fortsat svær at vække trods normalt blodsukker? Gentag ABCDE, søg andre årsager og sørg for akut vurdering på sygehus.",
        "Blodsukkeret kan falde igen. Når patienten er vågen og kan synke sikkert, kan kulhydrater efter glukagon hjælpe med at genopbygge leverens lager. Spørg til diabetesmedicinen. Hypoglykæmi på grund af et sulfonylurinstof som gliclazid kan vare længe og kræver indlæggelse, selv ved kortvarig bedring."],
      terms: [{ term: "Sulfonylurinstoffer", definition: "Diabetestabletter, der får bugspytkirtlen til at frigive mere insulin. Gliclazid er et eksempel." }],
      sourceIds: [S.abcde.id, S.acute.id, S.gliclazide.id, S.swallow.id, S.rescue.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-glucose-organ", kind: "anatomy", prompt: "Hvor skal der være glykogen, for at glukagon kan hæve blodsukkeret effektivt?",
      illustration: "gi-digestive", regions: ["stomach", "liver", "small-intestine"], correct: "liver",
      explanation: "Glukagon får leveren til at nedbryde glykogen. Dermed kan leveren frigive glukose til blodet.",
      concept: "Glukagons målorgan", revisitStepId: "pharm-glucose-stores", sourceIds: [S.rescue.id],
    },
    {
      id: "theory-pharm-glucose-swelling", kind: "choice", prompt: "Der opstår hævelse omkring venekateteret under indgift af glukose. Hvad gør du først?",
      options: [{ id: "slow", text: "Sæt hastigheden ned" }, { id: "finish", text: "Giv resten og kontrollér huden bagefter" }, { id: "stop", text: "Stop indgiften gennem den adgang" }],
      correct: "stop", explanation: "Hævelse kan skyldes ekstravasation. Beskyt vævet og håndtér fortsat hypoglykæmi efter instruks.",
      concept: "Mistanke om ekstravasation", revisitStepId: "pharm-glucose-vein", sourceIds: [S.acute.id, S.tissue.id],
    },
    {
      id: "theory-pharm-glucose-vomit", kind: "multi", prompt: "Efter glukagon kaster en sløv patient op. Vælg to sikre handlinger.",
      options: [{ id: "juice", text: "Tilbyd små slurke juice nu" }, { id: "airway", text: "Vurdér og beskyt luftvejen straks" }, { id: "recheck", text: "Følg op på blodsukker og bevidsthed" }, { id: "defer", text: "Vent med ABCDE til kvalmen er væk" }],
      correct: ["airway", "recheck"], explanation: "Opkast kan true luftvejen. Den kliniske tilstand og en ny måling viser, hvordan patienten reagerer.",
      concept: "Opkast og revurdering", revisitStepId: "pharm-glucose-response", sourceIds: [S.abcde.id, S.rescue.id, S.swallow.id],
    },
    {
      id: "theory-pharm-glucose-oral", kind: "oral", prompt: "Blodsukkeret er normalt efter behandling. Patienten er stadig svær at vække. Overlevér kort til din makker.",
      points: ["Beskriv blodsukkeret og kontakten før og efter behandlingen.", "Gentag ABCDE og vurder andre mulige årsager til den nedsatte bevidsthed.", "Meld behovet for akut vurdering på sygehus."],
      explanation: "Patienten skal fortsat vurderes akut, selv om blodsukkeret er rettet.",
      concept: "Manglende klinisk bedring", revisitStepId: "pharm-glucose-response", sourceIds: [S.abcde.id, S.acute.id],
    },
  ],
  sources: [S.acute, S.gliclazide, S.abcde, S.swallow, S.gut, S.rescue, S.tissue],
  review: { status: "independent-review-required", notes: ["Kontrollér sikker synkning, leverens glykogen, komplikationer og revurdering. Valg af indgiftsvej og lokal kompetence følger den aktuelle instruks."] },
};

const thiamin: LearningTopic = {
  id: "pharm-thiamin", title: "Thiamin og Wernickes encefalopati",
  objective: "Genkend risiko for thiaminmangel, og forklar, hvorfor nye neurologiske symptomer kræver hurtig handling.",
  level: "Elev", minutes: 7, legacyLessonIds: ["clinical-drug-safety", "clinical-drug-journey"], prerequisites: [glucose.id],
  steps: [
    {
      id: "pharm-thiamin-risk", title: "Flere ugers opkast",
      body: ["Efter en fedmeoperation har en patient kastet op i flere uger. Nu fortæller familien, at han virker forvirret og går usikkert.",
        "Spørg, hvor meget mad han har kunnet holde i sig. Kroppen har små lagre af thiamin, også kaldet vitamin B₁. Langvarig opkast, underernæring og et stort alkoholforbrug over tid kan hver især øge risikoen for mangel."],
      illustration: { id: "gi-digestive", focus: ["small-intestine"], caption: "Thiamin fra kosten optages i tyndtarmen. Tegningen viser anatomien før en eventuel operation." },
      terms: [{ term: "Thiamin", definition: "Vitamin B₁. Kroppen bruger vitaminet til at danne et hjælpestof for flere enzymer i energiomsætningen." }],
      sourceIds: [S.wernicke.id, S.vitamin.id],
    },
    {
      id: "pharm-thiamin-energy", title: "Hvorfor rammes hjernen?",
      body: ["Nerveceller bruger blandt andet glukose som energikilde. Flere enzymer skal bruge den aktive form af thiamin for at omsætte næringsstoffer til energi.",
        "Ved svær mangel kan hjernens energiomsætning svigte. Denne risiko kan være til stede, selv om blodsukkeret er normalt."],
      diagram: { kind: "sequence", mechanism: "thiamin-energy", title: "Fra mangel til påvirket hjerne", items: [
        { label: "For lidt thiamin", detail: "Enzymer i nervecellerne mangler et hjælpestof" },
        { label: "Svækket energiomsætning", detail: "Nerveceller kan tage skade" },
      ] },
      terms: [{ term: "ATP", definition: "Et molekyle, der leverer energi til cellens arbejde." }],
      sourceIds: [S.energy.id, S.wernicke.id, S.vitamin.id],
    },
    {
      id: "pharm-thiamin-signs", title: "Tre tegn, der kan optræde hver for sig",
      body: ["Wernickes encefalopati er en akut påvirkning af hjernen ved thiaminmangel. Vær opmærksom på ny forvirring, usikker gang og unormale øjenbevægelser. Patienten kan opleve dobbeltsyn.",
        "Alle tre tegn behøver ikke være til stede. Ved mistanke er der brug for akut indlæggelse. Fortsæt samtidig vurderingen af andre årsager til symptomerne."],
      illustration: { id: "neuro-brain", focus: ["cerebellum"], caption: "Lillehjernen bidrager til koordination. Usikker gang har flere mulige årsager." },
      terms: [{ term: "Ataksi", definition: "Besvær med at koordinere bevægelser. Det kan blandt andet vise sig som usikker gang." }],
      sourceIds: [S.wernicke.id, S.triad.id, S.abcde.id],
    },
    {
      id: "pharm-thiamin-check", title: "Familien spørger til øjnene", body: [], sourceIds: [S.wernicke.id, S.triad.id],
      check: {
        id: "theory-pharm-thiamin-triad", kind: "choice", prompt: "Patienten er konfus og usikker på benene. Hvad betyder de normale øjenbevægelser?",
        options: [{ id: "exclude", text: "Det udelukker Wernickes encefalopati" }, { id: "possible", text: "Der kan stadig være tale om Wernicke" }, { id: "mild", text: "En eventuel mangel er kun let" }],
        correct: "possible", explanation: "Tegnene kan optræde hver for sig. Kombinationen af ernæringsrisiko og nye symptomer kræver akut vurdering.",
        concept: "Ufuldstændig triade", revisitStepId: "pharm-thiamin-signs", sourceIds: [S.wernicke.id, S.triad.id],
      },
    },
    {
      id: "pharm-thiamin-injection", title: "Hvorfor gives thiamin som injektion?",
      body: ["Meld straks mistanke om Wernickes encefalopati. Det haster med at erstatte det manglende vitamin. Optagelsen fra tarmen kan være nedsat. Derfor indledes behandlingen med thiamin som injektion.",
        "Ny åndenød eller blodtryksfald under eller efter indgift kan være tegn på en alvorlig overfølsomhedsreaktion. Tilkald hjælp og reagér straks efter lokal instruks."],
      sourceIds: [S.wernicke.id, S.injection.id, S.abcde.id],
    },
    {
      id: "pharm-thiamin-urgent", title: "Hvad hvis blodsukkeret også er lavt?",
      body: ["Svær hypoglykæmi kræver akut behandling. Thiamin kan ikke i sig selv rette det lave blodsukker. Ved mistanke om Wernickes encefalopati er både glukosebehandling og hurtig thiaminbehandling vigtige.", "Danske instrukser kan angive thiamin før glukose. Afklar rækkefølgen efter lokal instruks og kontakt straks lægen ved tvivl, så livreddende behandling ikke forsinkes. Revurdér patienten systematisk og mål blodsukkeret igen."],
      sourceIds: [S.acute.id, S.wernicke.id, S.urgency.id, S.energy.id, S.abcde.id,S.nnbv.id,S.consciousness.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-thiamin-risk", kind: "multi", prompt: "Hvilke to oplysninger øger risikoen for thiaminmangel?",
      options: [{ id: "meal", text: "Sprang frokosten over i dag" }, { id: "vomiting", text: "Har kastet op i ugevis efter fedmeoperation" }, { id: "alcohol", text: "Langvarigt stort alkoholforbrug og små måltider" }, { id: "sugar", text: "Et normalt blodsukker her og nu" }],
      correct: ["vomiting", "alcohol"], explanation: "Begge forløb kan give mangel over tid. En blodsukkermåling fortæller ikke, hvor meget thiamin kroppen har.",
      concept: "Ernæring og sygehistorie", revisitStepId: "pharm-thiamin-risk", sourceIds: [S.wernicke.id, S.vitamin.id],
    },
    {
      id: "theory-pharm-thiamin-match", kind: "match", prompt: "Par hvert stof med dets rolle.",
      left: [{ id: "vitamin", text: "Thiamin" }, { id: "sugar", text: "Glukose" }, { id: "hormone", text: "Glukagon" }],
      right: [{ id: "fuel", text: "Energikilde for celler" }, { id: "signal", text: "Får leveren til at frigive glukose" }, { id: "cofactor", text: "Hjælper enzymer i stofskiftet" }],
      correct: { vitamin: "cofactor", sugar: "fuel", hormone: "signal" }, explanation: "Thiamin hjælper celler med at omsætte glukose. Glukagon får leveren til at frigive glukose.",
      concept: "Vitamin, energikilde og hormon", revisitStepId: "pharm-thiamin-energy", sourceIds: [S.energy.id, S.rescue.id, S.vitamin.id],
    },
    {
      id: "theory-pharm-thiamin-route", kind: "choice", prompt: "Hvorfor foretrækkes injektion frem for tabletter i starten ved mistanke om Wernicke?",
      options: [{ id: "absorption", text: "Optagelsen fra tarmen kan være nedsat" }, { id: "glycogen", text: "Tabletter kræver fyldte glykogenlagre" }, { id: "reaction", text: "Injektion udelukker overfølsomhed" }],
      correct: "absorption", explanation: "Injektionen fører thiamin uden om tarmen. Der kan stadig opstå en alvorlig overfølsomhedsreaktion.",
      concept: "Valg af administrationsvej", revisitStepId: "pharm-thiamin-injection", sourceIds: [S.wernicke.id, S.injection.id],
    },
    {
      id: "theory-pharm-thiamin-oral", kind: "oral", prompt: "Efter flere ugers opkast er en patient konfus og går usikkert. Blodsukkeret er meget lavt. Hvad melder du til lægen?",
      points: ["Det meget lave blodsukker kræver akut behandling efter instruks.", "Langvarig opkast, konfusion og usikker gang giver også mistanke om Wernickes encefalopati.", "Der er behov for hurtig thiaminbehandling og akut indlæggelse. Revurdér ABCDE og blodsukker."],
      explanation: "Begge tilstande kan være til stede og kræver hurtig behandling. Glukose erstatter ikke det manglende vitamin, og thiamin erstatter ikke glukose. Danske instrukser kan angive thiamin før glukose. Afklar rækkefølgen efter lokal instruks og søg straks lægelig støtte ved tvivl, så livreddende behandling ikke forsinkes.",
      concept: "To samtidige akutte problemer", revisitStepId: "pharm-thiamin-urgent", sourceIds: [S.acute.id, S.abcde.id, S.wernicke.id, S.urgency.id,S.nnbv.id,S.consciousness.id],
    },
  ],
  sources: [S.wernicke, S.triad, S.vitamin, S.energy, S.injection, S.acute, S.abcde, S.urgency, S.rescue,S.nnbv,S.consciousness],
  review: { status: "independent-review-required", notes: [
    "Lægehåndbogen anbefaler thiamin først ved Wernicke. Schabelman og Kuo fraråder at forsinke glukose ved hypoglykæmi på det begrænsede evidensgrundlag. Afstem med gældende lokal instruks før udgivelse. Eleven bedømmes på, at begge tilstande haster, uden et universelt facit om rækkefølgen.",
  ] },
};

export const metabolicTopics: LearningTopic[] = [glucose, thiamin];

export const metabolicClinical: Record<string, Scene> = {
  "pharm-glucose-check": { art: "@body-949", title: "En ny måling af blodsukkeret" },
  "pharm-glucose-vein": { art: "@skin-servier", focus: ["subcutis"], title: "Vævet under huden kan tage skade, hvis glukose løber uden for venen" },
  "pharm-glucose-response": { art: "@body-948", title: "Teststrimler til gentagne målinger af blodsukkeret", pins: [["Teststrimmel", 80, 90]] },
  "pharm-thiamin-check": { art: "@context-family-talk", title: "Familiens observationer" },
  "pharm-thiamin-injection": { art: "@equipment-syringe-overview", title: "Injektion fører thiamin uden om tarmen. Figuren viser ingen dosis.", pins: [["Sprøjte", 180, 90]] },
  "pharm-thiamin-urgent": { art: "@body-949", title: "Måleren viser blodsukkeret. Den måler ikke thiamin.", pins: [["Display", 180, 73]] },
};

export const metabolicAssessment: Record<string, Scene> = {
  "theory-pharm-glucose-swelling": { art: "@equipment-perfusion-overview", title: "Intravenøs indgift" },
  "theory-pharm-glucose-vomit": { art: "@resp-airways", title: "Et snit gennem hoved og hals" },
  "theory-pharm-glucose-oral": { art: "@body-949", title: "Kontrol af blodsukkeret" },
  "theory-pharm-thiamin-risk": { art: "@context-interview", title: "Oplysninger fra sygehistorien" },
  "theory-pharm-thiamin-match": { art: "@neuro-neuron", title: "En nervecelle" },
  "theory-pharm-thiamin-route": { art: "@equipment-syringe", title: "Udstyr til injektion" },
  "theory-pharm-thiamin-oral": { art: "@context-team", title: "En akut overlevering" },
};
