import React, { useState } from "react";
import { Platform, Text } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import { MenuGroup, SecondaryButton } from "../../../ui/primitives";
import type { Flashcard } from "../../../types/Flashcard";
import { difficultyLabels, practiceDifficulties, subjectPracticeOptions, type RelatedActivity } from "./relatedPractice";

type Method = "cards" | "vgas" | "drug" | "auscultation";
// One selection of training methods for the whole approved subject. Further
// choices are shown only for the chosen mode; no required subtopic picker.
export function RelatedPracticeMenu({ cards, subjectId, onOpen }: { cards: readonly Flashcard[]; subjectId: string; onOpen: (activity: RelatedActivity) => void }) {
  const [method, setMethod] = useState<Method | null>(null);
  const options = subjectPracticeOptions(cards, subjectId);
  if (!options) return null;
  const cardCount = options.cards.length;
  const modules = [
    { kind:"vgas" as const, label:"VGAS", lessons:options.gas },
    { kind:"drug" as const, label:"Lægemiddelregning", lessons:options.drug },
    ...(Platform.OS === "web" ? [{kind:"auscultation" as const,label:"Auskultation",lessons:options.auscultation}] : []),
  ];
  const methods = [
    ...(options.questionFocus.questionIds.length ? [{ id: "questions", title: "Spørgsmålsbanken", description: `${options.questionFocus.questionIds.length} spørgsmål · hele faget`, testID: "related-practice-questions", onPress: () => onOpen({ kind: "questions", subjectId }) }] : []),
    ...(cardCount ? [{id:"cards", title:"Flashcards", description:`${cardCount} kort · vælg sværhedsgrad`, testID:"related-practice-cards", onPress:()=>setMethod("cards")}] : []),
    ...(options.cases.length ? [{id:"cases", title:"Patientcases", description:`${options.cases.length} ${options.cases.length===1 ? "relevant case" : "relevante cases"} · vælg niveau`, testID:"related-practice-cases", onPress:()=>onOpen({kind:"cases",subjectId})}] : []),
    ...modules.flatMap(m=>m.lessons.length ? [{id:m.kind,title:m.label,description:`${m.lessons.length} ${m.lessons.length===1?"relateret øvelse":"relaterede øvelser"}`,testID:"related-practice-"+m.kind,onPress:()=>setMethod(m.kind)}] : []),
    ...(options.generalEkg ? [{id:"ekg",title:"Åbn EKG-træneren",description:"Generel træning · ikke filtreret",testID:"related-practice-ekg",onPress:()=>onOpen({kind:"ekg",subjectId})}] : []),
  ];
  const cardChoices = [{ id:"cards-all", title:"Alle kort", description:`${cardCount} kort`, testID:"related-practice-cards-all", onPress:()=>onOpen({kind:"flashcards",subjectId}) }, ...practiceDifficulties.flatMap(difficulty=>{
    const count=options.cards.filter(card=>card.difficulty===difficulty).length;
    return count ? [{id:"cards-"+difficulty,title:difficultyLabels[difficulty],description:`${count} kort`,testID:"related-practice-cards-"+difficulty,onPress:()=>onOpen({kind:"flashcards",subjectId,difficulty})}] : [];
  })];
  const selectedModule=modules.find(m=>m.kind===method);
  const choices=method === "cards" ? cardChoices : selectedModule ? selectedModule.lessons.map(lesson=>({id:lesson.id,title:lesson.title,description:"Guidet træning",testID:"related-practice-"+lesson.id,onPress:()=>onOpen({kind:selectedModule.kind,subjectId,lessonId:lesson.id})})) : methods;
  return <>
    <Text style={{ color: C.text.secondary, lineHeight:20 }}>{method === "cards" ? "Vælg sværhedsgrad, eller træn alle kort." : selectedModule ? "Vælg en relateret øvelse." : "Vælg, hvordan du vil træne hele faget."}</Text>
    {choices.length ? <MenuGroup testID="related-practice-activities" items={choices} /> : <Text style={{color:C.text.secondary}}>Der er endnu ingen relateret træning til faget.</Text>}
    {method && <SecondaryButton label="Til træningsformer" onPress={()=>setMethod(null)} />}
  </>;
}
