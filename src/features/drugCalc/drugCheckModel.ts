import type { Answer } from "../patientCases/caseEngine";
import type { DrugCalcQuestion } from "./drugCalcContent";
import { parseDrugNumber, readDrugResponse, withinDrugTolerance } from "./drugCalcVariants";
import { snapVolume, type SyringeSpec } from "./syringeGeometry";

export type DrugTask = {
  prompt: string;
  answer: number;
  explanation: string;
} & (
  | { kind: "numeric"; unit: string; units: string[]; decimals: number }
  | { kind: "syringe"; spec: SyringeSpec }
);

export function precisionHint(decimals: number) {
  const precision = decimals === 0 ? "nærmeste hele tal" : decimals === 1 ? "én decimal" : decimals + " decimaler";
  return "Afrund kun slutresultatet til " + precision + ".";
}

// Format once at the requested precision. The guided task tests the rounded
// result itself. Scored practice continues to use evaluateDrugResponse's tolerance.
const format = (n: number, decimals: number) =>
  n.toLocaleString("da-DK", { maximumFractionDigits: decimals, useGrouping: false });

function numericHint(value: number, expected: number, unit: string, decimals: number) {
  const rounded = Number(format(expected, decimals).replace(",", "."));
  const ratio = rounded > 0 ? value / rounded : 0;
  const factor = ratio > 0 ? Math.max(ratio, 1 / ratio) : 0;
  const isFactor = (n: number) => Math.abs(factor - n) < 1e-7;
  if (isFactor(1000) || isFactor(1_000_000)) {
    const conversion = unit === "L" || unit === "mL" ? "1 L er 1000 mL." :
      /^(µg|mg|g)(\/|$)/.test(unit) ? "1 g er 1000 mg, og 1 mg er 1000 µg." : "";
    return ("Tjek enhederne. Der er en faktor " + format(factor, 0) + " til forskel. " + conversion).trim();
  }
  if (isFactor(60) && /(min|time)/.test(unit)) return "Tjek tidsenheden. Der er 60 minutter i en time.";
  if (isFactor(10) || isFactor(100)) {
    return "Tjek kommaet. Dit tal er " + format(factor, 0) + " gange for " + (ratio > 1 ? "stort." : "lille.");
  }
  const roundedTooSoon = decimals > 0 && value === Number(format(expected, decimals - 1).replace(",", "."));
  const near = Math.abs(value - expected) <= 10 ** -decimals + 1e-10;
  if (roundedTooSoon || (near && (expected !== rounded || !Number.isInteger(value)))) {
    return "Tjek afrundingen. " + precisionHint(decimals);
  }
  return "";
}

export function drugTaskResult(task: DrugTask, answer: Answer): { correct: boolean; feedback: string } | null {
  if (task.kind === "syringe") {
    if (typeof answer !== "number" || snapVolume(task.spec, answer) !== answer) return null;
    const correct = answer === task.answer;
    const hint = correct ? "" : "Der er for " + (answer > task.answer ? "meget" : "lidt") +
      " i sprøjten. Hvert interval er " + format(task.spec.increment, 3) + " mL. ";
    return { correct, feedback: hint + "Stempelfronten skal stå ved " + format(task.answer, 3) + " mL. " + task.explanation };
  }

  if (!answer || typeof answer !== "object" || Array.isArray(answer) ||
      typeof answer.value !== "string" || !task.units.includes(answer.unit)) return null;
  const value = parseDrugNumber(answer.value);
  if (value === null) return null;
  const expectedText = format(task.answer, task.decimals);
  const expected = Number(expectedText.replace(",", "."));
  const correct = value === expected && answer.unit === task.unit;
  const hint = answer.unit !== task.unit ? "Du valgte " + answer.unit + ". Opgaven spørger efter " + task.unit + "."
    : correct ? "" : numericHint(value, task.answer, task.unit, task.decimals);
  return { correct, feedback: [hint, "Svaret er " + expectedText + " " + task.unit + ".", task.explanation].filter(Boolean).join(" ") };
}

/** Explain a submitted practice error without modifying its score or accepted answers. */
export function practiceErrorHint(question: DrugCalcQuestion, raw: string): string {
  const ex = question.exercise;
  if (ex?.kind === "audit" || ex?.kind === "dial") return question.commonPitfall;
  if (ex?.kind === "fields") {
    const { values } = readDrugResponse(raw, ex.fields.length);
    for (const [i, field] of ex.fields.entries()) {
      const n = parseDrugNumber(values[i]);
      if (n === null || withinDrugTolerance(n, field.answer, field.tolerance)) continue;
      return "Se på feltet " + field.label + " (" + field.unit + "). " + (numericHint(n, field.answer, field.unit, field.decimals) || question.commonPitfall);
    }
    return question.commonPitfall;
  }
  const value = parseDrugNumber(raw);
  return (value !== null && numericHint(value, question.correctAnswer, question.unit, question.answerDecimals)) || question.commonPitfall;
}
