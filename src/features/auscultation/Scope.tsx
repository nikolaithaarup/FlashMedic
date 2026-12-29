import React, { useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Chip, MenuGroup, Screen, SelectableChoice, ToolPageHeader } from "../../ui/primitives";
import { Torso } from "./Torso";
import { type Scenario, scenarios } from "./scenarios";
import { shuffle } from "./clips";
import { type Aspect, type Point, pointsFor, readyToAnswer, soundFor } from "./listening";
import { SoundControl, useSound, volumeTip } from "./SoundPlayer";
import { TrainingFooter } from "../../ui/TrainingControls";
import { s } from "./styles";

const names = { front: "Forside", back: "Bagside", heart: "Hjerte" };

export function Examination({ fixed, scenario, onReady, compact }: {
  fixed?: Aspect; scenario?: Scenario; onReady?: () => void; compact?: boolean;
}) {
  const [aspect, setAspect] = useState<Aspect>(fixed ?? (scenario?.id === "murmur" ? "heart" : "front"));
  const [point, setPoint] = useState<Point>();
  const [visited, setVisited] = useState<string[]>([]);
  const player = useSound();
  const clip = point && soundFor(aspect, point, scenario?.id);
  const allowed: Aspect[] = scenario ? (scenario.id === "murmur" ? ["heart"] : ["front", "back"]) : ["front", "back", "heart"];
  const { width } = useWindowDimensions();
  const wide = width >= 980 && !fixed && !compact;
  function select(next: Point) {
    setPoint(next);
    const sound = soundFor(aspect, next, scenario?.id);
    if (!sound) return player.stop();
    player.play(sound, () => {
      const updated = [...new Set([...visited, next.id])];
      setVisited(updated);
      if (scenario && readyToAnswer(scenario.id, updated)) onReady?.();
    });
  }
  const points = pointsFor(aspect);
  const count = points.filter(item => visited.includes(item.id)).length;
  const opposite = point && aspect !== "heart" ? points[(point.site - 1) ^ 1] : undefined;
  const next = opposite && !visited.includes(opposite.id) ? opposite : points.find(item => !visited.includes(item.id));
  const listening = point && !visited.includes(point.id) && (player.status === "playing" || player.status === "loading");
  const hint = listening ? (aspect === "heart" ? "Lyt til flere hjerteslag" : "Lyt til et helt åndedrag")
    : next ? "Næste punkt " + next.tag : "Alle punkter på denne side";
  const description = scenario
    ? scenario.id === "wheeze"
      ? "Fiktiv øvelse. Fire optagelser fra samme barn, bagpå og i siderne, genbruges ved flere punkter. Placering og værdier er illustrative."
      : "Fiktiv øvelse med separate lydeksempler. Punkterne viser hverken en samlet undersøgelse eller målt lydudbredelse."
    : aspect === "heart" ? "Fire områder hos samme voksne. Optagelserne er lavet hver for sig."
    : aspect === "back" ? "Punkt 1–2 og 3–4 er par fra hver sit barn, optaget hver for sig. Højden er vejledende. Punkt 5–6 er fra to voksne."
    : "Punkt 3–4 er fra samme barn. De øvrige punkter er fra forskellige voksne. Punkt 3–6 bruger lyde fra ryggen.";
  return <View style={[s.stack, wide && s.columns]}>
    <View style={[s.group, wide && s.column]}>
      {!fixed && allowed.length > 1 && <View style={s.row}>
        {allowed.map(side => <Chip key={side} testID={"aspect-" + side} label={names[side]} selected={aspect === side}
          onPress={() => { if (aspect === side) return; player.stop(); setAspect(side); setPoint(undefined); }} />)}
      </View>}
      {fixed && <Text style={s.detail}>{names[aspect]} · Tryk på et punkt for at lytte</Text>}
      <Torso aspect={aspect} active={point?.id} visited={visited} onSelect={select} />
    </View>
    <View style={[s.group, wide && s.column]}>
      {scenario && wide && <Brief scenario={scenario} />}
      {!fixed && (!compact || point) && <Text style={s.link}>{count} af {points.length} aflyttet · {hint}</Text>}
      {point ? <>
        <Text style={s.strong}>{point.tag} · {point.label}</Text>
        {clip ? <SoundControl clip={clip} player={player} play={() => select(point)} />
          : <Text style={s.warning}>Der mangler et eksempel til dette punkt.</Text>}
      </> : fixed || compact ? null : <Text style={s.body}>{aspect === "heart" ? "Tryk på et lytteområde. Find S1 og S2, og lyt i pauserne."
        : "Lyt til både ind- og udånding. Sammenlign punkter i samme højde på begge sider."}</Text>}
      {clip && !scenario && aspect !== "heart" && <Text style={s.detail}>Optaget her · {clip.site}</Text>}
      <Text style={s.detail}>{description}</Text>
      {!compact && !fixed && !scenario && !point && <Text style={s.detail}>{volumeTip}</Text>}
    </View>
  </View>;
}

function Brief({ scenario }: { scenario: Scenario }) {
  return <View style={s.group}>
    <Text style={s.body}>{scenario.history}</Text>
    <Text style={s.strong}>{scenario.vitals}</Text>
    <Text style={s.detail}>{scenario.prompt}</Text>
  </View>;
}

type Props = { onBack: () => void; record: (id: string, correct: boolean) => void; notice: React.ReactNode };
function Case({ scenario, onBack, record, notice }: Props & {scenario: Scenario}) {
  const [stage, setStage] = useState<"exam" | "question" | "feedback">("exam");
  const answered = useRef(false);
  const [ready, setReady] = useState(false);
  const [answer, setAnswer] = useState<number>();
  const [options] = useState(() => shuffle(scenario.choices.map((_, i) => i)));
  const { width } = useWindowDimensions();
  const done = stage === "feedback";
  const required = scenario.id === "murmur" ? "Lyt alle fire steder" : scenario.id === "bases" ? "Lyt øverst og nederst" : "Lyt på begge sider";
  const footer = <TrainingFooter label={stage === "exam" ? ready ? "Gå til vurdering" : required :
    done ? "Tilbage til øvelser" : "Tjek svar"} disabled={stage === "exam" ? !ready : !done && answer === undefined}
    back={done ? undefined : stage === "question" ? { label: "Lyt igen", onPress: () => setStage("exam") }
      : { label: "Afslut øvelse", onPress: onBack }}
    onPress={() => {
      if (stage === "exam") { if (ready) setStage("question"); return; }
      if (done) return onBack();
      if (answer === undefined || answered.current) return;
      answered.current = true;
      setStage("feedback");
      record(scenario.id, answer === scenario.correct);
    }}/>;
  return <Screen width={stage === "exam" ? "wide" : "reading"} backgroundVariant="quiet" contentContainerStyle={s.page}
    scrollToTopKey={stage} footerPlacement="bottom" footer={footer} testID="sound-case">
    <ToolPageHeader compact hideBack title={scenario.title} onBack={onBack}/>
    {notice}
    {stage === "exam" ? <>
      {width < 980 && <Brief scenario={scenario} />}
      <Examination scenario={scenario} onReady={() => setReady(true)} />
    </> : <>
      <Text style={s.badge}>UNDERVISNINGSSIMULATION</Text>
      <Brief scenario={scenario} />
      <View style={s.choices}>
        {options.map(i => <SelectableChoice variant="row" key={i} label={scenario.choices[i].text} disabled={done}
          dimWhenDisabled={false} onPress={() => setAnswer(i)}
          state={done && i === scenario.correct ? "correct" : answer === i ? done ? "incorrect" : "selected" : "default"} />)}
      </View>
      {done && answer !== undefined ? <View accessibilityLiveRegion="polite" style={s.stack}>
        <Text style={[s.strong, answer === scenario.correct ? s.success : s.warning]}>{answer === scenario.correct ? "Korrekt" : "Se på fundene igen"}</Text>
        <Text style={s.body}>{scenario.choices[scenario.correct].why}</Text>
        {answer !== scenario.correct && <Text style={s.body}>{scenario.choices[answer].why}</Text>}
        <Text style={s.body}>{scenario.debrief}</Text>
      </View> : null}
    </>}
  </Screen>;
}

export function Scope({ onBack, record, notice }: Props) {
  const [scenario, setScenario] = useState<Scenario>();
  if (scenario) return <Case scenario={scenario} notice={notice} onBack={() => setScenario(undefined)} record={record} />;
  return <Screen width="wide" backgroundVariant="quiet" contentContainerStyle={s.page} focusNavigation testID="sound-scope">
    <ToolPageHeader compact title="Virtuelt stetoskop" onBack={onBack} />
    <Examination />
    <View style={s.line}>
      <Text style={s.badge}>KORTE ØVELSER · VALGFRIT</Text>
      <MenuGroup items={scenarios.map((item, index) => ({ id: item.id, testID: "scenario-" + index, title: item.title,
        description: item.id === "murmur" ? "Lyt på hjertet" : "Sammenlign lungefelter", onPress: () => setScenario(item) }))}/>
    </View>
  </Screen>;
}
