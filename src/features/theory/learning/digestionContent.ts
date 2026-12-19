import { foodRouteFirstQuestion } from "../narration/reviewedQuestionPrompts";
import type { LearningSubject, Source } from "./types";
import { abdominalDepthTopics } from "./abdominalDepthContent";

const checked = "2026-12-14";
const ap = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "physiology"): Source => ({ id, title, url, scope, checked });
const S = {
  overview: source("digest-os-overview", "OpenStax · Fordøjelseskanalen, 23.1", ap + "23-1-overview-of-the-digestive-system", "anatomy"),
  process: source("digest-os-processes", "OpenStax · Fordøjelsens processer, 23.2", ap + "23-2-digestive-system-processes-and-regulation"),
  intestine: source("digest-os-intestines", "OpenStax · Tynd- og tyktarm, 23.5", ap + "23-5-the-small-and-large-intestines", "anatomy"),
  absorption: source("digest-os-absorption", "OpenStax · Kemisk fordøjelse og absorption, 23.7", ap + "23-7-chemical-digestion-and-absorption-a-closer-look"),
  system: source("digest-niddk-system", "NIDDK · Your Digestive System & How It Works", "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works"),
  accessory: source("digest-os-accessory", "OpenStax · Lever, pancreas og galdeblære, 23.6", ap + "23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder"),
  accessoryNci: source("digest-nci-accessory", "National Cancer Institute · Accessory Organs", "https://training.seer.cancer.gov/anatomy/digestive/regions/accessory.html", "anatomy"),
  glycogen: source("digest-os-carbohydrate", "OpenStax · Kulhydratmetabolisme, 24.2", ap + "24-2-carbohydrate-metabolism"),
  biliary: source("digest-niddk-biliary", "NIDDK · Definition & Facts for Gallstones", "https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/definition-facts", "anatomy"),
  abdomen: source("digest-sundhed-abdomen", "Lægehåndbogen · Mavesmerter hos voksne, akutte", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/mave-tarm/symptomer-og-tegn/mavesmerter-hos-voksne-akutte/", "clinical"),
  bleeding: source("digest-sundhed-bleeding", "Lægehåndbogen · Hæmatemese og melæna", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/mave-tarm/symptomer-og-tegn/haematemese-og-melaena/", "clinical"),
  haemoptysis: source("digest-dls-haemoptysis", "Dansk Lungemedicinsk Selskab · Hæmoptyse: definition", "https://lungemedicin.dk/haemoptyse/", "clinical"),
  bleedingSymptoms: source("digest-niddk-bleeding-symptoms", "NIDDK · Symptoms & Causes of GI Bleeding", "https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/symptoms-causes/", "clinical"),
  bleedingDiagnosis: source("digest-niddk-bleeding-assessment", "NIDDK · Diagnosis of GI Bleeding", "https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/diagnosis", "clinical"),
  assessment: source("digest-rcuk-assessment", "Resuscitation Council UK · The ABCDE Approach", "https://www.resus.org.uk/library/abcde-approach", "clinical"),
  water: source("digest-os-water", "OpenStax · Vandbalance, 26.2", ap + "26-2-water-balance"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

export const digestionSubject: LearningSubject = {
  id: "digestion", title: "Fordøjelse og abdomen",
  description: "Fra fødens vej og organernes opgaver til en præcis vurdering af mavesmerter og blødning.",
  area: "Kroppen og dens funktion", illustration: "gi-digestive",
  curriculum: { subject: "Sundheds- og sygdomslære 3–4", pages: [25, 38, 39, 42], note: "De fire oprindelige lektioner udbygges med anatomisk overblik, mekanismer og klinisk observation. Undersøgelsesteknik og akut behandling kræver særskilt praktisk undervisning." },
  topics: [
    {
      id: "digest-food-route", title: "Fra måltid til optagelse",
      objective: "Følg føden, og skeln mellem bevægelse, nedbrydning og optagelse.",
      minutes: 6, level: "Elev", legacyLessonIds: ["digest-tract"],
      steps: [
        {
          id: "digest-route-overview", title: "Én kanal med forskellige afsnit",
          body: ["Efter mund og svælg fører spiserøret føden til mavesækken. Indholdet fortsætter til tyndtarmen, dernæst tyktarmen og til sidst rectum og anus.", "Lever og pancreas hjælper fordøjelsen med deres sekret, men føden passerer ikke gennem selve disse organer."],
          sourceIds: [S.overview.id],
          illustration: { id: "gi-digestive", focus: ["oesophagus", "stomach", "small-intestine", "colon"], caption: "Følg den sammenhængende kanal. Organerne ved siden af tilfører blandt andet fordøjelsessekret." },
        },
        {
          id: "digest-route-movement", title: "Muskler flytter og blander",
          body: ["Peristaltik er koordinerede bølger af sammentrækning og afslapning, der fører indholdet videre. Transporten gennem spiserøret afhænger derfor ikke kun af tyngdekraften.", "Andre bevægelser blander indholdet med fordøjelsessekreter. Mekanisk bearbejdning og enzymer løser forskellige dele af arbejdet."],
          sourceIds: [S.process.id, S.system.id],
          illustration: { id: "gi-digestive", focus: ["oesophagus", "stomach"], caption: "Figuren viser kanalen. Selve muskelsammentrækningerne er ikke afbildet." },
          terms: [{ term: "Peristaltik", definition: "Koordinerede bølger af muskelaktivitet, der flytter indhold gennem et hulorgan." }],
        },
        {
          id: "digest-route-duodenum", title: "Første stop efter mavesækken",
          body: ["Mavesækken afleverer indhold gennem pylorus til duodenum. Her tilføres galde og bugspyt, som hjælper den videre fordøjelse.", "Duodenum er første del af tyndtarmen. De næste dele hedder jejunum og ileum. Ordene beskriver afsnit af samme kanal."],
          sourceIds: [S.intestine.id, S.system.id],
          illustration: { id: "endocrine-pancreas", focus: ["duodenum", "pancreatic-duct"], caption: "Den C-formede duodenum ligger omkring pancreas' hoved og modtager fordøjelsessekret." },
        },
        {
          id: "digest-route-absorption", title: "Nedbrudt er ikke det samme som optaget",
          body: ["Enzymer spalter store næringsstoffer til mindre bestanddele. Absorption betyder, at stofferne passerer gennem tarmslimhinden til kroppens indre miljø.", "Det meste næringsoptagelse sker i tyndtarmen. Folder, villi og mikrovilli giver en stor overflade. Vand optages både i tynd- og tyktarm."],
          sourceIds: [S.absorption.id, S.intestine.id],
          illustration: { id: "gi-digestive", focus: ["small-intestine", "colon"], caption: "Oversigten viser organerne. Slimhindens folder og mikrovilli kræver en anden forstørrelse." },
        },
        {
          id: "digest-route-fluid", title: "Tarmen påvirker væskebalancen",
          body: ["Ved opkastning eller diarré kan væske- og elektrolyttab blive større, samtidig med at patienten drikker mindre. Det påvirker mere end selve maven.", "Spørg til indtag, tab, varighed og vandladning. Nyrerne kan begrænse udskillelsen, men kan ikke erstatte det vand, der allerede er mistet."],
          sourceIds: [S.water.id, S.system.id],
          illustration: { id: "renal-kidney", focus: ["renal-artery", "ureter"], caption: "Urinmængden kan ændres, når tilførsel og tab ændrer kroppens væskebalance." },
        },
      ],
      assessment: [
        {
          id: "theory-digest-small-intestine-location", kind: "anatomy", prompt: foodRouteFirstQuestion,
          illustration: "gi-digestive", regions: ["stomach", "small-intestine", "colon"], correct: "small-intestine",
          explanation: "De centrale, snoede tarmslynger er tyndtarmen. Tyktarmen danner det bredere forløb omkring dem.",
          concept: "Stedet for næringsoptagelse", revisitStepId: "digest-route-absorption", sourceIds: [S.intestine.id],
        },
        {
          id: "theory-digest-tract-order", kind: "order", prompt: "Følg føden fra mavesækken. Vælg afsnittene i rækkefølge.",
          options: [{ id: "colon", text: "Tyktarm" }, { id: "jejunum", text: "Jejunum" }, { id: "stomach", text: "Mavesæk" }, { id: "ileum", text: "Ileum" }, { id: "duodenum", text: "Duodenum" }],
          correct: ["stomach", "duodenum", "jejunum", "ileum", "colon"],
          explanation: "Duodenum, jejunum og ileum er de tre dele af tyndtarmen. De følger efter mavesækken og før tyktarmen.",
          concept: "Tyndtarmens rækkefølge", revisitStepId: "digest-route-duodenum", sourceIds: [S.intestine.id],
        },
        {
          id: "theory-digest-process-classify", kind: "classify", prompt: "Hvilken proces beskrives?",
          items: [{ id: "wave", text: "En bølge i tarmvæggen fører indholdet videre" }, { id: "split", text: "Et enzym spalter et stort næringsstof" }, { id: "cross", text: "Glukose passerer fra tarmen til blodet" }],
          categories: [{ id: "absorption", text: "Absorption" }, { id: "propulsion", text: "Fremdrift" }, { id: "digestion", text: "Kemisk nedbrydning" }],
          correct: { wave: "propulsion", split: "digestion", cross: "absorption" },
          explanation: "Fremdrift flytter indholdet, enzymer nedbryder molekyler, og absorption fører stoffer over tarmslimhinden.",
          concept: "Tre forskellige fordøjelsesprocesser", revisitStepId: "digest-route-absorption", sourceIds: [S.process.id, S.absorption.id],
        },
        {
          id: "theory-digest-losses-oral", kind: "oral", prompt: "En patient har kastet op og haft diarré gennem et døgn. Forklar, hvorfor du også spørger til drikke og vandladning.",
          points: ["Tab kan stige, samtidig med at tilførslen falder.", "Urinmængden giver information om forløbet, men er ikke alene et mål for hele væskeunderskuddet.", "Oplysningerne skal sammenholdes med den samlede kliniske tilstand."],
          explanation: "Fordøjelsesproblemet kan påvirke væske, elektrolytter og kredsløb. Anamnesen skal derfor favne mere end smerternes sted.",
          concept: "Fordøjelse og væskebalance", revisitStepId: "digest-route-fluid", sourceIds: [S.water.id, S.system.id, S.assessment.id],
        },
      ],
      sources: sources("overview", "process", "intestine", "absorption", "system", "water", "assessment"),
      review: { status: "independent-review-required", notes: ["Kontrollér tyndtarmens markører, fødens vej og forskellen på digestion og absorption. Ingen behandling af gastroenteritis eller beregning af patientens væskebehov indgår."] },
    },
    {
      id: "digest-accessory-organs", title: "Lever, galdeblære og pancreas",
      objective: "Skeln mellem galdeproduktion, oplagring og pancreas' to udskillelsesveje.",
      minutes: 6, level: "Elev", legacyLessonIds: ["digest-accessory"], prerequisites: ["digest-food-route"],
      steps: [
        {
          id: "digest-accessory-bile", title: "Leveren producerer, galdeblæren lagrer",
          body: ["Leveren danner galde. Galdeblæren lagrer og koncentrerer den mellem måltider og kan tømme den gennem galdevejene til duodenum.", "Galdeblæren er dermed et reservoir, ikke produktionsstedet. Dens forbindelse til tarmen forklarer, hvordan galden kan blandes med føden uden, at føden passerer leveren."],
          sourceIds: [S.biliary.id, S.accessoryNci.id],
          illustration: { id: "gi-liver", focus: ["liver", "gallbladder", "bile-duct"] },
        },
        {
          id: "digest-accessory-fat", title: "Galdesalte gør fedtet lettere at arbejde med",
          body: ["Galdesalte hjælper med at fordele fedt i mindre dråber. Det giver større kontaktflade, så blandt andet pancreas' lipase lettere kan spalte fedtet.", "Galde er derfor ikke det samme som et fedtspaltende enzym. Galdesalte og enzymer bidrager på hver deres måde til nedbrydning og optagelse."],
          sourceIds: [S.accessoryNci.id, S.absorption.id],
          illustration: { id: "gi-liver", focus: ["bile-duct"], caption: "Galden føres mod duodenum. Fedtdråber og den kemiske nedbrydning er ikke vist." },
        },
        {
          id: "digest-accessory-exocrine", title: "Pancreas sender sekret til tarmen",
          body: ["Den eksokrine del af pancreas producerer fordøjelsesenzymer og bikarbonat. Sekretet føres gennem udførselsgangene til duodenum.", "Enzymerne nedbryder næringsstoffer. Bikarbonat bidrager til at neutralisere surt maveindhold, så miljøet passer bedre til tarmens fordøjelse."],
          sourceIds: [S.accessory.id, S.process.id],
          illustration: { id: "endocrine-pancreas", focus: ["pancreas", "pancreatic-duct", "duodenum"] },
        },
        {
          id: "digest-accessory-endocrine", title: "Hormonerne tager en anden vej",
          body: ["De Langerhanske øer er pancreas' endokrine væv. De frigiver blandt andet insulin og glukagon til blodet, hvorfra hormonerne kan påvirke andre væv.", "Den samme kirtel har altså både en udskillelse gennem en gang til tarmen og en udskillelse til blodet. Udførselsgangen transporterer ikke insulin."],
          sourceIds: [S.accessory.id],
          illustration: { id: "endocrine-islet", focus: ["islet", "acini", "capillary"], caption: "Skift fra organets form til dets væv: de endokrine øer ligger mellem eksokrint kirtelvæv." },
          terms: [{ term: "Eksokrin", definition: "Udskillelse gennem en gang til en overflade eller et hulrum." }, { term: "Endokrin", definition: "Hormonudskillelse til blodet." }],
        },
        {
          id: "digest-accessory-liver-metabolism", title: "Leveren forbinder måltidet med resten af kroppen",
          body: ["Portåren fører næringsrigt blod fra tarmen til leveren. Her kan næringsstoffer bearbejdes, lagres eller sendes videre.", "Glukose kan lagres som glykogen og frigives igen efter kroppens behov. Leverens funktion forbinder derfor fordøjelse med blodglukose og energiforsyning mellem måltider."],
          sourceIds: [S.glycogen.id, S.accessoryNci.id],
          illustration: { id: "gi-liver", focus: ["liver"], caption: "Figuren viser leverens form. Den enkelte levercelles lager af glykogen kan ikke ses." },
        },
      ],
      assessment: [
        {
          id: "theory-digest-gallbladder-location", kind: "anatomy", prompt: "Find det organ, der lagrer og koncentrerer galde.",
          illustration: "gi-liver", regions: ["liver", "gallbladder", "bile-duct"], correct: "gallbladder",
          explanation: "Galdeblæren ligger ved leverens underside. Leveren producerer galden; galdevejene leder den videre.",
          concept: "Produktion og oplagring af galde", revisitStepId: "digest-accessory-bile", sourceIds: [S.biliary.id],
        },
        {
          id: "theory-digest-secretion-classify", kind: "classify", prompt: "Hvor sendes stoffet hen fra pancreas?",
          items: [{ id: "enzymes", text: "Fordøjelsesenzymer" }, { id: "insulin", text: "Insulin" }, { id: "bicarbonate", text: "Bikarbonat i bugspyttet" }, { id: "glucagon", text: "Glukagon" }],
          categories: [{ id: "blood", text: "Til blodet" }, { id: "duodenum", text: "Gennem udførselsgangen til duodenum" }],
          correct: { enzymes: "duodenum", insulin: "blood", bicarbonate: "duodenum", glucagon: "blood" },
          explanation: "Det eksokrine sekret går til tarmen. Hormoner fra de endokrine øer går til blodet.",
          concept: "Pancreas' to udskillelsesveje", revisitStepId: "digest-accessory-endocrine", sourceIds: [S.accessory.id],
        },
        {
          id: "theory-digest-bile-choice", kind: "choice", prompt: "Hvilken beskrivelse af galdesalte er mest præcis?",
          options: [{ id: "enzyme", text: "De er enzymer, der spalter fedtets kemiske bindinger" }, { id: "emulsify", text: "De fordeler fedt i mindre dråber og hjælper fordøjelse og optagelse" }, { id: "acid", text: "De gør maveindholdet surt, før det når tarmen" }],
          correct: "emulsify", explanation: "Galdesaltenes emulgering hjælper enzymerne med at få adgang til fedtet. Det er en anden funktion end selve enzymspaltningen.",
          concept: "Galdesaltenes funktion", revisitStepId: "digest-accessory-fat", sourceIds: [S.accessoryNci.id, S.absorption.id],
        },
        {
          id: "theory-digest-liver-oral", kind: "oral", prompt: "Et måltids kulhydrat bliver til glukose, som optages i blodet. Forklar leverens rolle på vejen videre.",
          points: ["Blodet fra tarmen føres via portåresystemet til leveren.", "Leveren kan lagre glukose som glykogen eller lade glukose gå videre i kredsløbet.", "Leveren bidrager også til glukoseforsyningen mellem måltider."],
          explanation: "Leverens rolle rækker ud over galdeproduktion. Den forbinder optagelsen fra tarmen med hele kroppens stofskifte.",
          concept: "Leverens rolle efter absorption", revisitStepId: "digest-accessory-liver-metabolism", sourceIds: [S.glycogen.id, S.accessoryNci.id],
        },
      ],
      sources: sources("biliary", "accessoryNci", "absorption", "accessory", "process", "glycogen"),
      review: { status: "independent-review-required", notes: ["Kontrollér galdeblærens markør og koblingen mellem pancreasoversigten og øvævet. Funktionelle skel skal være tydelige uden at gøre den forenklede figur til en fuld vævsanalyse."] },
    },
    {
      id: "digest-abdominal-assessment", title: "Akutte mavesmerter",
      objective: "Beskriv forløb og ledsagesymptomer, og genkend oplysninger der ændrer alvorlighedsvurderingen.",
      minutes: 6, level: "Elev", legacyLessonIds: ["digest-acute-abdomen"],
      steps: [
        {
          id: "digest-abdomen-time-course", title: "Start med forløbet",
          body: ["Afklar, hvornår smerten begyndte, om den kom pludseligt, og hvordan den har udviklet sig. Spørg til placering, udstråling og lindrende eller forværrende forhold.", "Notér også, hvis smerten flytter sig. Patientens ord og en tidsangivelse giver mere brugbar information end en tidlig, usikker diagnose."],
          sourceIds: [S.abdomen.id],
          illustration: { id: "gi-digestive", focus: ["stomach", "small-intestine", "colon"], caption: "Placering giver spor, men ét smertepunkt kan ikke udpege diagnosen." },
        },
        {
          id: "digest-abdomen-other-systems", title: "Mavesmerter kan komme fra flere systemer",
          body: ["Ud over mave-tarm-kanalen kan urinveje, gynækologiske organer og sygdom uden for abdomen være forklaringen. Spørg blandt andet til vandladning og relevant graviditetsmulighed.", "En tidligere mavesygdom er baggrundsviden. Den udelukker ikke en ny årsag til dagens smerter."],
          sourceIds: [S.abdomen.id],
          illustration: { id: "renal-kidney", focus: ["pelvis", "ureter"], caption: "Urinvejene er et andet organsystem, som kan give smerter i samme region." },
        },
        {
          id: "digest-abdomen-associated", title: "Saml ledsageoplysningerne",
          body: ["Spørg til opkastning, afføring, luftafgang, blødning og feber. Tidligere operationer og medicin kan også ændre vurderingen.", "Skeln mellem det observerede og patientens beskrivelse: ‘kastede op to gange’ er mere præcist end ‘har nok en maveinfektion’."],
          sourceIds: [S.abdomen.id, S.assessment.id],
        },
        {
          id: "digest-abdomen-whole-patient", title: "Følg hele patienten",
          body: ["Se efter påvirkning af respiration, kredsløb og bevidsthed, og gentag vurderingen ved ændringer. Pludselige svære smerter, synkope eller hurtig forværring øger bekymringen.", "Smertens styrke alene afgør ikke alvorligheden. En patient med færre smerter kan stadig være kredsløbspåvirket."],
          sourceIds: [S.abdomen.id, S.assessment.id],
        },
        {
          id: "digest-abdomen-check", title: "Hvilken ændring vejer tungest?", body: [], sourceIds: [S.assessment.id],
          check: {
            id: "theory-digest-deterioration-check", kind: "choice", prompt: "En patient med mavesmerter bliver bleg, klam og fjern under samtalen. Hvad bør styre din næste vurdering?",
            options: [{ id: "abcde", text: "Den nye påvirkning af patientens tilstand" }, { id: "location", text: "At smerterne stadig sidder samme sted" }, { id: "history-first", text: "At den fulde smerteanamnese skal afsluttes først" }],
            correct: "abcde", explanation: "Ny påvirkning kræver en fornyet ABCDE-vurdering. En detaljeret anamnese må ikke forsinke håndtering af truede livsfunktioner.",
            concept: "Ændret tilstand under anamnesen", revisitStepId: "digest-abdomen-whole-patient", sourceIds: [S.assessment.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-digest-history-choice", kind: "choice", prompt: "Hvilken oplysning beskriver forløbet mest præcist?",
          options: [{ id: "assumption", text: "‘Sandsynligvis samme maveproblem som sidst.’" }, { id: "timeline", text: "‘Pludselig debut kl. 14; smerterne er tiltaget siden.’" }, { id: "score-only", text: "‘Smertescore 6, så tilstanden er moderat.’" }],
          correct: "timeline", explanation: "Debut og udvikling er konkrete observationer. Tidligere sygdom og en smertescore kan bidrage, men afgør ikke diagnosen eller alvorligheden.",
          concept: "Tidsforløb før antagelser", revisitStepId: "digest-abdomen-time-course", sourceIds: [S.abdomen.id],
        },
        {
          id: "theory-digest-abdominal-redflags", kind: "multi", prompt: "Hvilke to oplysninger øger bekymringen hos en patient med nyopståede mavesmerter?",
          options: [{ id: "syncope", text: "Patienten besvimede efter smerternes debut" }, { id: "stable-location", text: "Smerten har haft samme placering hele tiden" }, { id: "deteriorating", text: "Tiltagende konfusion og klam hud" }, { id: "previous", text: "Patienten har haft mavesmerter før, så årsagen er kendt" }],
          correct: ["syncope", "deteriorating"],
          explanation: "Synkope og ny almen påvirkning kan være alvorlige tegn. Uændret placering eller en tidligere episode gør ikke den aktuelle tilstand sikker.",
          concept: "Alvorlighed i den samlede tilstand", revisitStepId: "digest-abdomen-whole-patient", sourceIds: [S.abdomen.id, S.assessment.id],
        },
        {
          id: "theory-digest-observation-match", kind: "match", prompt: "Kobl oplysningen til det, den især belyser i anamnesen.",
          left: [{ id: "began", text: "Smerten begyndte brat for en time siden" }, { id: "urine", text: "Svie ved vandladning" }, { id: "medicine", text: "Daglig blodfortyndende medicin" }],
          right: [{ id: "background", text: "Medicin og risikobaggrund" }, { id: "course", text: "Debut og tidsforløb" }, { id: "associated", text: "Ledsagesymptom fra et andet organsystem" }],
          correct: { began: "course", urine: "associated", medicine: "background" },
          explanation: "En brugbar anamnese samler flere typer oplysninger. Ingen af dem står alene som en diagnose.",
          concept: "En målrettet abdominal anamnese", revisitStepId: "digest-abdomen-associated", sourceIds: [S.abdomen.id, S.bleedingDiagnosis.id],
        },
        {
          id: "theory-digest-abdomen-handover", kind: "oral", prompt: "Overlevér en patient med nye mavesmerter uden at gætte på diagnosen. Hvilke hovedpunkter vil du have med?",
          points: ["Debut, placering, udstråling og udvikling i smerterne.", "Ledsagesymptomer, relevant medicin, operationer og eventuel graviditetsmulighed.", "Aktuel ABCDE-påvirkning og ændringer under observationen."],
          explanation: "En præcis beskrivelse hjælper modtageren med at vurdere både årsager og hastende behov.",
          concept: "Præcis overlevering ved mavesmerter", revisitStepId: "digest-abdomen-associated", sourceIds: [S.abdomen.id, S.assessment.id],
        },
      ],
      sources: sources("abdomen", "assessment", "bleedingDiagnosis"),
      review: { status: "independent-review-required", notes: ["Kliniske vignetter og prioritering kræver gennemgang af en ambulanceunderviser. Lægehåndbogen bruges til sygehistorie og faresignaler; lokale undersøgelses-, analgesi- og visitationsinstrukser erstattes ikke."] },
    },
    {
      id: "digest-bleeding-signs", title: "Blodig opkastning og melæna",
      objective: "Beskriv hvor blodet viser sig, og forklar hvorfor udseendet ikke alene afgør alvorligheden.",
      minutes: 6, level: "Elev", legacyLessonIds: ["digest-bleeding"],
      steps: [
        {
          id: "digest-bleeding-route", title: "Beskriv opkast og afføring særskilt",
          body: ["Hæmatemese er blodig opkastning. Den kan indeholde friskt blod eller ligne kaffegrums. Melæna er sort, tjærelignende afføring på grund af fordøjet blod.", "Melæna stammer ofte fra øvre mave-tarm-kanal. Udseendet giver et spor, men kan ikke alene lokalisere blødningen præcist."],
          sourceIds: [S.bleeding.id, S.bleedingSymptoms.id],
          illustration: { id: "gi-digestive", focus: ["oesophagus", "stomach", "small-intestine", "colon"], caption: "Blod fra et sted i kanalen kan vise sig længere fremme. Figuren viser normal anatomi." },
          terms: [{ term: "Hæmatemese", definition: "Opkastning af blod, friskt eller kaffegrumslignende." }, { term: "Melæna", definition: "Sort, tjærelignende afføring som følge af blod i mave-tarm-kanalen." }],
        },
        {
          id: "digest-bleeding-airway", title: "Blod fra munden kan have flere kilder",
          body: ["Hæmoptyse er blodigt opspyt fra luftvejene. Det er noget andet end blodig opkastning, selv om blodet i begge tilfælde ses ved munden.", "Spørg, hvad der skete først: hoste, kvalme, opkastning eller blødning fra næse og mund. Beskriv hændelsen og vurder samtidig luftvej og respiration."],
          sourceIds: [S.haemoptysis.id, S.assessment.id],
          illustration: { id: "resp-airways", focus: ["trachea", "pharynx"], caption: "Luftvejen og fordøjelsesvejen ligger tæt. Blodets faktiske kilde skal afklares." },
        },
        {
          id: "digest-bleeding-volume", title: "Udseendet måler ikke hele blodtabet",
          body: ["Den synlige mængde kan være en lille del af et længere forløb. Blødning kan fortsætte inde i kanalen, og kaffegrumslignende opkast betyder ikke i sig selv, at patienten er stabil.", "Notér debut, gentagelser og det faktisk sete. Hold usikre mængdeangivelser adskilt fra målte værdier."],
          sourceIds: [S.bleeding.id, S.bleedingSymptoms.id],
        },
        {
          id: "digest-bleeding-perfusion", title: "Følg kredsløbet og kontakten",
          body: ["Tiltagende bleghed, klam hud, hurtig puls, svimmelhed eller ændret bevidsthed kan være tegn på alvorlig påvirkning. Følg udviklingen og vurder ABCDE.", "Et normalt enkeltblodtryk udelukker ikke tidlig kredsløbspåvirkning. Kroppen kan holde trykket oppe i en periode, selv om cirkulationen er belastet."],
          sourceIds: [S.assessment.id, S.bleedingSymptoms.id],
          illustration: { id: "heart-internal", focus: ["ra", "rv", "lv"], caption: "Blodtab kan mindske tilbageløb og hjertets fyldning. Figuren viser selve pumpen, ikke blødningsstedet." },
        },
        {
          id: "digest-bleeding-background", title: "Baggrunden kan ændre risikoen",
          body: ["Afklar blodfortyndende medicin, NSAID, tidligere mavesår eller GI-blødning og kendt leversygdom. Oplys også, om blødningen gentager sig, og om patientens tilstand ændres.", "Medicin og sygehistorie hjælper vurderingen; de erstatter ikke observation af den aktuelle patient. Overlevér både blødningstegn og klinisk udvikling."],
          sourceIds: [S.bleedingDiagnosis.id, S.bleedingSymptoms.id],
        },
      ],
      assessment: [
        {
          id: "theory-digest-bleeding-terms", kind: "match", prompt: "Kobl observationen til betegnelsen.",
          left: [{ id: "vomit", text: "Blodig opkastning" }, { id: "stool", text: "Sort, tjærelignende afføring på grund af blod" }, { id: "cough", text: "Blodigt opspyt fra luftvejene" }],
          right: [{ id: "haemoptysis", text: "Hæmoptyse" }, { id: "haematemesis", text: "Hæmatemese" }, { id: "melaena", text: "Melæna" }],
          correct: { vomit: "haematemesis", stool: "melaena", cough: "haemoptysis" },
          explanation: "Begreberne angiver, hvordan og hvor blodet viser sig. De beskriver ikke alene årsag eller samlet blodtab.",
          concept: "Præcise blødningstermer", revisitStepId: "digest-bleeding-airway", sourceIds: [S.bleeding.id, S.haemoptysis.id],
        },
        {
          id: "theory-digest-coffee-ground-choice", kind: "choice", prompt: "En patient har lidt kaffegrumslignende opkast, men bliver bleg, klam og svimmel. Hvilken vurdering er underbygget?",
          options: [{ id: "small-safe", text: "Den lille synlige mængde taler imod alvorlig blødning" }, { id: "appearance-safe", text: "Kaffegrumsudseende viser, at blødningen er ophørt" }, { id: "reassess", text: "Den kliniske påvirkning kræver samlet, fornyet vurdering" }],
          correct: "reassess", explanation: "Udseende og synlig mængde kan ikke afkræfte alvorlig påvirkning. Fund og udvikling skal vægte i ABCDE-vurderingen.",
          concept: "Udseende kontra klinisk tilstand", revisitStepId: "digest-bleeding-volume", sourceIds: [S.bleedingSymptoms.id, S.assessment.id],
        },
        {
          id: "theory-digest-melaena-name", kind: "short", prompt: "Hvad kaldes sort, tjærelignende afføring som følge af fordøjet blod?",
          correct: "melæna", accepted: ["melaena", "melena"],
          explanation: "Melæna er et blødningstegn. Afføringens farve alene fortæller ikke, hvor meget blod der er tabt.",
          concept: "Melæna", revisitStepId: "digest-bleeding-route", sourceIds: [S.bleeding.id],
        },
        {
          id: "theory-digest-bleeding-handover", kind: "oral", prompt: "Overlevér en patient med mistænkt GI-blødning. Hvad skal med ud over ‘der var blod’?",
          points: ["Blodig opkastning eller afføring: udseende, debut, gentagelser og det observerede forløb.", "Kredsløb, respiration, bevidsthed og ændringer over tid.", "Blodfortyndende medicin, NSAID og relevant tidligere GI-blødning, mavesår eller leversygdom."],
          explanation: "Overleveringen skal vise både blødningens form, risikobaggrunden og dens aktuelle betydning for patienten.",
          concept: "Overlevering ved GI-blødning", revisitStepId: "digest-bleeding-background", sourceIds: [S.bleedingDiagnosis.id, S.bleedingSymptoms.id, S.assessment.id],
        },
      ],
      sources: sources("bleeding", "haemoptysis", "bleedingSymptoms", "bleedingDiagnosis", "assessment"),
      review: { status: "independent-review-required", notes: ["Kontrollér skellet mellem hæmatemese og hæmoptyse, betydningen af kaffegrumsudseende og kompensation ved blødning. Kildernes konkrete væske-, ilt-, transfusions- og visitationsanbefalinger er ikke overført til dette forløb."] },
    },
    ...abdominalDepthTopics,
  ],
};
