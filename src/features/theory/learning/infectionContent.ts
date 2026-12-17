import { meningitisTopic } from "./meningitisContent";
import type { LearningSubject, Source } from "./types";

const checked = "2026-12-14";
const ap = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source => ({ id, title, url, scope, checked });
const S = {
  microbes: source("infection-os-microbes", "OpenStax · Types of Microorganisms, 1.3", "https://openstax.org/books/microbiology/pages/1-3-types-of-microorganisms", "physiology"),
  mrsa: { id: "infection-ssi-mrsa", title: "SSI · MRSA, resistens og bærertilstand", url: "https://antibiotika.ssi.dk/resistens/resistente-bakterier/mrsa", scope: "clinical", checked: "2026-12-17" } satisfies Source,
  resistance: { id: "infection-os-resistance", title: "OpenStax · Drug Resistance, 14.5", url: "https://openstax.org/books/microbiology/pages/14-5-drug-resistance", scope: "physiology", checked: "2026-12-17" } satisfies Source,
  colonisation: source("infection-cdc-colonisation", "CDC · Infection Control: glossary", "https://www.cdc.gov/infection-control/hcp/isolation-precautions/glossary.html"),
  disease: source("infection-os-disease", "OpenStax · Characteristics of Infectious Disease, 15.1", "https://openstax.org/books/microbiology/pages/15-1-characteristics-of-infectious-disease"),
  innate: source("infection-os-innate", "OpenStax · Barrier Defenses and the Innate Immune Response, 21.2", ap + "21-2-barrier-defenses-and-the-innate-immune-response", "physiology"),
  skinFindings: { id: "infection-lh-skin-findings", title: "Lægehåndbogen · Cellulit: kliniske fund og differentialdiagnoser", url: "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hud/tilstande-og-sygdomme/erytemer/cellulit/", scope: "clinical", checked: "2026-12-15" } satisfies Source,
  adaptive: source("infection-os-adaptive", "OpenStax · T lymphocytes and Their Functional Types, 21.3", ap + "21-3-the-adaptive-immune-response-t-lymphocytes-and-their-functional-types", "physiology"),
  antibodies: source("infection-os-antibodies", "OpenStax · B-lymphocytes and Antibodies, 21.4", ap + "21-4-the-adaptive-immune-response-b-lymphocytes-and-antibodies", "physiology"),
  antibiotics: source("infection-cdc-antibiotics", "CDC · Antibiotics: bacterial and viral infections", "https://www.cdc.gov/antibiotic-use/about/index.html"),
  nir: source("infection-ssi-nir-2026", "SSI · NIR Generelle og supplerende forholdsregler, herunder håndhygiejne, 2026", "https://hygiejne.ssi.dk/-/media/arkiv/subsites/infektionshygiejne/retningslinjer/nir/nir-for-generelle-og-supplerende-forholdsregler-herunder-hndhygiejne-final.pdf", "national"),
  prehospital: source("infection-ssi-prehospital", "SSI · NIR Præhospital infektionshygiejne, 2016", "https://hygiejne.ssi.dk/NIRpraehospital", "national"),
  sepsis: source("infection-who-sepsis", "WHO · Sepsis: definition and recognition", "https://www.who.int/news-room/fact-sheets/detail/sepsis"),
  temperature: source("infection-nice-assessment", "NICE NG253 · Face-to-face assessment, afsnit 1.3–1.4", "https://www.nice.org.uk/guidance/ng253/chapter/Face-to-face-assessment"),
  risk: source("infection-nice-risk", "NICE NG253 · Evaluating risk and clinical judgement", "https://www.nice.org.uk/guidance/ng253/chapter/Evaluating-risk"),
  ssc: source("infection-ssc-2026", "Surviving Sepsis Campaign · Adult sepsis guidelines, 2026", "https://sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026"),
  abcde: source("infection-rcuk-abcde", "Resuscitation Council UK · The ABCDE Approach", "https://www.resus.org.uk/library/abcde-approach"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

export const infectionSubject: LearningSubject = {
  id: "infection", title: "Infektion og hygiejne",
  description: "Forstå kroppens forsvar, bryd smitteveje, og genkend infektion med akut organpåvirkning.",
  area: "Sygdomme og patientgrupper", illustration: "resp-alveolar-wall",
  curriculum: { subject: "Sundheds- og sygdomslære 2–4 · Præhospitalt virke 1–3", pages: [30, 34, 35, 38, 39, 41], note: "Hygiejne følger SSI’s generelle principper. Lokale instrukser konkretiserer arbejdsgange, behandling og visitation." },
  topics: [
    {
      id: "infection-microbes", title: "Mikroorganismer møder kroppens forsvar",
      objective: "Skeln mellem mikroorganismer, kolonisation og infektion, og forklar medfødt og adaptivt forsvar.",
      minutes: 10, level: "Elev", legacyLessonIds: ["clinical-microbes"],
      steps: [
        {
          id: "infection-microbes-types", title: "Bakteriens egen celle",
          body: ["En bakterie er en encellet organisme uden cellekerne. Den har cellemembran, genetisk materiale og ribosomer, så den kan danne egne proteiner. Mange bakterier har en cellevæg; det er blandt andet et mål for visse antibiotika.", "Stafylokokker er runde bakterier (kokker). De kan findes på huden uden sygdom, men kan også give infektion, fx når hudbarrieren brydes."],
          sourceIds: [S.microbes.id, S.mrsa.id],
          illustration: { id: "microbe-staphylococci", caption: "Scanningselektronmikroskopi. Bakterierne er små i forhold til den hvide blodcelle." },
        },
        {
          id: "infection-microbes-virus", title: "Virus bruger værtscellen",
          body: ["En viruspartikel har arvemateriale i en proteinkapsel og hos nogle virus også en membran. Virus har ikke eget proteinsynteseapparat. Når virus kommer ind i en modtagelig celle, kan cellens processer bruges til at danne nye viruspartikler.", "Influenza er et eksempel på en virusinfektion i luftvejene. Antibakterielle antibiotika rammer ikke selve virusset. Feber eller hoste afslører ikke alene årsagen."],
          sourceIds: [S.microbes.id, S.antibiotics.id],
          illustration: { id: "microbe-influenza", caption: "Influenzavirus A i transmissionselektronmikroskop. Forstørrelsen er ikke den samme som på bakteriebilledet." },
        },
        {
          id: "infection-microbes-fungi", title: "Svampe er også celler",
          body: ["Svampeceller har cellekerne. Nogle svampe lever som gærceller, andre vokser som tråde. Candida kan indgå i normalfloraen, men kan også give infektion, især under bestemte forhold hos værten.", "Parasitter dækker blandt andet encellede organismer og flercellede orme. Organismernes forskelle er vigtige for at forstå smitte og hvorfor behandlinger ikke er ens."],
          sourceIds: [S.microbes.id, S.disease.id],
          illustration: { id: "microbe-candida", caption: "Candida albicans: runde gærceller og pseudohyfer i et opspytpræparat. Fundet beviser ikke alene infektion." },
        },
        {
          id: "infection-microbes-resistance", title: "Resistens sidder i mikroorganismen",
          body: ["Ved antibiotikaresistens tåler bakterier et antibiotikum, der ellers kan hæmme eller dræbe følsomme bakterier. Antibiotikaeksponering kan selektere resistente bakterier, så de udgør en større del af populationen. Resistens er ikke det samme som, at patientens krop har vænnet sig til antibiotika.", "MRSA er resistente stafylokokker. En bærer behøver ikke at være syg. Følg relevante infektionshygiejniske instrukser, uanset om der er symptomer."],
          sourceIds: [S.resistance.id, S.mrsa.id, S.nir.id],
          illustration: { id: "microbe-phagocytosis", caption: "En hvid blodcelle optager MRSA-bakterier. Resistens er en egenskab hos bakterierne, ikke et synligt farvefund." },
        },
        {
          id: "infection-microbes-resistance-check", title: "Hvem er resistent?",
          body: [], sourceIds: [S.resistance.id, S.mrsa.id],
          check: {
            id: "theory-infection-resistance-selection", kind: "choice",
            prompt: "Efter antibiotikaeksponering er en større andel af bakterierne resistente. Hvilken forklaring passer?",
            options: [{ id: "host", text: "Patienten har vænnet sig til antibiotika" }, { id: "selection", text: "Følsomme bakterier hæmmes, mens resistente kan overleve og formere sig" }, { id: "virus", text: "Bakterierne er blevet til virus" }],
            correct: "selection", explanation: "Antibiotika kan selektere bakterier med resistensegenskaber. Det er mikroorganismen, ikke patientens krop, som er resistent over for lægemidlet.",
            concept: "Selektion af resistente bakterier", revisitStepId: "infection-microbes-resistance", sourceIds: [S.resistance.id, S.mrsa.id],
          },
        },
        {
          id: "infection-microbes-colonisation", title: "Et fund er ikke automatisk sygdom",
          body: ["Kolonisation betyder, at mikroorganismer findes og formerer sig på eller i kroppen uden den vævsskade eller sygdomsreaktion, som kendetegner infektion. En bærer kan stadig bidrage til smitte.", "Infektion kan også være uden tydelige symptomer. Derfor kan hverken et positivt mikrobiologisk fund eller fravær af symptomer fortolkes alene."],
          sourceIds: [S.colonisation.id, S.disease.id],
        },
        {
          id: "infection-microbes-barrier", title: "Forsvaret starter ved overfladen",
          body: ["Hudens ydre lag og slimhindernes barrierer begrænser indtrængen. I luftvejene hjælper slim og cilier med at flytte materiale væk.", "Et sår bryder en del af barrieren. Det forklarer, hvorfor rent udstyr og beskyttelse af indstikssteder betyder noget, selv før der er tegn på infektion."],
          sourceIds: [S.innate.id, S.nir.id],
          illustration: { id: "skin-epidermis", focus: ["stratum-corneum", "epidermis"], caption: "Hornlaget og det sammenhængende epitel bidrager til hudens barriere." },
        },
        {
          id: "infection-microbes-innate", title: "Hurtig reaktion og oprydning",
          body: ["Det medfødte immunforsvar omfatter blandt andet fagocytter, som optager partikler og mikroorganismer. Alveolære makrofager arbejder lokalt i lungernes små luftrum.", "Inflammation kan give rødme, varme, hævelse og smerte. Reaktionen ses også ved vævsskade uden infektion, så inflammation og infektion er forskellige begreber."],
          sourceIds: [S.innate.id, S.skinFindings.id],
          illustration: { id: "clinical-leg-redness", caption: "Rødme er ét fund. Varme, ømhed, tidsforløb og almen tilstand må undersøges; farven alene beviser ikke infektion." },
        },
        {
          id: "infection-microbes-adaptive", title: "Et mere målrettet svar kan huskes",
          body: ["B- og T-lymfocytter indgår i det adaptive immunforsvar. B-celler kan udvikles til plasmaceller, der udskiller antistoffer. T-celler kan blandt andet styre responsen eller angribe inficerede celler.", "Hukommelsesceller kan give et hurtigere og stærkere svar ved senere møde med samme antigen. Det medfødte og adaptive forsvar samarbejder gennem forløbet."],
          sourceIds: [S.adaptive.id, S.antibodies.id],
        },
        {
          id: "infection-microbes-check", title: "Rødme: hvad kan du konkludere?", body: [], sourceIds: [S.innate.id],
          check: {
            id: "theory-infection-inflammation-check", kind: "choice", prompt: "Et nyligt forstuvet led bliver varmt og hævet. Hvilken forklaring er fagligt korrekt?",
            options: [{ id: "bacteria", text: "Varme og hævelse beviser bakteriel infektion" }, { id: "inflammation", text: "Vævsskaden kan udløse inflammation uden infektion" }, { id: "none", text: "Immunforsvaret reagerer kun, hvis der er mikroorganismer" }], correct: "inflammation",
            explanation: "Inflammation er en reaktion på blandt andet infektion eller vævsskade. De synlige tegn afgør ikke alene årsagen.",
            concept: "Inflammation er bredere end infektion", revisitStepId: "infection-microbes-innate", sourceIds: [S.innate.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-infection-defence-classify", kind: "classify", prompt: "Placér hvert eksempel ved den del af forsvaret, det bedst beskriver.",
          items: [{ id: "skin", text: "Intakt hornlag begrænser indtrængen" }, { id: "phagocyte", text: "En makrofag optager en mikroorganisme" }, { id: "memory", text: "Hukommelseslymfocytter reagerer ved nyt møde" }],
          categories: [{ id: "adaptive", text: "Adaptivt forsvar" }, { id: "barrier", text: "Fysisk barriere" }, { id: "innate-cell", text: "Medfødt celleforsvar" }],
          correct: { skin: "barrier", phagocyte: "innate-cell", memory: "adaptive" },
          explanation: "Barrierer hører til det medfødte forsvar, men er her skilt fra dets aktive celler. Hukommelseslymfocytter indgår i det adaptive forsvar.",
          concept: "Forsvarets forskellige opgaver", revisitStepId: "infection-microbes-adaptive", sourceIds: [S.innate.id, S.adaptive.id],
        },
        {
          id: "theory-infection-colonisation-choice", kind: "choice", prompt: "En person er kendt bærer af en bakterie uden tegn på sygdom. Hvad betyder det for forståelsen af kolonisation?",
          options: [{ id: "transmission", text: "Bærertilstand kan forekomme uden sygdom og stadig være relevant for smitte" }, { id: "always", text: "Ethvert bakteriefund betyder aktiv infektion" }, { id: "never", text: "Mikroorganismer kan kun overføres fra personer med feber" }], correct: "transmission",
          explanation: "Kolonisation er ikke det samme som infektion med sygdom. Bærere kan stadig være en kilde til overførsel af mikroorganismer.",
          concept: "Bærertilstand og smitterisiko", revisitStepId: "infection-microbes-colonisation", sourceIds: [S.colonisation.id, S.prehospital.id],
        },
        {
          id: "theory-infection-microbes-multi", kind: "multi", prompt: "Vælg de to korrekte udsagn om mikroorganismer og behandling.",
          options: [{ id: "virus-cell", text: "Virus er små bakterieceller" }, { id: "host", text: "Virus bruger værtscellers processer til at formere sig" }, { id: "antibiotic-virus", text: "Antibiotika rettet mod bakterier virker direkte på virus" }, { id: "other", text: "Svampe og parasitter kan også give infektion" }], correct: ["host", "other"],
          explanation: "Virus, bakterier, svampe og parasitter er forskellige. Antibakteriel behandling er ikke en behandling af virus som målorganisme.",
          concept: "Forskellige sygdomsfremkaldere", revisitStepId: "infection-microbes-types", sourceIds: [S.microbes.id, S.antibiotics.id],
        },
        {
          id: "theory-infection-defence-oral", kind: "oral", prompt: "En bakterie kommer gennem en hudskade. Forklar forskellen på barrieren, den hurtige medfødte reaktion og det adaptive svar.",
          points: ["Hudbarrieren begrænser normalt indtrængen; en skade bryder den lokalt.", "Medfødte mekanismer som fagocytter og inflammation reagerer hurtigt og hjælper det videre forsvar.", "B- og T-lymfocytter giver et specifikt svar; plasmaceller udskiller antistoffer, og hukommelsesceller kan bidrage ved senere møde."],
          explanation: "Forsvarets dele overlapper og samarbejder. De er ikke tre helt adskilte faser, som venter på hinanden.",
          concept: "Samarbejde i immunforsvaret", revisitStepId: "infection-microbes-adaptive", sourceIds: [S.innate.id, S.adaptive.id, S.antibodies.id],
        },
      ],
      sources: sources("microbes", "mrsa", "resistance", "colonisation", "disease", "innate", "skinFindings", "adaptive", "antibodies", "antibiotics", "nir", "prehospital"),
      review: { status: "independent-review-required", notes: ["Kontrollér skellet mellem kolonisation, asymptomatisk infektion og sygdom. Mikroskopifigurerne har forskellige forstørrelser; farvelægning er ikke naturlig farve, og resistens kan ikke ses på figuren. Barrierer er en del af det medfødte forsvar; kategoriseringsopgaven adskiller fysisk barriere og medfødte celler af pædagogiske grunde."] },
    },
    {
      id: "infection-control", title: "Bryd smittekæden under arbejdet",
      objective: "Vælg håndhygiejne og arbejdsgang ud fra forurening, eksponering og den næste opgave.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-infection-control"], prerequisites: ["infection-microbes"],
      steps: [
        {
          id: "infection-control-transfer", title: "Følg forureningen gennem opgaven",
          body: ["En brugt handske kan flytte mikroorganismer fra patienten til en skærm og derfra til rent udstyr. Indirekte kontaktsmitte bruger netop et mellemled.", "Planlæg, hvor rent og brugt materiale lægges. Hud og slimhinder er relevante kontaktflader; beskadiget hud kan samtidig give mikroorganismer en indgang."],
          sourceIds: [S.prehospital.id, S.nir.id],
          illustration: { id: "skin-servier", focus: ["epidermis"], caption: "Intakt epidermis beskytter vævet mod indtrængen udefra." },
        },
        {
          id: "infection-control-hands", title: "Vælg metoden efter hænderne og kontakten",
          body: ["Hånddesinfektion er førstevalg på synligt rene, tørre hænder. Synlig forurening, fugt eller risiko for fækal forurening kræver håndvask, tørring og efterfølgende hånddesinfektion.", "Handsker fjernes efter opgaven og skiftes mellem procedurer. Udfør håndhygiejne også ved handskeskift; en ny handske gør ikke en forurenet hånd ren."],
          sourceIds: [S.nir.id],
        },
        {
          id: "infection-control-exposure", title: "Værnemidler skal passe til eksponeringen",
          body: ["Tænk før opgaven: Kan hud, arbejdsdragt, øjne, næse eller mund blive udsat for stænk eller andet smitsomt materiale? Vælg værnemidler efter opgaven, smittevejen og den aktuelle instruks.", "Slimhinder er mulige indgangsporte. Handsker beskytter derfor ikke alene mod enhver form for eksponering."],
          sourceIds: [S.nir.id, S.prehospital.id],
          illustration: { id: "resp-airways", focus: ["nasal-cavity", "oral-cavity"], caption: "Næse og mund har slimhinder, som kan udsættes for smitte." },
        },
        {
          id: "infection-control-clean", title: "Beskyt det rene, mens du arbejder",
          body: ["Ved en aseptisk opgave skal de kritiske dele og patientens indstikssted beskyttes mod kontaminering. Berøring med en brugt handske kan ødelægge den beskyttelse, selv om handsken ser ren ud.", "Hold brugt udstyr væk fra det rene område. Genanvendeligt udstyr rengøres og desinficeres efter dets anvisninger og lokale procedurer, før det igen indgår i en ren opgave."],
          sourceIds: [S.nir.id, S.prehospital.id],
          terms: [{ term: "Kontaminering", definition: "Tilførsel af forurening, herunder mikroorganismer, til en overflade eller et område." }],
        },
        {
          id: "infection-control-check", title: "Fra uren opgave til rent udstyr", body: [], sourceIds: [S.nir.id],
          check: {
            id: "theory-infection-handwashing-order", kind: "order", prompt: "Efter en opgave med risiko for fækal forurening er handskerne fjernet. Vælg håndhygiejnens tre led i rækkefølge før næste rene opgave.",
            options: [{ id: "disinfect", text: "Udfør hånddesinfektion og lad hænderne tørre" }, { id: "wash", text: "Vask hænder med vand og sæbe" }, { id: "dry", text: "Tør hænderne grundigt" }], correct: ["wash", "dry", "disinfect"],
            explanation: "Ved risiko for fækal forurening går håndvask forud for hånddesinfektion. Hænderne skal være tørre, før desinfektionsmidlet påføres.",
            concept: "Korrekt metode ved fækal risiko", revisitStepId: "infection-control-hands", sourceIds: [S.nir.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-infection-hygiene-classify", kind: "classify", prompt: "Vælg håndhygiejnemetode i de tre situationer. Ingen af dem omhandler fødevarehåndtering.",
          items: [{ id: "clean", text: "Synligt rene, tørre hænder uden fækal risiko" }, { id: "wet", text: "Fugtige eller synligt snavsede hænder" }, { id: "faecal", text: "Synligt rene hænder efter risiko for fækal forurening" }],
          categories: [{ id: "wash-disinfect", text: "Vask, tør, desinficér" }, { id: "disinfect", text: "Hånddesinfektion" }],
          correct: { clean: "disinfect", wet: "wash-disinfect", faecal: "wash-disinfect" },
          explanation: "Hændernes udseende er ikke det eneste kriterium: fækal risiko kræver håndvask før hånddesinfektion, også når hænderne ser rene ud.",
          concept: "Metode vælges efter tilstand og eksponering", revisitStepId: "infection-control-hands", sourceIds: [S.nir.id],
        },
        {
          id: "theory-infection-used-glove", kind: "choice", prompt: "En kollega har berørt urent udstyr med en handske og vil nu røre en kritisk del af rent udstyr. Hvad er problemet?",
          options: [{ id: "same-patient", text: "Der er ingen risiko, når udstyret er til samme patient" }, { id: "appearance", text: "Risikoen afhænger kun af, om handsken har synlige pletter" }, { id: "transfer", text: "Handsken kan overføre mikroorganismer til den kritiske del" }], correct: "transfer",
          explanation: "Forurening er ofte usynlig. Afslut den urene opgave, fjern handsker, udfør håndhygiejne og beskyt de kritiske dele i den rene opgave.",
          concept: "Handsker og aseptik", revisitStepId: "infection-control-clean", sourceIds: [S.nir.id, S.prehospital.id],
        },
        {
          id: "theory-infection-break-chain", kind: "multi", prompt: "Hvilke to handlinger bryder en mulig indirekte smittevej i ambulancen?",
          options: [{ id: "separate", text: "Hold brugt materiale adskilt fra rent udstyr" }, { id: "glove-screen", text: "Betjen rene kontaktflader med den samme brugte handske" }, { id: "clean", text: "Genbehandl genanvendeligt udstyr efter anvisning før genbrug" }, { id: "visible", text: "Betragt alle overflader uden synligt snavs som rene" }], correct: ["separate", "clean"],
          explanation: "Adskillelse og korrekt genbehandling reducerer overførsel gennem udstyr og overflader. Synligt rent er ikke det samme som fri for mikroorganismer.",
          concept: "Smittevejen gennem omgivelserne", revisitStepId: "infection-control-transfer", sourceIds: [S.nir.id, S.prehospital.id],
        },
        {
          id: "theory-infection-clean-transition-oral", kind: "oral", prompt: "Du er færdig med en uren opgave og skal klargøre rent udstyr. Forklar, hvordan du beskytter hænderne, udstyret og det rene arbejdsområde.",
          points: ["Afslut den urene opgave og fjern de brugte handsker.", "Vælg håndhygiejne efter forurening, fugt og fækal risiko; brug nye handsker, hvis næste opgave kræver dem.", "Hold rent og brugt adskilt, undgå berøring af kritiske dele, og vælg øvrige værnemidler efter eksponering."],
          explanation: "Smitteforebyggelse kræver en sammenhængende arbejdsgang. Et handskeskift alene løser ikke alle overførselsveje.",
          concept: "Skift fra urent til rent", revisitStepId: "infection-control-clean", sourceIds: [S.nir.id, S.prehospital.id],
        },
      ],
      sources: sources("nir", "prehospital"),
      review: { status: "independent-review-required", notes: ["SSI's endelige sammenlagte NIR 2026 styrer håndhygiejne, handsker, værnemidler og aseptik. Præhospital NIR 2016 bruges kun som miljøspecifikt supplement. Kontrollér lokal implementering; ingen specifik mikroorganismes isolationsregime, desinfektionsprodukt eller masketype er ordineret."] },
    },
    {
      id: "infection-sepsis", title: "Infektion med tegn på organpåvirkning",
      objective: "Genkend bekymrende ændringer ved mulig infektion, og forklar hvorfor temperatur og score ikke kan stå alene.",
      minutes: 7, level: "Elev", legacyLessonIds: ["clinical-sepsis"], prerequisites: ["infection-microbes"],
      steps: [
        {
          id: "infection-sepsis-definition", title: "Se efter konsekvensen for organerne",
          body: ["Sepsis er livstruende organpåvirkning som følge af kroppens dysregulerede reaktion på infektion. Det kan udvikle sig fra forskellige infektionsfoci, og kilden er ikke altid tydelig ved første kontakt.", "Spørgsmålet bliver derfor både: ‘Kan der være infektion?’ og ‘Er der ny påvirkning af vitale funktioner?’ En endelig mikrobiologisk forklaring behøver ikke foreligge, før bekymringen tages alvorligt."],
          sourceIds: [S.sepsis.id, S.ssc.id],
        },
        {
          id: "infection-sepsis-function", title: "Ny forvirring er en ændring i funktion",
          body: ["Ved mulig infektion er ny konfusion, hurtig eller besværet respiration og påvirket kredsløb bekymrende fund. De er ikke hver for sig specifikke for sepsis.", "Spørg patient og pårørende, hvordan personen plejer at være. ‘Han kan normalt føre en samtale’ giver et nødvendigt sammenligningsgrundlag, når kontakten nu er ændret."],
          sourceIds: [S.sepsis.id, S.temperature.id],
          illustration: { id: "neuro-brain", caption: "Ændret bevidsthed og adfærd giver oplysninger om hjernens aktuelle funktion." },
        },
        {
          id: "infection-sepsis-urine", title: "Spørg til, hvad kroppen stadig kan",
          body: ["Markant mindre urin end vanligt kan være endnu et tegn på organpåvirkning. Spørg til sidste vandladning og udviklingen sammen med indtag, tab og øvrige fund.", "Nedsat vandladning kan have flere årsager. Ved mulig infektion og andre nye påvirkninger øger oplysningen bekymringen; den stiller ikke alene diagnosen."],
          sourceIds: [S.sepsis.id, S.temperature.id],
          illustration: { id: "renal-kidney", focus: ["pelvis", "ureter"], caption: "Sammenhold ændret vandladning med patientens øvrige funktioner." },
        },
        {
          id: "infection-sepsis-temperature", title: "Sepsis kan opstå uden feber",
          body: ["Ved sepsis kan temperaturen være høj, normal eller lav. Især ældre, skrøbelige eller immunsvækkede patienter kan mangle feber.", "Spørg, hvordan patienten plejer at være. Ny konfusion ved mulig infektion er et faresignal."],
          diagram: { kind: "sequence", title: "En pårørende fortæller", items: [
            { label: "I morges", detail: "»Hun læste avisen som altid.«" },
            { label: "Nu", detail: "»Hun ved ikke, hvor hun er.«" },
            { label: "Temperatur", detail: "37,1 °C udelukker ikke sepsis." },
          ] },
          sourceIds: [S.temperature.id, S.sepsis.id],
        },
        {
          id: "infection-sepsis-screening", title: "Fortæl, hvad der vækker mistanke om sepsis",
          body: ["Et struktureret screeningsredskab kan støtte vurderingen, men skal fortolkes sammen med kliniske fund og patientens udgangspunkt. En lav score afkræfter ikke alene en alvorlig mistanke.", "Gentag ABCDE og formidl mulig infektion, nye funktionsændringer, målinger og tidsforløb. Tilkald hurtigt den relevante hjælp efter lokal instruks ved mistanke om akut organpåvirkning."],
          sourceIds: [S.risk.id, S.ssc.id, S.abcde.id],
        },
        {
          id: "infection-sepsis-check", title: "En normal temperatur i et ændret forløb", body: [], sourceIds: [S.temperature.id, S.sepsis.id],
          check: {
            id: "theory-infection-sepsis-no-fever", kind: "choice", prompt: "En ældre patient med mulig infektion er nykonfus og mere medtaget end vanligt. Temperaturen er 36,8 °C. Hvilken konklusion er bedst?",
            options: [{ id: "excluded", text: "Normal temperatur udelukker sepsis" }, { id: "wait", text: "Man må afvente feber, før bekymringen eskaleres" }, { id: "concern", text: "Den nye påvirkning er bekymrende trods normal temperatur" }], correct: "concern",
            explanation: "Feber er ikke nødvendig for sepsismistanke. Mulig infektion og akut ændret funktion kræver samlet og hurtig vurdering.",
            concept: "Temperatur i kontekst", revisitStepId: "infection-sepsis-temperature", sourceIds: [S.temperature.id, S.sepsis.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-infection-sepsis-function-multi", kind: "multi", prompt: "En voksen har mulig infektion. Hvilke to oplysninger peger mest direkte på ny funktionspåvirkning?",
          options: [{ id: "confusion", text: "Ny forvirring sammenlignet med vanlig tilstand" }, { id: "stable", text: "Uændret kendt bevægelsesbesvær gennem flere år" }, { id: "urine", text: "Markant mindre urin end vanligt under det aktuelle forløb" }, { id: "old", text: "En tidligere infektion, som er overstået for flere år siden" }], correct: ["confusion", "urine"],
          explanation: "Akutte ændringer i bevidsthed og vandladning er relevante for organfunktion. De skal undersøges i sammenhæng med andre fund og mulige årsager.",
          concept: "Nyt i forhold til udgangspunktet", revisitStepId: "infection-sepsis-function", sourceIds: [S.sepsis.id, S.temperature.id],
        },
        {
          id: "theory-infection-sepsis-information-match", kind: "match", prompt: "Forbind oplysningen med dens mest direkte rolle i vurderingen.",
          left: [{ id: "new", text: "‘I dag svarer hun usammenhængende’" }, { id: "usual", text: "‘Normalt fører hun en klar samtale’" }, { id: "started", text: "‘Ændringen begyndte i morges’" }],
          right: [{ id: "timeline", text: "Tidsforløb" }, { id: "baseline", text: "Vanlig funktion" }, { id: "current", text: "Aktuel ændring i funktion" }],
          correct: { new: "current", usual: "baseline", started: "timeline" },
          explanation: "Den aktuelle tilstand bliver tydeligere, når den sammenholdes med udgangspunktet og tidspunktet for ændringen.",
          concept: "En brugbar beskrivelse af ændringen", revisitStepId: "infection-sepsis-function", sourceIds: [S.temperature.id, S.abcde.id],
        },
        {
          id: "theory-infection-sepsis-low-score", kind: "choice", prompt: "En screening giver få point, men patienten bliver klinisk dårligere med mulig infektion. Hvad bør styre det næste skridt?",
          options: [{ id: "reassess", text: "Den samlede bekymring: gentag vurderingen og eskalér relevant" }, { id: "score-only", text: "Kun det samlede pointtal; lave point afslutter vurderingen" }, { id: "microbe-first", text: "Afvent identifikation af mikroorganismen før ny vurdering" }], correct: "reassess",
          explanation: "En score understøtter klinisk vurdering. Forværring kræver handling, også når et redskab ikke giver et højt samlet tal.",
          concept: "Screening med klinisk dømmekraft", revisitStepId: "infection-sepsis-screening", sourceIds: [S.risk.id, S.ssc.id, S.abcde.id],
        },
        {
          id: "theory-infection-sepsis-oral", kind: "oral", prompt: "Overlevér en opdigtet patient med mulig infektion og ny organpåvirkning. Hvad skal modtageren høre for at forstå din bekymring?",
          points: ["Hvilke oplysninger der giver mistanke om infektion, også hvis fokus er usikkert.", "Nye påvirkninger af vitale funktioner sammenholdt med vanlig tilstand og tidsforløb.", "Gentagne fund, indsatser og respons samt behov for hurtig videre vurdering efter lokal instruks."],
          explanation: "Overleveringen skal gøre mistanke og udvikling konkret. Temperatur, score eller et enkelt fund kan ikke bære hele forklaringen.",
          concept: "Formidl sepsismistanken", revisitStepId: "infection-sepsis-screening", sourceIds: [S.sepsis.id, S.risk.id, S.ssc.id, S.abcde.id],
        },
      ],
      sources: sources("sepsis", "temperature", "risk", "ssc", "abcde"),
      review: { status: "independent-review-required", notes: ["Voksne er den kliniske referenceramme. Kontrollér sepsisdefinition, atypisk temperaturrespons og eskalation mod lokale instrukser. NICE/SSC bruges til vurderingsprincipper, ikke som dansk præhospital ordination. Ingen antibiotikadoser, væskebolus, risikoscoregrænser eller visitationstærskler indgår."] },
    },
    meningitisTopic,
  ],
};
