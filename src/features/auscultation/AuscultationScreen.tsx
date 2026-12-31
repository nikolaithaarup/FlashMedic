import React, { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { MenuGroup, PrimaryButton, Screen, SecondaryButton, ToolPageHeader } from "../../ui/primitives";
import { useProgressRecord } from "../theory/learning/useLearningProgress";
import { ProgressCircle } from "../theory/learning/ProgressCircle";
import { type GuidedLesson, type GuidedStep } from "../guidedModules/types";
import { completedCount, courseSummary } from "../guidedModules/course";
import { uniqueSuffix } from "../guidedModules/rounds";
import { ModulePlayer } from "../guidedModules/ModulePlayer";
import { auscultationLessons as lessons, lessonFigureIds, lessonMaps, lessonSounds } from "./lessons";
import { LessonFigure } from "./LessonFigure";
import { Examination, Scope } from "./Scope";
import { Examples, volumeTip } from "./SoundPlayer";
import { Practice } from "./Practice";
import { Caveat, Credits, Reference } from "./Reference";
import { clips, examples, keyForOwner } from "./clips";
import { QuietAction } from "../../ui/TrainingControls";
import { s } from "./styles";

type Route = "auscultation" | "auscultationLearn" | "auscultationLibrary" | "auscultationScope" | "auscultationPractice" | "auscultationCredits";
type Props = {
  owner: string;
  view: Route;
  lesson?: GuidedLesson;
  open: (target: Route, lesson?: GuidedLesson, replace?: boolean) => void;
  onBack: () => void;
};

function IllustratedStep({ id }: { id: string }) {
  const keys = lessonSounds[id] ?? [];
  const [index, setIndex] = useState(0);
  const items = keys.flatMap(key => examples(key).slice(0, 1));
  const labels = id === "aus-extra" ? ["S3", "S4"] : id === "aus-murmur" ? ["Systolisk", "Diastolisk"] : undefined;
  return <View style={s.group}>
    <LessonFigure stepId={id} tone={labels?.[index]}/>
    <Examples items={items} labels={labels} onIndex={setIndex}/>
    <Caveat finding={keys[index]}/>
  </View>;
}

function visualForStep(step: GuidedStep) {
  const aspect = lessonMaps[step.id];
  if (aspect) return <Examination fixed={aspect}/>;
  if (lessonFigureIds.has(step.id) || lessonSounds[step.id]) return <IllustratedStep id={step.id}/>;
  return null;
}

export function AuscultationScreen({ owner, view, lesson, open, onBack }: Props) {
  // Local, atomic, isolated by the same training owner as the other courses.
  // Never send practice to the gas, drug or global theory sync collections.
  const learning = useProgressRecord(keyForOwner(owner));
  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  if (learning.status === "loading") return <Screen backgroundVariant="quiet"><Text style={s.body}>Henter fremgang…</Text></Screen>;
  const notice = learning.status === "error" || learning.saveError ? <View style={s.group}>
    <Text style={s.warning} accessibilityLiveRegion="polite">Fremgangen kunne ikke gemmes. Tidligere data er bevaret.</Text>
    <SecondaryButton label="Indlæs fremgang igen" onPress={learning.reload} />
  </View> : null;
  const { progress } = learning;
  const { count, next, fraction, complete, started } = courseSummary(lessons, progress);
  const results = (id: string) => progress.topics[id]?.attempts.flatMap(item => item.results) ?? [];
  const sounds = results("aus-sounds");
  const cases = results("aus-cases");
  function record(topicId: string, id: string, correct: boolean) {
    if (learning.status !== "ready") return;
    void learning.save({ kind: "complete-step", topicId, stepId: id, now: new Date().toISOString(),
      check: { id: "listen-" + uniqueSuffix(), result: {
        questionId: id, concept: clips.find(item => item.id === id)?.finding ?? id,
        revisitStepId: id, selfAssessed: false, correct,
      } } });
  }
  if (view === "auscultationLibrary") return <Reference onBack={onBack}/>;
  if (view === "auscultationCredits") return <Credits onBack={onBack}/>;
  if (view === "auscultationScope") return <Scope onBack={onBack} record={(id, correct) => record("aus-cases", id, correct)} notice={notice}/>;
  if (view === "auscultationPractice") {
    const target = lesson?.practice.mode === "auscultation" ? lesson.practice : undefined;
    return <Practice onBack={onBack} onScope={() => open("auscultationScope", undefined, true)} notice={notice} initialMode={target?.organ} focus={target?.related}
      recent={sounds.slice(-60).map(item => item.questionId)} record={(id, correct) => record("aus-sounds", id, correct)} />;
  }
  if (view === "auscultationLearn" && lesson) {
    const train = () => open("auscultationPractice", lesson);
    const technique = lesson.id === "aus-technique";
    const scope = () => open("auscultationScope");
    return <ModulePlayer key={lesson.id} lesson={lesson} moduleTitle="Auskultation" learning={learning} notice={notice}
      nextLesson={lessons[lessons.indexOf(lesson) + 1]} onLearn={item => open("auscultationLearn", item, true)}
      onBack={onBack} visualForStep={visualForStep}
      onPractice={train} onRound={train} onSimulation={scope} onRetry={train} onResult={() => {}}
      finishActions={<PrimaryButton testID="sound-lesson-practice" style={{ flex: 1, maxWidth: 480 }}
        label={technique ? "Øv lyttepunkter" : lesson.practice.label} onPress={technique ? scope : train} />} />;
  }
  const summary = <View style={s.row}>
    <ProgressCircle state={complete ? "complete" : started ? "learning" : "not-started"} fraction={fraction} label="Teori" size={40}/>
    <View style={s.flex}>
      <Text style={s.strong}>{count} af {lessons.length} lektioner gennemført</Text>
      {!!sounds.length && <Text style={s.detail} testID="sound-accuracy">Lydtræning · {sounds.filter(r => r.correct).length} af {sounds.length} rigtige ({Math.round(100 * sounds.filter(r => r.correct).length / sounds.length)} %)</Text>}
      {!!cases.length && <Text style={s.detail}>Øvelser · {cases.filter(r => r.correct).length} af {cases.length} rigtige</Text>}
    </View>
  </View>;
  const scopeLink = <QuietAction icon="crosshair" label="Øv lyttepunkter med stetoskopet" testID="open-scope" onPress={() => open("auscultationScope")} />;
  if (view === "auscultationLearn") return <Screen backgroundVariant="quiet" contentContainerStyle={s.page} testID="sound-lessons">
    <ToolPageHeader compact title="Teori" onBack={onBack} action={<Text style={s.detail}>{count} af {lessons.length} gennemført</Text>}/>
    {notice}
    {scopeLink}
    <MenuGroup items={lessons.map((item, index) => {
      const completed = completedCount(item, progress.topics[item.id]);
      return { id: item.id, title: (index + 1) + ". " + item.title, testID: "sound-lesson-" + index,
        description: completed === item.steps.length ? "Gennemført" : completed + " af " + item.steps.length + " trin",
        onPress: () => open("auscultationLearn", item) };
    })}/>
    <Text style={s.detail}>{volumeTip}</Text>
  </Screen>;
  return <Screen width={wide ? "wide" : "reading"} backgroundVariant="quiet" contentContainerStyle={s.page} testID="sound-home">
    <ToolPageHeader compact title={width < 365 ? "Auskultation" : "Auskultationstræner"} onBack={onBack} backLabel="Tilbage til forsiden"
      action={<QuietAction icon="info" iconOnly testID="sound-credits" label="Kilder og licenser" onPress={() => open("auscultationCredits")} />} />
    {notice}
    <View style={[s.stack, wide && s.columns]}>
      <View style={[s.stack, wide && s.column]}>
        <MenuGroup items={[
          { id: "theory", title: "Teori", description: "Lær, hvor og hvordan du lytter", testID: "open-lessons", onPress: () => open("auscultationLearn") },
          { id: "library", title: "Lydeksempler", description: "Sammenlign hjerte- og lungelyde", testID: "open-reference", onPress: () => open("auscultationLibrary") },
          { id: "practice", title: "Lydtræning", description: "Vælg 6, 12 eller alle træningsklip", testID: "sound-practice", onPress: () => open("auscultationPractice") },
        ]}/>
        <Text style={s.detail}>Brug hovedtelefoner ved lav lydstyrke. Lydklip kræver internet, hvis de ikke er gemt på enheden.</Text>
        {(started || sounds.length > 0 || cases.length > 0) && <View style={s.line}>
          {summary}
          {started && !complete && <QuietAction icon="play-circle" label={"Fortsæt · " + next.title} onPress={() => open("auscultationLearn", next)} />}
          <Text style={s.detail}>Fremgangen gemmes på denne enhed.</Text>
        </View>}
      </View>
      <View style={wide && s.column}><Examination compact/></View>
    </View>
  </Screen>;
}
