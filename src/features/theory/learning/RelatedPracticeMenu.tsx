import React, { useState } from "react";
import { Text } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import { MenuGroup, SecondaryButton } from "../../../ui/primitives";
import type { Flashcard } from "../../../types/Flashcard";
import { subjectById } from "./catalogue";
import { difficultyLabels, practiceDifficulties, relatedPracticeOptions, respirationSubjectId, type RelatedActivity } from "./relatedPractice";

// One dialog, with a choice of subtopic before opening an existing exercise.
export function RelatedPracticeMenu({ cards, initialTopic, onOpen }: { cards: readonly Flashcard[]; initialTopic?: string; onOpen: (activity: RelatedActivity) => void }) {
  const [selected, setSelected] = useState(initialTopic);
  const options = selected ? relatedPracticeOptions(cards, selected) : undefined;
  const subjects = subjectById(respirationSubjectId)?.topics ?? [];
  if (!options) return <>
    <Text style={{ color: C.text.secondary, lineHeight: 20 }}>Vælg et emne, og se de træningsformer der passer til det.</Text>
    <MenuGroup testID="respiration-practice-topics" items={subjects.map(topic => ({ id: topic.id, title: topic.title, testID: "related-practice-topic-" + topic.id, onPress: () => setSelected(topic.id) }))} />
  </>;
  const topicId = options.topic.id;
  const items = [
    ...(options.questions ? [{ id: "questions", title: "Spørgsmålsbanken", description: `${options.questions.ids.length} spørgsmål${options.questions.advanced.length ? " · også " + options.questions.advanced.join(" og ") : ""}`, testID: "related-practice-questions", onPress: () => onOpen({ kind: "questions", topicId }) }] : []),
    ...practiceDifficulties.flatMap(difficulty => {
      const count = options.cards.filter(card => card.difficulty === difficulty).length;
      return count ? [{ id: "cards-" + difficulty, title: "Flashcards · " + difficultyLabels[difficulty], description: `${count} kort`, testID: "related-practice-cards-" + difficulty, onPress: () => onOpen({ kind: "flashcards", topicId, difficulty }) }] : [];
    }),
    ...(options.cases.length ? [{ id: "cases", title: "Patientcases", description: `${options.cases.length} ${options.cases.length === 1 ? "relevant case" : "relevante cases"} · vælg niveau`, testID: "related-practice-cases", onPress: () => onOpen({ kind: "cases", topicId }) }] : []),
    ...options.gas.map(lesson => ({ id: lesson.id, title: "VGAS · " + lesson.title, description: "Guidet træning", testID: "related-practice-" + lesson.id, onPress: () => onOpen({ kind: "vgas", topicId, lessonId: lesson.id }) })),
  ];
  return <>
    <Text style={{ color: C.text.primary, fontWeight: "700" }}>{options.topic.title}</Text>
    {items.length > 0 ? <MenuGroup testID="related-practice-activities" items={items} /> : <Text style={{ color: C.text.secondary }}>Der er endnu ingen relateret træning til dette emne.</Text>}
    {!initialTopic && <SecondaryButton label="Vælg et andet emne" onPress={() => setSelected(undefined)} />}
  </>;
}
