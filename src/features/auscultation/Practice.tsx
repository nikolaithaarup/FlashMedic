import React, { useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Chip, PrimaryButton, Screen, SecondaryButton, SelectableChoice, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { type Finding, findings, type Level, type Mode } from "./findings";
import { type Trial, makeDeck, modeLabels, score } from "./clips";
import { SoundControl, useSound, volumeTip } from "./SoundPlayer";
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
  const [hint, setHint] = useState(false);
  const player = useSound();
  const locked = useRef(false);
  const advanced = useRef(false);
  const result = score(trial, answer, heard);
  const finding = findings[correct];
  const contrast = answer !== correct ? answer : choices.find(key => key !== correct);
  const wide = useWindowDimensions().width >= 1024;
  function submit() {
    if (submitted) {
      if (advanced.current) return;
      advanced.current = true;
      onNext(result ?? undefined);
    } else if (result !== null && !locked.current) {
      locked.current = true;
      setSubmitted(true);
      record(clip.id, result);
    }
  }
  const action = <View style={s.footer}>
    {!submitted && player.status === "error" && <SecondaryButton label="Spring over uden point" onPress={() => onNext()} />}
    <PrimaryButton testID="sound-confirm" label={!submitted ? "Tjek svar" : index + 1 === total ? "Se resultat" : "Næste lyd"}
      disabled={result === null} onPress={submit} />
  </View>;
  return <Screen testID="sound-task" width={wide ? "wide" : "reading"} footerPlacement="bottom" footer={action}
    backgroundVariant="quiet" contentContainerStyle={s.page} scrollToTopKey={submitted ? "feedback" : "listen"}>
    <ToolPageHeader compact title={"Lyd " + (index + 1) + " af " + total} onBack={onBack} backLabel="Afslut lydtræning"
      action={<Text style={s.link}>{modeLabels[finding.organ]}</Text>} />
    {notice}
    <View style={[s.stack, wide && s.columns]}>
      <View style={[s.stack, wide && s.column]}>
        <Text style={s.title} accessibilityRole="header">{task === "name" ? "Hvad hører du?" :
          finding.organ === "heart" ? "Hvor ligger lyden i hjertecyklussen?" : "Hvilket mønster hører du?"}</Text>
        <SoundControl clip={clip} player={player} play={() => player.play(clip, () => setHeard(true))}/>
        {!heard && player.status === "idle" && <Text style={s.detail}>Lyt til klippet, før du svarer. Start med lav lydstyrke.</Text>}
        {level === "intro" && !submitted && (hint ? <Text style={s.body}>{finding.cue}</Text> :
          <SecondaryButton label="Få et lyttetip" onPress={() => setHint(true)} />)}
        {submitted && <View style={s.group} accessibilityLiveRegion="polite" testID="sound-feedback">
          <Text style={[s.strong, result ? s.success : s.warning]}>{result ? "Korrekt" : "Lyt efter dette"} · {finding.title}</Text>
          <Text style={s.body}>{finding.sound}</Text>
          {!!clip.cue && <Text style={s.detail}>{clip.cue}</Text>}
          <Text style={s.detail}>{finding.meaning}</Text>
        </View>}
      </View>
      <View style={[s.stack, wide && s.column]}>
        <View style={s.choices}>
          {choices.map((key, i) => <SelectableChoice variant="row" key={key} testID={"sound-option-" + i}
            state={submitted && key === correct ? "correct" : answer === key ? submitted ? "incorrect" : "selected" : "default"}
            disabled={submitted || !heard} dimWhenDisabled={false} onPress={() => setAnswer(key)}
            label={task === "name" ? findings[key].title : findings[key].pattern}/>)}
        </View>
        {submitted && contrast && <Text style={s.detail}><Text style={s.strong}>{findings[contrast].title}</Text>{"\n"}{findings[contrast].sound}</Text>}
      </View>
    </View>
  </Screen>;
}

export function Practice({ onBack, onScope, initialMode, recent, record, notice, focus }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode ?? "mixed");
  const [level, setLevel] = useState<Level>("intro");
  const [round, setRound] = useState<Trial[]>();
  const [answers, setAnswers] = useState<(boolean | undefined)[]>([]);
  function start() {
    setAnswers([]);
    setRound(makeDeck(mode, level, mode === initialMode ? focus : [], recent));
  }
  if (!round) return <SetupDialog visible testID="sound-setup" title="Lydtræning" onClose={onBack}
    footer={<PrimaryButton testID="sound-start" label="Start runde" onPress={start} />}>
    <Text style={s.strong}>Hvad vil du lytte til?</Text>
    <View style={s.row}>{(["lung", "heart", "mixed"] as const).map(key =>
      <Chip key={key} selected={key === mode} label={modeLabels[key]} testID={"mode-" + key} onPress={() => setMode(key)} />)}</View>
    <Text style={s.strong}>Niveau</Text>
    <View style={s.choices}>
      <SelectableChoice variant="row" label="Introduktion" description="Genkend lyden med mulighed for et lyttetip"
        state={level === "intro" ? "selected" : "default"} onPress={() => setLevel("intro")} />
      <SelectableChoice variant="row" label="Udvidet" description="Skeln mellem lignende fund, lydenes mønster og timing"
        state={level === "advanced" ? "selected" : "default"} testID="sound-advanced" onPress={() => setLevel("advanced")} />
    </View>
    <Text style={s.detail}>Seks klip pr. runde. {volumeTip}</Text>
  </SetupDialog>;
  const trial = round[answers.length];
  if (trial) return <Task key={trial.clip.id} trial={trial} index={answers.length} total={round.length} level={level}
    onBack={onBack} notice={notice} record={record} onNext={answer => setAnswers(previous => [...previous, answer])} />;
  const scored = answers.filter(x => x !== undefined);
  const correct = scored.filter(Boolean).length;
  return <Screen backgroundVariant="quiet" contentContainerStyle={s.page} testID="sound-result">
    <ToolPageHeader compact title="Din runde" onBack={onBack}/>
    <Text style={s.title}>{scored.length ? correct + " af " + scored.length + " rigtige" : "Ingen svar"}</Text>
    {notice}
    {round.map(({ clip, correct }, i) => <View key={clip.id} style={[s.line, s.row]}>
      <Text style={[s.strong,s.flex]}>{findings[correct].title}</Text>
      <Text style={answers[i] ? s.success : s.warning}>{answers[i] === undefined ? "Sprunget over" : answers[i] ? "Rigtigt" : "Øv igen"}</Text>
    </View>)}
    <PrimaryButton label="Ny runde" onPress={start} />
    <SecondaryButton label="Vælg andre lyde" onPress={() => setRound(undefined)} />
    <SecondaryButton label="Prøv et scenarie med stetoskopet" onPress={onScope} />
    <SecondaryButton label="Tilbage" onPress={onBack}/>
  </Screen>;
}
