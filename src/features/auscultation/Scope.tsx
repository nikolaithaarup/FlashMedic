import React, { useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Chip, MenuGroup, PrimaryButton, Screen, SecondaryButton, SelectableChoice, ToolPageHeader } from "../../ui/primitives";
import { Torso } from "./Torso";
import { type Scenario, scenarios } from "./scenarios";
import { shuffle } from "./clips";
import { type Aspect, type Point, pointsFor, readyToAnswer, soundFor } from "./listening";
import { SoundControl, useSound, volumeTip } from "./SoundPlayer";
import { s } from "./styles";

const names = { front: "Forside", back: "Bagside", heart: "Hjerte" };

export function Examination({ fixed, scenario, onReady }: {
  fixed?: Aspect; scenario?: Scenario; onReady?: () => void;
}) {
  const [aspect, setAspect] = useState<Aspect>(fixed ?? (scenario?.id === "murmur" ? "heart" : "front"));
  const [point, setPoint] = useState<Point>();
  const [visited, setVisited] = useState<string[]>([]);
  const player = useSound();
  const clip = point && soundFor(aspect, point, scenario?.id);
  const allowed: Aspect[] = scenario ? (scenario.id === "murmur" ? ["heart"] : ["front", "back"]) : ["front", "back", "heart"];
  const { width } = useWindowDimensions();
  const wide = width >= 980 && !fixed;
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
  const description = scenario ? "Simulation med separate optagelser fra en træningsdukke. Puls og RF i klippene kan afvige fra de viste tal."
    : "Undervisningssimulation med separate optagelser fra en træningsdukke.";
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
      {!fixed && <Text style={s.link}>{count} af {points.length} aflyttet{next ? " · Næste punkt " + next.tag : " · Alle punkter på denne side"}</Text>}
      {point ? <>
        <Text style={s.strong}>{point.tag} · {point.label}</Text>
        {clip ? <SoundControl clip={clip} player={player} play={() => select(point)} />
          : <Text style={s.warning}>Der mangler et eksempel til dette punkt.</Text>}
      </> : <Text style={s.body}>{aspect === "heart" ? "Tryk på et lytteområde. Find S1 og S2, og lyt i pauserne."
        : "Lyt til en hel respiration. Sammenlign to punkter i samme højde, før du går videre."}</Text>}
      <Text style={s.detail}>{description}{aspect === "back" ? " På ryggen bruges eksempler optaget på forsiden." : ""}</Text>
      {!point && <Text style={s.detail}>{volumeTip}</Text>}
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
  const required = scenario.id === "murmur" ? "Lyt alle fire steder" : scenario.id === "bases" ? "Lyt højt og lavt på begge sider" : "Sammenlign et par punkter";
  const footer = <View style={s.footer}>{stage === "exam" ?
    <PrimaryButton label={ready ? "Gå til vurdering" : required} disabled={!ready} onPress={() => setStage("question")} />
    : done ? <PrimaryButton label="Tilbage til scenarier" onPress={onBack} /> :
    <PrimaryButton label="Tjek svar" disabled={answer === undefined} onPress={() => {
      if (answer === undefined || answered.current) return;
      answered.current = true;
      setStage("feedback");
      record(scenario.id, answer === scenario.correct);
    }} />}</View>;
  return <Screen width={stage === "exam" ? "wide" : "reading"} backgroundVariant="quiet" contentContainerStyle={s.page}
    scrollToTopKey={stage} footerPlacement="bottom" footer={footer} testID="sound-case">
    <ToolPageHeader compact title={scenario.title} onBack={onBack} backLabel="Afslut scenarie"/>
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
      </View> : <SecondaryButton label="Lyt igen" onPress={() => setStage("exam")} />}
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
      <Text style={s.badge}>PRÆHOSPITALE SCENARIER</Text>
      <MenuGroup items={scenarios.map((item, index) => ({ id: item.id, testID: "scenario-" + index, title: item.title,
        description: item.id === "murmur" ? "Lyt på hjertet" : "Sammenlign lungefelter", onPress: () => setScenario(item) }))}/>
    </View>
  </Screen>;
}
