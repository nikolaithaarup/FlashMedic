import { examAir } from "./examAir";
import { examHeart } from "./examHeart";
import { examLaw } from "./examLaw";
import { examMed } from "./examMed";
import { examMove } from "./examMove";
import { examTrauma } from "./examTrauma";
import type { ExamStation } from "./model";

export const stations: ExamStation[] = [
  ...examAir,
  ...examHeart,
  ...examLaw,
  ...examMed,
  ...examMove,
  ...examTrauma,
].sort((a, b) => a.no - b.no);
