import React, { useState } from "react";
import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";
import { type Clip, provenance } from "./clips";
import { type Finding, findings } from "./findings";
import { useSound } from "./SoundPlayer";
import { s } from "./styles";

const shortNames: Partial<Record<Finding,string>> = {
  s1s2: "S1 og S2", s3: "Tredje hjertetone · S3", s4: "Fjerde hjertetone · S4", wheeze: "Pibelyde",
};

// One controller for A and B. Replacing the pair also disposes the old
// element, including pending loads and late timeupdate events.
export function Comparison({ original, finding, other, feedback }: {
  original: Clip; finding: Finding; other: Clip; feedback?: "correct" | "incorrect";
}) {
  const player = useSound();
  const [selected, setSelected] = useState<string>();
  const wide = useWindowDimensions().width >= 1024 && !!feedback;
  function row(clip: Clip, key: Finding, first: boolean) {
    const active = selected === clip.id && (player.status === "playing" || player.status === "loading");
    const title = shortNames[key] ?? findings[key].title;
    const tag = first ? (feedback ? "Facit" : "Lyd A") : feedback === "incorrect" ? "Dit svar" : feedback ? "Sammenlign" : "Lyd B";
    const intro = key === "rub" || key === "diastolic" || key === "stridor" ? " · Kun eksempel" : "";
    const status = active && player.status === "loading" ? "Henter lyd…" : provenance[clip.kind];
    return <View style={[s.group, wide && s.column]}>
      <Pressable testID={first ? "compare-a" : "compare-b"} accessibilityRole="button"
        accessibilityLabel={[(active ? "Stop" : "Afspil"), tag, title, provenance[clip.kind] + intro].join(" · ")}
        onPress={() => {
          if (active) return player.stop();
          setSelected(clip.id);
          player.play(clip);
        }} style={({ pressed }) => [styles.track, active && styles.active, pressed && styles.pressed]}>
        <View style={styles.row}>
          <View style={[styles.icon, !first && styles.alt]}>
            <Feather name={active ? "square" : "play"} color={C.background.base} size={17} />
          </View>
          <View style={s.flex}>
            <Text style={styles.source}>{tag} · {status}{intro}</Text>
            <Text style={s.strong}>{title}</Text>
          </View>
        </View>
        <View style={styles.timeline}>
          <View style={[styles.time, !first && styles.alt, { width: `${selected === clip.id ? player.fraction * 100 : 0}%` }]}/>
        </View>
      </Pressable>
      <Text style={s.detail}>{!feedback && clip.cue && key !== "stridor" && key !== "mixed" ? clip.cue : findings[key].sound}</Text>
    </View>;
  }
  return <View style={s.stack}>
    <View style={[s.stack, wide && s.columns]}>
      {row(original, finding, true)}
      {row(other, other.finding, false)}
    </View>
    {(player.status === "error" || player.status === "interrupted") &&
      <Text style={s.warning} accessibilityLiveRegion="polite">
        {player.status === "error" ? "Lyden kunne ikke hentes. Tryk for at prøve igen." : "Afspilningen blev afbrudt. Tryk for at lytte igen."}
      </Text>}
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, paddingHorizontal: 12, minHeight: 62 },
  track: { borderWidth: 1, borderColor: C.border.default, backgroundColor: C.surface.tool, borderRadius: 13, overflow: "hidden" },
  active: { borderColor: C.accent.focus }, pressed: { opacity: .8 },
  icon: { width: 36, height: 36, backgroundColor: C.accent.focus, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  timeline: { height: 3, backgroundColor: "#2b4751" }, time: { height: "100%", backgroundColor: C.accent.focus },
  alt: { backgroundColor: "#b1cff9" }, source: { color: "#bad3db", fontSize: 13, lineHeight: 18 },
});
