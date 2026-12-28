import { mechanisms } from "./mechanismModels";
import { scenes } from "./visuals/catalogue";
import { searchAliases } from "./searchAliases";
import type { LearningSubject, LearningTopic } from "./types";

export type LearningSearchResult = { subject: LearningSubject; topic: LearningTopic };

function normalize(text: string): string {
  return text.toLowerCase().replace(/\u00ad/g, "").replace(/α/g, "alfa").replace(/β/g, "beta").normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/æ/g, "ae").replace(/ø/g, "o").replace(/ß/g, "ss")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function searchable(text: string) {
  const normalized = normalize(text);
  // Treat the full Danish name and acronym as synonyms, including hyphenated spelling.
  return /\brenin\s+angiotensin(?:\s+(?:og\s+)?aldosteron)?\b/.test(normalized)
    ? normalized + " raas"
    : /\braas\b/.test(normalized) ? normalized + " renin angiotensin aldosteron" : normalized;
}

type SearchField = { text: string; words: Set<string>; weight: number };
function field(text: string, weight: number): SearchField {
  const normalized = searchable(text);
  const words = new Set(normalized.split(" "));
  // Index a compact spelling of authored hyphenated terms, e.g. Solu-Medrol.
  // Keep the original tokens and do not concatenate arbitrary adjacent words.
  for (const match of text.matchAll(/\p{L}+(?:[-‐‑–]\p{L}+)+/gu)) {
    const compact = normalize(match[0]).replace(/ /g, "");
    if (compact.length >= 3) words.add(compact);
  }
  return { text: normalized, words, weight };
}

export function createLearningSearch(subjects: readonly LearningSubject[]) {
  // Index only authored learning material, not assessment answers or user data.
  const index = subjects.flatMap(subject => subject.topics.map(topic => ({
    subject, topic, aliases: new Set((searchAliases[topic.id] ?? []).map(normalize)),
    fields: [
      field(topic.title, 20),
      field((searchAliases[topic.id] ?? []).join(" "), 10),
      field(topic.steps.flatMap(step => {
        const scene = scenes[step.id];
        const model = step.diagram?.mechanism && mechanisms[step.diagram.mechanism];
        return [scene?.title ?? "", ...(scene?.pins ?? []).map(pin => pin[0]), step.illustration?.caption ?? "",
          ...(model?.frames ?? []).flatMap(frame => [frame.label, frame.visual.kind === "art" ? frame.visual.focus?.label ?? "" : ""])];
      }).join(" "), 5),
      field(subject.title, 9),
      field(topic.objective, 7),
      field(topic.steps.flatMap(step => [step.title, ...(step.terms ?? []).map(term => term.term)]).join(" "), 12),
      field(topic.steps.flatMap(step => [
        ...step.body, step.clinical ?? "", step.diagram?.title ?? "",
        ...(step.diagram?.items ?? []).flatMap(item => [item.label, item.detail]),
        ...(step.terms ?? []).map(term => term.definition),
      ]).join(" "), 3),
    ],
  })));
  return (query: string, subjectId?: string): LearningSearchResult[] => {
    const phrase = normalize(query);
    if (phrase.length < 2) return [];
    const tokens = [...new Set(phrase.split(" "))];
    return index.flatMap(item => {
      if (subjectId && item.subject.id !== subjectId) return [];
      let score = item.aliases.has(phrase) ? 70 : 0;
      for (const token of tokens) {
        const best = Math.max(0, ...item.fields.map(({ words, weight }) => words.has(token)
          ? weight : token.length >= 4 && [...words].some(word => word.startsWith(token)) ? weight / 2 : 0));
        if (!best) return [];
        score += best;
      }
      score += (" " + item.fields[0].text + " ").includes(" " + phrase + " ") ? 30 : 0;
      return [{ ...item, score }];
    }).sort((a, b) => b.score - a.score).map(({ subject, topic }) => ({ subject, topic }));
  };
}
