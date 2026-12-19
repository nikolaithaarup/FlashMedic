import type { Scene } from "../theory/learning/visuals/types";

// Only for the fixed lesson steps below. Generated practice rounds have
// their own inputs, as do the existing printouts and syringe controls.
export const moduleScenes: Record<string, Scene> = {
  "gas-limit": {
    art: "module-sample",
    title: "En venøs blodprøve og et udsnit af blodet",
  },
  "gas-sequence": {
    art: "module-sequence",
    title: "Blodprøven og fire tomme pladser til din rækkefølge",
  },
  "gas-predict": {
    art: "module-prediction",
    title: "Lunger og en skala med referenceintervallet mellem de to streger",
  },
  "gas-error": {
    art: "module-haemolysis",
    title: "Røde blodlegemer i prøve G. Et af dem er gået i stykker.",
    readings: [["K⁺ i prøve G", "5,9 mmol/L"]],
  },
  "units-check": {
    art: "module-label",
    title: "Øvelsesglasset og dets etiket",
    readings: [["På etiketten", "350 µg"]],
  },
  "dose-setup": {
    art: "module-setup",
    title: "En vægt, en øvelsesopgave og et glas med øvelsesstof",
  },
  "dose-check": {
    art: "module-dose",
    title: "Tre oplysninger fra regneøvelsen",
    readings: [["Vægt", "75 kg"], ["Dosis", "0,2 mg/kg"], ["Styrke", "5 mg/mL"]],
  },
  "dilution-check": {
    art: "module-dilution",
    title: "To mål på samme skala. Væsken med øvelsesstof er skraveret.",
    readings: [["Med øvelsesstof", "3 mL"], ["Styrke", "8 mg/mL"], ["Uden stof", "9 mL"]],
  },
  "infusion-check": {
    art: "module-infusion",
    title: "En infusionspose og et stopur",
    readings: [["Volumen", "220 mL"], ["Tid", "90 min"]],
  },
  "time-check": {
    art: "module-remaining",
    title: "Væsken i posen ved skiftet til den nye hastighed",
    readings: [["Ved start", "300 mL"], ["Løbet ind", "150 mL"], ["Ny hastighed", "200 mL/time"]],
  },
  "oxygen-check": {
    art: "module-oxygen",
    title: "Iltflaske og manometer. Det skraverede felt viser øvelsens reserve.",
    readings: [["Flaske", "5 L ved 140 bar"], ["Reserve", "40 bar"], ["Flow", "10 L/min"]],
  },
  "errors-check": {
    art: "module-audit",
    title: "Oplysningerne i regneøvelsen",
    readings: [["Øvelsesdosis", "12 mg"], ["Tid", "30 min"], ["Styrke", "4 mg/mL"]],
  },
  "errors-verify": {
    art: "module-verify",
    title: "Øvelsesstof og sprøjte. Tjek kollegaens forslag.",
    readings: [["Styrke", "2 mg/mL"], ["Øvelsesdosis", "8 mg"], ["Forslag", "8 mL"]],
  },
};
