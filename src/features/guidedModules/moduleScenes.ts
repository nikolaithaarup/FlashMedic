import type { Scene } from "../theory/learning/visuals/types";

// Only for the fixed lesson steps below. Generated practice rounds have
// their own inputs, as do the existing printouts and syringe controls.
export const moduleScenes: Record<string, Scene> = {
  "gas-limit": {
    art: "@equipment-blood-test",
    title: "Udstyr til en venøs blodprøve",
  },
  "gas-sequence": {
    art: "@equipment-smart-blood-test",
    title: "En blodprøve til analyse",
  },
  "gas-predict": {
    art: "@resp-lungs",
    title: "Lunger og luftveje",
  },
  "gas-error": {
    art: "@equipment-erythrocyte-overview",
    title: "Et rødt blodlegeme går i stykker",
    readings: [["K⁺ i prøve G", "5,9 mmol/L"]],
  },
  "units-check": {
    art: "data",
    title: "Etiket · øvelsesstof",
    readings: [["På etiketten", "350 µg"]],
  },
  "dose-setup": {
    art: "@equipment-syringe",
    title: "Fra vægt til volumen",
  },
  "dose-check": {
    art: "data",
    title: "Tal fra ordinationen",
    readings: [["Vægt", "75 kg"], ["Dosis", "0,2 mg/kg"], ["Styrke", "5 mg/mL"]],
  },
  "dilution-check": {
    art: "@equipment-syringe-overview",
    title: "Fortynding · fiktivt øvelsesstof",
    readings: [["Med øvelsesstof", "3 mL"], ["Styrke", "8 mg/mL"], ["Uden stof", "9 mL"]],
  },
  "infusion-check": {
    art: "@equipment-perfusion-overview",
    title: "Infusionspose på stativ",
    readings: [["Volumen", "220 mL"], ["Tid", "90 min"]],
  },
  "time-check": {
    art: "@equipment-bag",
    title: "Infusionspose og ændret hastighed",
    readings: [["Ved start", "300 mL"], ["Løbet ind", "150 mL"], ["Ny hastighed", "200 mL/time"]],
  },
  "oxygen-check": {
    art: "data",
    title: "Iltflaskens kapacitet og reserve",
    readings: [["Flaske", "5 L ved 140 bar"], ["Reserve", "40 bar"], ["Flow", "10 L/min"]],
  },
  "errors-check": {
    art: "data",
    title: "Tal fra ordinationen",
    readings: [["Øvelsesdosis", "12 mg"], ["Tid", "30 min"], ["Styrke", "4 mg/mL"]],
  },
  "errors-verify": {
    art: "@equipment-syringe-ov",
    title: "Kontrollér kollegaens forslag",
    readings: [["Styrke", "2 mg/mL"], ["Øvelsesdosis", "8 mg"], ["Forslag", "8 mL"]],
  },
};
