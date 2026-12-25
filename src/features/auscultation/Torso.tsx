import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";

import { type Aspect, pointsFor, type Point } from "./listening";

// All coordinates, including the keyboard/touch targets, share the same 360×290
// grid. Right/left always refer to the patient. Drawn for this course.
function Anatomy({ aspect }: { aspect: Aspect }) {
  const back = aspect === "back";
  const cardiac = aspect === "heart";
  return <svg viewBox="0 0 360 290" aria-hidden="true" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="tissue" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#285363" /><stop offset="1" stopColor="#112e3b" />
      </linearGradient>
      <linearGradient id="lung-tint" x1="0" x2=".8" y1="0" y2="1">
        <stop stopColor="#479aaa" /><stop offset="1" stopColor="#226272" />
      </linearGradient>
    </defs>
    <path d="M214 0 L217 23 Q223 37 279 45 Q336 49 343 95 L354 248 L313 256 L302 163 Q308 206 290 258 L291 290 H69 L70 258 Q52 206 58 163 L47 256 L6 248 L17 95 Q24 49 81 45 Q137 37 143 23 L146 0"
      fill="url(#tissue)" stroke="#82b3bf" strokeWidth="1.7" />
    {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? "translate(360 0) scale(-1 1)" : undefined}>
      <path d="M56 115 Q68 130 58 168 M60 159 Q42 135 41 110" stroke="#71939e" fill="none" strokeWidth="1.4"/>
      <path d={back
        ? "M166 78 Q159 39 134 54 C88 65 67 146 77 236 Q83 261 137 242 Q171 233 166 188 Z"
        : "M169 102 C166 39 134 41 109 68 Q69 103 72 199 Q72 234 95 221 Q128 204 155 209 C179 207 174 163 169 102Z"}
        fill="url(#lung-tint)" stroke="#86d5db" strokeWidth="1.5" opacity={cardiac ? .46 : .88}/>
      {!back && <path d="M166 63 C138 66 113 37 72 55" stroke="#b3d3d9" strokeWidth="7" strokeLinecap="round" fill="none"/>}
      {Array.from({length: back ? 9 : 7}, (_, i) => {
        const y = 69 + 26 * i;
        const x = Math.max(70, 107 - i * 13);
        return <path key={i} d={back ? `M173 ${y - 10} C127 ${y - 28},${x} ${y - 17},${x} ${y + 15}`
          : `M171 ${y} C140 ${y + 14},${x + 5} ${y - 20},${x} ${y - 11}`}
          fill="none" stroke="#c6e4e6" strokeWidth={cardiac ? 5 : 4} opacity={cardiac ? .54 : .25} strokeLinecap="round"/>;
      })}
      {back && <path d="M61 79 Q92 63 121 79 L113 175 Q105 181 94 156 L72 113 Z M67 92 L116 108"
        stroke="#96b9c3" strokeWidth="2" fill="#395868" opacity=".8"/>}
    </g>)}
    {back ? <g>{Array.from({length: 17}, (_, i) => <rect key={i} x="172" y={26 + i * 14} width="16" height="12" rx="4" fill="#88aebd" opacity=".72"/>)}</g>
      : <>
        <path d="M171 57 H189 L193 79 L188 194 L180 213 L172 194 L167 79Z" fill="#85aebb" stroke="#cae2e8" strokeWidth="1"/>
        <path d="M180 63 Q171 33 154 16 M180 63 Q189 33 206 16" stroke="#74a3ae" fill="none" strokeWidth="2"/>
      </>}
    {cardiac && <g>
      <path d="M179 136 C149 124 142 184 197 193 Q225 199 259 210 C272 185 247 128 217 135 L226 111 L211 104 L202 119 C205 67 161 83 171 118 L180 136Z" fill="#b85e69" stroke="#ffafb0" strokeWidth="2" opacity=".78"/>
      <path d="M226 112 Q180 144 205 194 M201 144 L233 161 L254 192 M265 60 V219" fill="none" stroke="#ffd1bb" strokeWidth="2" strokeDasharray="4 5"/>
    </g>}
    <g fill="#c6e6ec" textAnchor="middle" fontSize="16" fontWeight="600">
      <text x="60" y="29">{back ? "V" : "H"}</text><text x="300" y="29">{back ? "H" : "V"}</text>
    </g>
  </svg>;
}

export function Torso({ aspect, active, visited = [], onSelect }: {
  aspect: Aspect; active?: string; visited?: string[]; onSelect: (point: Point) => void;
}) {
  return <View style={t.map}>
    <Anatomy aspect={aspect} />
    {pointsFor(aspect).map(point => {
      const current = point.id === active;
      const done = visited.includes(point.id);
      return <Pressable key={point.id} testID={"point-" + point.id} accessibilityRole="button"
        accessibilityLabel={point.tag + " · " + point.label + (done ? " · aflyttet" : "")}
        accessibilityState={{ selected:current }} onPress={() => onSelect(point)}
        style={[t.hit, { left: `${point.x / 3.6}%`, top: `${point.y / 2.9}%` }]}>
        <View style={[t.point, done && t.done, current && t.active]}>
          <Text style={[t.tag, (done || current) && t.dark]}>{point.tag}</Text>
        </View>
      </Pressable>;
    })}
  </View>;
}

const t = StyleSheet.create({
  map: { width: "100%", maxWidth: 430, alignSelf: "center", aspectRatio: 360 / 290, backgroundColor:"#0b2632", borderRadius:18, overflow: "hidden" },
  hit: { position: "absolute", width: 44, height: 44, marginTop: -22, marginLeft: -22, justifyContent: "center", alignItems: "center" },
  point: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "#0a3445", borderColor: "#e5ffff", borderWidth: 2.5 },
  done: { backgroundColor: C.accent.focus, borderColor: "#082831" },
  active: { backgroundColor: "#ffda79", borderColor: "#081621", width: 41, height: 41, borderRadius: 21, borderWidth: 3 },
  tag: { fontWeight: "800", fontSize: 16, color: C.text.primary }, dark: { color: "#081621" },
});
