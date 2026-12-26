import React, { useEffect, useLayoutEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../constants/theme";
import { type Clip, audioPath, provenance } from "./clips";
import { listenSeconds } from "./listenThresholds";
import { createPlayer, initialPlayback } from "./playback";

export const volumeTip = "Brug gerne hovedtelefoner. Start med lav lydstyrke og skru langsomt op.";

export function useSound() {
  const [state, set] = useState(initialPlayback);
  const [controller] = useState(() => createPlayer(set));
  useLayoutEffect(() => () => controller.dispose(), [controller]);
  useEffect(() => {
    const hide = () => { if (document.hidden) controller.interrupt(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", controller.interrupt);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", controller.interrupt);
    };
  }, [controller]);
  return {
    ...state,
    play: (clip: Clip, heard = () => {}) => controller.play(audioPath(clip), heard, listenSeconds(clip)),
    stop: () => controller.stop(),
  };
}

type Player = ReturnType<typeof useSound>;
export function SoundControl({ player, clip, play, label, blind }: {
  player: Player; clip: Clip; play: () => void; label?: string; blind?: boolean;
}) {
  const { status, fraction } = player;
  const active = status === "playing" || status === "loading";
  const seconds = clip.end - clip.start;
  const text = status === "loading" ? "Henter lyd…" : status === "error" ? "Prøv igen"
    : active ? "Stop" : status === "idle" ? "Afspil" : "Afspil igen";
  return <View style={s.wrap}>
    <Pressable testID="sound-toggle" accessibilityRole="button"
      accessibilityLabel={(active ? "Stop" : text) + (label ? " · " + label : " lyd")}
      onPress={active ? player.stop : play} style={({ pressed }) => [s.play, pressed && { opacity: .8 }]}>
      <View style={s.icon}><Feather name={active ? "square" : "play"} color={C.background.base} size={19} /></View>
      <View style={s.flex}>
        <Text style={s.emphasis}>{label || text}</Text>
        <Text style={s.sub}>{label ? text + " · " : ""}{blind ? "Hjertelyd" : provenance[clip.kind]}</Text>
      </View>
      <Text style={s.duration}>{fraction === 1 ? Math.round(seconds) : Math.floor(fraction * seconds)} / {Math.round(seconds)} s</Text>
    </Pressable>
    <svg aria-hidden="true" viewBox="0 0 360 36" preserveAspectRatio="none" style={{ width:"100%", height:32 }}>
      {clip.peaks.map((height, i) => <rect key={i} x={i * 5 + 1} width={3} rx={1.5} y={18 - height / 2}
        height={height} fill={i < fraction * clip.peaks.length ? C.accent.focus : "#659aa4"} />)}
    </svg>
    {(status === "interrupted" || status === "error") && <Text accessibilityLiveRegion="polite" style={s.warning}>
      {status === "error" ? "Lyden kunne ikke afspilles. Tjek forbindelsen og prøv igen." : "Afspilningen blev afbrudt. Tryk for at lytte igen."}
    </Text>}
  </View>;
}

export function Examples({ items, labels, onIndex }: { items: Clip[]; labels?: string[]; onIndex?: (index: number) => void }) {
  const [index, setIndex] = useState(0);
  const player = useSound();
  const clip = items[index] ?? items[0];
  if (!clip) return null;
  return <View style={s.examples}>
    <SoundControl clip={clip} player={player} play={() => player.play(clip)} label={labels?.[index]} />
    {items.length > 1 && <View style={s.list}>
      {items.map((item, i) => <Pressable key={item.id} accessibilityRole="button" accessibilityState={{selected: index === i}}
        accessibilityLabel={(labels?.[i] ?? "Klip " + (i + 1)) + " · " + provenance[item.kind]}
        onPress={() => { setIndex(i); onIndex?.(i); player.play(item); }} style={[s.choice, index === i && s.selected]}>
        <Text style={s.sub}>{labels?.[i] ?? "Klip " + (i + 1)}</Text>
      </Pressable>)}
    </View>}
  </View>;
}

const s = StyleSheet.create({
  examples: { gap: 5 }, wrap: { paddingHorizontal: 14, paddingVertical: 9, backgroundColor: C.surface.tool, borderRadius: 16, gap: 6 },
  play: { flexDirection: "row", alignItems: "center", minHeight: 48, gap: 11 },
  flex: { flex: 1, minWidth: 0 }, list: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: C.accent.focus },
  emphasis: { fontSize: 16, fontWeight: "700", color: C.text.primary },
  duration: { color: C.text.secondary, fontSize: 13, fontVariant: ["tabular-nums"] },
  sub: { color: C.text.secondary, fontSize: 13, lineHeight: 18 }, warning: { color: "#ffd699", fontSize: 15, lineHeight: 21 },
  choice: { minHeight: 44, minWidth: 50, paddingHorizontal: 8, justifyContent: "center", alignItems: "center", borderRadius: 10, borderWidth: 1, borderColor: C.border.default },
  selected: { backgroundColor: C.accent.selected, borderColor: C.accent.focus },
});
