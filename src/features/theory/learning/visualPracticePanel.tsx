import React, { useLayoutEffect, useRef, useState } from "react";
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { PrimaryButton } from "../../../ui/primitives";
import { MarkerLayer } from "./Illustration";
import { illustrations } from "./illustrations";
import { focusImage, imageBox, imageFrame, wholeImage } from "./imageViewport";
import { connect, result, visualTasks, type Landmark, type Response, type VisualTask } from "./visualPractice";

const letter = (index: number) => String.fromCharCode(65 + index);

// Deliberately simple, original schematics. Keep the centre of each drawing at
// its metadata point; the same overlay and letter controls work on every card.
function BloodCells({ width, regions }: { width: number; regions: Landmark[] }) {
  return <View style={StyleSheet.absoluteFill} pointerEvents="none">
    {regions.map(({ id, x, y }) => {
      const size = Math.min(width, 395) * (id === "neutrophil" ? .26 : id === "rbc" ? .21 : .08);
      return <View key={id} style={{ position: "absolute", left: x * width / 100 - size / 2,
        top: y * 1.55 - size / 2, width: size, height: size }}>
        {id === "rbc" ? <View style={[s.disc, s.red]}>
          <View style={s.centre} />
        </View> : id === "neutrophil" ? <View style={[s.disc, s.white]}>
          {Array.from({ length: 22 }, (_, i) =>
            <View key={i} style={[s.granule, { left: (50 + Math.cos(i * 2.4) * Math.sqrt(i) * 9) + "%" as `${number}%`,
              top: (50 + Math.sin(i * 2.4) * Math.sqrt(i) * 9) + "%" as `${number}%` }]} />)}
          <View style={s.bridge} />
          <View style={[s.nucleus, { left: "14%", top: "26%" }]} />
          <View style={[s.nucleus, { left: "38%", top: "51%" }]} />
          <View style={[s.nucleus, { left: "60%", top: "23%" }]} />
        </View> : <View style={[s.disc, s.platelet]}>
          <View style={[s.granule, { left: "22%", top: "21%" }]} />
          <View style={[s.granule, { left: "50%", top: "49%" }]} />
        </View>}
      </View>;
    })}
  </View>;
}

type Interaction = {
  task: VisualTask;
  answer: Response;
  active: string;
  locked: boolean;
  free: boolean;
  select: (id: string) => void;
  respond: (answer: Response) => void;
};

function PracticeImage({ task, answer, active, free, locked, select, respond, toggleMode, wide }: Interaction & {
  toggleMode: () => void; wide: boolean;
}) {
  const { image, regions, target, kind } = task;
  const [width, setWidth] = useState(0);
  const [overview, setOverview] = useState(free);
  const [failed, setFailed] = useState(false);
  const [showCredit, setShowCredit] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const { height } = useWindowDimensions();
  const limit = wide ? 324 : Math.max(190, Math.min(244, height * .28));
  const box = image ? imageBox(image, width || 255, limit) : imageBox({ width: width || 255, height: 155 }, width || 255, 155);
  const visible = kind === "name" ? [target] : regions;
  // A pin question always frames all candidates, even when letters are hidden.
  const crop = image ? focusImage(box, visible, 2.2) : wholeImage;
  const point = answer.point;
  const frame = imageFrame(box, overview ? wholeImage : crop);
  const px = point && frame.left + point.x * frame.width / 100;
  const py = point && frame.top + point.y * frame.height / 100;
  const pinVisible = px != null && py != null && px >= 0 && py >= 0 && px <= box.width && py <= box.height;
  const credit = image?.attribution;
  const open = (url: string) => {
    setLinkError(false);
    void Linking.openURL(url).catch(() => setLinkError(true));
  };
  return <View style={wide && s.column} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
    <View testID="visual-canvas" style={[s.canvas, { height: box.height, backgroundColor: image?.canvasColor ?? "#ECF0F1" }]}>
      {width > 0 && <>
        {image ? <Image source={image.image} resizeMode="contain" style={[s.image, frame]} onError={() => setFailed(true)}
          accessible={false} /> : <BloodCells width={width} regions={regions} />}
        {free && !locked && <Pressable accessible={false} testID="visual-pin-surface" style={StyleSheet.absoluteFill}
          onPress={({ nativeEvent }) => {
            // RN Web forwards a browser click here. The touch surface has
            // no children so its offset is in exactly the same space.
            const event = nativeEvent as typeof nativeEvent & { offsetX?: number; offsetY?: number };
            const x = ((event.locationX ?? event.offsetX ?? NaN) - frame.left) / frame.width * 100;
            const y = ((event.locationY ?? event.offsetY ?? NaN) - frame.top) / frame.height * 100;
            if (x >= 0 && x <= 100 && y >= 0 && y <= 100) respond({ point: { x, y } });
          }} />}
        {pinVisible && <View pointerEvents="none" style={[s.pin, { left: px - 12, top: py - 12 }]} testID="visual-pin">
          <View style={s.pinCore} />
        </View>}
        {(!free || locked) && <MarkerLayer box={box} frame={frame} regions={free ? [target] : visible}
          onSelect={kind === "name" || locked ? undefined : select}
          selected={kind === "match" ? (locked ? undefined : active) : kind === "pin" ? answer.choice : undefined}
          correct={kind === "match" ? undefined : target.id} revealed={locked}
          testIDPrefix="visual-marker-" tipPrefix="visual-tip-" />}
      </>}
    </View>
    {point && !pinVisible && <Text style={s.help}>Din nål er uden for udsnittet. Tryk på »Vis hele«.</Text>}
    {failed && <Text style={s.help}>Billedet kunne ikke hentes. Brug beskrivelserne ved bogstaverne.</Text>}
    <View style={s.tools}>
      {!image && <Text style={[s.help, s.column]}>Skitse uden fast målestok</Text>}
      {task.area && !locked && <Pressable accessibilityRole="button" onPress={toggleMode} style={s.tool} testID="visual-mode">
        <Text style={s.link}>{free ? "Vælg med bogstaver" : "Sæt nålen frit"}</Text>
      </Pressable>}
      {crop.zoom > 1 && <Pressable style={s.tool} accessibilityRole="button" onPress={() => setOverview(!overview)} testID="visual-zoom">
        <Feather name={overview ? "zoom-in" : "zoom-out"} size={16} color={C.accent.focus} />
        <Text style={s.link}>{overview ? "Se udsnit" : "Vis hele"}</Text>
      </Pressable>}
      {credit && <Pressable style={s.tool} accessibilityRole="button" accessibilityLabel="Kilde og licens"
        accessibilityState={{ expanded: showCredit }} onPress={() => setShowCredit(!showCredit)}>
        <Feather name="info" size={18} color={C.accent.focus} />
      </Pressable>}
    </View>
    {showCredit && credit && <View>
      <Text style={s.help}>{credit.creator} · {credit.license}</Text>
      <Text style={s.help}>{credit.changes}</Text>
      <View style={s.tools}>
        <Pressable accessibilityRole="link" style={s.tool} onPress={() => open(credit.sourceUrl)}>
          <Text style={s.link}>Original ↗</Text>
        </Pressable>
        <Pressable accessibilityRole="link" style={s.tool} onPress={() => open(credit.licenseUrl)}>
          <Text style={s.link}>Licens ↗</Text>
        </Pressable>
      </View>
      {linkError && <Text accessibilityLiveRegion="polite" style={s.help}>Linket kunne ikke åbnes.</Text>}
    </View>}
    {failed && visible.map((r, i) => <Text style={s.help} key={r.id}>{letter(i)} · {r.description}</Text>)}
  </View>;
}

function Choices({ task, answer, active, locked, free, select, respond }: Interaction) {
  const { kind, regions, options, roles } = task;
  const name = (id: string) => roles?.[id] ?? options.find(o => o.id === id)?.label;
  const matching = kind === "match";
  if (free) return <Text accessibilityLiveRegion="polite" style={s.help}>
    {answer.point ? "Nålen er sat. Tryk igen for at flytte den." : "Tryk midt i området, eller vælg med bogstaver."}
  </Text>;
  return <View style={s.group}>
    {kind !== "name" && <View style={s.row}>
      {regions.map((r, i) => {
        const chosen = matching ? active === r.id : answer.choice === r.id;
        const assigned = answer.pairs?.[r.id];
        return <Pressable key={r.id} accessibilityRole="button" testID={"visual-letter-" + letter(i)}
          accessibilityState={{ selected: chosen, disabled: locked }}
          accessibilityLabel={"Område " + letter(i) + ". " + r.description + (assigned ? " Du valgte " + name(assigned) : "")}
          disabled={locked} onPress={() => select(r.id)} style={[s.button, s.column, s.centreButton, chosen && s.chosen]}>
          <Text style={s.label}>{letter(i)}{assigned || (chosen && !matching) ? " ✓" : ""}</Text>
        </Pressable>;
      })}
    </View>}
    {matching && <Text accessibilityLiveRegion="polite" style={s.help}>Vælg {roles ? "funktion" : "navn"} til {letter(regions.findIndex(r => r.id === active))}. Skift bogstav for at rette.</Text>}
    {kind !== "pin" && options.map((o, i) => {
      const paired = regions.findIndex(r => answer.pairs?.[r.id] === o.id);
      const chosen = matching ? regions[paired]?.id === active : answer.choice === o.id;
      return <Pressable key={o.id} accessibilityRole="button" accessibilityState={{ selected: chosen, disabled: locked }}
        testID={"visual-option-" + i} disabled={locked} style={[s.button, chosen && s.chosen]}
        onPress={() => matching ? respond(connect(task, answer, active, o.id)) : select(o.id)}>
        {matching && <Text style={s.badge}>{paired < 0 ? "–" : letter(paired)}</Text>}
        <Text style={[s.label, s.column]}>{name(o.id)}</Text>
        {chosen && !matching && <Feather name="check-circle" size={17} color={C.accent.focus} />}
      </Pressable>;
    })}
  </View>;
}

function Explanation({ task, answer, free }: Pick<Interaction, "task" | "answer" | "free">) {
  const { regions, target, kind, roles } = task;
  const correct = result(task, answer);
  const choice = regions.find(r => r.id === answer.choice);
  const [detail, setDetail] = useState(regions.find(r => answer.pairs?.[r.id] !== r.id) ?? regions[0]);
  return <View testID="visual-feedback" accessibilityLiveRegion="polite" style={s.group}>
    <Text style={[s.label, correct ? s.link : s.correction]}>
      {correct ? "Rigtigt" : free ? "Nålen er uden for øvefeltet" : "Se det rigtige svar"}
    </Text>
    {kind === "match" ? <>
      <Text style={s.help}>Tryk på et svar for at se forklaringen.</Text>
      {regions.map((r, i) => {
        const selected = regions.find(o => o.id === answer.pairs?.[r.id]);
        const ok = r.id === selected?.id;
        const chosen = selected && (roles?.[selected.id] ?? selected.label);
        return <Pressable key={r.id} accessibilityRole="button" accessibilityState={{ selected: r.id === detail.id }}
          accessibilityLabel={letter(i) + ". " + r.label + ". " + (roles?.[r.id] ?? "") + (ok ? ". Rigtigt" : ". Dit svar var " + chosen)}
          onPress={() => setDetail(r)} style={[s.button, detail.id === r.id && s.chosen]}>
          <Feather name={ok ? "check" : "x"} size={18} color={ok ? C.accent.focus : "#FFD29A"} />
          <View style={s.column}>
            <Text style={s.label}>{letter(i)} · {r.label}</Text>
            {roles && <Text style={s.body}>{roles[r.id]}</Text>}
            {!ok && <Text style={s.help}>Dit svar var {chosen}</Text>}
          </View>
        </Pressable>;
      })}
      <Text style={s.body}>{detail.detail}</Text>
    </> : <>
      {!correct && choice && <Text style={s.help}>Du valgte {choice.label}.</Text>}
      <Text style={s.label}>{free || kind === "name" ? "A" : letter(regions.indexOf(target))} · {target.label}</Text>
      <Text style={s.body}>{target.detail}</Text>
    </>}
  </View>;
}

function Card({ task, index, total, advance }: { task: VisualTask; index: number; total: number; advance: () => void }) {
  const start = useRef<Text>(null);
  useLayoutEffect(() => {
    if (Platform.OS === "web" && start.current instanceof HTMLElement) {
      // The dialog keeps its scroll position when a long explanation closes.
      start.current.focus({ preventScroll: true });
      start.current.scrollIntoView({ block: "nearest" });
    }
  }, []);
  const [answer, setAnswer] = useState<Response>({});
  const [active, setActive] = useState(task.regions[0].id);
  const [locked, setLocked] = useState(false);
  const [free, setFree] = useState(!!task.area);
  const [wide, setWide] = useState(false);
  const { kind, target } = task;
  const select = (id: string) => kind === "match" ? setActive(id) : setAnswer({ choice: id });
  const respond = (response: Response & { active?: string }) => {
    if (response.active) setActive(response.active);
    setAnswer(response);
  };
  const shared = { task, answer, active, locked, free, respond, select };
  return <View style={s.group} onLayout={e => setWide(e.nativeEvent.layout.width >= 600)}>
    <Text ref={start} {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} style={s.help}>Øvelse {index + 1} af {total} · Uden point</Text>
    <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={s.heading}>
      {kind === "match" ? (task.roles ? "Hvad gør A, B og C?" : "Sæt navn på A, B og C") : kind === "name" ? "Hvad viser A?" :
        (free ? "Sæt nålen" : "Vælg bogstavet") + " · " + target.label}
    </Text>
    <View style={wide ? s.columns : s.stack}>
      <PracticeImage {...shared} wide={wide} toggleMode={() => { setFree(!free); setAnswer({}); }} />
      <View style={[s.group, wide && s.column]}>
        {locked ? <Explanation {...shared} /> : <Choices {...shared} />}
        <PrimaryButton label={locked ? (index + 1 === total ? "Tilbage til teori" : "Næste") : "Tjek svar"}
          disabled={result(task, answer) == null} onPress={locked ? advance : () => setLocked(true)}
          testID={locked ? "visual-next" : "visual-check"} />
      </View>
    </View>
  </View>;
}

/** Optional local practice. No write to a theory attempt or learner history. */
export function VisualPractice({ topicId, onClose }: { topicId: string; onClose: () => void }) {
  const [tasks] = useState(() => visualTasks(topicId, illustrations));
  const [index, setIndex] = useState(0);
  if (!tasks.length) return null;
  return <Card key={index} index={index} task={tasks[index]} total={tasks.length}
    advance={() => index + 1 === tasks.length ? onClose() : setIndex(index + 1)} />;
}

const s = StyleSheet.create({
  heading: { color: C.text.primary, fontSize: 19, lineHeight: 25, fontWeight: "700" },
  label: { color: C.text.primary, fontSize: 15, lineHeight: 20, fontWeight: "600" },
  body: { color: C.text.secondary, fontSize: 15, lineHeight: 22 },
  help: { color: "#C2D3DD", fontSize: 13, lineHeight: 18 },
  link: { color: C.accent.focus, fontSize: 14, fontWeight: "600" },
  correction: { color: "#FFD29A" },
  group: { gap: 8, minWidth: 0 },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  column: { flex: 1, minWidth: 0 },
  row: { flexDirection: "row", gap: 7 },
  stack: { gap: 2 },
  tools: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" },
  tool: { minHeight: 44, minWidth: 44, flexDirection: "row", gap: 5, alignItems: "center", justifyContent: "center" },
  canvas: { width: "100%", borderRadius: Radii.md, overflow: "hidden" },
  image: { position: "absolute" },
  pin: { position: "absolute", width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: "#142434", backgroundColor: "#FFF", alignItems: "center", justifyContent: "center" },
  pinCore: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#CB4E0C", borderColor: "#80330B", borderWidth: 2 },
  button: { minHeight: 44, borderRadius: Radii.sm, flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6,
    borderColor: C.border.default, borderWidth: 1, backgroundColor: C.surface.toolElevated, gap: 8 },
  centreButton: { justifyContent: "center" },
  chosen: { borderColor: C.accent.selectedBorder, backgroundColor: C.accent.selected },
  badge: { fontSize: 16, color: C.accent.focus, fontWeight: "700", width: 22, textAlign: "center" },
  disc: { width: "100%", height: "100%", borderWidth: 2, borderRadius: 100, alignItems: "center", justifyContent: "center" },
  red: { backgroundColor: "#DB4D5C", borderColor: "#9E2336" },
  centre: { width: "59%", height: "59%", borderRadius: 50, backgroundColor: "#F9B6AA", borderWidth: 3, borderColor: "#B73847" },
  white: { backgroundColor: "#E9DFF3", borderColor: "#8C74A3" },
  granule: { position: "absolute", width: 3, height: 3, borderRadius: 3, backgroundColor: "#AA86A4" },
  bridge: { position: "absolute", width: "44%", height: "31%", borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
    borderBottomWidth: 4, borderLeftWidth: 4, borderRightWidth: 4, borderColor: "#63336F" },
  nucleus: { position: "absolute", backgroundColor: "#6A3A80", width: "27%", height: "32%", borderRadius: 16, borderWidth: 2, borderColor: "#492959" },
  platelet: { borderColor: "#62387C", backgroundColor: "#AB86D4", borderBottomRightRadius: 4, borderTopLeftRadius: 5, transform: [{ rotate: "24deg" }] },
});
