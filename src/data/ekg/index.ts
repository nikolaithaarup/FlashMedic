import type { Flashcard } from "../../types/Flashcard";

import { ekgAvanceretCards } from "./avancerede_diagnoser";
import { ekgGenereltCards } from "./generelt";
import { isHeldEkgRecordingCard } from "./recordingHold";

export const ekgCards: Flashcard[] = [
  ...ekgGenereltCards,
  ...ekgAvanceretCards,
].filter(card => !isHeldEkgRecordingCard(card));
