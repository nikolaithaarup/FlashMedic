import type { ComponentProps } from "react";
import type { Feather } from "@expo/vector-icons";

// A shared, high-contrast neutral for inactive navigation; teal is reserved for selection.
export const NAVIGATION_ICON_COLOR = "#A8B9C4";
export const NAVIGATION_ICONS = {
  home: "home",
  theory: "book-open",
  flashcards: "layers",
  qbank: "help-circle",
  cases: "clipboard",
  skills: "check-square",
  ekg: "activity",
  auscultation: "headphones",
  drug: "sliders",
  vgas: "droplet",
  challenges: "award",
  stats: "bar-chart-2",
  settings: "settings",
  contact: "message-circle",
} as const satisfies Record<string, ComponentProps<typeof Feather>["name"]>;

export const HOME_NAVIGATION_ICONS = {
  theory: NAVIGATION_ICONS.theory,
  flashcards: NAVIGATION_ICONS.flashcards,
  "question-bank": NAVIGATION_ICONS.qbank,
  cases: NAVIGATION_ICONS.cases,
  skills: NAVIGATION_ICONS.skills,
  ekg: NAVIGATION_ICONS.ekg,
  auscultation: NAVIGATION_ICONS.auscultation,
  drug: NAVIGATION_ICONS.drug,
  vgas: NAVIGATION_ICONS.vgas,
  weekly: NAVIGATION_ICONS.challenges,
} as const;
