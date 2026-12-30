import { useExerciseExit } from "../../ui/useExerciseExit";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens, Spacing, Typography } from "../../../constants/theme";
import {
  Accordion,
  GroupedRows,
  MenuGroup,
  NumberInput,
  PrimaryButton,
  ResultRow,
  Screen,
  SelectableChoice,
  SetupDialog,
  ToolPageHeader,
} from "../../ui/primitives";
import { QuietAction, TrainingFooter } from "../../ui/TrainingControls";
import CaseScale from "../patientCases/CaseScale";
import { formatDrugAnswer, type DrugCalcQuestion, type DrugCalcTopic } from "./drugCalcContent";
import { shortTopicNames } from "./drugCalcMenu";
import { evaluateDrugResponse, parseDrugNumber, readDrugResponse } from "./drugCalcVariants";
import { practiceErrorHint } from "./drugCheckModel";
import { DrugTopicPicker } from "./DrugTopicPicker";
import SyringeExercise from "./SyringeExercise";

type TopicMeta = { id: DrugCalcTopic; title: string; desc: string };

type Props = {
  headingFont: number;
  subtitleFont: number;
  buttonFont: number;
  currentDrugQuestion: DrugCalcQuestion | null;
  questionNumber: number;
  drugAnswer: string;
  setDrugAnswer: (value: string) => void;
  drugAnswerStatus: "neutral" | "correct" | "incorrect";
  onCheckAnswer: () => void;
  onNextQuestion: () => void;
  onBack: () => void;
  backLabel?: string;
  availableTopics: TopicMeta[];
  selectedTopics: DrugCalcTopic[];
  setSelectedTopics: React.Dispatch<React.SetStateAction<DrugCalcTopic[]>>;
  onStartWithTopics: (topics: DrugCalcTopic[]) => void;
};

function DetailBlock({ label, children }: { label: string; children: string }) {
  return <View style={styles.detailBlock}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.bodyText}>{children}</Text>
  </View>;
}

function taskLabel({ syringe, exercise }: DrugCalcQuestion) {
  if (syringe) return "Aflæs sprøjten";
  if (exercise?.kind === "fields") return "Flere trin";
  if (exercise?.kind === "audit") return "Find fejlen";
  if (exercise?.kind !== "dial") return "Beregn";
  switch (exercise.device) {
    case "syringe": return "Indstil sprøjten";
    case "tablets": return "Vælg tabletter";
    case "bags": return "Vælg poser";
    case "wheel": return "Indstil drejehjulet";
    default: return "Indstil hastighed";
  }
}

function numberError(raw: string) {
  return raw.trim() && parseDrugNumber(raw) === null && !/^\d*[.,]$/.test(raw.trim())
    ? "Skriv et tal med komma eller punktum." : undefined;
}

function topicLabel(topics: DrugCalcTopic[], available: TopicMeta[]) {
  if (topics.length === 0) return "Alle emner";
  if (topics.length === 1) return available.find(item => item.id === topics[0])?.title ?? "1 emne valgt";
  if (topics.length > 4) return topics.length + " emner valgt";
  return topics.map(topic => shortTopicNames[topic]).join(" · ");
}

export function DrugCalcPracticeScreen({
  currentDrugQuestion: question,
  questionNumber,
  drugAnswer,
  setDrugAnswer,
  drugAnswerStatus,
  onCheckAnswer,
  onNextQuestion,
  onBack,
  backLabel = "Tilbage til træning",
  availableTopics,
  selectedTopics,
  setSelectedTopics,
  onStartWithTopics,
}: Props) {
  const submitted = drugAnswerStatus !== "neutral";
  useExerciseExit(!submitted && Boolean(drugAnswer.trim()));
  const correct = drugAnswerStatus === "correct";
  const [dialog, setDialog] = useState<"topics" | "hint" | null>(null);
  const [draft, setDraft] = useState<DrugCalcTopic[]>([]);
  const [topicsChanged, setTopicsChanged] = useState(false);
  const [feedbackExpanded, setFeedbackExpanded] = useState(false);
  useEffect(() => {
    setDialog(null);
    setFeedbackExpanded(false);
    setTopicsChanged(false);
  }, [question?.id, questionNumber]);

  const exercise = question?.exercise;
  const fields = exercise?.kind === "fields" ? exercise.fields : null;
  const response = readDrugResponse(drugAnswer, fields?.length ?? 0);
  const changeField = (index: number, value: string) =>
    setDrugAnswer(JSON.stringify({ ...response, values: response.values.map((v, i) => i === index ? value : v) }));
  const canSubmit = question !== null && evaluateDrugResponse(question, drugAnswer) !== null;
  const selection = topicLabel(selectedTopics, availableTopics);

  function chooseTopics() {
    Keyboard.dismiss();
    setDraft(selectedTopics);
    setDialog("topics");
  }

  function applyTopics() {
    setDialog(null);
    if (!question) return onStartWithTopics(draft);
    if (draft !== selectedTopics) {
      setSelectedTopics(draft);
      setTopicsChanged(true);
    }
  }

  function check() {
    if (submitted || !canSubmit) return;
    Keyboard.dismiss();
    onCheckAnswer();
  }

  const inputProps = {
    placeholder: "Indtast tal", inputMode: "decimal" as const, returnKeyType: "done" as const,
    onSubmitEditing: check,
  };
  const submitTopics = question
    ? draft.length ? "Brug valgte emner" : "Brug alle emner"
    : draft.length ? "Træn valgte emner" : "Start blandet træning";
  const help = !submitted && question?.hint ? <QuietAction icon="help-circle" label="Vis hjælp"
    testID="drug-help" onPress={() => { Keyboard.dismiss(); setDialog("hint"); }} /> : null;
  const action = question && <View style={styles.frame}>
    <TrainingFooter label={submitted ? "Næste opgave" : "Tjek svar"} testID="drug-confirm"
      disabled={!submitted && !canSubmit} onPress={submitted ? onNextQuestion : check} secondary={help} />
  </View>;

  return (
    <Screen backgroundVariant="quiet" contentContainerStyle={styles.content} keyboardAware
      scrollToTopKey={questionNumber + ":" + drugAnswerStatus} testID="drug-calc-practice-screen"
      footer={action} footerPlacement="bottom">
      <StatusBar style="light" />
      <View style={[styles.frame, styles.stack]}>
        <ToolPageHeader compact backLabel={backLabel} onBack={onBack} title="Træn beregninger"
          subtitle={question ? (topicsChanged ? "Fra næste opgave · " + selection : selection) : undefined}
          action={question && <QuietAction icon="sliders" iconOnly label="Skift emner" onPress={chooseTopics} />} />
        {!question ? <MenuGroup items={[{
          id: "choose", title: "Du træner", description: selection, onPress: chooseTopics,
        }]} /> : <>
          <Text style={styles.eyebrow}>{shortTopicNames[question.topic]} · {taskLabel(question)}</Text>
          <Text accessibilityRole="header" style={styles.questionText}>{question.text}</Text>
          {question.labelData && <View style={styles.vialLabel}>
            <Text style={styles.vialName}>{question.labelData.title}</Text>
            <Text style={styles.vialStrength}>{question.labelData.strength}</Text>
            <Text style={styles.vialDetail}>{question.labelData.detail}</Text>
          </View>}

          {submitted && <View accessibilityLiveRegion="polite" style={styles.feedback} testID="drug-feedback">
            <Text accessibilityRole="header" style={[styles.verdict, correct ? styles.success : styles.retry]}>
              {correct ? "Korrekt beregnet" : "Gennemgå beregningen"}
            </Text>
            {!correct && <Text style={styles.bodyText}>{practiceErrorHint(question, drugAnswer)}</Text>}
            {fields ? fields.map((field, i) => <ResultRow key={i} label={field.label}
              value={field.answer.toLocaleString("da-DK", { maximumFractionDigits: field.decimals }) + " " + field.unit} />)
              : <Text style={styles.answer}>Facit · {formatDrugAnswer(question)} {question.unit}</Text>}
          </View>}

          {question.syringe && <SyringeExercise spec={question.syringe} value={question.syringe.volume} disabled readOnly />}
          {exercise?.kind === "audit" && <GroupedRows>
            {exercise.options.map((option, i) => <SelectableChoice key={i} variant="row" indicator={String.fromCharCode(65 + i)}
              label={option} disabled={submitted} dimWhenDisabled={false}
              state={submitted ? (i === exercise.correctIndex ? "correct" : response.choice === i ? "incorrect" : "default")
                : response.choice === i ? "selected" : "default"}
              onPress={() => setDrugAnswer(JSON.stringify({ ...response, choice: i }))} />)}
          </GroupedRows>}
          {exercise?.kind==='audit'?null:fields? fields.map((field, i) =>
            <NumberInput key={i} label={field.label} unit={field.unit} value={response.values[i]} clearable
              readOnly={submitted} onChangeText={value => changeField(i, value)} inputProps={inputProps}
              error={numberError(response.values[i])}
              helperText={submitted ? undefined : field.decimals === 0 ? "Angiv helt tal."
                : "Afrund til " + field.decimals + " decimal" + (field.decimals === 1 ? "" : "er") + "."} />)
            : exercise?.kind === "dial" && exercise.device === "syringe" ?
              <SyringeExercise spec={{ capacity: exercise.max, increment: exercise.increment }}
                value={parseDrugNumber(drugAnswer) ?? exercise.initial} onChange={v => setDrugAnswer(String(v))} disabled={submitted} />
            : exercise?.kind === "dial" ? <View style={styles.stack}>
              <Text style={styles.detailLabel}>{exercise.label}</Text>
              {exercise.device === "tablets" || exercise.device==='bags'?<ObjectTray
                key={question.id} exercise={exercise} disabled={submitted} onChange={v => setDrugAnswer(String(v))} /> : <>
                {exercise.device === "wheel" && <DialFace exercise={exercise} value={parseDrugNumber(drugAnswer) ?? exercise.initial} />}
                <CaseScale min={exercise.min} max={exercise.max} step={exercise.increment}
                  value={parseDrugNumber(drugAnswer) ?? exercise.initial} onChange={v => setDrugAnswer(String(v))}
                  unit={question.unit} disabled={submitted} />
              </>}
            </View> : <NumberInput label="Dit svar" unit={question.unit} clearable readOnly={submitted}
              helperText={submitted ? undefined : question.roundingNote} inputProps={inputProps}
              error={numberError(drugAnswer)} onChangeText={setDrugAnswer} value={drugAnswer} />}
          {submitted && <>
            <View style={styles.feedback}>
              {exercise?.kind === "audit" && <DetailBlock label="Første fejl">{exercise.options[exercise.correctIndex]}</DetailBlock>}
              <DetailBlock label="Formel">{question.formula}</DetailBlock>
              {question.calculationSteps.map((step, i) => <Text key={i} style={styles.bodyText}>{step}</Text>)}
            </View>
            <Accordion expanded={feedbackExpanded} onToggle={() => setFeedbackExpanded(value => !value)}
              title="Mere om beregningen">
              <View style={styles.stack}>
                <DetailBlock label="Typisk faldgrube">{question.commonPitfall}</DetailBlock>
                <DetailBlock label="Kontrol af svaret">{question.plausibilityCheck}</DetailBlock>
              </View>
            </Accordion>
          </>}
          <Text testID="drug-question-number" style={styles.note}>
            Opgave {questionNumber} · Fiktivt eksempel. Følg lokale instrukser i praksis.
          </Text>
        </>}
      </View>
      <SetupDialog visible={dialog !== null} onClose={() => setDialog(null)}
        title={dialog === "hint" ? "Hjælp til beregningen" : question ? "Skift emner" : "Vælg selv emner"}
        testID={dialog === "hint" ? "drug-help-dialog" : "drug-practice-topics"}
        subtitle={dialog === "topics" && question ? "Ændringer gælder fra næste opgave." : undefined}
        footer={dialog === "topics" && <PrimaryButton label={submitTopics} onPress={applyTopics} />}>
        {dialog === "hint" ? <Text style={styles.bodyText}>{question?.hint}</Text>
          : <DrugTopicPicker selected={draft} onChange={setDraft} />}
      </SetupDialog>
    </Screen>
  );
}

type VisualDialSpec = Extract<NonNullable<DrugCalcQuestion['exercise']>, {kind:'dial'}>;
function ObjectTray({exercise,disabled,onChange}:{exercise:VisualDialSpec;disabled:boolean;onChange:(n:number)=>void}){
 const tablets=exercise.device==='tablets';
 const slots=tablets?Math.round(exercise.max*2):Math.round(exercise.max);
 const [selected,setSelected]=useState<boolean[]>(()=>Array(slots).fill(false));
 const total=selected.filter(Boolean).length*(tablets?.5:1);
 const toggle=(i:number)=>{const next=selected.map((value,j)=>i===j?!value:value);setSelected(next);onChange(next.filter(Boolean).length*(tablets?.5:1));};
 return <View style={visual.wrap}>
 {!tablets&&exercise.caption&&<Text style={visual.caption}>{exercise.caption}</Text>}
 <Text style={visual.caption}>{tablets?'Tryk på begge halvdele for en hel tablet.':'Tryk på de poser, du vil have med.'}</Text>
 <View style={visual.objects}>{Array.from({length:Math.ceil(exercise.max)},(_,i)=>tablets?
 <View key={i} style={visual.tabletPair}>{[0,1].map(half=><Pressable key={half} disabled={disabled} accessibilityRole="checkbox" accessibilityLabel={'Tablet '+(i+1)+', '+(half===0?'venstre':'højre')+' halvdel'} accessibilityState={{checked:selected[i*2+half],disabled}} aria-checked={selected[i*2+half]} onPress={()=>toggle(i*2+half)} style={[visual.halfTarget,half===0?visual.leftHalf:visual.rightHalf,selected[i*2+half]&&visual.pillOn]}/>)}</View>:
 <Pressable key={i} disabled={disabled} accessibilityRole="checkbox" accessibilityLabel={'Pose '+(i+1)} accessibilityState={{checked:selected[i],disabled}} aria-checked={selected[i]} onPress={()=>toggle(i)} style={visual.objectButton}><View style={visual.bagWrap}><View style={[visual.bag,selected[i]&&visual.bagOn]}><Text style={[visual.bagText,selected[i]&&visual.bagTextOn]}>500</Text><Text style={[visual.bagText,selected[i]&&visual.bagTextOn]}>mL</Text></View><View style={visual.bagStem}/></View></Pressable>)}</View>
 <Text style={visual.value}>{total.toLocaleString('da-DK')} {tablets?(total===1?'tablet':'tabletter'):(total===1?'pose':'poser')}</Text>
 </View>;
}
function DialFace({exercise,value}:{exercise:VisualDialSpec;value:number}){
 const angle=-135+(value-exercise.min)/(exercise.max-exercise.min)*270;
 return <View style={visual.wheel} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
   <View style={visual.rim}/>{Array.from({length:19},(_,i)=><View key={i} style={[visual.spoke,{transform:[{rotate:(-135+i*15)+'deg'}]}]}><View style={[visual.tick,i%3===0&&visual.majorTick]}/></View>)}
   <View style={[visual.pointerArm,{transform:[{rotate:angle+'deg'}]}]}><View style={visual.pointer}/></View>
   <View style={visual.hub}/>
 </View>;
}
const visual=StyleSheet.create({
 wrap:{gap:10,alignItems:'center',paddingVertical:8},tabletPair:{flexDirection:'row',alignItems:'center',height:44},halfTarget:{width:44,height:36,borderWidth:1,borderColor:'#819b9c',backgroundColor:'#23363c'},leftHalf:{borderTopLeftRadius:18,borderBottomLeftRadius:18},rightHalf:{borderTopRightRadius:18,borderBottomRightRadius:18},caption:{color:ColorTokens.text.secondary,fontSize:13,textAlign:'center'},objects:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8},objectButton:{minWidth:44,minHeight:48,alignItems:'center',justifyContent:'center'},pill:{width:44,height:30,borderRadius:15,borderWidth:1,borderColor:'#819b9c',overflow:'hidden',flexDirection:'row',backgroundColor:'#23363c'},pillHalf:{flex:1,borderRightWidth:1,borderRightColor:'#819b9c'},pillOn:{backgroundColor:'#d9ece9'},bagWrap:{alignItems:'center',padding:2},bag:{width:46,height:64,borderRadius:8,borderWidth:1,borderColor:'#78999e',backgroundColor:'#21363d',justifyContent:'center',alignItems:'center'},bagOn:{backgroundColor:'#bce9e5',borderColor:'#5bd0c5'},bagStem:{width:8,height:7,backgroundColor:'#78999e',borderBottomLeftRadius:2,borderBottomRightRadius:2},bagText:{color:'#b4c7cc',fontSize:10,fontWeight:'700'},bagTextOn:{color:'#14353b'},controls:{flexDirection:'row',alignItems:'center',gap:16,justifyContent:'center'},adjust:{width:44,height:44,borderRadius:22,borderWidth:1,borderColor:'#5dbbb4',alignItems:'center',justifyContent:'center'},adjustText:{fontSize:26,color:ColorTokens.text.primary},disabled:{opacity:.35},value:{color:ColorTokens.text.primary,fontSize:22,fontWeight:'700',textAlign:'center'},wheel:{width:176,height:176,alignSelf:'center',alignItems:'center',justifyContent:'center'},rim:{position:'absolute',width:162,height:162,borderRadius:81,borderWidth:2,borderColor:'#52757b',backgroundColor:'#14282f'},spoke:{position:'absolute',width:12,height:150,alignItems:'center'},tick:{width:2,height:7,backgroundColor:'#819b9c'},majorTick:{height:12,backgroundColor:'#d9ece9'},pointerArm:{position:'absolute',height:152,width:12,alignItems:'center'},pointer:{width:5,height:25,borderRadius:3,backgroundColor:'#50d1c4'},hub:{width:90,height:90,borderRadius:45,backgroundColor:'#21363d',alignItems:'center',justifyContent:'center'}
});
export default DrugCalcPracticeScreen;

const styles = StyleSheet.create({
  content: { paddingTop: Spacing.xs, paddingBottom: Spacing.lg },
  frame: { alignSelf: "center", width: "100%", maxWidth: 560 },
  stack: { gap: Spacing.sm },
  vialLabel: { alignSelf: "stretch", padding: 12, borderRadius: 8, backgroundColor: "#f8f9fa", borderLeftWidth: 6, borderLeftColor: "#169b96", gap: 3 },
  vialName: { color: "#344851", fontSize: 12, fontWeight: "700" },
  vialStrength: { color: "#172b33", fontSize: 22, fontWeight: "700" },
  vialDetail: { color: "#344851", fontSize: 14 },
  eyebrow: { color: ColorTokens.accent.focus, fontSize: Typography.sizes.label, lineHeight: 20, fontWeight: "600" },
  questionText: { color: ColorTokens.text.primary, fontSize: Typography.sizes.cardTitle, lineHeight: 25, fontWeight: "600" },
  bodyText: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.body, lineHeight: Typography.lineHeights.body },
  note: { color: ColorTokens.text.disabled, fontSize: Typography.sizes.caption, lineHeight: Typography.lineHeights.caption },
  detailBlock: { gap: Spacing.xs },
  detailLabel: { color: ColorTokens.text.primary, fontSize: Typography.sizes.label, lineHeight: 20, fontWeight: "600" },
  feedback: { borderTopWidth: 1, borderColor: ColorTokens.border.divider, paddingTop: Spacing.sm, gap: Spacing.xs },
  verdict: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  success: { color: "#66D6A3" },
  retry: { color: "#E7B567" },
  answer: { color: ColorTokens.text.primary, fontSize: Typography.sizes.cardTitle, lineHeight: 25, fontWeight: "600" },
});
