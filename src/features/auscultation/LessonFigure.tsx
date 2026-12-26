import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";

// Schematic timing only. These shapes are neither recorded waveforms nor
// extracted timings. Position in the breath/cardiac cycle is the teaching cue.
const gold = "#FFD481";

function ContactGraphic() {
  // Longitudinal section through one intercostal space. The diaphragm
  // rests on bare skin. Neither the spacing nor the depth is to scale.
  return <View style={s.figure}>
    <svg viewBox="0 0 360 194" width="100%" role="img"
      aria-label="Tværsnit af brystvæggen. Membranen ligger fladt på huden over mellemrummet mellem to ribben."
      style={{ display: "block", borderRadius: 14, background: "#092634" }}>
      <defs>
        <linearGradient id="aus-steel">
          <stop stopColor="#5c7485"/><stop offset=".18" stopColor="#edf8ff"/><stop offset=".3" stopColor="#b2c7d7"/>
          <stop offset=".65" stopColor="#536878"/><stop offset=".9" stopColor="#cbdde8"/><stop offset="1" stopColor="#688392"/>
        </linearGradient>
        <linearGradient id="aus-skin" x2="0" y2="100%">
          <stop stopColor="#dd8976"/><stop offset=".36" stopColor="#f4b790"/><stop offset="1" stopColor="#bd7868"/>
        </linearGradient>
        <linearGradient id="aus-muscle" x2="0" y2="100%">
          <stop stopColor="#ad5458"/><stop offset=".48" stopColor="#9b404b"/><stop offset="1" stopColor="#642938"/>
        </linearGradient>
        <linearGradient id="aus-lung" x2="0" y2="100%">
          <stop stopColor="#277d85"/><stop offset="1" stopColor="#10455a"/>
        </linearGradient>
        <radialGradient id="aus-bone" cx=".35" cy=".2" r=".9">
          <stop stopColor="#fffce6"/><stop offset=".7" stopColor="#f3deb6"/><stop offset="1" stopColor="#bc886d"/>
        </radialGradient>
        <pattern id="aus-fibres" width="7" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
          <path d="M1 0v14" stroke="#ffc2a3" strokeWidth="1.5" opacity=".24"/>
        </pattern>
        <pattern id="aus-trabeculae" width="9" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 4 4 1 9 4 5 7ZM4 1V0" fill="#c69372" stroke="#f4d8ac" strokeWidth="1.5"/>
        </pattern>
      </defs>
      <path d="M0 69Q86 53 131 69H229Q288 54 360 69V111H0Z" fill="url(#aus-skin)" stroke="#ffd3b3" strokeWidth="3"/>
      <path d="M0 85Q70 71 142 86T360 85V151H0Z" fill="url(#aus-muscle)"/>
      <path d="M0 85Q70 71 142 86T360 85V151H0Z" fill="url(#aus-fibres)"/>
      <path d="M0 148Q63 135 135 146T263 145Q318 139 360 148V194H0Z" fill="url(#aus-lung)" stroke="#bce7e1" strokeWidth="3"/>
      <path d="M0 153Q63 140 135 151T263 150Q318 144 360 153" fill="none" stroke="#89c9ce" strokeWidth="2"/>
      {[95,265].map((x,i) => <g key={x} transform={`translate(${x} 113) rotate(${i ? 10 : -10})`}>
        <ellipse rx="39" ry="25" fill="#55232c" opacity=".55" cy="3"/>
        <ellipse rx="37" ry="24" fill="url(#aus-bone)" stroke="#ffe8be" strokeWidth="1.5"/>
        <ellipse rx="30" ry="17" fill="url(#aus-trabeculae)" opacity=".8"/>
      </g>)}
      <path d="M180 73V144" stroke="#ffd481" strokeWidth="2" strokeDasharray="4 4"/>
      <path d="M181 33C180 2 242 26 250 -9" fill="none" stroke="#146269" strokeWidth="15"/>
      <path d="M179 33C178 2 240 26 248 -9" fill="none" stroke="#4db8b5" strokeWidth="3"/>
      <rect x="169" y="26" width="22" height="20" rx="3" fill="url(#aus-steel)"/>
      <path d="M126 59Q128 44 168 39H192Q232 44 234 59Z" fill="url(#aus-steel)" stroke="#d7f0ff"/>
      <rect x="120" y="56" width="120" height="10" rx="5" fill="#123545" stroke="#b4d2de"/>
      <path stroke="#ffd481" strokeWidth="4" strokeLinecap="round" d="M125 67H235"/>
      <g fontSize="16" fontWeight="600" fontFamily="system-ui, sans-serif" fill="#f3fbff">
        <text x="13" y="38">Hud</text>
        <path d="M31 44V62" stroke="white" strokeWidth="1.5"/>
        <text x="348" y="38" textAnchor="end" fill="#ffd481">Membran</text>
        <path d="M281 44H260L235 67" stroke="#ffd481" strokeWidth="1.5" fill="none"/>
        <text x="180" y="181" textAnchor="middle">Lunge</text>
        {[95,265].map(x => <text key={x} x={x} y="119" textAnchor="middle" fill="#2f201e"
          stroke="#ffe5c7" strokeWidth="3" paintOrder="stroke">Ribben</text>)}
      </g>
    </svg>
    <Text style={s.note}>Tværsnit · Placér membranen mellem to ribben.</Text>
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
