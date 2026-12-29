import { learningSubjects } from "../../src/features/theory/learning/catalogue";
import { batchLessonIds, guidedHeartId } from "../../src/features/theory/narration/batchPreview";
import { mechanisms } from "../../src/features/theory/learning/mechanismModels";
import { assessmentScene, scenes } from "../../src/features/theory/learning/visuals/catalogue";
import type { LearningStep } from "../../src/features/theory/learning/types";
import { gasLessons } from "../../src/features/bloodGasTraining/guidedGas";
import { drugLessons } from "../../src/features/drugCalc/guidedDrug";
import { ekgIntroSteps } from "../../src/features/ekgTraining/ekgIntroContent";
import { ekgRhythmExamples, ekgRhythmSteps } from "../../src/features/ekgTraining/ekgRhythmExamples";
import { speak } from "./pronunciation";
import { calculationStarts, moduleReview } from "./moduleReview";
import { ekgReview } from "./ekgReview";
import { frameSpeech, spokenSteps } from "./spoken";

export const registered = new Set<string>(batchLessonIds.map(id => id === "fra-impuls-til-hjerteslag" ? guidedHeartId : id));
type Part = { text: string; regions: string[]; sourcePartIndex?: number };
export type Cue = {
  stepId: string; title: string; parts: Part[]; visual?: string;
  // Manual work never shares audio with the following step or feedback.
  stop?: "question" | "scenario"; questionId?: string;
};
export type Manuscript = { id: string; title: string; category: string; steps: Cue[]; assessment: Cue[] };
const line = (text: string, ...regions: string[]): Part => ({ text: speak(text), regions });
const named = (stepId: string, title: string, body: string, ...regions: string[]): Cue =>
  ({ stepId, title, parts: [line(body, ...regions)] });

// Group changes by the words used in the script. Numeric IDs belong to
// SceneFigure, landmark names to Illustration and item:N to TeachingDiagram.
const markerGroups: Record<string, string[][]> = {
  "pharm-fluid-bag": [["0"], []],
  "pharm-fluid-loss": [[], ["0"]],
  "pharm-fluid-reassess": [["0"], ["1"], []],
  "pharm-adr-signal": [["medulla"], ["sympathetic-fibres"], []],
  "pharm-adr-feedback": [["terminals"], []],
  "pharm-adr-bladder": [["detrusor"], []],
  "pharm-adr-alpha": [["item:0", "0"], ["item:1", "0"], ["item:2", "1"]],
  "pharm-tropic-excitability": [["0"], ["item:0"], ["item:1"]],
  "pharm-tropic-relax": [["0"], ["item:0", "0"], ["item:1", "0"]],
  "pharm-tropic-digoxin": [["item:0"], ["item:1", "0"], ["1"]],
  "pharm-bb-selectivity": [["item:0", "0"], ["item:1"], ["item:2"]],
  "pharm-bb-glucose": [["item:0"], ["item:1", "0"]],
  "pharm-raas-chain": [["item:0", "0"], ["item:1"], ["item:2", "1"]],
  "pharm-raas-salt": [["glomerulosa"]],
  "pharm-raas-effects": [[], ["distal", "collecting-duct"]],
  "pharm-raas-airway": [["item:0"], ["item:1", "0", "1"]],
  "pharm-ccb-channel": [["item:0", "0"], ["item:1"]],
  "pharm-ccb-interaction": [["sa", "av"], []],
  "pharm-platelet-signals": [["item:0", "0"], ["item:1", "0"]],
  "pharm-nitrate-signal": [["item:0", "0", "1"], ["item:1", "0"]],
  "pharm-nitrate-safety": [[], ["rv", "aortic"]],
  "pharm-inhaler-response": [["pulse"], ["saturation"]],
  "pharm-steroid-time": [[], ["item:0", "0"], ["item:1", "1"]],
  "pharm-fentanyl-pain": [["periosteum"], []],
  "pharm-fentanyl-return": [[], ["epidermis"], ["epidermis", "capillaries"], []],
  "pharm-inhaler-ipratropium": [["0"], ["1"], []],
  "pharm-platelet-stent": [["0"], []],
  "pharm-nitrate-trend": [["cuff"], ["electrodes"]],
  "pharm-glucose-vein": [[], ["0"]],
  "pharm-bzd-breaths": [["saturation"], []],
  "pharm-onda-risk": [[], ["electrodes", "display"]],
  "pharm-onda-interaction": [[], ["0"]],
  "pharm-ketorolac-history": [[], ["stomach", "oesophagus"]],
  "pharm-thiamin-injection": [["0"], []],
  "pharm-thiamin-urgent": [["0"], []],
  "pharm-fentanyl-antidote": [["nasal-cavity"], ["pharynx"]],
  "pharm-bzd-time": [[], ["tongue", "pharynx"]],
  "pharm-ccb-vascular": [["stethoscope"], []],
  "pharm-epi-route": [["0"], []],
  "pharm-fentanyl-saturation": [["saturation"], []],
  "pharm-bzd-route": [["mouth"], ["rectum"], []],
  "pharm-epi-review": [["electrodes"], ["cuff", "electrodes"]],
};
const splitPoints: Record<string, RegExp> = {
  "pharm-fentanyl-return": /(?=Spørg også til fentanylplastre|Selv efter at plastret)/,
  "pharm-inhaler-ipratropium": /(?=Ventoline indeholder)/,
  "pharm-fluid-bag": /(?=Husk, at væske)/,
  "pharm-fluid-reassess": /(?=Ved lungeødem|Revurdér straks)/,
  "pharm-adr-signal": /(?=Mange sympatiske|Begge stoffer)/,
  "pharm-adr-feedback": /(?=Der findes også)/,
  "pharm-tropic-relax": /(?=Bagefter pumpes)/,
  "pharm-bzd-route": /(?=En anden patient)/,
  "pharm-bb-selectivity": /(?=Carvedilol)/,
  "pharm-tropic-excitability": /(?=Lidocain)/,
  "pharm-tropic-digoxin": /(?=Samtidig kan det via|Ved atrieflimren)/,
  "pharm-raas-chain": /(?=Enzymet A C E|Angiotensin to får)/,
  "pharm-adr-alpha": /(?=Så frigives|Musklerne trækker)/,
  "pharm-steroid-time": /(?=Steroidets kliniske)/,
};
function theoryCue(step: LearningStep): Cue {
  const { id, title, illustration, check, scenario, diagram } = step;
  const scene = scenes[id];
  const model = diagram?.mechanism;
  const cue: Cue = { stepId: id, title, parts: [line(check ? spokenSteps[id] ?? title : title)] };
  if (check) {
    cue.stop = "question";
    cue.questionId = check.id;
  }
  if (scenario) cue.stop = "scenario";
  if (model) {
    cue.visual = model;
    const copy = frameSpeech[model];
    if (!copy || copy.length !== mechanisms[model].frames.length) throw Error("Missing frame narration for " + model);
    cue.parts.push(...copy.map((text, index) => line(text, "frame:" + index)));
  } else {
    cue.visual = illustration?.id ?? scene?.art ?? step.trace ?? scenario?.id ?? diagram?.kind ?? (check?.kind === "anatomy" ? check.illustration : undefined);
    const markers = illustration?.focus ?? (scene?.pins ?? scene?.focus ?? []).map((_, i) => String(i));
    const text = !check && spokenSteps[id] ? [spokenSteps[id]] : step.body;
    const groups = markerGroups[id];
    const split = splitPoints[id];
    const paragraphs = split ? text.flatMap(p => p.split(split)) : text;
    if (groups && groups.length !== paragraphs.length) throw Error("Review spoken cues for " + id);
    cue.parts.push(...paragraphs.map((p, index) => line(p, ...(check ? [] : groups?.[index] ?? markers))));
  }
  if (check && title !== check.prompt) cue.parts.push(line(check.prompt));
  return cue;
}

export const pendingTheory: Manuscript[] = learningSubjects.flatMap(subject => subject.topics
  .filter(topic => !registered.has(topic.id))
  .map(topic => ({
    id: topic.id, title: topic.title, category: subject.id, steps: topic.steps.map(theoryCue),
    assessment: topic.assessment.map(q => ({
      ...named(q.id, "Opgave", q.prompt), stop: "question" as const, questionId: q.id,
      visual: q.kind === "anatomy" ? q.illustration : assessmentScene(q.id)?.art,
    })),
  })));

export const modules: Manuscript[] = [...gasLessons, ...drugLessons].map(lesson => ({
  id: lesson.id, title: lesson.title, category: lesson.id.startsWith("gas-") ? "vgas" : "regning",
  steps: lesson.steps.map(step => {
    const { id, title, check } = step;
    const copy = moduleReview[id] ?? spokenSteps[id];
    const body = copy ? [copy] : step.body;
    const parts = [line(title)];
    if (step.drug?.kind === "calculation") {
      const starts = calculationStarts[id];
      if (!starts || !copy) throw Error("Missing worked example narration for " + id);
      const math = copy.indexOf(starts[0]), checkAt = copy.indexOf(starts[1]);
      if (math <= 0 || checkAt <= math) throw Error("Review spoken calculation for " + id);
      parts[0].regions = ["field:goal"];
      parts.push(line(copy.slice(0, math), "field:units"), line(copy.slice(math, checkAt), "field:math"),
        line(copy.slice(checkAt), "field:check"));
    } else if (id === "gas-base" || id === "gas-electrolytes") {
      const split = copy.indexOf(id === "gas-base" ? "På næste linje" : "Kalium er forhøjet");
      const focus = step.gas?.focus;
      if (split <= 0 || focus?.length !== 2) throw Error("Review spoken measurements for " + id);
      parts.push(line(copy.slice(0, split), "row:" + focus[0]), line(copy.slice(split), "row:" + focus[1]));
    } else {
      const rows = check ? [] : step.gas?.focus?.map(key => "row:" + key) ?? [];
      parts.push(...body.map(p => line(p, ...rows)));
    }
    if (check && check.prompt !== title) parts.push(line(check.prompt));
    return {
      stepId: id, title, parts, visual: step.gas?.sample ?? step.drug?.kind ?? check?.kind,
      ...(check ? { stop: "question" as const, questionId: id } : {}),
    };
  }), assessment: [],
}));

// EKG has its own remote manifest. These scripts are for the ungraded narrated
// walkthrough only, never for the separate interactive quiz.
export const ekg: Manuscript[] = [
  {
    id: "ekg-grundlaeggende", category: "ekg", title: "Grundlæggende EKG",
    steps: [
      named("intro", "Introduktion", ekgReview["ekg-grundlaeggende/intro"] ?? "Vi følger en impuls gennem hjertet og ser bagefter, hvordan du kan genkende en sinusrytme på et EKG."),
      ...ekgIntroSteps.map(s => {
        const id = "ekg-grundlaeggende/" + s.id;
        const step = named(s.id, s.title, ekgReview[id] ?? spokenSteps[id] ?? s.body);
        if (s.id === "conduction") step.parts = [
          line("Find sinusknuden i højre forkammer. Her begynder en normal sinusimpuls.", "sinus"),
          line("Følg impulsen ned til hjertekamrenes muskelceller. Den elektriske aktivering kommer før musklen trækker sig sammen.", "contraction"),
        ];
        if (s.id === "waves") {
          const [p, qrs, t] = step.parts[0].text.split(/(?=Se på det markerede|T-takken viser)/);
          step.parts = [line(p), line(qrs, "qrs"), line(t)];
        }
        step.parts.unshift(line(s.title.replace(/^\d+\. /, "")));
        return step;
      }),
      named("outro", "Afrunding", ekgReview["ekg-grundlaeggende/outro"] ?? "Prøv nu selv på en ny strimmel. Begynd med signalet og hastigheden. Slut med at vurdere patienten."),
    ], assessment: [],
  },
  ...ekgRhythmExamples.map(example => ({
    id: "ekg-" + example.id, title: example.title, category: "ekg",
    steps: [
      named("intro", "Se på strimlen", ekgReview["ekg-" + example.id + "/intro"] ?? "Her gennemgår vi svarene sammen. " + example.context),
      ...ekgRhythmSteps.map(({ key, title }) => {
        const step = named(key, title, ekgReview["ekg-" + example.id + "/" + key] ?? example.checks[key].explanation);
        step.parts.unshift(line(title));
        return step;
      }),
      named("outro", "Husk", ekgReview["ekg-" + example.id + "/outro"] ?? example.commonPitfall),
    ], assessment: [],
  })),
];

export const manuscripts = [...pendingTheory, ...modules, ...ekg];
