import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";

// Schematic timing only. These shapes are neither recorded waveforms nor
// extracted timings. Position in the breath/cardiac cycle is the teaching cue.
const gold = "#FFD481";

function ContactGraphic() {
  return <View style={s.figure} accessible accessibilityRole="image"
    accessibilityLabel="Tværsnit af brystvæggen. Membranen ligger fladt på huden over mellemrummet mellem to ribben.">
    <View style={s.wall}>
      <View style={s.stem} />
      <View style={s.head} />
      <View style={s.membrane} />
      <View style={s.skin}><Text style={s.annotation}>Hud</Text></View>
      <View style={s.ribs}>
        <Text style={[s.annotation, s.rib]}>Ribben</Text>
        <View style={s.guide} />
        <Text style={[s.annotation, s.rib]}>Ribben</Text>
      </View>
      <Text style={s.lung}>Lunge</Text>
    </View>
    <Text style={s.note}>Tværsnit · Membranen er markeret med gult</Text>
  </View>;
}

const breath = {
  "aus-normal": { label: "Blød lyd ved indånding og først i udåndingen", emphasis: "both" },
  "aus-wheeze": { label: "Eksempel på en pibelyd under udånding", emphasis: "out" },
  "aus-stridor": { label: "Eksempel på stridor under indånding", emphasis: "in" },
  "aus-crackles": { label: "Korte, adskilte knæk ved indånding", emphasis: "ticks" },
  "aus-fine": { label: "Fine knæk sidst i indåndingen", emphasis: "fine" },
  "aus-coarse": { label: "Grovere knæk spredt i indåndingen", emphasis: "coarse" },
};
type Breath = (typeof breath)[keyof typeof breath];
function BreathGraphic({ example }: { example: Breath }) {
  const phase = example.emphasis;
  const ticks = phase === "fine" ? [68, 74, 82, 86, 93] : [15, 32, 54, 72, 81];
  return <View style={s.figure} accessible accessibilityRole="image" accessibilityLabel={"Skitse. " + example.label}>
    <View style={s.row}>
      {["Indånding", "Udånding"].map((label, index) => {
        const first = index === 0;
        const tone = phase === (first ? "in" : "out");
        return <View style={s.phase} key={label}>
          <Text style={s.label}>{label}</Text>
          <View style={s.track}>
            {phase === "both" ? <Envelope shape={first ? "riseFall" : "fade"} length={first ? 100 : 52} />
              : tone ? <View style={s.tone} />
              : first && phase !== "out" && ticks.map((x, i) => <View key={i} style={[s.tick,
                { left: `${x}%`, height: i % 2 ? 19 : 25, width: phase === "coarse" ? 7 : phase === "fine" ? 2 : 4 }]} />)}
          </View>
        </View>;
      })}
    </View>
    <Text style={s.note}>Skitse · {example.label}</Text>
  </View>;
}

type Shape = "riseFall" | "fade" | "even";
function Envelope({ shape, length = 100 }: { shape: Shape; length?: number }) {
  return <View style={[s.envelope, { width: `${length}%` }]}>
    {Array.from({ length: 19 }, (_, i) => {
      const t = i / 18;
      const amplitude = shape === "riseFall" ? 1 - Math.abs(2 * t - 1) : shape === "fade" ? 1 - t : 0.8;
      return <View key={i} style={[s.bar, { height: 4 + amplitude * 25 }]} />;
    })}
  </View>;
}

const beat = {
  "aus-tones": { label: "S1 til S2 er systole. S2 til næste S1 er diastole." },
  "aus-extra": { label: "Ekstra hjertelyde i diastolen" },
  "aus-stenosis": { label: "Tiltagende og aftagende lyd i systolen", systole: "riseFall" },
  "aus-mitral": { label: "Mislyd gennem hele systolen", systole: "even" },
  "aus-aortic": { label: "Aftagende lyd tidligt i diastolen", diastole: "fade" },
} satisfies Record<string, { label: string; systole?: Shape; diastole?: Shape }>;
function BeatGraphic({ id, tone }: { id: keyof typeof beat; tone: string }) {
  const example = beat[id];
  const extra = id === "aus-extra";
  const caption = extra ? tone === "S3" ? "S3 kort efter S2" : "S4 kort før næste S1" : example.label;
  return <View style={s.figure}>
    <View accessible accessibilityRole="image" accessibilityLabel={"Skitse af hjerteslaget. " + caption}>
      <View style={s.beat}>
        <Text style={s.sound}>S1</Text>
        <View style={s.phase}>
          <Text style={s.label}>Systole</Text>
          <View style={s.track}>{"systole" in example && <Envelope shape={example.systole} />}</View>
        </View>
        <Text style={s.sound}>S2</Text>
        <View style={[s.phase, { flex: 1.4 }]}>
          <Text style={s.label}>Diastole</Text>
          <View style={[s.track, { alignItems: tone === "S3" ? "flex-start" : "flex-end" }]}>
            {extra && <Text style={[s.sound, s.extra]}>{tone}</Text>}
            {"diastole" in example && <Envelope shape={example.diastole} length={70} />}
          </View>
        </View>
        <Text style={s.sound}>S1</Text>
      </View>
      <Text style={s.note}>Skitse · {caption}</Text>
    </View>

  </View>;
}

const readings = [
  ["Tidspunkt", "Ved ankomst", "5 min. senere"],
  ["RF pr. min.", "24", "31"],
  ["SpO₂ på luft", "94 %", "89 %"],
  ["Puls pr. min.", "100", "116"],
];
export function LessonFigure({ stepId, tone = "S3" }: { stepId: string; tone?: string }) {
  if (stepId === "aus-contact") return <ContactGraphic />;
  if (Object.hasOwn(breath, stepId)) return <BreathGraphic example={breath[stepId as keyof typeof breath]} />;
  if (Object.hasOwn(beat, stepId)) return <BeatGraphic tone={tone} id={stepId as keyof typeof beat} />;
  if (stepId !== "aus-patient") return null;
  return <View style={s.figure}>
    <Text style={s.note}>Fiktivt forløb · Før ilttilførsel</Text>
    {readings.map(([label, first, last], i) => <View key={label} style={s.readings} accessible
      accessibilityLabel={i ? `${label}. Ved ankomst ${first}. Fem minutter senere ${last}.` : "Tidspunkter for målingerne"}>
      <Text style={s.cell}>{label}</Text>
      <Text style={[s.cell, s.value]}>{first}</Text>
      <Text style={[s.cell, s.value, i > 0 && s.last]}>{last}</Text>
    </View>)}
  </View>;
}

const s = StyleSheet.create({
  figure: { width: "100%", maxWidth: 450, alignSelf: "center", gap: 6, paddingVertical: 6 },
  wall: { alignItems: "center" },
  stem: { width: 14, height: 20, backgroundColor: "#2B7582", borderColor: "#B7DCE2", borderWidth: 2 },
  head: { width: "33%", height: 20, backgroundColor: "#385970", borderColor: "#B7DCE2", borderWidth: 2,
    borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  membrane: { width: "38%", height: 5, backgroundColor: gold, borderRadius: 4 },
  skin: { backgroundColor: "#D59883", width: "100%", paddingLeft: 12, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  annotation: { color: "#142431", fontSize: 13, lineHeight: 20, fontWeight: "600" },
  ribs: { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: "5%", paddingVertical: 6, backgroundColor: "#854D53" },
  rib: { width: "27%", borderRadius: 18, overflow: "hidden", backgroundColor: "#F7E3C9", paddingVertical: 5, textAlign: "center" },
  guide: { height: 30, width: 2, backgroundColor: gold },
  lung: { backgroundColor: "#1C5764", color: C.text.primary, width: "100%", textAlign: "center", borderTopWidth: 2,
    borderColor: "#A6E5DF", fontSize: 13, lineHeight: 27, borderBottomLeftRadius: 9, borderBottomRightRadius: 9 },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  phase: { flex: 1, minWidth: 0, gap: 3 },
  label: { fontSize: 14, lineHeight: 20, color: C.text.secondary, textAlign: "center", fontWeight: "600" },
  track: { height: 40, backgroundColor: C.surface.accent, justifyContent: "center", borderRadius: 5 },
  tone: { height: 6, width: "82%", backgroundColor: gold, borderRadius: 3, alignSelf: "center" },
  tick: { position: "absolute", backgroundColor: gold, borderRadius: 2 },
  envelope: { flexDirection: "row", alignItems: "center", gap: 1, paddingHorizontal: 2 },
  bar: { flex: 1, backgroundColor: gold, borderRadius: 3 },
  beat: { flexDirection: "row", alignItems: "flex-end", gap: 3, paddingBottom: 6 },
  sound: { color: C.accent.focus, minWidth: 23, lineHeight: 40, textAlign: "center", fontSize: 15, fontWeight: "700" },
  extra: { color: C.background.base, backgroundColor: gold, marginHorizontal: "10%", borderRadius: 4, paddingHorizontal: 4, lineHeight: 28 },
  note: { color: "#B7CCD8", fontSize: 13, lineHeight: 19 },
  readings: { flexDirection: "row", borderBottomColor: C.border.divider, borderBottomWidth: 1, paddingVertical: 4, gap: 5 },
  cell: { flex: 1, fontSize: 14, lineHeight: 22, color: C.text.secondary, fontVariant: ["tabular-nums"] },
  value: { textAlign: "right" },
  last: { color: gold, fontWeight: "700" },
});
