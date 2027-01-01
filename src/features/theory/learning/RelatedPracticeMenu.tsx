import React, { useState } from "react";
import { Text } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import { MenuGroup, SecondaryButton } from "../../../ui/primitives";
import type { Flashcard } from "../../../types/Flashcard";
import { difficultyLabels, practiceDifficulties, subjectPracticeOptions, type RelatedActivity } from "./relatedPractice";

// Four broad learning methods first. Extra choices only appear after the
// learner selects a method, and no subtopic selection is required.
export function RelatedPracticeMenu({ cards, subjectId, onOpen }: { cards: readonly Flashcard[]; subjectId: string; onOpen: (activity: RelatedActivity) => void }) {
  const [method, setMethod] = useState<"cards" | "vgas" | null>(null);
  const options = subjectPracticeOptions(cards, subjectId);
  if (!options) return null;
  const cardCount = options.cards.length;
  const methods = [
    ...(options.questionFocus.questionIds.length ? [{ id: "questions", title: "Spørgsmålsbanken", description: `${options.questionFocus.questionIds.length} spørgsmål · hele faget`, testID: "related-practice-questions", onPress: () => onOpen({ kind: "questions", subjectId }) }] : []),
    ...(cardCount ? [{id:"cards", title:"Flashcards", description:`${cardCount} kort · vælg sværhedsgrad`, testID:"related-practice-cards", onPress:()=>setMethod("cards")}] : []),
    ...(options.cases.length ? [{id:"cases", title:"Patientcases", description:`${options.cases.length} relevante cases · vælg niveau`, testID:"related-practice-cases", onPress:()=>onOpen({kind:"cases",subjectId})}] : []),
    ...(options.gas.length ? [{id:"vgas", title:"VGAS", description:`${options.gas.length} relaterede øvelser`, testID:"related-practice-vgas", onPress:()=>setMethod("vgas")}] : []),
  ];
  const cardChoices = [{ id:"cards-all", title:"Alle kort", description:`${cardCount} kort`, testID:"related-practice-cards-all", onPress:()=>onOpen({kind:"flashcards",subjectId}) }, ...practiceDifficulties.flatMap(difficulty=>{
    const count=options.cards.filter(card=>card.difficulty===difficulty).length;
    return count ? [{id:"cards-"+difficulty,title:difficultyLabels[difficulty],description:`${count} kort`,testID:"related-practice-cards-"+difficulty,onPress:()=>onOpen({kind:"flashcards",subjectId,difficulty})}] : [];
  })];
  const gasChoices=options.gas.map(lesson=>({id:lesson.id,title:lesson.title,description:"Guidet træning",testID:"related-practice-"+lesson.id,onPress:()=>onOpen({kind:"vgas",subjectId,lessonId:lesson.id})}));
  return <>
    <Text style={{ color: C.text.secondary, lineHeight:20 }}>{method === "cards" ? "Vælg sværhedsgrad, eller træn alle kort." : method === "vgas" ? "Vælg en relateret VGAS-øvelse." : "Vælg, hvordan du vil træne hele faget."}</Text>
    {methods.length ? <MenuGroup testID="related-practice-activities" items={method === "cards" ? cardChoices : method === "vgas" ? gasChoices : methods} /> : <Text style={{color:C.text.secondary}}>Der er endnu ingen relateret træning til faget.</Text>}
    {method && <SecondaryButton label="Til træningsformer" onPress={()=>setMethod(null)} />}
  </>;
}
