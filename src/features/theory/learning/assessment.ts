import { correctText, grade, ready, type Answer } from "../../patientCases/caseEngine";
import type { LearningQuestion, QuestionResult } from "./types";

/** Ordinary answers use the same deterministic rules as existing patient cases. */
export function answerReady(question: LearningQuestion, answer: Answer): boolean {
  if (question.kind === "anatomy") return typeof answer === "string" && question.regions.includes(answer);
  if (question.kind === "oral") return answer === "covered" || answer === "practice";
  return ready(question, answer);
}
export function assessAnswer(question: LearningQuestion, answer: Answer): QuestionResult {
  if (!answerReady(question, answer)) throw new Error("An incomplete answer cannot be assessed");
  const correct = question.kind === "anatomy" ? answer === question.correct
    : question.kind === "oral" ? answer === "covered" : grade(question, answer);
  return { questionId: question.id, correct, selfAssessed: question.kind === "oral", concept: question.concept, revisitStepId: question.revisitStepId };
}
export function expectedAnswer(question: LearningQuestion): string {
  if (question.kind === "oral") return question.points.join("\n");
  if (question.kind === "anatomy") return ""; // The illustration provides its verified Danish label after submission.
  return correctText(question);
}
