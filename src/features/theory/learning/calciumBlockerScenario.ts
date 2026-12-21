import type { LearningScenario } from "./types";

export const calciumBlockerScenario: LearningScenario = {
  id: "pharm-case-bradycardia",
  title: "Svimmelhed efter et medicinskift",
  decisions: 3,
  startNodeId: "first-look",
  nodes: [
    {
      id: "first-look", kind: "decision", stage: 1,
      observation: "En 74-årig kvinde er svimmel og bleg. Hun svarer klart. Hendes hjertemedicin er lige blevet ændret.",
      readings: [{ label: "Puls", value: "46", unit: "/min" }, { label: "BT", value: "102/64", unit: "mmHg" }],
      prompt: "Hvad prioriterer du først?",
      choices: [
        { id: "list", label: "Få overblik over medicinskiftet, før du tager EKG.",
          feedback: "Vent ikke med ABCDE og EKG. Lad en kollega hjælpe med medicinlisten, mens du vurderer patienten og følger hjerterytmen.",
          nextNodeId: "history" },
        { id: "abcde", label: "Vurdér efter ABCDE, tag EKG og gentag de vitale målinger.",
          feedback: "Svimmelhed og langsom puls kan være tegn på utilstrækkelig perfusion. Følg især bevidsthed, hud, puls og blodtryk.",
          nextNodeId: "interaction" },
      ],
    },
    {
      id: "interaction", kind: "decision", stage: 2,
      observation: "EKG viser sinusbradykardi. På en gammel liste står der metoprolol og amlodipin. Hun fortæller, at hun tog metoprolol og verapamil i morges.",
      prompt: "Hvorfor er det vigtigt, hvilken calciumantagonist hun har taget?",
      choices: [
        { id: "av", label: "Verapamil kan ligesom metoprolol sænke sinusfrekvensen og hæmme AV-overledningen.",
          feedback: "Begge stoffer kan bidrage til sinusbradykardien. Kombinationen øger også risikoen for AV-blok. Amlodipin virker især på karrene.",
          nextNodeId: "handover" },
        { id: "vessels", label: "Begge virker især på karrene. Metoprolol forklarer den lave puls.",
          feedback: "Det passer bedst på amlodipin ved sædvanlige doser. Verapamil kan også sænke sinusfrekvensen og hæmme AV-overledningen.",
          nextNodeId: "handover" },
      ],
    },
    {
      id: "history", kind: "decision", stage: 2,
      observation: "Din makker tager EKG og finder sinusbradykardi. Listen viser metoprolol og amlodipin. På bordet ligger også en pakke verapamil.",
      prompt: "Hvordan afklarer du bedst risikoen for en interaktion?",
      choices: [
        { id: "duration", label: "Hvor længe har du fået amlodipin?",
          feedback: "Amlodipin virker især på karrene ved sædvanlige doser. Det er vigtigere at afklare, om hun har taget både metoprolol og verapamil.",
          nextNodeId: "handover" },
        { id: "taken", label: "Hvilke tabletter har du taget, hvor meget og hvornår?",
          feedback: "En pakke på bordet fortæller ikke, hvad hun har taget. Metoprolol og verapamil kan begge hæmme AV-overledningen.",
          nextNodeId: "handover" },
      ],
    },
    {
      id: "handover", kind: "decision", stage: 3,
      observation: "Hun bekræfter, at hun tog metoprolol og verapamil i morges. Nu er hun koldsvedende og svarer langsomt. I tilkalder straks akut hjælp, gentager ABCDE og behandler efter lokal instruks.",
      readings: [{ label: "Puls", value: "36", unit: "/min" }, { label: "BT", value: "78/46", unit: "mmHg" }],
      prompt: "Hvordan indleder du meldingen?",
      choices: [
        { id: "cause", label: "Hun har fået AV-blok af metoprolol og verapamil. Pulsen er 36.",
          feedback: "Det første EKG viste sinusbradykardi. Pulsen alene beviser ikke AV-blok. Meld forværringen med det samme.",
          nextNodeId: "reassess" },
        { id: "findings", label: "Hun svarer langsomt. BT er faldet til 78/46 og pulsen til 36. Medicinen kan bidrage.",
          feedback: "Du melder forværringen først. Der er tegn på shock. Nævn også metoprolol og verapamil, og følg op med de nye EKG-fund.",
          nextNodeId: "summary" },
      ],
    },
    {
      id: "summary", kind: "summary", observation: "Den langsomme puls er nu ledsaget af tegn på alvorligt nedsat perfusion.",
      points: [
        "Følg rytmen på EKG, og gentag ABCDE og de vitale målinger.",
        "Spørg, hvad patienten faktisk har taget. Verapamil og metoprolol kan begge sænke frekvensen og hæmme AV-overledningen.",
        "Meld forværringen først. Hold andre mulige årsager åbne.",
      ],
    },
    {
      id: "reassess", kind: "summary", observation: "Prøv at melde patienten igen. Begynd med det, der har ændret sig.",
      points: [
        "Hun er blevet koldsvedende og svarer langsommere. Pulsen er faldet fra 46 til 36, og BT er faldet fra 102/64 til 78/46.",
        "Hun har taget metoprolol og verapamil. Begge kan sænke sinusfrekvensen og hæmme AV-overledningen.",
        "Følg op med et nyt EKG. Årsagen til forværringen er stadig uafklaret.",
      ],
    },
  ],
};
