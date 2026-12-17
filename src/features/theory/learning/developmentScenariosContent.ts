import type { LearningScenario } from "./types";

/** Authored communication branches, not predictions of a child's response. */
export const childCommunicationScenario: LearningScenario = {
  id: "communication-case-child-needs",
  title: "Alex: plads til barnets svar",
  decisions: 3,
  startNodeId: "many-voices",
  nodes: [
    {
      id: "many-voices", kind: "decision", stage: 1,
      observation: "Alex, 8 år, har ondt i en arm efter et fald. Faren fortæller, at Alex har autisme. Alex holder sig for ørerne, mens flere voksne taler. Din makker varetager den første kliniske vurdering.",
      prompt: "Hvordan begynder du samtalen?",
      choices: [
        { id: "one-voice", label: "Én stemme; spørg til Alex' foretrukne kontakt", feedback: "Færre samtidige krav kan gøre samtalen mere tilgængelig. Spørg Alex og faren, hvad der plejer at hjælpe; diagnosen giver ikke en færdig kommunikationsplan.", nextNodeId: "preferred-contact" },
        { id: "more-words", label: "Forklar hele undersøgelsen mere detaljeret", feedback: "En længere forklaring løser ikke nødvendigvis støj eller et ukendt kommunikationsbehov. Afklar først, hvordan Alex bedst kan modtage og give oplysninger.", nextNodeId: "contact-unresolved" },
      ],
    },
    {
      id: "preferred-contact", kind: "decision", stage: 2,
      observation: "Faren fortæller, at Alex normalt svarer med korte sætninger, men også kan pege på ja/nej-kort. Kortene er med. Alex peger på dem. Du har endnu ikke spurgt til smerterne.",
      prompt: "Hvordan får du Alex' egen beskrivelse med?",
      choices: [
        { id: "ask-alex", label: "Aftal signalerne, og spørg Alex ét punkt ad gangen", feedback: "Brug den kendte kommunikationsform og giv tid. Faren kan supplere og forklare vanlige signaler, mens Alex fortsat får mulighed for at svare.", nextNodeId: "child-voice" },
        { id: "parent-only", label: "Lad faren beskrive det hele, så Alex kan være fri", feedback: "Faren har vigtig viden, men Alex har også en tilgængelig måde at deltage på. Tilbyd den uden at presse; behov for støtte er ikke et ønske om at blive udeladt.", nextNodeId: "adult-report" },
      ],
    },
    {
      id: "contact-unresolved", kind: "decision", stage: 2,
      observation: "Du har endnu ikke afklaret Alex' foretrukne kommunikation. Faren viser de ja/nej-kort, som Alex bruger ved behov, og fortæller, at korte spørgsmål plejer at fungere. Alex peger på kortene.",
      prompt: "Hvad ændrer du i samtalen?",
      choices: [
        { id: "ask-alex", label: "Aftal signalerne, og spørg Alex ét punkt ad gangen", feedback: "Du kan ændre tilgangen undervejs. En kendt svarform giver Alex en vej ind i samtalen; afklar svarene og lad faren supplere.", nextNodeId: "child-voice" },
        { id: "parent-only", label: "Lad faren svare på alle de næste spørgsmål", feedback: "Det giver baggrundsoplysninger, men afklarer ikke Alex' egen oplevelse. Tilbyd kortene og tid til svar, hvis den kliniske situation tillader det.", nextNodeId: "adult-report" },
      ],
    },
    {
      id: "child-voice", kind: "decision", stage: 3,
      observation: "Du har valgt at give plads til Alex' svar. Nu siger faren: 'Alex svarer langsommere end normalt; det er nyt efter faldet.' Din makker har endnu ikke afklaret årsagen.",
      prompt: "Hvad betyder den nye oplysning?",
      choices: [
        { id: "reassess", label: "Del ændringen, og gentag den kliniske vurdering", feedback: "En ny ændring i kontakten kræver vurdering. Fortsæt støtten til kommunikationen, mens teamet genvurderer ABCDE og mulige årsager; autisme forklarer ikke automatisk ændringen.", nextNodeId: "clinical-reassessment" },
        { id: "quiet-means-well", label: "Se de langsomme svar som tegn på mindre belastning", feedback: "Det kan være en mulighed, men faren beskriver en ny ændring. Mere stilhed kan ikke alene afgøre, om Alex har det bedre. Del fundet og genvurdér klinisk.", nextNodeId: "reopen-assessment" },
      ],
    },
    {
      id: "adult-report", kind: "decision", stage: 3,
      observation: "Alex' egen beskrivelse er stadig ikke afklaret. Faren tilføjer: 'Alex svarer langsommere end normalt; det er nyt efter faldet.' Årsagen er ukendt.",
      prompt: "Hvad skal teamet gøre med oplysningen?",
      choices: [
        { id: "reassess", label: "Del ændringen, og gentag den kliniske vurdering", feedback: "Oplysningen er relevant, selv om samtalen endnu ikke er lykkedes. Genvurdér ABCDE og mulige årsager, og giv fortsat Alex en tilgængelig måde at svare på.", nextNodeId: "clinical-reassessment" },
        { id: "quiet-means-well", label: "Se de langsomme svar som tegn på mindre belastning", feedback: "Ro kan ikke erstatte vurdering af en ny kontaktændring. Samtidig mangler Alex' egen beskrivelse. Begge forhold skal med i den videre plan.", nextNodeId: "reopen-assessment" },
      ],
    },
    {
      id: "clinical-reassessment", kind: "summary",
      observation: "Du valgte at bringe den nye kontaktændring ind i teamets kliniske vurdering.",
      points: [
        "Barnets vanlige kommunikation og den akutte ændring er to forskellige oplysninger.",
        "Afklar fortsat Alex' egne svar med en tilgængelig svarform. Hvis samtalen endnu ikke er lykkedes, er oplysningerne stadig ufuldstændige; årsagen til kontaktændringen er ikke fastlagt.",
      ],
    },
    {
      id: "reopen-assessment", kind: "summary",
      observation: "Der mangler grundlag for at kalde de langsomme svar en bedring.",
      points: [
        "Tag den nye ændring alvorligt, del den med teamet, og genvurdér klinisk. En kendt diagnose må ikke lukke vurderingen.",
        "Gå gerne tilbage og afprøv et andet valg. Målet er at se, hvilke oplysninger din tilgang åbner eller overser.",
      ],
    },
  ],
};
