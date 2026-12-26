import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { type Aspect, pointsFor, type Point } from "./listening";

// Full-size 1080 × 900 artwork and interactive landmarks use the same 360 × 300
// frame. Keep the aspect ratio fixed on load, without cropping or mirroring.
// Adapted from © 2022 DBCLS TogoTV, CC BY 4.0. See docs/auscultation-anatomy.md.
const descriptions: Record<Aspect, string> = {
  front: "Brystkassen forfra med kraveben, brystben, ribben og lunger",
  back: "Brystkassen bagfra med skulderblade, rygsøjle og lunger",
  heart: "Brystkassen forfra med hjertet bag brystbenet og en stiplet linje fra midten af venstre kraveben",
};

function Plate({ aspect, active, visited = [], onSelect }: {
  aspect: Aspect; active?: string; visited?: string[]; onSelect: (point: Point) => void;
}) {
  const [failed, setFailed] = useState(false);
  const [focused, setFocused] = useState<string>();
  const back = aspect === "back";
  const points = pointsFor(aspect);
  // A missing image must never show points floating on an empty canvas.
  if (failed) return <View style={t.fallback}>
    <Text style={t.message} accessibilityLiveRegion="polite">Figuren kunne ikke indlæses. Vælg et lyttepunkt på listen.</Text>
    {points.map(point => <Pressable key={point.id} testID={"point-" + point.id} accessibilityRole="button"
      accessibilityState={{ selected: active === point.id }} onPress={() => onSelect(point)}
      style={t.entry}>
      <Text style={[t.message, point.id === active && t.chosen]}>{point.tag} · {point.label}{visited.includes(point.id) ? " · aflyttet" : ""}</Text>
    </Pressable>)}
  </View>;
  return <View style={t.map}>
    <img alt={descriptions[aspect]} src={"/auscultation/anatomy/" + aspect + ".webp"}
      width={1080} height={900} draggable={false} onError={() => setFailed(true)}
      style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", pointerEvents: "none", userSelect: "none" }} />
    <View pointerEvents="none" style={t.sides}>
      <Text style={t.side}>Patientens {back ? "venstre" : "højre"}</Text>
      <Text style={t.side}>Patientens {back ? "højre" : "venstre"}</Text>
    </View>
    {points.map(point => {
      const current = point.id === active;
      const done = visited.includes(point.id);
      return <Pressable key={point.id} testID={"point-" + point.id} accessibilityRole="button"
        accessibilityLabel={point.tag + " · " + point.label + (done ? " · aflyttet" : "")}
        accessibilityState={{ selected: current }} onPress={() => onSelect(point)}
        onFocus={() => setFocused(point.id)} onBlur={() => setFocused(undefined)}
        style={[t.hit, { left: `${100 * point.x / 360}%`, top: `${100 * point.y / 300}%` }]}>
        <View pointerEvents="none" style={[t.ring, current && t.selected, focused === point.id && t.focus]}>
          <View style={[t.point, done && t.done, current && t.active]}>
            <Text style={[t.tag, (done || current) && t.dark]}>{point.tag}</Text>
          </View>
        </View>
      </Pressable>;
    })}
  </View>;
}

export function Torso(props: React.ComponentProps<typeof Plate>) {
  // Remount the image with the new points. A slow fetch cannot leave the old
  // anterior plate visible underneath a posterior set of controls.
  return <Plate key={props.aspect} {...props} />;
}

const t = StyleSheet.create({
  map: { width: "100%", maxWidth: 430, alignSelf: "center", aspectRatio: 360 / 300, backgroundColor: "#071f2d", borderRadius: 16, overflow: "hidden" },
  sides: { position: "absolute", left: 6, right: 6, top: 4, flexDirection: "row", justifyContent: "space-between" },
  side: { color: "#effbff", backgroundColor: "rgba(4,22,32,.90)", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 7, fontSize: 12, fontWeight: "600", lineHeight: 16 },
  hit: { position: "absolute", width: 44, height: 44, marginTop: -22, marginLeft: -22, justifyContent: "center", alignItems: "center", borderRadius: 22 },
  ring: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#081621", borderColor: "#081621", borderWidth: 2, alignItems: "center", justifyContent: "center" },
  selected: { width: 42, height: 42, borderRadius: 21, borderColor: "#ffda79" },
  focus: { borderColor: "#fff" },
  point: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "#082831", borderColor: "#e5ffff", borderWidth: 2 },
  done: { backgroundColor: C.accent.focus, borderColor: "#082831" },
  active: { backgroundColor: "#ffda79", borderColor: "#081621", width: 36, height: 36, borderRadius: 18 },
  tag: { fontWeight: "800", fontSize: 16, color: C.text.primary }, dark: { color: "#081621" },
  fallback: { gap: 4 }, entry: { minHeight: 44, justifyContent: "center", paddingVertical: 5 },
  message: { color: C.text.secondary, fontSize: 15, lineHeight: 20 }, chosen: { color: "#ffda79", fontWeight: "700" },
});
