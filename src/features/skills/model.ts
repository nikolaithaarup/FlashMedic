export type Option = [id: string, label: string, reasonIfWrong?: string];
export type Base = {
  title: string; // short named checkpoint
  guide: string; // concrete action + why in guided walkthrough
  scene: string; // new observation or task context in practice
  prompt: string;
  why: string; // short correct explanation, also shown on miss
  visual?: string; // key from visuals.ts, or use 'spot'
  // On a miss, show a specific turn and recovery question before moving on.
  recovery?: { scene: string; prompt: string; options: Option[]; correct: string; why: string };
};
export type Task = Base &
  (
    | { kind: "choice"; options: Option[]; correct: string }
    | { kind: "tray"; options: Option[]; correct: string[] }
    | { kind: "order"; options: Option[]; orders: string[][] }
    | { kind: "match"; options: Option[]; targets: Option[]; pairs: Record<string, string> }
    | { kind: "spot"; visual: string; correct: string }
    | { kind: "measure"; unit: string; min: number; max: number; answer: string }
    | { kind: "say"; rubric: string[]; example: string }
  );
export type Group = "assessment" | "airway" | "monitor" | "access" | "trauma" | "special";
export type Station = {
  id: string;
  group: Group;
  name: string;
  patient: string;
  kit: string;
  goal: string;
  limits: string;
  sources: [label: string, url: string][];
  tasks: Task[];
  checklist: string[];
};

// An oral prompt also serves as a short lesson. References are 1-based within
// the station so reviewing an answer does not require searching a bibliography.
export type Oral = [
  heading: string,
  question: string,
  teaching: string,
  points: string[],
  sourceNumbers: number[],
  visualId?: string,
];
export type ExamStation = {
  no: number;
  name: string;
  intro: string;
  kit?: string;
  checklist?: string[];
  limits: string;
  sources: [string, string][];
  oral: Oral[];
  tasks: Task[];
};
