import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const ap = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const references = {
  hormones: { id: "endo-hormone-physiology", title: "OpenStax · Hormoner og receptorer, 17.2", url: ap + "17-2-hormones", scope: "physiology", checked },
  pituitary: { id: "endo-pituitary-feedback", title: "OpenStax · Hypothalamus og hypofyse, 17.3", url: ap + "17-3-the-pituitary-gland-and-hypothalamus", scope: "physiology", checked },
  pancreas: { id: "endo-pancreas-physiology", title: "OpenStax · Den endokrine pancreas, 17.9", url: ap + "17-9-the-endocrine-pancreas", scope: "physiology", checked },
  metabolism: { id: "endo-carbohydrate-metabolism", title: "OpenStax · Kulhydratomsætning, 24.2", url: ap + "24-2-carbohydrate-metabolism", scope: "physiology", checked },
  fedFasting: { id: "endo-fed-fasting", title: "OpenStax · Efter måltidet og under faste, 24.5", url: ap + "24-5-metabolic-states-of-the-body", scope: "physiology", checked },
  type1: { id: "endo-niddk-type1", title: "NIDDK · Type 1 Diabetes", url: "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes", scope: "clinical", checked },
  type2: { id: "endo-niddk-type2", title: "NIDDK · Type 2 Diabetes", url: "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes", scope: "clinical", checked },
  hypo: { id: "endo-sundhed-hypoglycaemia", title: "Lægehåndbogen · Hypoglykæmi ved diabetes mellitus", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/hypoglykaemi-ved-diabetes-mellitus/", scope: "clinical", checked },
  hypoNiddk: { id: "endo-niddk-hypoglycaemia", title: "NIDDK · Low Blood Glucose", url: "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia", scope: "clinical", checked },
  hypoAwareness: { id: "endo-niddk-awareness", title: "NIDDK · Hypoglycemia Unawareness", url: "https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/how-hypoglycemia-unawareness-affects-people-with-diabetes", scope: "clinical", checked },
  assessment: { id: "endo-rcuk-assessment", title: "Resuscitation Council UK · The ABCDE Approach", url: "https://www.resus.org.uk/library/abcde-approach", scope: "clinical", checked },
  swallowing: { id: "endo-cdc-hypoglycaemia", title: "CDC · Treatment of Low Blood Sugar", url: "https://www.cdc.gov/diabetes/treatment/treatment-low-blood-sugar-hypoglycemia.html", scope: "clinical", checked },
  dka: { id: "endo-des-dka-2026", title: "Dansk Endokrinologisk Selskab · DKA og hyperosmolær hyperglykæmi", url: "https://endocrinology.dk/nbv/diabetes-melitus/diabetisk-ketoacidose-og-hyperosmolaer-hyperglykaemi/", scope: "national", checked },
  dkaConsensus: { id: "endo-hyperglycaemic-consensus", title: "ADA/EASD m.fl. · Hyperglycemic Crises in Adults, 2024", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/", scope: "clinical", checked },
  acidBase: { id: "endo-acid-base-physiology", title: "OpenStax · Syre-base-balance, 26.4", url: ap + "26-4-acid-base-balance", scope: "physiology", checked },
  thyroid: { id: "endo-thyroid-physiology", title: "OpenStax · Thyroidea, 17.4", url: ap + "17-4-the-thyroid-gland", scope: "physiology", checked },
  hyperthyroid: { id: "endo-niddk-hyperthyroidism", title: "NIDDK · Hyperthyroidism", url: "https://www.niddk.nih.gov/health-information/endocrine-diseases/hyperthyroidism", scope: "clinical", checked },
  hypothyroid: { id: "endo-niddk-hypothyroidism", title: "NIDDK · Hypothyroidism", url: "https://www.niddk.nih.gov/health-information/endocrine-diseases/hypothyroidism", scope: "clinical", checked },
  adrenals: { id: "endo-adrenal-physiology", title: "OpenStax · Binyrerne, 17.6", url: ap + "17-6-the-adrenal-glands", scope: "physiology", checked },
  adrenalInsufficiency: { id: "endo-sundhed-adrenal-insufficiency", title: "Lægehåndbogen · Binyrebarkinsufficiens", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/binyresygdomme/binyrebarkinsufficiens/", scope: "clinical", checked },
  adrenalSymptoms: { id: "endo-niddk-adrenal-symptoms", title: "NIDDK · Adrenal Insufficiency: Symptoms and Causes", url: "https://www.niddk.nih.gov/health-information/endocrine-diseases/adrenal-insufficiency-addisons-disease/symptoms-causes", scope: "clinical", checked },
  adrenalTreatment: { id: "endo-niddk-adrenal-treatment", title: "NIDDK · Adrenal Insufficiency: Treatment", url: "https://www.niddk.nih.gov/health-information/endocrine-diseases/adrenal-insufficiency-addisons-disease/treatment", scope: "clinical", checked },
} as const satisfies Record<string, Source>;
const sources = (...keys: (keyof typeof references)[]): readonly Source[] => keys.map(key => references[key]);

/** Original Danish teaching text. Claim checks and limits: docs/theory-endocrine-sources.md. */
export const endocrineSubject: LearningSubject = {
  id: "endocrine",
  title: "Hormoner og blodsukker",
  description: "Forstå kroppens signaler, og forbind glukoseregulering med den akutte patients symptomer.",
  area: "Kroppen og dens funktion",
  illustration: "endocrine-pancreas",
  curriculum: {
    subject: "Sundheds- og sygdomslære 3–4",
    pages: [38, 39, 42],
    note: "Tematisk kobling til U/NORD LUP. Grundlæggende regulering før klinisk fortolkning. Behandling, delegation og videre plan følger aktuelle regionale instrukser.",
  },
  topics: [
    {
      id: "endo-hormones", title: "Hormoner som signaler",
      objective: "Skeln mellem hormon, receptor og udførselsgang, og forklar negativ feedback.",
      minutes: 6, level: "Elev", legacyLessonIds: ["endo-hormones"],
      steps: [
        {
          id: "endo-hormones-two-routes", title: "To veje ud af samme kirtel",
          body: [
            "Pancreas, bugspytkirtlen, har to opgaver. Fordøjelsessekret føres gennem en udførselsgang til tolvfingertarmen. Det er den eksokrine funktion.",
            "Hormoner fra pancreas frigives til blodet. Det er den endokrine funktion. Følg udførselsgangen på figuren: den leder fordøjelsessekret, mens hormonerne transporteres med blodet.",
          ],
          sourceIds: ["endo-pancreas-physiology"],
          illustration: { id: "endocrine-pancreas", focus: ["pancreas", "pancreatic-duct", "duodenum"], caption: "Find kirtlen, udførselsgangen og dens forbindelse til tarmen." },
        },
        {
          id: "endo-hormones-islets", title: "Små celleøer i kirtlen",
          body: [
            "De hormonproducerende celler ligger samlet i små øer i pancreas. Omkring dem ligger blandt andet acini: grupper af celler, der producerer fordøjelsessekret.",
            "Kapillærer tæt på øcellerne optager de frigivne hormoner. Udførselsgangene hører til transporten af fordøjelsessekret. Placeringen tæt på hinanden gør ikke de to transportveje ens.",
          ],
          sourceIds: ["endo-pancreas-physiology"],
          illustration: { id: "endocrine-islet", focus: ["islet", "acini", "capillary"], caption: "Sammenlign en endokrin celleø med det omgivende eksokrine væv." },
        },
        {
          id: "endo-hormones-target", title: "Målcellen skal kunne modtage signalet",
          body: [
            "Blodet bringer et hormon mange steder hen. Cellens receptorer afgør, om den kan reagere på signalet. To væv kan derfor reagere forskelligt på den samme hormonkoncentration.",
            "Insulin binder til en receptor i cellemembranen. Kortisol binder til receptorer inde i cellen. Bindingen sætter en reaktion i gang; hormonet er selve signalet, ikke cellens brændstof.",
          ],
          sourceIds: ["endo-hormone-physiology"],
          illustration: { id: "body-cell", focus: ["membrane", "nucleus"], caption: "Skeln mellem cellemembranen og cellens indre. De enkelte hormonreceptorer er ikke vist." },
        },
        {
          id: "endo-hormones-feedback", title: "Når virkningen dæmper signalet",
          body: [
            "Hypofysen frigiver TSH, som stimulerer thyroidea til at danne stofskiftehormoner. Når mængden af stofskiftehormon stiger, dæmpes normalt stimulationen fra hypothalamus og hypofysen.",
            "Det kaldes negativ feedback. Systemets reaktion modvirker den ændring, der satte det i gang. Det hjælper med at holde hormonforsyningen afstemt; det betyder ikke, at virkningen er skadelig.",
          ],
          sourceIds: ["endo-pituitary-feedback", "endo-hormone-physiology"],
          illustration: { id: "neuro-brain-sagittal", focus: ["hypothalamus", "pituitary"], caption: "Find de to centrale led i reguleringen. Thyroidea ligger på halsen og er uden for dette udsnit." },
          terms: [{ term: "Negativ feedback", definition: "En ændring udløser en reaktion, der dæmper den oprindelige ændring." }, { term: "TSH", definition: "Hormon fra hypofysen, som stimulerer thyroidea." }],
        },
        {
          id: "endo-hormones-response-check", title: "Samme koncentration, forskellig virkning",
          body: ["En hormonanalyse viser koncentrationen i blodet. Den fortæller ikke alene, hvor følsomt det enkelte væv er."],
          sourceIds: ["endo-hormone-physiology"],
          check: {
            id: "theory-endo-receptor-response", kind: "choice", prompt: "Et væv får færre fungerende receptorer for et hormon. Koncentrationen i blodet er uændret. Hvad kan ske?",
            options: [{ id: "same", text: "Virkningen er uændret, fordi koncentrationen er den samme." }, { id: "less", text: "Virkningen i vævet bliver mindre." }, { id: "more", text: "Virkningen i vævet bliver større, fordi hver receptor får mere hormon." }],
            correct: "less", explanation: "Færre tilgængelige receptorer kan mindske vævets respons. Koncentrationen er kun én del af hormonets virkning.",
            concept: "Receptor og følsomhed", revisitStepId: "endo-hormones-target", sourceIds: ["endo-hormone-physiology"],
          },
        },
      ],
      assessment: [
        {
          id: "theory-endo-exocrine-route", kind: "anatomy", prompt: "Find den struktur, der fører fordøjelsessekret gennem pancreas mod tolvfingertarmen.",
          illustration: "endocrine-pancreas", regions: ["pancreas", "pancreatic-duct", "duodenum"], correct: "pancreatic-duct",
          explanation: "Pancreasgangen fører det eksokrine sekret til tarmen. Insulin og andre hormoner går fra øcellerne til blodet.",
          concept: "Endokrin og eksokrin transport", revisitStepId: "endo-hormones-two-routes", sourceIds: ["endo-pancreas-physiology"],
        },
        {
          id: "theory-endo-signal-order", kind: "order", prompt: "Følg et hormonsignal. Start med frigivelsen fra den endokrine celle.",
          options: [{ id: "response", text: "Målcellen ændrer sin aktivitet" }, { id: "blood", text: "Hormonet frigives til blodet" }, { id: "binding", text: "Hormonet binder til en passende receptor" }],
          correct: ["blood", "binding", "response"], explanation: "Frigivelse og transport bringer hormonet frem. Receptorbindingen udløser målcellens respons.",
          concept: "Signalets vej", revisitStepId: "endo-hormones-target", sourceIds: ["endo-hormone-physiology"],
        },
        {
          id: "theory-endo-feedback-prediction", kind: "choice", prompt: "Mængden af thyroideahormon stiger i et normalt fungerende system. Hvad forventer du som feedback fra hypofysen?",
          options: [{ id: "up", text: "Stigende frigivelse af TSH." }, { id: "stable", text: "Uændret frigivelse af TSH." }, { id: "down", text: "Faldende frigivelse af TSH." }],
          correct: "down", explanation: "Den negative feedback dæmper TSH-stimulationen, når thyroideahormonerne stiger. Spørgsmålet forudsætter en normalt fungerende hormonakse.",
          concept: "Negativ feedback", revisitStepId: "endo-hormones-feedback", sourceIds: ["endo-pituitary-feedback"],
        },
        {
          id: "theory-endo-hormones-explain", kind: "oral", prompt: "Forklar forskellen på insulinets vej ud af pancreas og fordøjelsessekretets vej. Hvor føres de hen, og hvordan når insulin frem til sine målceller?",
          points: ["Insulin frigives fra endokrine celler til blodet.", "Fordøjelsessekret går gennem udførselsgange til tarmen.", "Et hormon påvirker målceller gennem passende receptorer."],
          explanation: "Transportvejen og virkestedet adskiller de to funktioner, selv om de findes i samme organ.",
          concept: "Kirtel, transportvej og mål", revisitStepId: "endo-hormones-islets", sourceIds: ["endo-pancreas-physiology", "endo-hormone-physiology"],
        },
      ],
      sources: sources("hormones", "pancreas", "pituitary"),
      review: { status: "independent-review-required", notes: ["Kontrollér markeringerne af pancreasgang, celleø og kapillær samt deres tilgængelige beskrivelser.", "Celleillustrationen viser ikke bestemte hormonreceptorer. Celleøens farver må ikke udlægges som en nøgle til alfa- og betaceller."] },
    },
    {
      id: "endo-glucose", title: "Insulin, glukagon og lagre",
      objective: "Forklar, hvordan pancreas og lever fordeler glukose efter et måltid og mellem måltider.",
      minutes: 6, level: "Elev", legacyLessonIds: ["endo-glucose"], prerequisites: ["endo-hormones"],
      steps: [
        {
          id: "endo-glucose-islet-cells", title: "To signaler fra celleøerne",
          body: [
            "Betaceller i pancreas danner insulin. Alfaceller danner glukagon. Begge celletyper ligger i de endokrine øer, men deres signaler har forskellige virkninger på glukosereguleringen.",
            "Insulin fremmer brug og lagring af næringsstoffer. Glukagon hjælper især leveren med at frigive glukose. Figuren viser celleøens placering, men identificerer ikke de enkelte alfa- og betaceller.",
          ],
          sourceIds: ["endo-pancreas-physiology"],
          illustration: { id: "endocrine-islet", focus: ["islet", "capillary"], caption: "Hormoner forlader celleøerne gennem de omgivende blodkar." },
        },
        {
          id: "endo-glucose-after-meal", title: "Efter et måltid",
          body: [
            "Når glukose optages fra tarmen og blodglukosen stiger, øges normalt insulinfrigivelsen. Muskel- og fedtvæv øger deres insulinresponsive glukoseoptag.",
            "I leveren fremmer insulin lagring og dæmper glukoseproduktionen. Virkningen på blodglukosen skyldes derfor både ændret optag i væv og ændret frigivelse fra leveren.",
          ],
          sourceIds: ["endo-pancreas-physiology", "endo-fed-fasting"],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Leveren kan lagre glukose og ændre, hvor meget den frigiver til blodet." },
        },
        {
          id: "endo-glucose-between-meals", title: "Mellem måltider",
          body: [
            "Vævene bruger energi, selv om du ikke spiser. Når tilførslen fra tarmen aftager, falder insulinpåvirkningen normalt, mens glukagon hjælper leveren med at holde glukose tilgængelig i blodet.",
            "Leveren kan både nedbryde lagret glykogen og danne ny glukose. Nydannelse kaldes glukoneogenese og bruger blandt andet laktat, glycerol og visse aminosyrer som udgangspunkt.",
          ],
          sourceIds: ["endo-fed-fasting", "endo-carbohydrate-metabolism"],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Samme organ, en anden opgave: følg overgangen fra lagring til frigivelse." },
          terms: [{ term: "Glukoneogenese", definition: "Dannelse af ny glukose fra andre stoffer end kulhydrat." }],
        },
        {
          id: "endo-glucose-glycogen", title: "Et lager er ikke et hormon",
          body: [
            "Glykogen er mange glukoseenheder bundet sammen. Det lagres især i lever og muskler. Glukagon er derimod hormonet, som blandt andet stimulerer leverens frigivelse af glukose.",
            "Leverens glykogen kan bidrage til blodglukosen mellem måltider. Muskelglykogen bruges især i musklen selv; musklen frigiver det ikke direkte som fri glukose til blodet.",
          ],
          sourceIds: ["endo-carbohydrate-metabolism", "endo-fed-fasting"],
          terms: [{ term: "Glykogen", definition: "Et forgrenet lager af glukose, især i lever og muskler." }, { term: "Glukagon", definition: "Hormon fra pancreas' alfaceller, der blandt andet øger leverens glukosefrigivelse." }],
        },
        {
          id: "endo-glucose-diabetes", title: "Diabetes har forskellige mekanismer",
          body: [
            "Ved type 1-diabetes ødelægger en autoimmun proces de insulinproducerende betaceller. Der dannes efterhånden meget lidt eller intet insulin.",
            "Ved type 2-diabetes reagerer vævene dårligere på insulin, og insulinproduktionen dækker ikke behovet. Nogle får også insulinbehandling. Patientens behandling og aktuelle sygdom er derfor mere oplysende end diabetestypen alene ved akut glukoseforstyrrelse.",
          ],
          sourceIds: ["endo-niddk-type1", "endo-niddk-type2"],
          illustration: { id: "endocrine-pancreas", focus: ["pancreas"], caption: "Insulinproduktionen foregår i betacellerne i pancreas' mikroskopiske celleøer." },
        },
      ],
      assessment: [
        {
          id: "theory-endo-glucose-hormone-actions", kind: "classify", prompt: "Knyt hver virkning til det hormon, den beskriver her.",
          items: [{ id: "uptake", text: "Øget insulinresponsivt glukoseoptag i muskler" }, { id: "release", text: "Øget glukosefrigivelse fra leveren under faste" }, { id: "storage", text: "Fremmet lagring efter et måltid" }],
          categories: [{ id: "insulin", text: "Insulin" }, { id: "glucagon", text: "Glukagon" }],
          correct: { uptake: "insulin", release: "glucagon", storage: "insulin" },
          explanation: "Insulin fremmer optag og lagring og dæmper leverens glukoseproduktion. Glukagon stimulerer leverens bidrag til blodglukosen.",
          concept: "Insulin og glukagon", revisitStepId: "endo-glucose-after-meal", sourceIds: ["endo-pancreas-physiology"],
        },
        {
          id: "theory-endo-glycogen-term", kind: "short", prompt: "Hvad hedder det forgrenede glukoselager i lever og muskler?",
          correct: "glykogen", accepted: ["glykogenet", "glycogen"],
          explanation: "Glykogen er lagerstoffet. Glukagon er et hormon, og glukoneogenese er dannelse af ny glukose.",
          concept: "Lager, hormon og proces", revisitStepId: "endo-glucose-glycogen", sourceIds: ["endo-carbohydrate-metabolism"],
        },
        {
          id: "theory-endo-diabetes-mechanisms", kind: "match", prompt: "Knyt mekanismen til den beskrivelse, der passer.",
          left: [{ id: "type1", text: "Type 1-diabetes" }, { id: "type2", text: "Type 2-diabetes" }],
          right: [{ id: "resistance", text: "Nedsat insulinfølsomhed og utilstrækkelig sekretion" }, { id: "autoimmune", text: "Autoimmun destruktion af betaceller" }],
          correct: { type1: "autoimmune", type2: "resistance" },
          explanation: "Type 1 og type 2 adskiller sig i den grundlæggende mekanisme. Begge typer kan kræve insulinbehandling; medicinlisten fortæller derfor ikke alene diabetestypen.",
          concept: "Diabetesmekanismer", revisitStepId: "endo-glucose-diabetes", sourceIds: ["endo-niddk-type1", "endo-niddk-type2"],
        },
        {
          id: "theory-endo-fasting-explain", kind: "oral", prompt: "Du har ikke spist siden i går aftes. Forklar, hvordan leveren stadig bidrager til glukose i blodet.",
          points: ["Leverens glykogen kan nedbrydes og levere glukose til blodet.", "Leveren kan også danne ny glukose ved glukoneogenese.", "Lavere insulinpåvirkning og glukagon understøtter frigivelsen mellem måltider."],
          explanation: "Lagret energi og nydannelse gør forsyning mellem måltider mulig. Det er en reguleret overgang og ikke en tænd/sluk-kontakt.",
          concept: "Forsyning under faste", revisitStepId: "endo-glucose-between-meals", sourceIds: ["endo-fed-fasting", "endo-carbohydrate-metabolism"],
        },
      ],
      sources: sources("pancreas", "metabolism", "fedFasting", "type1", "type2"),
      review: { status: "independent-review-required", notes: ["Kontrollér skelnen mellem leverens glukosefrigivelse og musklers lokale glykogenforbrug.", "Insulin er ikke fremstillet som en nødvendig nøgle til glukoseoptag i alle celletyper. Celleøfiguren må ikke bruges til at udpege alfa- eller betaceller uden en dokumenteret farvenøgle."] },
    },
    {
      id: "endo-hypoglycaemia", title: "Når blodglukosen bliver lav",
      objective: "Forbind symptomer med mekanismer, og forklar behovet for måling, sikker administration og revurdering.",
      minutes: 6, level: "Elev", legacyLessonIds: ["endo-hypoglycaemia"], prerequisites: ["endo-glucose"],
      steps: [
        {
          id: "endo-hypo-warning", title: "Kroppens advarselssignaler",
          body: [
            "Faldende blodglukose kan udløse sved, rysten, sult og hjertebanken. De autonome reaktioner kan advare patienten, før den neurologiske påvirkning bliver udtalt.",
            "Tegnene er uspecifikke. Sved og hurtig puls kan også ledsage blandt andet smerte eller kredsløbspåvirkning. Symptomerne skal derfor forbindes med en glukosemåling og den samlede vurdering.",
          ],
          sourceIds: ["endo-sundhed-hypoglycaemia", "endo-rcuk-assessment"],
        },
        {
          id: "endo-hypo-brain", title: "Når hjernens funktion påvirkes",
          body: [
            "Utilstrækkeligt tilgængelig glukose kan påvirke hjernens funktion. Patienten kan blive konfus, ændre adfærd, få syns- eller talebesvær, kramper eller nedsat bevidsthed.",
            "Det kaldes neuroglykopeni. En ændring, der ligner beruselse eller anden neurologisk sygdom, kan skyldes lav glukose. En påvist hypoglykæmi udelukker samtidig ikke andre problemer.",
          ],
          sourceIds: ["endo-niddk-hypoglycaemia", "endo-sundhed-hypoglycaemia"],
          illustration: { id: "neuro-brain", focus: ["cerebrum", "brainstem"], caption: "Bevidsthed og adfærd afhænger af fungerende netværk. Hypoglykæmi udpeger ikke én bestemt plet i figuren." },
          terms: [{ term: "Neuroglykopeni", definition: "Påvirkning af nervesystemets funktion ved utilstrækkeligt tilgængelig glukose." }],
        },
        {
          id: "endo-hypo-missing-warning", title: "Advarslen kan være svag",
          body: ["Ved nedsat føling kan de tidlige symptomer være svage eller mangle. Det ses især efter gentagne episoder med hypoglykæmi."],
          sourceIds: ["endo-niddk-awareness"],
          check: {
            id: "theory-endo-hypo-no-sweat", kind: "choice", prompt: "En insulinbehandlet patient er pludselig konfus, men sveder ikke. Hvad kan du slutte af den tørre hud?",
            options: [{ id: "no-exclusion", text: "Den kan ikke bruges til at udelukke hypoglykæmi." }, { id: "mild", text: "En eventuel hypoglykæmi må være let." }, { id: "timing", text: "En eventuel hypoglykæmi er først lige begyndt." }],
            correct: "no-exclusion", explanation: "Fravær af et autonomt varsel siger hverken sikkert noget om dybde eller varighed. Mål glukose som en del af den systematiske vurdering.",
            concept: "Nedsat føling", revisitStepId: "endo-hypo-missing-warning", sourceIds: ["endo-niddk-awareness", "endo-rcuk-assessment"],
          },
        },
        {
          id: "endo-hypo-swallowing", title: "Bevidsthed afgør, hvad der er sikkert",
          body: [
            "Oral glukose kræver, at patienten kan medvirke og synke sikkert. Ved nedsat bevidsthed eller usikker synkning kan mad og væske havne i luftvejene.",
            "Vurdér derfor luftvej og bevidsthed sammen med glukosen. Valg af administrationsvej, lægemiddel og dosis følger din kompetence og den aktuelle regionale instruks. Revurdér både patienten og målingen efter behandling.",
          ],
          sourceIds: ["endo-cdc-hypoglycaemia", "endo-rcuk-assessment"],
          illustration: { id: "resp-airways", focus: ["larynx", "oesophagus"], caption: "Følg luftvej og spiserør efter svælget. Nedsat beskyttelse kan føre væske ned i luftvejen." },
        },
        {
          id: "endo-hypo-recurrence", title: "Bedring er et tidspunkt i forløbet",
          body: [
            "Når patienten får det bedre, er årsagen ikke nødvendigvis væk. Insulin og visse tabletter, især sulfonylurinstoffer, kan fortsat virke. Glukosen kan derfor falde igen.",
            "Spørg til præparat og tidspunkt, mad, aktivitet, alkohol og sygdom. Se efter ændringer over tid: bevidsthed, symptomer og gentagne glukosemålinger. En enkelt normal værdi afgør ikke alene den videre plan.",
          ],
          sourceIds: ["endo-sundhed-hypoglycaemia", "endo-niddk-hypoglycaemia", "endo-rcuk-assessment"],
        },
      ],
      assessment: [
        {
          id: "theory-endo-hypo-symptom-groups", kind: "classify", prompt: "Sortér de typiske tegn efter den mekanisme, de især repræsenterer her.",
          items: [{ id: "sweat", text: "Sved og rysten" }, { id: "confusion", text: "Konfusion" }, { id: "palpitations", text: "Hjertebanken" }, { id: "seizure", text: "Kramper" }],
          categories: [{ id: "autonomic", text: "Autonom reaktion" }, { id: "brain", text: "Neuroglykopeni" }],
          correct: { sweat: "autonomic", confusion: "brain", palpitations: "autonomic", seizure: "brain" },
          explanation: "Autonome varsler og påvirket hjernefunktion kan optræde sammen. Inddelingen forklarer symptomerne; den stiller ikke alene diagnosen.",
          concept: "Hypoglykæmiens mekanismer", revisitStepId: "endo-hypo-brain", sourceIds: ["endo-sundhed-hypoglycaemia", "endo-niddk-hypoglycaemia"],
        },
        {
          id: "theory-endo-hypo-safe-route", kind: "choice", prompt: "Glukosen er lav. Patienten er sløv og hoster, når en pårørende giver juice. Hvilket fund begrænser oral behandling?",
          options: [{ id: "glucose", text: "At glukosemålingen er lav." }, { id: "medication", text: "At sidste insulindosis endnu ikke er afklaret." }, { id: "route", text: "Tegn på usikker synkning og luftvejsbeskyttelse." }],
          correct: "route", explanation: "Synkefunktion og bevidsthed skal gøre indtag sikkert. Her skal oral tilførsel standses, og luftvej samt anden håndtering vurderes efter kompetence og regional instruks.",
          concept: "Sikker administrationsvej", revisitStepId: "endo-hypo-swallowing", sourceIds: ["endo-cdc-hypoglycaemia", "endo-rcuk-assessment"],
        },
        {
          id: "theory-endo-hypo-recovery", kind: "choice", prompt: "En patient er vågen igen efter hypoglykæmi. Glukosen er nu normal, men patienten har taget et sulfonylurinstof. Hvilken vurdering passer bedst?",
          options: [{ id: "recurrence", text: "Der kan fortsat være risiko for recidiv; forløb og årsag skal afklares." }, { id: "resolved", text: "Den normale glukose viser, at lægemidlets virkning er ophørt." }, { id: "symptoms-only", text: "Nye målinger er først relevante, hvis patienten igen begynder at svede." }],
          correct: "recurrence", explanation: "Sulfonylurinstoffer kan give et langvarigt eller tilbagevendende forløb. Både klinisk tilstand og nye målinger indgår i revurderingen og den videre plan.",
          concept: "Recidivrisiko", revisitStepId: "endo-hypo-recurrence", sourceIds: ["endo-sundhed-hypoglycaemia"],
        },
        {
          id: "theory-endo-hypo-handover", kind: "oral", prompt: "Overlever kort en patient, der netop er bedret efter hypoglykæmi. Hvilke oplysninger gør forløbet og risikoen forståelig?",
          points: ["Symptomer og bevidsthed før og efter samt glukoseværdier med tidspunkter.", "Behandling og respons samt relevante lægemidler og tidspunkt for indtag.", "Mulig årsag, eksempelvis manglende måltid eller aktivitet, og plan for fortsat vurdering."],
          explanation: "En tidslinje viser, hvad der er ændret, og hvad der stadig kan give risiko. Den videre plan skal aftales efter de gældende instrukser.",
          concept: "Klinisk forløb og overlevering", revisitStepId: "endo-hypo-recurrence", sourceIds: ["endo-rcuk-assessment", "endo-sundhed-hypoglycaemia"],
        },
      ],
      sources: sources("hypo", "hypoNiddk", "hypoAwareness", "assessment", "swallowing"),
      review: { status: "independent-review-required", notes: ["Klinisk gennemgang af autonom/neuroglykopen symptominddeling, nedsat føling, sikker synkning og recidivrisiko udestår.", "Ingen doser, lokale behandlingstærskler eller kriterier for afslutning på stedet er angivet. Hypoglykæmi håndteres som led i ABCDE, ikke som forklaring på alle symptomer."] },
    },
    {
      id: "endo-ketoacidosis", title: "Hyperglykæmi og ketoacidose",
      objective: "Forbind insulinmangel med ketoner, væsketab og kompensation, og fortolk glukose sammen med øvrige fund.",
      minutes: 8, level: "Behandler", legacyLessonIds: ["endo-ketoacidosis"], prerequisites: ["endo-glucose"],
      steps: [
        {
          id: "endo-dka-osmotic-loss", title: "Glukose i urinen giver væsketab",
          body: [
            "Ved betydelig hyperglykæmi kan nyrernes genoptagelse af glukose ikke følge med den filtrerede mængde. Glukose bliver i tubulusvæsken og bidrager til, at mere vand udskilles.",
            "Den osmotiske diurese medfører tab af både vand og elektrolytter. Tørst, store urinmængder og tiltagende svaghed kan derfor hænge sammen. Samtidig opkastning kan øge væsketabet yderligere.",
          ],
          sourceIds: ["endo-hyperglycaemic-consensus", "endo-des-dka-2026"],
          illustration: { id: "renal-nephron", focus: ["glomerulus", "proximal"], caption: "Glukose filtreres med væsken og genoptages normalt i den proksimale tubulus." },
          terms: [{ term: "Osmotisk diurese", definition: "Øget urinproduktion, fordi opløste stoffer, eksempelvis glukose, holder vand i tubulusvæsken." }],
        },
        {
          id: "endo-dka-ketones", title: "Insulinmangel ændrer brændstoffet",
          body: [
            "Ved udtalt insulinmangel bremses fedtnedbrydningen utilstrækkeligt. Flere frie fedtsyrer når leveren, som øger ketondannelsen. Modregulerende hormoner bidrager til forstyrrelsen.",
            "Når ketonsyrer dannes hurtigere, end kroppen kan håndtere dem, udvikles en metabolisk acidose. DKA er derfor mere end høj glukose: ketoner og syre-base-forstyrrelse er centrale dele af tilstanden.",
          ],
          sourceIds: ["endo-hyperglycaemic-consensus", "endo-des-dka-2026"],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Leveren omdanner fedtsyreprodukter til ketonstoffer; figuren viser organet, ikke selve reaktionsvejen." },
        },
        {
          id: "endo-dka-breathing", title: "Dyb respiration kan være kompensation",
          body: [
            "Ved metabolisk acidose kan patienten øge ventilationen og dermed udskille mere CO₂. Ved DKA kan det give dyb og hurtig respiration, ofte kaldet Kussmaul-respiration.",
            "Kompensationen kan dæmpe faldet i pH, men fjerner ikke ketondannelsen. Åndenød hos en patient med diabetes behøver derfor ikke begynde i lungerne; respirationsarbejdet skal stadig vurderes systematisk.",
          ],
          sourceIds: ["endo-acid-base-physiology", "endo-des-dka-2026", "endo-rcuk-assessment"],
          illustration: { id: "resp-alveoli", focus: ["alveoli", "capillary-bed"], caption: "CO₂ passerer fra blod til alveoleluft. Mere ventilation kan øge udskillelsen, men stopper ikke ketondannelsen." },
        },
        {
          id: "endo-dka-glucose-limit", title: "Glukosen kan være mindre forhøjet",
          body: [
            "DKA kan optræde med beskeden glukosestigning, blandt andet ved behandling med SGLT2-hæmmere. En glukoseværdi, der ikke virker dramatisk, kan derfor ikke alene afkræfte tilstanden.",
            "Vurder ketoner og syre-base-status sammen med symptomer og medicin. Spørg til afbrudt insulintilførsel, infektion, opkastning og nedsat fødeindtag. Målinger og videre udredning følger den aktuelle arbejdsgang.",
          ],
          sourceIds: ["endo-des-dka-2026", "endo-hyperglycaemic-consensus"],
        },
        {
          id: "endo-dka-potassium", title: "Blodprøven viser ikke kroppens samlede kalium",
          body: [
            "Ved DKA kan kroppen have mistet kalium gennem urinen og opkastning, selv om koncentrationen i blodet er normal eller forhøjet. Fordelingen mellem celler og blod er samtidig ændret.",
            "Når fordelingen ændres under behandling, kan blodets kalium falde. Det forklarer behovet for kontrol og overvågning. En enkelt koncentration kan ikke bruges som mål for hele kroppens kaliumlager.",
          ],
          sourceIds: ["endo-hyperglycaemic-consensus"],
        },
        {
          id: "endo-dka-hyperosmolar", title: "Svær hyperglykæmi uden samme ketose",
          body: [
            "Ved hyperosmolær hyperglykæmi, HH, kan der være nok insulinvirkning til at begrænse ketondannelse, men ikke til at kontrollere glukosen. Svær hyperglykæmi, dehydrering og høj osmolalitet dominerer.",
            "DKA og HH kan overlappe. Betegnelserne beskriver mønstre i flere fund, ikke blot hver sin glukoseværdi. Væske, elektrolytter og insulinvirkning hænger sammen og skal følges under behandlingen.",
          ],
          sourceIds: ["endo-des-dka-2026", "endo-hyperglycaemic-consensus"],
          terms: [{ term: "Osmolalitet", definition: "Koncentrationen af osmotisk aktive partikler i en væske, angivet pr. kg vand." }],
        },
      ],
      assessment: [
        {
          id: "theory-endo-dka-mechanism-order", kind: "order", prompt: "Sæt den forenklede kæde fra insulinmangel til ketoacidose i rækkefølge.",
          options: [{ id: "ketones", text: "Leveren øger dannelsen af ketonsyrer" }, { id: "insulin", text: "Utilstrækkelig insulinvirkning" }, { id: "acidosis", text: "Metabolisk acidose udvikles" }, { id: "fat", text: "Øget fedtnedbrydning leverer flere fedtsyrer" }],
          correct: ["insulin", "fat", "ketones", "acidosis"], explanation: "Insulinmangel og modregulerende hormoner fremmer fedtnedbrydning og ketondannelse. Kæden viser denne mekanisme; den parallelle osmotiske diurese er ikke med i opgaven.",
          concept: "Fra insulinmangel til acidose", revisitStepId: "endo-dka-ketones", sourceIds: ["endo-hyperglycaemic-consensus"],
        },
        {
          id: "theory-endo-dka-additional-measures", kind: "multi", prompt: "Ud over glukose: hvilke to undersøgelser belyser direkte ketose og metabolisk acidose?",
          options: [{ id: "crp", text: "CRP" }, { id: "ketones", text: "Blodketoner" }, { id: "saturation", text: "SpO₂" }, { id: "acid-base", text: "Blodgas med pH og bikarbonat" }],
          correct: ["ketones", "acid-base"], explanation: "Blodketoner og syre-base-status belyser tilstandens to centrale dele. CRP kan indgå i udredning af en udløsende infektion, og SpO₂ vurderer iltmætning; ingen af dem måler ketose eller acidose.",
          concept: "Diagnostiske oplysninger", revisitStepId: "endo-dka-glucose-limit", sourceIds: ["endo-des-dka-2026"],
        },
        {
          id: "theory-endo-dka-potassium-meaning", kind: "choice", prompt: "En patient med DKA har kalium inden for laboratoriets normalområde. Hvad siger det om kroppens samlede kalium?",
          options: [{ id: "normal-store", text: "Det samlede kaliumlager må også være normalt." }, { id: "excess", text: "Kroppen må have et overskud, fordi kalium holdes tilbage." }, { id: "depleted", text: "Det samlede lager kan være nedsat trods normal blodkoncentration." }],
          correct: "depleted", explanation: "Tab fra kroppen og forskydning mellem celler og blod foregår samtidig. En normal koncentration udelukker derfor ikke et samlet underskud.",
          concept: "Koncentration og samlet indhold", revisitStepId: "endo-dka-potassium", sourceIds: ["endo-hyperglycaemic-consensus"],
        },
        {
          id: "theory-endo-dka-clinical-explain", kind: "oral", prompt: "En patient med diabetes og SGLT2-behandling har opkastning og dyb respiration. Glukosen er kun moderat forhøjet. Forklar, hvorfor DKA stadig skal overvejes.",
          points: ["SGLT2-behandling kan være forbundet med DKA uden markant hyperglykæmi.", "Ketoner og syre-base-status skal vurderes sammen med symptomerne.", "Dyb respiration kan kompensere for metabolisk acidose; ABCDE og afklaring af udløsende årsag er stadig nødvendige."],
          explanation: "Glukosen alene afklarer ikke tilstanden. Overlever symptomer, SGLT2-behandling og relevante målinger, så den mulige syre-base-forstyrrelse kan afklares.",
          concept: "DKA med beskeden glukosestigning", revisitStepId: "endo-dka-glucose-limit", sourceIds: ["endo-des-dka-2026", "endo-rcuk-assessment"],
        },
      ],
      sources: sources("dka", "dkaConsensus", "acidBase", "assessment"),
      review: { status: "independent-review-required", notes: ["Behandler-fordybelse. Uafhængig klinisk gennemgang af euglykæmisk DKA, SGLT2-hæmmere, kaliumfordeling, HH og respiratorisk kompensation udestår.", "DES' nationale hospitalsvejledning er kontrolleret i sin 2026-revision. Doser, væskevalg, insulinregimer og præhospitale beføjelser er ikke overført til platformen.", "Emnet omhandler voksne; børn, graviditet og patienter med væsentlig hjerte- eller nyresygdom kræver særskilt vurdering."] },
    },
    {
      id: "endo-thyroid-adrenal", title: "Thyroidea og binyrer",
      objective: "Skeln mellem stofskiftehormoner, binyrebark og binyremarv, og genkend betydningen af kendt hormonmangel.",
      minutes: 6, level: "Elev", legacyLessonIds: ["endo-thyroid-adrenal"], prerequisites: ["endo-hormones"],
      steps: [
        {
          id: "endo-thyroid-hormones", title: "Thyroidea påvirker stofskiftet",
          body: [
            "Thyroidea, skjoldbruskkirtlen, ligger foran på halsen tæt ved larynx og trachea. Den danner blandt andet T₄ og T₃, som påvirker kroppens energiomsætning og mange organers funktion.",
            "Hypofysens TSH stimulerer kirtlen. Den negative feedback fra thyroideahormonerne er en del af reguleringen, men sygdom kan opstå på forskellige niveauer i systemet.",
          ],
          sourceIds: ["endo-thyroid-physiology", "endo-pituitary-feedback"],
          illustration: { id: "endocrine-thyroid", focus: ["thyroid", "trachea"], caption: "Thyroidea ligger på halsen ved trachea. Denne figur viser ikke biskjoldbruskkirtlerne." },
        },
        {
          id: "endo-thyroid-clinical-patterns", title: "Symptomer viser et mønster",
          body: [
            "For meget thyroideahormon kan give varmeintolerance, rysten og hurtig eller uregelmæssig puls. For lidt kan give kuldskærhed, langsomhed og træthed.",
            "Mønstrene kan rette mistanken, men symptomerne er ikke en hormonanalyse. Akut takykardi eller konfusion skal fortsat vurderes bredt, også hos en patient med kendt stofskiftesygdom.",
          ],
          sourceIds: ["endo-niddk-hyperthyroidism", "endo-niddk-hypothyroidism", "endo-rcuk-assessment"],
        },
        {
          id: "endo-adrenal-cortex", title: "Binyrebarken: kortisol og aldosteron",
          body: [
            "Binyrerne ligger oven på nyrerne. Den ydre bark danner blandt andet kortisol, som indgår i stofskifte og kroppens respons på belastning.",
            "Barken danner også aldosteron. Det øger nyrernes tilbageholdelse af natrium og udskillelse af kalium og bidrager dermed til regulering af salt- og væskebalance. Kortisol og aldosteron har forskellige opgaver.",
          ],
          sourceIds: ["endo-adrenal-physiology"],
          illustration: { id: "endocrine-adrenal", focus: ["cortex", "medulla"], caption: "Find først den ydre bark og den indre marv. De danner forskellige hormoner." },
        },
        {
          id: "endo-adrenal-medulla", title: "Binyremarven reagerer hurtigt",
          body: [
            "Den indre marv frigiver katekolaminer, især adrenalin og noradrenalin, ved sympatisk aktivering. Det kan hurtigt øge hjertets arbejde og gøre mere energi tilgængelig.",
            "Kortisol fra barken og katekolaminer fra marven indgår begge i belastningsreaktioner, men er forskellige hormoner fra forskellige væv. Binyremarven er tæt koblet til det autonome nervesystem.",
          ],
          sourceIds: ["endo-adrenal-physiology"],
          illustration: { id: "endocrine-adrenal", focus: ["medulla", "sympathetic-fibres"], caption: "Følg forbindelsen fra sympatiske nervefibre til cellerne i binyremarven." },
        },
        {
          id: "endo-adrenal-insufficiency", title: "Kendt hormonmangel kan ændre risikoen",
          body: [
            "Ved binyrebarkinsufficiens kan kroppen have svært ved at øge kortisolforsyningen under akut sygdom. Opkastning kan samtidig hindre indtag af den sædvanlige erstatningsbehandling.",
            "Svaghed, opkastning og kredsløbspåvirkning hos en patient med kendt mangel kræver hurtig vurdering. Find oplysninger om behandlingen, senest indtagne dosis og et eventuelt steroidkort eller akutplan. Håndtering følger patientens plan, kompetence og aktuel instruks.",
          ],
          sourceIds: ["endo-sundhed-adrenal-insufficiency", "endo-niddk-adrenal-symptoms", "endo-niddk-adrenal-treatment"],
        },
      ],
      assessment: [
        {
          id: "theory-endo-gland-match", kind: "match", prompt: "Knyt hormonet til det væv, der producerer det.",
          left: [{ id: "t4", text: "T₄" }, { id: "cortisol", text: "Kortisol" }, { id: "adrenaline", text: "Adrenalin" }],
          right: [{ id: "medulla", text: "Binyremarv" }, { id: "thyroid", text: "Thyroidea" }, { id: "cortex", text: "Binyrebark" }],
          correct: { t4: "thyroid", cortisol: "cortex", adrenaline: "medulla" },
          explanation: "Thyroidea producerer stofskiftehormoner. Binyrebarken producerer blandt andet kortisol; binyremarven frigiver katekolaminer som adrenalin.",
          concept: "Hormoner og kirtelvæv", revisitStepId: "endo-adrenal-medulla", sourceIds: ["endo-thyroid-physiology", "endo-adrenal-physiology"],
        },
        {
          id: "theory-endo-aldosterone-term", kind: "short", prompt: "Hvilket hormon fra binyrebarken øger nyrernes tilbageholdelse af natrium og udskillelse af kalium?",
          correct: "aldosteron", accepted: ["aldosterone"],
          explanation: "Aldosteron regulerer blandt andet nyrernes håndtering af natrium og kalium. Kortisol og adrenalin har andre hovedopgaver.",
          concept: "Aldosterons funktion", revisitStepId: "endo-adrenal-cortex", sourceIds: ["endo-adrenal-physiology"],
        },
        {
          id: "theory-endo-thyroid-clinical-limit", kind: "choice", prompt: "En patient med kendt hyperthyreose har pludselig hurtig puls og konfusion. Hvad er den mest holdbare fortolkning?",
          options: [{ id: "sole-cause", text: "Den kendte diagnose fastslår årsagen til de nye symptomer." }, { id: "broad", text: "Hormonforstyrrelsen er relevant, men andre akutte årsager skal stadig vurderes." }, { id: "excluded", text: "Det akutte forløb gør hormonforstyrrelsen irrelevant." }],
          correct: "broad", explanation: "Kendt sygdom indgår i helheden. Den kan hverken alene fastslå årsagen eller begrunde, at ABCDE og andre mulige årsager udelades.",
          concept: "Kliniske mønstre og begrænsninger", revisitStepId: "endo-thyroid-clinical-patterns", sourceIds: ["endo-niddk-hyperthyroidism", "endo-rcuk-assessment"],
        },
        {
          id: "theory-endo-adrenal-handover", kind: "oral", prompt: "En patient med binyrebarkinsufficiens har gentagne opkastninger og er kredsløbspåvirket. Forklar, hvad hormonmanglen kan betyde, og hvilke oplysninger du vil overlevere.",
          points: ["Akut sygdom øger normalt behovet for kortisol, som patienten kan have svært ved selv at dække.", "Opkastning kan hindre indtag eller optagelse af erstatningsbehandlingen.", "Overlever ABCDE-fund, kendt diagnose, præparat, seneste dosis og eventuelt steroidkort eller akutplan."],
          explanation: "Kendt hormonmangel og svigtende indtag af behandling kan være tidskritisk. Den konkrete behandling følger den relevante akutplan og instruks.",
          concept: "Hormonmangel ved akut sygdom", revisitStepId: "endo-adrenal-insufficiency", sourceIds: ["endo-niddk-adrenal-treatment", "endo-sundhed-adrenal-insufficiency", "endo-rcuk-assessment"],
        },
      ],
      sources: sources("thyroid", "pituitary", "hyperthyroid", "hypothyroid", "adrenals", "adrenalInsufficiency", "adrenalSymptoms", "adrenalTreatment", "assessment"),
      review: { status: "independent-review-required", notes: ["Kontrollér skelnen mellem binyrebark og binyremarv samt betydningen af kortisol versus aldosteron.", "Mistænkt binyrekrise og alvorlig thyroideasygdom kræver klinisk vurdering. Substitutionsdoser og regionale behandlingsbeføjelser er ikke angivet.", "Aktuel steroidbehandling kan også have andre indikationer; den er ikke i sig selv dokumentation for binyrebarkinsufficiens."] },
    },
  ],
};
