import { useExerciseExit } from "../../ui/useExerciseExit";
import React, { useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Chip, PrimaryButton, Screen, SelectableChoice, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { type Finding, findings, type Level, type Mode } from "./findings";
import { type Trial, type RoundLength, comparisonFor, makeDeck, modeLabels, practicePool, score } from "./clips";
import { SoundControl, useSound, volumeTip } from "./SoundPlayer";
import { Comparison } from "./Comparison";
import { QuietAction, TrainingFooter } from "../../ui/TrainingControls";
import { listenSeconds } from "./listenThresholds";
import { Caveat } from "./Reference";
import { s } from "./styles";

type Props = {
  onBack: () => void;
  notice: React.ReactNode;
  onScope: () => void;
  initialMode?: Mode;
  focus?: string[];
  recent: string[];
  record: (id: string, correct: boolean) => void;
};

function Task({ trial, index, total, onBack, onNext, record, notice, level }: Pick<Props, "onBack" | "record" | "notice"> & {
  trial: Trial; index: number; total: number; onNext: (result?: boolean) => void; level: Level;
}) {
  const { clip, task, choices, correct } = trial;
  const [heard, setHeard] = useState(false);
  const [answer, setAnswer] = useState<Finding>();
  const [submitted, setSubmitted] = useState(false);
  useExerciseExit(!submitted && Boolean(answer));
  const [hint, setHint] = useState(false);
  const player = useSound();
  const locked = useRef(false);
  const advanced = useRef(false);
  const result = score(trial, answer, heard);
  const finding = findings[correct];
  const contrast = comparisonFor(correct, answer);
  const seconds = Math.max(1, Math.ceil(listenSeconds(clip) - player.fraction * (clip.end - clip.start)));
  const wide = useWindowDimensions().width >= 1024;
  function submit() {
    if (submitted) {
      if (advanced.current) return;
      advanced.current = true;
      onNext(result ?? undefined);
    } else if (result !== null && !locked.current) {
      locked.current = true;
      player.stop();
      setSubmitted(true);
      record(clip.id, result);
    }
  }
  const error = !submitted && player.status === "error";
  const action = <TrainingFooter testID="sound-confirm"
    label={error ? "Spring over uden point" : !submitted ? "Tjek svar" : index + 1 === total ? "Se resultat" : "Næste lyd"}
    disabled={!error && result === null} onPress={error ? () => onNext() : submit}
    back={{ label: "Afslut lydtræning", onPress: onBack }} />;
  return <Screen testID="sound-task" width={wide ? "wide" : "reading"} footerPlacement="bottom" footer={action} focusNavigation
    backgroundVariant="quiet" contentContainerStyle={s.page} scrollToTopKey={submitted ? "feedback" : "listen"}>
    <ToolPageHeader compact hideBack onBack={onBack} title={"Lyd " + (index + 1) + " af " + total}
      action={<Text style={s.link}>{modeLabels[finding.organ]}</Text>} />
    {notice}
    {submitted && contrast ? <View style={s.stack} testID="sound-feedback">
      <Text accessibilityLiveRegion="polite" accessibilityRole="header"
        style={[s.title, result ? s.success : s.warning]}>{result ? "Korrekt" : "Ikke helt · Hør forskellen"}</Text>
      <Comparison original={clip} finding={correct} other={contrast} feedback={result ? "correct" : "incorrect"} />
      <Caveat finding={contrast.finding} />
      <View style={s.line}>
        {!!clip.cue && <Text style={s.detail}>{clip.cue}</Text>}
        <Text style={s.body}>{finding.meaning}</Text>
      </View>
    </View> : <View style={[s.stack, wide && s.columns]}>
      <View style={[s.stack, wide && s.column]}>
        <Text style={s.title} accessibilityRole="header">{task === "name" ? "Hvad hører du?" :
          finding.organ === "heart" ? "Hvornår i hjertets cyklus hører du lyden?" : "Hvilket mønster hører du?"}</Text>
        <SoundControl blind={finding.organ === "heart"} clip={clip} player={player} play={() => player.play(clip, () => setHeard(true))}/>
        <Text style={s.detail} testID="listen-status">{heard ? "Vælg dit svar." : player.status === "playing"
          ? "Lyt i " + seconds + " sek. mere, før du svarer." : "Lyt til klippet, før du svarer."}</Text>
        {level === "intro" && (hint ? <Text style={s.body}>{finding.cue}</Text> :
          <QuietAction icon="help-circle" label="Få et lyttetip" onPress={() => setHint(true)} />)}
      </View>
      <View style={[s.choices, wide && s.column, { gap: 0 }]}>
        {choices.map((key, i) => <SelectableChoice variant="row" key={key} testID={"sound-option-" + i}
          state={answer === key ? "selected" : "default"} disabled={!heard} dimWhenDisabled={false} onPress={() => setAnswer(key)}
          label={task === "name" ? findings[key].title : findings[key].pattern}/>)}
      </View>
    </View>}
  </Screen>;
}

export function Practice({ onBack, onScope, initialMode, recent, record, notice, focus }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode ?? "mixed");
  const [level, setLevel] = useState<Level>("intro");
  const [length, setLength] = useState<RoundLength>(6);
  const available = practicePool(mode, level).length;
  const [round, setRound] = useState<Trial[]>();
  const [answers, setAnswers] = useState<(boolean | undefined)[]>([]);
  function start() {
    setAnswers([]);
    setRound(makeDeck(mode, level, mode === initialMode ? focus : [], recent, Math.random, length));
  }
  if (!round) return <SetupDialog visible testID="sound-setup" title="Lydtræning" onClose={onBack}
    footer={<PrimaryButton testID="sound-start" label="Start runde" onPress={start} />}>

    <View style={s.row}>{(["lung", "heart", "mixed"] as const).map(key =>
      <Chip key={key} selected={key === mode} label={modeLabels[key]} testID={"mode-" + key} style={{ paddingHorizontal: 8 }} onPress={() => setMode(key)} />)}</View>
    <Text style={s.strong}>Klip pr. runde</Text>
    <View style={s.row}>{([6, 12, "all"] as const).map(n =>
      <Chip key={n} label={n === "all" ? "Alle (" + available + ")" : String(n)} selected={length === n}
        testID={"round-" + n} onPress={() => setLength(n)} style={{ paddingHorizontal: 10 }} />)}</View>
    <View style={s.choices}>
      <SelectableChoice variant="row" label="Introduktion" description="Genkend lyden med lyttetip"
        state={level === "intro" ? "selected" : "default"} onPress={() => setLevel("intro")} />
      <SelectableChoice variant="row" label="Udvidet" description="Genkend fund og deres timing"
        state={level === "advanced" ? "selected" : "default"} testID="sound-advanced" onPress={() => setLevel("advanced")} />
    </View>
    <Text style={s.detail}>Kun klip til bedømmelse. {volumeTip}</Text>
    <QuietAction icon="crosshair" testID="practice-scope" label="Øv lyttepunkter med stetoskopet" onPress={onScope} />
  </SetupDialog>;
  const trial = round[answers.length];
  if (trial) return <Task key={trial.clip.id} trial={trial} index={answers.length} total={round.length} level={level}
    onBack={onBack} notice={notice} record={record} onNext={answer => setAnswers(previous => [...previous, answer])} />;
  const scored = answers.filter(x => x !== undefined);
  const correct = scored.filter(Boolean).length;
  const footer = <TrainingFooter label="Ny runde" testID="sound-new" onPress={start}
    back={{ label: "Tilbage", onPress: onBack, testID: "sound-done" }}
    secondary={<QuietAction icon="sliders" iconOnly testID="change-sounds" label="Vælg andre lyde" onPress={() => setRound(undefined)}/>}/>;
  return <Screen backgroundVariant="quiet" contentContainerStyle={s.page} testID="sound-result"
    footer={footer} footerPlacement="bottom">
    <ToolPageHeader compact hideBack onBack={onBack} title={scored.length ? correct + " af " + scored.length + " rigtige" : "Ingen svar"}
      action={<Text style={s.link}>{modeLabels[mode]}</Text>}/>
    {notice}
    {round.map(({ clip, correct }, i) => <View key={clip.id} style={[s.line, s.row]}>
      <Text style={[s.strong,s.flex]}>{findings[correct].title}</Text>
      <Text style={answers[i] ? s.success : s.warning}>{answers[i] === undefined ? "Sprunget over" : answers[i] ? "Rigtigt" : "Øv igen"}</Text>
    </View>)}
  </Screen>;
}
