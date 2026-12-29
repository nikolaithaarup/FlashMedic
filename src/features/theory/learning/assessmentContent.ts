import type { LearningSubject, Source } from "./types";
import { assessmentScenariosTopic } from "./assessmentScenariosContent";

const checked = "2026-12-14";
const ap = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source => ({ id, title, url, scope, checked });
const S = {
  abcde: source("assessment-rcuk-abcde", "Resuscitation Council UK · The ABCDE Approach", "https://www.resus.org.uk/library/abcde-approach"),
  bec: source("assessment-who-bec", "WHO/ICRC · Basic Emergency Care", "https://www.who.int/publications/i/item/9789241513081"),
  history: source("assessment-os-history", "OpenStax · Health History, 6.3", "https://openstax.org/books/medical-surgical-nursing/pages/6-3-health-history"),
  subjective: source("assessment-os-signs", "OpenStax · Characteristics of Infectious Disease, 15.1: signs and symptoms", "https://openstax.org/books/microbiology/pages/15-1-characteristics-of-infectious-disease"),
  oximetry: source("assessment-fda-oximetry", "FDA · Pulse Oximeter Basics: measurement and limitations", "https://www.fda.gov/consumers/consumer-updates/pulse-oximeter-basics"),
  oxygen: source("assessment-os-oxygen", "OpenStax · Transport of Gases, 22.5", ap + "22-5-transport-of-gases", "physiology"),
  cardiac: source("assessment-os-cardiac", "OpenStax · Cardiac Physiology, 19.4", ap + "19-4-cardiac-physiology", "physiology"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

export const assessmentSubject: LearningSubject = {
  id: "assessment", title: "Patientvurdering",
  description: "Find det tidskritiske, stil målrettede spørgsmål, og få målingerne til at give mening.",
  area: "Undersøgelse og behandling", illustration: "resp-airways",
  curriculum: { subject: "Sundheds- og sygdomslære 1 · Præhospitalt virke 2–3 og 6–7", pages: [31, 34, 38, 47, 49], note: "Grundlæggende vurdering og de integrerede cases er på Elev-niveau. Fordybelsen i iltlevering bevarer Paramediciner-niveauet fra den oprindelige lektion." },
  topics: [
    {
      id: "assessment-abcde", title: "ABCDE: vurder, handl, vurder igen",
      objective: "Prioritér akutte fund i ABCDE, og forklar hvornår vurderingen skal gentages.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-abcde"],
      steps: [
        {
          id: "assessment-abcde-priority", title: "Begynd med det, der haster",
          body: ["Det første blik starter allerede ved kontakten: Kan patienten svare, hvordan bevæger brystkassen sig, og virker patienten akut påvirket? Tilkald relevant hjælp tidligt.", "ABCDE giver en systematik, mens du undersøger og handler. Et livstruende fund håndteres, når det opdages. Ved erkendt hjertestop følger genoplivning straks den gældende algoritme."],
          sourceIds: [S.abcde.id, S.bec.id],
        },
        {
          id: "assessment-abcde-ab", title: "A og B stiller forskellige spørgsmål",
          body: ["A handler om fri luftvej. B handler om vejrtrækningens funktion: frekvens, dybde, symmetri, lyde og arbejde. En fri passage garanterer ikke tilstrækkelig ventilation.", "Lyt også til talen. Korte sætninger og pauser for at trække vejret kan være værdifulde observationer, før monitoren er klar."],
          sourceIds: [S.abcde.id],
          illustration: { id: "resp-airways", focus: ["larynx", "trachea"], caption: "Følg luftens passage gennem svælg, larynx og trachea." },
        },
        {
          id: "assessment-abcde-cde", title: "Se efter funktion i hele kroppen",
          body: ["Ved C sammenholder du puls, hud, blødning og blodtryk. Ved D vurderer du blandt andet bevidsthed og relevante reversible årsager. En ændring kan skyldes problemer tidligere i ABCDE.", "E giver plads til den øvrige undersøgelse, temperatur og omgivelser. Undersøg systematisk, og beskyt samtidig patientens værdighed og varme."],
          sourceIds: [S.abcde.id],
          illustration: { id: "neuro-brain", caption: "Hjernens funktion forbinder D med ventilationen og blodforsyningen tidligere i ABCDE." },
        },
        {
          id: "assessment-abcde-repeat", title: "Et fund skal have et efterbillede",
          body: ["Efter en indsats undersøger du, om den ønskede effekt kom, og om noget andet ændrede sig. Ny forværring udløser en ny vurdering af de vitale funktioner.", "Fordel opgaver i teamet: En kollega kan klargøre monitorering, mens en anden undersøger. Sig fund, handling og respons højt, så alle arbejder ud fra samme billede."],
          sourceIds: [S.abcde.id, S.bec.id],
        },
        {
          id: "assessment-abcde-check", title: "Hvad kommer først?", body: [], sourceIds: [S.abcde.id],
          check: {
            id: "theory-assessment-airway-priority", kind: "choice", prompt: "Ved A finder teamet tegn på truet luftvej. Hvad er den rigtige prioritering?",
            options: [{ id: "complete", text: "Gennemfør B–E, så hele vurderingen foreligger" }, { id: "act", text: "Håndtér luftvejstruslen og tilkald relevant hjælp" }, { id: "monitor", text: "Afvent monitorens tal, før fundet vurderes" }], correct: "act",
            explanation: "Livstruende fund kræver handling, når de erkendes. Vurderingen fortsætter og gentages sammen med indsatsen.",
            concept: "Tidskritisk prioritering", revisitStepId: "assessment-abcde-priority", sourceIds: [S.abcde.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-assessment-abcde-match", kind: "match", prompt: "Forbind hvert undersøgelsesfokus med det mest direkte ABCDE-led.",
          left: [{ id: "passage", text: "Fri luftvej" }, { id: "work", text: "Vejrtrækningsarbejde" }, { id: "consciousness", text: "Bevidsthedsniveau" }],
          right: [{ id: "d", text: "D · Disability" }, { id: "a", text: "A · Airway" }, { id: "b", text: "B · Breathing" }],
          correct: { passage: "a", work: "b", consciousness: "d" },
          explanation: "A undersøger passagen, B vejrtrækningen og D neurologisk funktion. Fund kan hænge sammen på tværs af leddene.",
          concept: "ABCDE's undersøgelsesfokus", revisitStepId: "assessment-abcde-ab", sourceIds: [S.abcde.id],
        },
        {
          id: "theory-assessment-reassessment-order", kind: "order", prompt: "Teamet har genkendt et akut problem. Vælg de næste tre led i arbejdsforløbet i rækkefølge.",
          options: [{ id: "revise", text: "Tilpas planen til den nye vurdering" }, { id: "intervene", text: "Iværksæt relevant indsats" }, { id: "reassess", text: "Vurder patienten og indsatsens effekt igen" }], correct: ["intervene", "reassess", "revise"],
          explanation: "Indsats, ny vurdering og tilpasning danner en gentaget arbejdsgang. Ved forværring må teamet reagere med det samme.",
          concept: "Respons styrer næste handling", revisitStepId: "assessment-abcde-repeat", sourceIds: [S.abcde.id, S.bec.id],
        },
        {
          id: "theory-assessment-team-multi", kind: "multi", prompt: "Hvilke to handlinger understøtter en fælles ABCDE-vurdering?",
          options: [{ id: "roles", text: "Fordel opgaver, så relevante indsatser kan ske parallelt" }, { id: "silent", text: "Gem ændringer i patientens tilstand til den endelige overlevering" }, { id: "once", text: "Betragt det første normale fund som gældende under hele turen" }, { id: "response", text: "Del kritiske fund og respons på indsatsen med teamet" }], correct: ["roles", "response"],
          explanation: "Tydelige roller og løbende kommunikation gør det muligt at opdage udvikling og reagere sammen.",
          concept: "Fælles situationsforståelse", revisitStepId: "assessment-abcde-repeat", sourceIds: [S.abcde.id, S.bec.id],
        },
        {
          id: "theory-assessment-abcde-oral", kind: "oral", prompt: "En kollega siger: ‘ABCDE er færdig, så vi kan krydse den af.’ Forklar, hvad du vil følge under det videre forløb.",
          points: ["Vitale funktioner kan ændre sig, selv efter en komplet første vurdering.", "Efter en indsats følges både ønsket effekt og eventuelle nye problemer.", "Forværring og kritiske fund formidles straks og udløser ny vurdering og relevant handling."],
          explanation: "ABCDE er en arbejdsmetode gennem forløbet. Den første gennemgang er et udgangspunkt for de næste vurderinger.",
          concept: "Gentagen patientvurdering", revisitStepId: "assessment-abcde-repeat", sourceIds: [S.abcde.id, S.bec.id],
        },
      ],
      sources: sources("abcde", "bec"),
      review: { status: "independent-review-required", notes: ["Kontrollér prioritering, arrest-undtagelse og ordlyd mod lokale instrukser. Ingen procedure, dosis eller behandlingsgrænse er tilføjet. Billedet af hjernen er normal anatomi, ikke et diagnostisk fund."] },
    },
    {
      id: "assessment-history", title: "Anamnesen: få forløbet frem",
      objective: "Indhent en målrettet sygehistorie, og adskil patientens udsagn fra observationer og usikkerhed.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-history"], prerequisites: ["assessment-abcde"],
      steps: [
        {
          id: "assessment-history-open", title: "Giv plads, og afgræns derefter",
          body: ["Start med et åbent spørgsmål som: ‘Hvad skete der, siden du havde brug for hjælp?’ Afklar derefter debut, udvikling, placering, ledsagesymptomer og hvad der ændrer generne.", "Et svar som ‘ondt i maven’ skal udfoldes med patientens egne ord. Anatomien hjælper dig med at forstå placeringen; den giver ikke diagnosen."],
          sourceIds: [S.history.id],
          illustration: { id: "gi-digestive", focus: ["stomach", "small-intestine"], caption: "Organernes placering hjælper dig med at forstå patientens beskrivelse." },
        },
        {
          id: "assessment-history-time", title: "Skeln mellem debut og opdagelse",
          body: ["Spørg både hvornår symptomet begyndte, og hvornår patienten sidst var som vanligt. Hvis symptomet først bemærkes ved opvågning, kender du ikke nødvendigvis debutøjeblikket.", "Angiv hvem der fortæller hvad. ‘Partneren hørte normal tale kl. 22’ og ‘patienten bemærkede ændret tale kl. 07’ er to oplysninger, som skal bevares hver for sig."],
          sourceIds: [S.history.id],
          illustration: { id: "neuro-brain", caption: "Ved ændret tale eller funktion hjælper tidslinjen med at beskrive, hvad der er nyt." },
        },
        {
          id: "assessment-history-background", title: "Sammenlign med patientens hverdag",
          body: ["Afklar vanlige funktioner, kendte sygdomme, medicin, allergier og relevante nylige hændelser. Hvad kan patienten normalt, og hvad er anderledes i dag?", "Spørg til den faktiske medicinbrug og eventuelle ændringer. Oplysninger fra patient, pårørende og medicinliste kan supplere hinanden; forskelle skal afklares eller beskrives som usikre."],
          sourceIds: [S.history.id, S.bec.id],
        },
        {
          id: "assessment-history-evidence", title: "Beskriv det, du ved",
          body: ["‘Jeg føler mig svimmel’ er patientens oplevelse. ‘Patienten bliver bleg ved oprejsning’ er din observation. Begge dele er nyttige, men de er forskellige slags oplysninger.", "Opsummér kort og lad patienten korrigere dig. Ved akut forværring prioriteres vitale funktioner, mens en kollega om muligt indhenter flere oplysninger."],
          sourceIds: [S.subjective.id, S.history.id, S.abcde.id],
        },
        {
          id: "assessment-history-check", title: "Hvad ved du om tidspunktet?", body: [], sourceIds: [S.history.id],
          check: {
            id: "theory-assessment-history-onset", kind: "choice", prompt: "En patient vågner kl. 07 med et nyt symptom og var som vanligt ved sengetid kl. 22. Hvilken formulering bevarer oplysningerne bedst?",
            options: [{ id: "morning", text: "Symptomet begyndte præcis kl. 07" }, { id: "night", text: "Symptomet begyndte præcis kl. 22" }, { id: "uncertain", text: "Sidst som vanligt kl. 22; symptom opdaget kl. 07; debut usikker" }], correct: "uncertain",
            explanation: "Tidspunktet for opdagelsen er kendt, men tidspunktet for symptomets begyndelse er ikke fastlagt af oplysningerne.",
            concept: "Tidslinje uden gæt", revisitStepId: "assessment-history-time", sourceIds: [S.history.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-assessment-open-question", kind: "choice", prompt: "Patienten siger: ‘Det gør ondt her.’ Hvilket spørgsmål åbner bedst for patientens egen beskrivelse?",
          options: [{ id: "describe", text: "Kan du beskrive, hvordan det føles?" }, { id: "leading", text: "Det er vel en stikkende smerte?" }, { id: "diagnosis", text: "Er det den samme sygdom som sidst?" }], correct: "describe",
          explanation: "Et åbent spørgsmål giver patienten mulighed for at beskrive oplevelsen, før du afklarer mere præcise detaljer.",
          concept: "Åbne og målrettede spørgsmål", revisitStepId: "assessment-history-open", sourceIds: [S.history.id],
        },
        {
          id: "theory-assessment-history-classify", kind: "classify", prompt: "Hvad fortæller patienten, hvad ser du selv, og hvad mangler du stadig at få afklaret?",
          items: [{ id: "nausea", text: "Patienten siger: ‘Jeg har kvalme’" }, { id: "vomiting", text: "Du ser patienten kaste op" }, { id: "time", text: "Ingen ved, hvornår generne begyndte" }],
          categories: [{ id: "unknown", text: "Uafklaret oplysning" }, { id: "reported", text: "Patientens udsagn" }, { id: "observed", text: "Din observation" }],
          correct: { nausea: "reported", vomiting: "observed", time: "unknown" },
          explanation: "Oplevelse, observation og usikkerhed bidrager hver med noget. En manglende oplysning skal forblive markeret som ukendt.",
          concept: "Oplysningens grundlag", revisitStepId: "assessment-history-evidence", sourceIds: [S.subjective.id, S.history.id],
        },
        {
          id: "theory-assessment-history-multi", kind: "multi", prompt: "En patient kan pludselig meget mindre end sædvanligt. Hvilke to spørgsmål belyser ændringen mest direkte?",
          options: [{ id: "label", text: "Hvilken diagnose synes du selv forklarer det hele?" }, { id: "baseline", text: "Hvad kunne du normalt klare før dette forløb?" }, { id: "course", text: "Hvordan har din funktion ændret sig, og over hvor lang tid?" }, { id: "confirmation", text: "Du har vel altid haft svært ved de samme ting?" }], correct: ["baseline", "course"],
          explanation: "Vanlig funktion og ændringen over tid gør det muligt at forstå, hvad der er nyt. En foreslået diagnose kan ikke erstatte den beskrivelse.",
          concept: "Udgangspunkt og udvikling", revisitStepId: "assessment-history-background", sourceIds: [S.history.id],
        },
        {
          id: "theory-assessment-history-oral", kind: "oral", prompt: "Giv en kort overlevering af et opdigtet symptomforløb. Medtag patientens beskrivelse, tidslinje, relevant baggrund og én usikker oplysning.",
          points: ["Patientens hovedproblem og udvikling beskrives med relevante detaljer.", "Debut, opdagelsestid og sidst vanlige funktion adskilles, når de er forskellige.", "Relevant baggrund og kilden til usikre oplysninger fremgår uden at opfinde et præcist svar."],
          explanation: "En brugbar anamnese gør både viden og usikkerhed tydelig for det næste team.",
          concept: "Målrettet sygehistorie", revisitStepId: "assessment-history-evidence", sourceIds: [S.history.id, S.bec.id],
        },
      ],
      sources: sources("history", "subjective", "bec", "abcde"),
      review: { status: "independent-review-required", notes: ["Tidslinjeeksemplet er en original øvelse i evidens og usikkerhed, ikke et behandlingsvindue eller en stroke-visitation. Kontrollér journalføring og lokale anamneseredskaber ved faglig gennemgang."] },
    },
    {
      id: "assessment-monitoring", title: "Når måling og patient skal forstås sammen",
      objective: "Forklar hvad en måling viser, kontrollér dens kvalitet, og brug udviklingen i den samlede vurdering.",
      minutes: 6, level: "Elev", legacyLessonIds: ["clinical-monitoring"], prerequisites: ["assessment-abcde"],
      steps: [
        {
          id: "assessment-monitoring-meaning", title: "Hvert tal svarer på et bestemt spørgsmål",
          body: ["Respirationsfrekvens tæller åndedrag. SpO₂ estimerer arteriel iltmætning. Blodtryk beskriver tryk i arterierne. Tallene beskriver forskellige dele af fysiologien.", "Spørg derfor: Hvilken størrelse måles, og hvad skal jeg stadig undersøge? Respirationsfrekvens fortæller eksempelvis ikke alene, hvor dybt patienten trækker vejret."],
          sourceIds: [S.abcde.id, S.oximetry.id],
          illustration: { id: "resp-lungs", focus: ["right-lung", "left-lung"], caption: "Frekvens og dybde beskriver forskellige sider af vejrtrækningen." },
        },
        {
          id: "assessment-monitoring-quality", title: "Vurder signalet samtidig med patienten",
          body: ["En kold eller dårligt perfunderet finger kan give problemer med pulsoximetri. Placering, bevægelse og hudpigmentering kan også påvirke målingen.", "Ved et uventet tal kontrolleres patientens tilstand og målingens kvalitet parallelt. Et dårligt signal gør tallet usikkert; det gør ikke en påvirket patient mindre akut."],
          sourceIds: [S.oximetry.id, S.abcde.id],
          illustration: { id: "skin-servier", focus: ["capillaries"], caption: "Blodforsyningen til det perifere væv har betydning for oximeterets signal." },
        },
        {
          id: "assessment-monitoring-ventilation", title: "Saturation måler ikke CO₂",
          body: ["En patient kan ventilere utilstrækkeligt og samtidig have en SpO₂, der ser normal ud, især under ilttilskud. Pulsoximeteret viser ikke, hvor meget CO₂ der ophobes.", "Se derfor på frekvens, dybde, arbejde og bevidsthed. Ved tiltagende sløvhed og små åndedrag kræver patienten ny vurdering, også når saturationstallet er højt."],
          sourceIds: [S.abcde.id],
          illustration: { id: "resp-alveoli", caption: "Luftens bevægelse til og fra alveolerne skal vurderes sammen med iltmætningen." },
        },
        {
          id: "assessment-monitoring-trend", title: "Hvad ændrede sig mellem målingerne?",
          body: ["En kollega siger, at patientens iltmætning er steget. Hvad mangler du at vide?", "Sammenlign tidspunkt, ilttilskud og kliniske fund. Her bliver patienten mere sløv, selv om mætningen stiger. Revurdér straks patienten, herunder vejrtrækningen."],
          diagram: { kind: "comparison", title: "To målinger hos samme patient", items: [
            { label: "Kl. 14.05", detail: "SpO₂ 90 % uden ilttilskud. Vågen." },
            { label: "Kl. 14.10", detail: "SpO₂ 96 % med ilttilskud. Sløv." },
          ] },
          sourceIds: [S.abcde.id, S.oximetry.id],
        },
        {
          id: "assessment-monitoring-check", title: "Tallet ser pænt ud. Hvad med patienten?", body: [], sourceIds: [S.abcde.id],
          check: {
            id: "theory-assessment-normal-spo2", kind: "choice", prompt: "En patient på ilttilskud bliver mere sløv og trækker vejret langsomt og overfladisk. SpO₂ er 98 %. Hvad er den bedste vurdering?",
            options: [{ id: "safe", text: "Saturationen viser, at ventilationen er tilstrækkelig" }, { id: "reassess", text: "Kliniske tegn kan vise utilstrækkelig ventilation trods høj SpO₂" }, { id: "co2", text: "SpO₂ på 98 % udelukker forhøjet CO₂" }], correct: "reassess",
            explanation: "SpO₂ måler ikke ventilation eller CO₂. Ændret bevidsthed og vejrtrækning kræver ny vurdering og relevant handling.",
            concept: "Oxygenation og ventilation", revisitStepId: "assessment-monitoring-ventilation", sourceIds: [S.abcde.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-assessment-measurements-match", kind: "match", prompt: "Forbind målingen med den størrelse, den beskriver.",
          left: [{ id: "rate", text: "Respirationsfrekvens" }, { id: "spo2", text: "SpO₂" }, { id: "bp", text: "Arterielt blodtryk" }],
          right: [{ id: "saturation", text: "Estimat af arteriel iltmætning" }, { id: "pressure", text: "Tryk i arterierne" }, { id: "breaths", text: "Åndedrag pr. minut" }],
          correct: { rate: "breaths", spo2: "saturation", bp: "pressure" },
          explanation: "Ingen af disse målinger beskriver hele patientens tilstand. Fortolk betydningen i sammenhæng med undersøgelsen.",
          concept: "Målingens betydning", revisitStepId: "assessment-monitoring-meaning", sourceIds: [S.abcde.id, S.oximetry.id],
        },
        {
          id: "theory-assessment-poor-signal", kind: "choice", prompt: "En akut påvirket patient har kolde fingre og et ustabilt SpO₂-signal. Hvad gør teamet?",
          options: [{ id: "wait", text: "Afvent et stabilt tal, før patientens tilstand vurderes" }, { id: "dismiss", text: "Forklar hele påvirkningen som sensorfejl" }, { id: "both", text: "Vurdér og håndtér patienten samtidig med kontrol af målingen" }], correct: "both",
          explanation: "Måleusikkerhed skal undersøges, men den må ikke bortforklare reelle kliniske fund eller forsinke nødvendig indsats.",
          concept: "Signal og klinik vurderes sammen", revisitStepId: "assessment-monitoring-quality", sourceIds: [S.oximetry.id, S.abcde.id],
        },
        {
          id: "theory-assessment-trend-context", kind: "multi", prompt: "SpO₂ er højere ved anden måling. Hvilke to oplysninger hjælper mest med at fortolke ændringen?",
          options: [{ id: "oxygen", text: "Om ilttilskuddet blev ændret mellem målingerne" }, { id: "display", text: "Hvilken farve tallet har på skærmen" }, { id: "patient", text: "Hvordan vejrtrækning, bevidsthed og målekvalitet udviklede sig" }, { id: "maximum", text: "Kun det højeste tal under hele forløbet" }], correct: ["oxygen", "patient"],
          explanation: "Udviklingen får betydning gennem klinik og betingelser. En højere værdi alene viser ikke, hvorfor den steg.",
          concept: "Målinger med kontekst", revisitStepId: "assessment-monitoring-trend", sourceIds: [S.abcde.id, S.oximetry.id],
        },
        {
          id: "theory-assessment-monitoring-oral", kind: "oral", prompt: "Forklar en ny kollega, hvorfor en normal SpO₂ ikke kan afslutte vurderingen af en sløv patient.",
          points: ["SpO₂ estimerer iltmætning og måler ikke CO₂ eller alveolær ventilation.", "Ilttilskud kan bevare saturation, selv om ventilationen er utilstrækkelig.", "Vejrtrækning, bevidsthed, andre ABCDE-fund og udviklingen skal fortsat undersøges."],
          explanation: "Et tal er kun informativt om det, apparatet kan måle. Den kliniske vurdering dækker flere funktioner.",
          concept: "Begrænsningen ved pulsoximetri", revisitStepId: "assessment-monitoring-ventilation", sourceIds: [S.abcde.id, S.oximetry.id],
        },
      ],
      sources: sources("abcde", "oximetry"),
      review: { status: "independent-review-required", notes: ["Kontrollér pulsoximetriens fejlkilder, kontekst og skellet mellem oxygenation og ventilation. 98 % i scenariet er et givet fund, ikke et behandlingsmål. Apparatbetjening og lokale mål er ikke indbygget."] },
    },
    {
      id: "assessment-oxygen-delivery", title: "Fordybelse: ilt hele vejen til vævene",
      objective: "Kobl iltindhold og minutvolumen, og forklar begrænsningerne ved en relativ model for iltlevering.",
      minutes: 7, level: "Paramediciner", legacyLessonIds: ["clinical-oxygen-delivery"], prerequisites: ["assessment-monitoring"],
      steps: [
        {
          id: "assessment-oxygen-content", title: "Fyldningsgrad og kapacitet er forskellige",
          body: ["Hæmoglobin i erytrocytterne bærer størstedelen af blodets ilt. Saturation beskriver, hvor stor en andel af bindingsstederne der er besat; hæmoglobinkoncentrationen fortæller, hvor meget bærerprotein blodet indeholder.", "To blodprøver kan derfor have samme saturation og forskelligt iltindhold pr. liter. Lavere Hb giver færre bindingssteder ved samme mætning."],
          sourceIds: [S.oxygen.id],
          illustration: { id: "resp-alveolar-wall", focus: ["erythrocyte", "capillary"], caption: "Erytrocytten i karret bærer hæmoglobin. Den ligger uden for alveolens luftrum." },
        },
        {
          id: "assessment-oxygen-flow", title: "Indholdet skal også transporteres",
          body: ["Iltlevering pr. minut afhænger af både blodets iltindhold og minutvolumen. Minutvolumen er den blodmængde, en ventrikel pumper på ét minut.", "Holder vi indholdet fast, giver mindre flow mindre samlet ilttransport. Høj saturation fortæller hverken, hvor meget blod der pumpes, eller hvordan flow fordeles mellem organerne."],
          sourceIds: [S.oxygen.id, S.cardiac.id],
          illustration: { id: "heart-internal", focus: ["lv", "aorta"], caption: "Venstre ventrikel pumper iltet blod gennem aorta." },
        },
        {
          id: "assessment-oxygen-model", title: "Ændr kapacitet og flow hver for sig",
          body: ["Modellen fastholder arteriel saturation på 98 %. Hb og minutvolumen angives i procent af samme reference. Relativ levering beregnes som Hb-procent × flow-procent ÷ 100."],
          sourceIds: [S.oxygen.id, S.cardiac.id],
          model: { kind: "oxygenTransport", task: "Sæt først Hb til 50 % med minutvolumen på 100 %. Sænk derefter også minutvolumen til 50 %. Sammenlign de to resultater." },
        },
        {
          id: "assessment-oxygen-limits", title: "Samlet levering er ikke hele forklaringen",
          body: ["Modellen medregner kun Hb-bundet ilt. Den udelader opløst ilt, unormale Hb-former og forskelle i organernes flow og iltbehov.", "Brug derfor resultatet til at forklare en sammenhæng. En beregnet procent afgør hverken, om en patients organer får nok ilt, eller hvilken behandling patienten skal have."],
          sourceIds: [S.oxygen.id, S.cardiac.id],
        },
        {
          id: "assessment-oxygen-check", title: "To halveringer", body: [], sourceIds: [S.oxygen.id, S.cardiac.id],
          check: {
            id: "theory-assessment-oxygen-quarter", kind: "number", prompt: "I den relative model er Hb 50 % og minutvolumen 50 % af referencen. Saturationen er uændret på 98 %. Hvor stor er den relative Hb-bundne iltlevering?", answer: 25, tolerance: 0, unit: "%",
            explanation: "50 × 50 ÷ 100 = 25 %. Halv kapacitet kombineret med halvt flow giver en fjerdedel af modellens referencelevering.",
            concept: "Kapacitet og flow multipliceres", revisitStepId: "assessment-oxygen-model", sourceIds: [S.oxygen.id, S.cardiac.id],
          },
        },
      ],
      assessment: [
        {
          id: "theory-assessment-oxygen-product", kind: "number", prompt: "Brug samme model: Hb er 80 %, minutvolumen 75 %, og saturation fastholdes på 98 %. Angiv den relative Hb-bundne iltlevering i procent af referencen.", answer: 60, tolerance: 0, unit: "%",
          explanation: "80 × 75 ÷ 100 = 60 %. Resultatet er relativt til modellens valgte reference, ikke en måling af patientens iltlevering.",
          concept: "Relativ iltlevering", revisitStepId: "assessment-oxygen-model", sourceIds: [S.oxygen.id, S.cardiac.id],
        },
        {
          id: "theory-assessment-oxygen-saturation", kind: "choice", prompt: "To patienter har samme arterielle saturation. Hvad kan du udlede om deres iltlevering alene ud fra den oplysning?",
          options: [{ id: "same", text: "De har samme iltlevering pr. minut" }, { id: "unknown", text: "Iltleveringen kan være forskellig, fordi Hb og minutvolumen kan variere" }, { id: "hb", text: "De har samme hæmoglobinkoncentration" }], correct: "unknown",
          explanation: "Saturation beskriver mætning. Kapacitet og transporteret blodvolumen skal også indgå for at forstå samlet iltlevering.",
          concept: "Saturation kan ikke stå alene", revisitStepId: "assessment-oxygen-content", sourceIds: [S.oxygen.id, S.cardiac.id],
        },
        {
          id: "theory-assessment-oxygen-model-classify", kind: "classify", prompt: "Placér størrelserne efter deres rolle i denne undervisningsmodel.",
          items: [{ id: "hb", text: "Hb i procent af reference" }, { id: "saturation", text: "Arteriel saturation på 98 %" }, { id: "demand", text: "Organernes forskellige iltbehov" }],
          categories: [{ id: "fixed", text: "Fastholdes" }, { id: "omitted", text: "Indgår ikke" }, { id: "variable", text: "Kan ændres" }],
          correct: { hb: "variable", saturation: "fixed", demand: "omitted" },
          explanation: "Modellen lader Hb og minutvolumen variere, mens saturation er fast. Organernes individuelle behov beregnes ikke.",
          concept: "Modellens antagelser", revisitStepId: "assessment-oxygen-limits", sourceIds: [S.oxygen.id, S.cardiac.id],
        },
        {
          id: "theory-assessment-oxygen-oral", kind: "oral", prompt: "Forklar, hvordan en patient med anæmi eller lavt minutvolumen kan have høj SpO₂ og alligevel lav iltlevering. Nævn også én begrænsning ved modellen.",
          points: ["Høj saturation fortæller om mætningen af tilgængelige bindingssteder, ikke Hb-koncentrationen.", "Mindre Hb eller mindre minutvolumen kan sænke den samlede Hb-bundne iltlevering.", "Modellen udelader blandt andet opløst ilt, unormale Hb-former, regionalt flow og vævenes iltbehov."],
          explanation: "Iltlevering kræver både indhold og flow. Tilstrækkelig forsyning af det enkelte organ kræver yderligere klinisk forståelse.",
          concept: "Fra saturation til vævsforsyning", revisitStepId: "assessment-oxygen-flow", sourceIds: [S.oxygen.id, S.cardiac.id, S.oximetry.id],
        },
      ],
      sources: sources("oxygen", "cardiac", "oximetry"),
      review: { status: "independent-review-required", notes: ["Bevar Paramediciner-niveau. Kontrollér modelantagelser mod den eksisterende relativeOxygenDelivery-funktion. 98 % er en fast modelværdi, ikke et klinisk saturationsmål. Modellen forudsiger hverken behandlingsbehov eller organernes iltudnyttelse."] },
    },
    assessmentScenariosTopic,
  ],
};
