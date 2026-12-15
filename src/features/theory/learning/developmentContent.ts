import { childCommunicationScenario } from "./developmentScenariosContent";
import type { LearningTopic, Source } from "./types";

const checked = "2026-12-15";
const S = {
  regulation: { id: "dev-acf-regulation", title: "ACF / Rosanbalm og Murray · Co-Regulation From Birth Through Young Adulthood, 2017", url: "https://fpg.unc.edu/sites/fpg.unc.edu/files/resources/reports-and-policy-briefs/Co-RegulationFromBirthThroughYoungAdulthood.pdf", scope: "professional", checked },
  memory: { id: "dev-os-memory", title: "OpenStax Psychology 2e · Arbejdshukommelse og bearbejdning, 8.1", url: "https://openstax.org/books/psychology-2e/pages/8-1-how-memory-functions", scope: "physiology", checked },
  experience: { id: "dev-nice-experience", title: "NICE NG204 · Børn og unges information, kommunikation og deltagelse", url: "https://www.nice.org.uk/guidance/ng204/chapter/Recommendations", scope: "professional", checked },
  procedures: { id: "dev-rch-procedures", title: "Royal Children's Hospital · Communicating procedures to children", url: "https://www.rch.org.au/clinicalguide/guideline_index/Communicating_procedures_to_children/", scope: "clinical", checked },
  coping: { id: "dev-rch-coping", title: "Royal Children's Hospital · Procedure Management Guideline", url: "https://www.rch.org.au/rchcpg/hospital_clinical_guideline_index/Procedural_pain_management/", scope: "clinical", checked },
  adolescents: { id: "dev-who-adolescents", title: "WHO · Global standards for quality health care services for adolescents, 2025", url: "https://www.who.int/publications/i/item/9789240114012", scope: "professional", checked },
  aac: { id: "dev-asha-aac", title: "ASHA · Augmentative and Alternative Communication", url: "https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication", scope: "professional", checked },
  environment: { id: "dev-nice-environment", title: "NICE CG170 · Individuelle sansebehov og visuel støtte", url: "https://www.nice.org.uk/guidance/cg170/chapter/recommendations", scope: "clinical", checked },
  distress: { id: "dev-rch-distress", title: "Royal Children's Hospital · Autism and developmental disability: management of distress/agitation", url: "https://www.rch.org.au/clinicalguide/guideline_index/Autism_and_developmental_disability__Management_of_distress/agitation/", scope: "clinical", checked },
} satisfies Record<string, Source>;

export const developmentTopics: readonly LearningTopic[] = [
  {
    id: "com-child-regulation", title: "Barnets tryghed, opmærksomhed og samregulering",
    objective: "Forklar, hvorfor støtte og forudsigelighed kan hjælpe et barn med at deltage, og vælg en konkret forklaring uden falske løfter.",
    minutes: 6, level: "Elev", legacyLessonIds: ["development-and-context"], prerequisites: ["com-development"],
    steps: [
      {
        id: "com-child-regulation-capacity", title: "At følge en besked kræver flere funktioner",
        body: ["Barnet skal rette opmærksomheden mod dig, holde beskeden i arbejdshukommelsen og håndtere sin reaktion. Arbejdshukommelsen holder information tilgængelig, mens vi bruger den; den har begrænset kapacitet.", "Selvregulering udvikles gennem barndom og ungdom. Behovet for støtte afhænger både af den enkelte og af situationens krav. En vanskelig samtale må derfor ikke alene tolkes som manglende vilje."],
        diagram: { kind: "sequence", title: "Fra ord til handling", items: [{ label: "Opmærksomhed", detail: "Høre, se eller mærke beskeden" }, { label: "Bearbejdning", detail: "Holde og forstå det næste trin" }, { label: "Respons", detail: "Svare eller handle med den nødvendige støtte" }], caption: "En forenklet model; funktionerne påvirker hinanden." },
        sourceIds: [S.memory.id, S.regulation.id],
      },
      {
        id: "com-child-regulation-support", title: "Den voksne kan hjælpe med reguleringen",
        body: ["Samregulering betyder, at en anden støtter håndteringen af følelser, opmærksomhed og handling. En kendt voksen, et roligt tempo og en overskuelig ramme kan gøre kravene lettere at håndtere.", "Spørg, hvilken støtte barnet ønsker og plejer at bruge. Omsorgspersonen kan hjælpe med kontakt, mens du forklarer ét trin. Støtten behøver ikke fjerne al gråd for at være nyttig."],
        diagram: { kind: "comparison", title: "Tre måder at støtte på", items: [{ label: "Relation", detail: "En voksen, barnet er trygt ved" }, { label: "Ramme", detail: "Færre samtidige krav" }, { label: "Hjælp", detail: "Vis næste lille handling" }] },
        sourceIds: [S.regulation.id, S.experience.id],
      },
      {
        id: "com-child-regulation-predict", title: "Forklar det, barnet skal opleve",
        body: ["En forklaring bliver mere brugbar, når den forbinder udstyr med en konkret oplevelse. Før en blodtryksmåling kan du vise manchetten: 'Båndet kommer om overarmen. Det strammer, mens maskinen måler, og bliver så slapt igen.'", "Afklar, hvad barnet forventer eller frygter. Fortæl ærligt, hvis noget kan gøre ondt, og hvordan I vil hjælpe. Et løfte om ingen smerte er ikke en erstatning for forberedelse og relevant smertelindring."],
        diagram: { kind: "sequence", title: "Gør målingen forudsigelig", items: [{ label: "Udstyr", detail: "Se båndet før det sættes på" }, { label: "Oplevelse", detail: "Tryk under målingen" }, { label: "Afslutning", detail: "Trykket slipper igen" }] },
        sourceIds: [S.procedures.id, S.experience.id],
      },
      {
        id: "com-child-regulation-focus", title: "Barnet kan have brug for at se eller se væk",
        body: ["Nogle børn vil følge med i undersøgelsen; andre vil samle opmærksomheden om en sang, en bamse eller en kendt aktivitet. Spørg, hvad der hjælper, og tilpas undervejs.", "Afledning skal støtte barnet i en kendt plan. Den skal ikke bruges til at skjule en handling. Aftal kun pauser og valgmuligheder, som kan gennemføres forsvarligt i situationen."],
        diagram: { kind: "comparison", title: "To mulige måder at følge planen på", items: [{ label: "Se med", detail: "Følg udstyr og forklaring" }, { label: "Andet fokus", detail: "Brug en ønsket aktivitet eller kendt person" }], caption: "Præferencen kan ændre sig undervejs." },
        sourceIds: [S.coping.id, S.procedures.id],
      },
      {
        id: "com-child-regulation-check", title: "Hvad gjorde forklaringen uklar?", body: [],
        sourceIds: [S.procedures.id],
        check: { id: "theory-dev-concrete-explanation", kind: "choice", prompt: "Et barn bliver bange ved ordene 'jeg skal lytte på hjertet' og spørger, om du skal åbne brystet. Hvad hjælper bedst videre?", options: [{ id: "show", text: "Vis stetoskopet og forklar, at det lytter uden på huden" }, { id: "detail", text: "Forklar hjertets fire kamre og alle klapperne" }, { id: "repeat", text: "Gentag, at du kun vil lytte på hjertet" }], correct: "show", explanation: "Barnet har vist en konkret misforståelse om handlingen. Visning kan afklare den; flere anatomiske detaljer eller de samme ord rammer ikke det uklare punkt.", concept: "Forklar handlingen ud fra barnets konkrete forestilling", revisitStepId: "com-child-regulation-predict", sourceIds: [S.procedures.id] },
      },
    ],
    assessment: [
      { id: "theory-dev-regulation-match", kind: "match", prompt: "Par behovet med den tilpasning, der mest direkte hjælper.", left: [{ id: "sequence", text: "Barnet mister tråden i en lang besked" }, { id: "unknown", text: "Barnet ved ikke, hvordan udstyret føles" }, { id: "support", text: "Barnet søger en kendt voksens støtte" }], right: [{ id: "predict", text: "Vis udstyret og beskriv den kommende oplevelse" }, { id: "small", text: "Giv ét konkret trin og tid til svar" }, { id: "shared", text: "Inddrag den ønskede voksne i kontakten" }], correct: { sequence: "small", unknown: "predict", support: "shared" }, explanation: "Grebet skal passe til behovet. Mere information løser ikke nødvendigvis et behov for nærhed, og nærhed forklarer ikke i sig selv et ukendt apparat.", concept: "Støtte til bearbejdning, forudsigelighed og regulering", revisitStepId: "com-child-regulation-support", sourceIds: [S.memory.id, S.regulation.id, S.procedures.id] },
      { id: "theory-dev-regulation-multi", kind: "multi", prompt: "Barnet vil se undersøgelsen, men faren foreslår en film. Hvilke to greb støtter deltagelsen? Vælg to.", options: [{ id: "preference", text: "Spørg barnet, hvordan det helst vil følge med" }, { id: "adapt", text: "Bevar muligheden for at ændre fokus undervejs" }, { id: "hide", text: "Start handlingen ubemærket, når filmen begynder" }, { id: "fixed", text: "Brug altid afledning, fordi det hjælper alle børn bedst" }], correct: ["preference", "adapt"], explanation: "Afledning er én mulighed. Barnets foretrukne strategi kan være at se med; en kendt plan og mulighed for tilpasning beskytter tilliden.", concept: "Barnets foretrukne mestringsstrategi", revisitStepId: "com-child-regulation-focus", sourceIds: [S.coping.id] },
      { id: "theory-dev-regulation-classify", kind: "classify", prompt: "Hvilke konklusioner er der grundlag for?", items: [{ id: "variable", text: "Støttebehovet kan ændre sig, når situationens krav ændres" }, { id: "cry", text: "Fortsat gråd beviser, at støtten er uden værdi" }, { id: "promise", text: "Et løfte om ingen smerte kan erstatte en ærlig forklaring" }], categories: [{ id: "supported", text: "Der er grundlag" }, { id: "unsupported", text: "Der mangler grundlag" }], correct: { variable: "supported", cry: "unsupported", promise: "unsupported" }, explanation: "Regulering er afhængig af person og situation. Støtte kan være nyttig uden at fjerne alle reaktioner; smerte og utryghed skal stadig tages alvorligt.", concept: "Støtte uden krav om et bestemt følelsesudtryk", revisitStepId: "com-child-regulation-support", sourceIds: [S.regulation.id, S.experience.id] },
      { id: "theory-dev-regulation-oral", kind: "oral", prompt: "Et lille barn er utrygt ved blodtryksmanchetten. Forklar kort, hvad du vil gøre, og hvordan du vil give barnet støtte.", points: ["Vis manchetten og forklar tryk og afslutning med konkrete ord.", "Afklar barnets forventning og ønskede støtte eller fokus.", "Giv tid til respons; undgå smertefrihedsløfter og tilpas til den kliniske situation."], explanation: "Øv en kort, troværdig forklaring. Barnets faktiske respons afgør, hvad der skal afklares bagefter.", concept: "Samregulering og forberedelse i praksis", revisitStepId: "com-child-regulation-predict", sourceIds: [S.procedures.id, S.regulation.id, S.coping.id] },
    ],
    sources: [S.regulation, S.memory, S.experience, S.procedures, S.coping],
    review: { status: "independent-review-required", notes: ["Udviklingspsykologisk og pædagogisk review samt simulation med feedback udestår. Samregulering er støtte, ikke en behandling med garanteret effekt. Ingen aldersgrænser, medicindoser eller behandlingsbeføjelser udledes af kilderne."] },
  },
  {
    id: "com-understanding-participation", title: "Fra konkrete spørgsmål til egen deltagelse",
    objective: "Afklar skolebarnets eller den unges forståelse og perspektiv, og giv gennemførlige valg uden at forveksle deltagelse med juridisk samtykke.",
    minutes: 6, level: "Elev", legacyLessonIds: ["development-and-context", "patient-dialogue"], prerequisites: ["com-development", "com-dialogue"],
    steps: [
      {
        id: "com-participation-understanding", title: "Kendte ord kan dække over uklar forståelse",
        body: ["Vi forstår nye oplysninger ved at forbinde dem med noget, vi allerede kender. Et skolebarn med mange hospitalsbesøg kan kende fagord, mens en jævnaldrende møder udstyret for første gang.", "Spørg, hvad barnet tror, undersøgelsen skal afklare. Et flydende svar eller et korrekt fagord fortæller ikke alene, om sammenhængen er forstået."],
        diagram: { kind: "sequence", title: "Byg videre på den aktuelle forståelse", items: [{ label: "Erfaring", detail: "Hvad kender barnet allerede?" }, { label: "Sammenhæng", detail: "Hvordan hænger handling og formål sammen?" }, { label: "Afklaring", detail: "Hvad er stadig uklart?" }], caption: "Alder er baggrundsviden, ikke en individuel forståelsestest." },
        sourceIds: [S.memory.id, S.procedures.id, S.experience.id],
      },
      {
        id: "com-participation-purpose", title: "Gør årsag og formål synlige",
        body: ["Et barn spørger, hvorfor I undersøger fingrene, når armen gør ondt. Forklar sammenhængen: 'Jeg undersøger, hvordan hånden har det efter faldet. Derfor ser og mærker jeg også på fingrene.' Vis det relevante område.", "Bed barnet fortælle eller vise, hvad der nu skal ske. Tilpas forklaringen til svaret. Konkrete ord og en tegning kan også hjælpe unge og voksne, når situationen er uvant."],
        diagram: { kind: "sequence", title: "Forbind spørgsmålet med handlingen", items: [{ label: "Spørgsmål", detail: "Hvorfor fingrene?" }, { label: "Formål", detail: "Undersøge hånden efter skaden" }, { label: "Handling", detail: "Se, mærke og forklare næste trin" }] },
        sourceIds: [S.experience.id, S.procedures.id],
      },
      {
        id: "com-participation-young", title: "Selvstændighed udelukker ikke støtte",
        body: ["En ung kan ønske selv at forklare forløbet og samtidig ønske en forælder tæt på. Behov for støtte er ikke en måling af modenhed. Spørg, hvordan den unge vil deltage.", "Forklar formål og relevante muligheder, og invitér egne bekymringer frem. Deltagelse bliver reel, når svaret får betydning for den plan, der faktisk kan gennemføres."],
        diagram: { kind: "comparison", title: "To behov kan være til stede samtidig", items: [{ label: "Egen stemme", detail: "Fortælle, spørge og give udtryk for ønsker" }, { label: "Valgt støtte", detail: "Hjælp fra en ønsket person" }] },
        sourceIds: [S.adolescents.id, S.regulation.id],
      },
      {
        id: "com-participation-choices", title: "Giv valg med tydelige rammer",
        body: ["Ved en undersøgelse kan der være plads til valg om eksempelvis at se med eller se væk. Tilbyd kun muligheder, der er til rådighed, og forklar åbent, hvis noget må ændres.", "Afklar behov for mere private rammer og forklar fortrolighedens grænser. Deltagelse i samtalen afgør ikke alene, hvem der juridisk kan samtykke. Brug emnerne om børn og unge samt tavshedspligt i patientrettigheder."],
        diagram: { kind: "comparison", title: "Afklar to forskellige spørgsmål", items: [{ label: "Deltagelse", detail: "Hvilke ønsker kan indgå i planen?" }, { label: "Retlige rammer", detail: "Hvem tager stilling, og hvad må deles?" }], caption: "Danske regler behandles i faget Samtykke og patientrettigheder." },
        sourceIds: [S.procedures.id, S.experience.id],
      },
      {
        id: "com-participation-check", title: "Den unge kender ordet", body: [],
        sourceIds: [S.memory.id, S.experience.id],
        check: { id: "theory-dev-meaning-choice", kind: "choice", prompt: "En ung bruger ordet 'observation', men tror, det betyder, at sygdom er udelukket. Hvad er den mest relevante næste handling?", options: [{ id: "meaning", text: "Afklar misforståelsen og forklar, hvad I fortsat holder øje med" }, { id: "vocabulary", text: "Læg til grund, at fagordet viser tilstrækkelig forståelse" }, { id: "age", text: "Brug alderen til at afgøre, om forklaringen behøver at uddybes" }], correct: "meaning", explanation: "Den konkrete misforståelse er allerede synlig. Kendskab til et ord og alder kan ikke erstatte afklaring af netop dets betydning i planen.", concept: "Ordforråd og forståelse er forskellige oplysninger", revisitStepId: "com-participation-understanding", sourceIds: [S.memory.id, S.experience.id] },
      },
    ],
    assessment: [
      { id: "theory-dev-participation-match", kind: "match", prompt: "Par udsagnet med det forhold, du især skal afklare.", left: [{ id: "why", text: "Hvorfor skal I se på fingrene?" }, { id: "own", text: "Jeg vil gerne selv fortælle det" }, { id: "support", text: "Jeg vil gerne have min far tæt på" }], right: [{ id: "voice", text: "Plads til den unges egen beskrivelse" }, { id: "purpose", text: "Forbindelsen mellem handling og formål" }, { id: "help", text: "Den ønskede støtte i situationen" }], correct: { why: "purpose", own: "voice", support: "help" }, explanation: "Udsagnene beskriver forskellige behov. Egen deltagelse og støtte kan godt ønskes samtidig; et spørgsmål om formålet er en invitation til at forklare sammenhængen.", concept: "Skeln mellem informationsbehov, deltagelse og støtte", revisitStepId: "com-participation-young", sourceIds: [S.adolescents.id, S.experience.id] },
      { id: "theory-dev-participation-classify", kind: "classify", prompt: "Sortér, hvad udsagnet faktisk giver viden om.", items: [{ id: "repeat", text: "Barnet gentager ordet kredsløb" }, { id: "explain", text: "Barnet forklarer med egne ord, hvad denne måling skal bruges til" }, { id: "wish", text: "Den unge ønsker, at en kendt person bliver i rummet" }], categories: [{ id: "word", text: "Kendskab til et ord" }, { id: "meaning", text: "Forståelse af det forklarede punkt" }, { id: "preference", text: "Et ønske om støtte" }], correct: { repeat: "word", explain: "meaning", wish: "preference" }, explanation: "En god forklaring af ét punkt giver relevant indblik, men fastlægger ikke forståelsen af alle andre spørgsmål eller den juridiske samtykkekompetence.", concept: "Begræns konklusionen til den observerede forståelse", revisitStepId: "com-participation-understanding", sourceIds: [S.memory.id, S.experience.id] },
      { id: "theory-dev-participation-multi", kind: "multi", prompt: "Hvilke to handlinger giver den unge reel mulighed for at deltage? Vælg to.", options: [{ id: "options", text: "Forklar de tilgængelige muligheder og spørg til ønsker" }, { id: "reason", text: "Forklar, hvis et ønske ikke kan indgå i den aktuelle plan" }, { id: "promise", text: "Lov, at ethvert ønske vil blive fulgt" }, { id: "proxy", text: "Antag, at ønsket om forældrestøtte betyder, at kun forælderen skal tale" }], correct: ["options", "reason"], explanation: "Inddragelse kræver gennemførlige valg og tydelige rammer. Falske løfter og udelukkelse fra samtalen gør det svært at vide, hvad deltagelsen indebærer.", concept: "Deltagelse med gennemførlige muligheder", revisitStepId: "com-participation-choices", sourceIds: [S.procedures.id, S.adolescents.id] },
      { id: "theory-dev-participation-oral", kind: "oral", prompt: "En ung vil selv fortælle, hvad der er sket, men ønsker sin mor ved siden af. Vis, hvordan du vil begynde samtalen og undersøge forståelsen af næste skridt.", points: ["Henvend dig til den unge og afklar, hvordan den ønskede støtte skal indgå.", "Forklar et konkret næste skridt og invitér spørgsmål eller egne ord om formålet.", "Afklar behov for privathed og hold kommunikativ deltagelse adskilt fra de danske samtykkeregler."], explanation: "Vurder samtalen på, om den giver plads til personens perspektiv og en forståelig plan. Den mundtlige øvelse afgør ikke juridisk habilitet.", concept: "Samtale med den unge som aktiv deltager", revisitStepId: "com-participation-young", sourceIds: [S.experience.id, S.adolescents.id] },
    ],
    sources: [S.memory, S.experience, S.procedures, S.adolescents, S.regulation],
    review: { status: "independent-review-required", notes: ["Pædagogisk og kommunikationsfagligt review udestår. Skolebarn og ung er eksempler på situationer, ikke faste kognitive trin. WHO og NICE bruges til deltagelse; udenlandske samtykke- og fortrolighedsregler overføres ikke til dansk praksis. Se law-children og law-confidentiality."] },
  },
  {
    id: "com-individual-communication", title: "Kommunikationsform, sanser og ændret adfærd",
    objective: "Skeln mellem kommunikationsbehov og akut ændring, og tilpas en samtale med et barn uden at lade en diagnose forklare alle fund.",
    minutes: 8, level: "Elev", legacyLessonIds: ["development-and-context"], prerequisites: ["com-child-regulation", "com-understanding-participation"],
    steps: [
      {
        id: "com-individual-channels", title: "At forstå og at udtrykke sig er forskellige opgaver",
        body: ["En person kan bruge tale, tegn, billeder, skrift eller en kommunikationsenhed. Behovet kan variere med situationen; et hjælpemiddel er også relevant for nogle, der kan tale.", "Afklar den kendte svarform med barnet og en person, der kender det. Giv tid, og undersøg betydningen af signalerne. Få talte ord er ikke i sig selv et mål for, hvor meget barnet forstår."],
        diagram: { kind: "comparison", title: "Gør begge veje tilgængelige", items: [{ label: "Modtage", detail: "Hvordan bliver din forklaring forståelig?" }, { label: "Udtrykke", detail: "Hvordan kan barnet vise sit svar?" }], caption: "Kommunikationsformen vælges efter behov; ikke alene efter diagnose." },
        sourceIds: [S.aac.id, S.experience.id],
      },
      {
        id: "com-individual-sensory", title: "Omgivelserne kan kræve mere end samtalen",
        body: ["Lyd, lys, berøring og uventede skift kan opleves forskelligt. Nogle børn bliver belastede af flere stemmer eller berøring uden varsel; andre har andre behov.", "Spørg konkret, hvad der hjælper. Begræns unødig støj, giv passende afstand, og fortæl om næste handling på forhånd. Brug eventuelt kendte billeder eller tegn; støtten skal passe til barnet."],
        diagram: { kind: "comparison", title: "Find den konkrete belastning", items: [{ label: "Sanser", detail: "Hvilke lyde, lys eller berøringer generer?" }, { label: "Forudsigelighed", detail: "Hvad skal ske nu og derefter?" }, { label: "Tilpasning", detail: "Hvilket kendt greb hjælper netop dette barn?" }] },
        sourceIds: [S.environment.id, S.distress.id],
      },
      {
        id: "com-individual-change", title: "En kendt diagnose forklarer ikke en ny ændring",
        body: ["En sædvanlig måde at kommunikere på er baggrundsviden. Ny sløvhed, anderledes bevægelse eller ændret kontakt er observationer, som skal vurderes klinisk.", "Spørg, hvad der er nyt og hvornår det begyndte. Smerte og fysisk sygdom kan vise sig som ændret adfærd. Tilpas kommunikationen samtidig med den nødvendige undersøgelse; mere ro udelukker ikke sygdom."],
        diagram: { kind: "comparison", title: "Hold to oplysninger adskilt", items: [{ label: "Vanligt", detail: "Hvordan kommunikerer og reagerer barnet normalt?" }, { label: "Nyt", detail: "Hvad er ændret i dette forløb?" }], caption: "Ingen af oplysningerne erstatter den kliniske vurdering." },
        sourceIds: [S.distress.id],
      },
      {
        id: "com-individual-case", title: "Afprøv samtalen med Alex",
        body: ["Afprøv tre valg om kontakt, barnets svar og en ny observation. Overvej ved hvert valg, hvilke oplysninger du får plads til."],
        scenario: childCommunicationScenario,
        sourceIds: [S.experience.id, S.aac.id, S.environment.id, S.distress.id],
      },
      {
        id: "com-individual-handover", title: "Giv den brugbare viden videre",
        body: ["Fortæl konkret, hvilken svarform barnet bruger, hvilke tilpasninger der hjalp, og hvad der er nyt i forhold til normalt. Angiv, om oplysningen kommer fra barnet, en pårørende eller din egen observation.", "'Pegede på ja/nej-kort; far beskriver nye langsomme svar efter faldet' er mere brugbart end 'svær at samarbejde med'. Tilpasninger og uafklarede kliniske forhold skal begge følge patienten."],
        diagram: { kind: "sequence", title: "En overlevering, næste person kan bruge", items: [{ label: "Kontakt", detail: "Svarform og hjælpsomme tilpasninger" }, { label: "Ændring", detail: "Nyt fund, tidspunkt og oplysningens kilde" }, { label: "Plan", detail: "Hvad er stadig uafklaret?" }] },
        sourceIds: [S.procedures.id, S.distress.id],
      },
      {
        id: "com-individual-check", title: "Mere stille end sædvanligt", body: [],
        sourceIds: [S.distress.id],
        check: { id: "theory-dev-new-change", kind: "choice", prompt: "Et barn med kendt autisme er blevet stille. Forælderen fortæller, at kontakten er tydeligt anderledes end normalt. Hvad er den mest holdbare tilgang?", options: [{ id: "parallel", text: "Vurdér den nye ændring klinisk og bevar relevant kommunikationsstøtte" }, { id: "settled", text: "Brug stilheden som bevis på, at sansebelastningen er løst" }, { id: "usual", text: "Forklar ændringen med den kendte diagnose uden yderligere vurdering" }], correct: "parallel", explanation: "En ny ændring kræver vurdering af mulige årsager. Hverken stilhed eller en diagnose afgør, om der er smerte eller akut sygdom; god kommunikation hjælper undersøgelsen.", concept: "Kommunikationsstøtte og klinisk vurdering skal følges ad", revisitStepId: "com-individual-change", sourceIds: [S.distress.id] },
      },
    ],
    assessment: [
      { id: "theory-dev-individual-match", kind: "match", prompt: "Par den manglende oplysning med et målrettet spørgsmål.", left: [{ id: "response", text: "Barnets foretrukne svarform er ukendt" }, { id: "sensory", text: "Du ved ikke, hvilke stimuli der belaster" }, { id: "baseline", text: "Det er uklart, hvad der er nyt" }], right: [{ id: "before", text: "Hvordan var kontakten før dette forløb?" }, { id: "signal", text: "Hvordan viser barnet normalt ja og nej?" }, { id: "environment", text: "Er der lyd, lys eller berøring, vi bør ændre?" }], correct: { response: "signal", sensory: "environment", baseline: "before" }, explanation: "Spørgsmålene åbner hver sin del af vurderingen. En diagnose eller et generelt 'er det normalt?' giver mindre præcis viden.", concept: "Målrettet afklaring af behov og ændring", revisitStepId: "com-individual-change", sourceIds: [S.distress.id, S.environment.id] },
      { id: "theory-dev-individual-classify", kind: "classify", prompt: "Skeln mellem beskrevet information og en udokumenteret fortolkning.", items: [{ id: "cards", text: "Barnet peger på sit ja/nej-kort" }, { id: "parent", text: "Faren siger, at svarene er langsommere end normalt" }, { id: "intent", text: "Barnet prøver at gøre undersøgelsen vanskelig" }], categories: [{ id: "observation", text: "Egen observation" }, { id: "reported", text: "Oplysning fra pårørende" }, { id: "assumption", text: "Fortolkning uden tilstrækkeligt grundlag" }], correct: { cards: "observation", parent: "reported", intent: "assumption" }, explanation: "De to første udsagn viser både indhold og kilde. En påstand om hensigt går længere end de beskrevne observationer og kan skjule et kommunikations- eller sygdomsproblem.", concept: "Beskriv fund og kilder uden at gætte hensigt", revisitStepId: "com-individual-handover", sourceIds: [S.distress.id, S.procedures.id] },
      { id: "theory-dev-individual-multi", kind: "multi", prompt: "Et barn taler i nogle situationer og bruger en billedtavle i andre. Hvilke to handlinger er relevante? Vælg to.", options: [{ id: "available", text: "Gør den kendte tavle tilgængelig og afklar dens brug" }, { id: "time", text: "Giv barnet tid og bekræft betydningen af svaret" }, { id: "remove", text: "Fjern tavlen for at kræve den bedst mulige mundtlige præstation" }, { id: "infer", text: "Brug antallet af talte ord til alene at bedømme forståelsen" }], correct: ["available", "time"], explanation: "Supplerende kommunikation kan bruges sammen med tale. Opgaven er at gøre samtalen tilgængelig og få præcise oplysninger, ikke at afprøve barnets maksimale præstation.", concept: "Alternativ og supplerende kommunikation efter behov", revisitStepId: "com-individual-channels", sourceIds: [S.aac.id, S.experience.id] },
      { id: "theory-dev-individual-oral", kind: "oral", prompt: "Overlevér Alex' kommunikationsbehov og den nye ændring i kontakten fra casen. Vis forskellen på oplysninger og fortolkninger.", points: ["Nævn den kendte svarform og de konkrete tilpasninger, der er afprøvet.", "Angiv faren som kilde til nye langsomme svar efter faldet; undgå at kalde årsagen fastslået.", "Gør behovet for fortsat klinisk vurdering tydeligt og bevar plads til Alex' egne svar."], explanation: "En brugbar overlevering beskriver både kontakt og akut ændring. Casen dokumenterer ikke en diagnose, færdig undersøgelse eller kompetence.", concept: "Overlevering uden at en diagnose overskygger nye fund", revisitStepId: "com-individual-handover", sourceIds: [S.distress.id, S.procedures.id, S.aac.id] },
    ],
    sources: [S.experience, S.aac, S.environment, S.distress, S.procedures],
    review: { status: "independent-review-required", notes: ["Børnefagligt, kommunikationsfagligt og pædagogisk review udestår, gerne med erfaring i alternativ og supplerende kommunikation. Casen er opdigtet, uden score, journaldata eller simuleret behandlingsrespons. Kildernes hospitalsprocedurer og medicinvejledning overføres ikke til ambulancekompetence."] },
  },
];
