import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../constants/theme";
import { mechanisms } from "./mechanismModels";
import { MechanismExplorer } from "./MechanismExplorer";
import { SceneFigure } from "./visuals/SceneFigure";
import type { Scene } from "./visuals/types";
import type { TeachingDiagramData } from "./types";

type Icon = React.ComponentProps<typeof Feather>["name"];
function concept(label: string): Icon | undefined {
  if (/blød|blod|væske|urin|vand/i.test(label)) return "droplet";
  if (/puls|rytme|EKG|pression|frekvens|spO₂/i.test(label)) return "activity";
  if (/luft|ventilation|åndedræt|respiration/i.test(label)) return "wind";
  if (/temperatur|kulde|varme|feber/i.test(label)) return "thermometer";
  if (/tid|varighed|forløb|debut|minut/i.test(label)) return "clock";
  if (/risiko|fare|advar|akut/i.test(label)) return "alert-triangle";
  if (/observer|iagttag|synlig|udseende|kig/i.test(label)) return "eye";
  if (/overlever|samtale|spørg|besked|fortæl/i.test(label)) return "message-circle";
  if (/notér|journal|dokument|registr/i.test(label)) return "clipboard";
  return undefined;
}

/** All branches stay visible when following a narrated comparison or sequence. */
export function TeachingDiagram({ diagram, scene, expandedView, smallFigure, spoken, narratedLayout = false }: {
  diagram: TeachingDiagramData; scene?: Scene; expandedView?: boolean; smallFigure?: boolean; spoken?: readonly string[]; narratedLayout?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [marked, mark] = useState<number>();
  const { width, height, fontScale } = useWindowDimensions();
  const sequence = diagram.kind === "sequence";
  const preview = !expandedView && !narratedLayout && !spoken && (smallFigure || height < 770 || width < 360);
  const paired = !sequence && diagram.items.length === 2 && width / fontScale >= 375 &&
    diagram.items.every(i => i.label.length <= 18 && i.detail.length < 82);
  return <View style={s.wrap} testID="learning-diagram">
    {!diagram.mechanism && <View style={s.heading}>
      <Text style={s.title}>{diagram.title}</Text>
      {scene && preview && <SceneFigure scene={scene} spoken={spoken} maxHeight={48} preview />}
    </View>}
    {scene && !preview && <SceneFigure scene={scene} spoken={spoken} maxHeight={expandedView ? 200 : width > 900 ? 155 : 125} />}
    {diagram.mechanism && <MechanismExplorer key={diagram.mechanism} id={diagram.mechanism} spoken={spoken} compactDetails={narratedLayout} expanded={expanded} onToggle={() => setExpanded(value => !value)} />}
    {(!diagram.mechanism || expanded) && <>
      {diagram.mechanism && <Text style={s.caption}>{mechanisms[diagram.mechanism].note}</Text>}
      <View style={[s.items, paired && s.pair]}>
        {diagram.items.map((item, index) => {
          const selected = marked === index;
          const talking = spoken?.includes("item:" + index);
          const icon = !sequence && concept(item.label);
          return <Pressable key={item.label} style={[s.row, paired && s.tile, selected && s.selected, talking && s.narrated]}
            accessibilityRole="button" accessibilityLabel={item.label + ". " + item.detail}
            accessibilityHint="Fremhæv eller fjern markering" accessibilityState={{ selected }}
            onPress={() => mark(selected ? undefined : index)}>
            <View testID={talking ? "spoken-diagram-item" : undefined} style={[s.marker, talking && s.spoken]}>
              {icon ? <Feather name={icon} color={talking ? "#102631" : "#B5F1E8"} size={17} /> :
                <Text style={[s.number, talking && s.dark]}>{sequence ? index + 1 : String.fromCharCode(65 + index)}</Text>}
            </View>
            <View style={!paired && s.copy}>
              <Text style={[s.label, selected && s.emphasis]}>{item.label}</Text>
              <Text style={s.detail}>{item.detail}</Text>
            </View>
            {sequence && index < diagram.items.length - 1 && <View style={s.link}>
              <Feather name="arrow-down" color={C.accent.focus} size={16} />
            </View>}
          </Pressable>;
        })}
      </View>
      {diagram.caption && <Text style={s.caption}>{diagram.caption}</Text>}
    </>}
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 8, maxWidth: 620, width: "100%", alignSelf: "center" },
  heading: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { flex: 1, color: C.accent.focus, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  items: { gap: 6 }, pair: { flexDirection: "row", gap: 8 },
  row: { flexDirection: "row", minHeight: 46, gap: 9, paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10, borderWidth: 1.5, borderColor: "#2B4856", backgroundColor: "#122B38" },
  tile: { flex: 1, minWidth: 0, flexDirection: "column", gap: 6, paddingVertical: 9 },
  marker: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#214954", alignItems: "center", justifyContent: "center" },
  link: { position: "absolute", bottom: -12, left: 14, backgroundColor: "#102632", borderRadius: 8 },
  number: { color: "#BCF0E5", fontSize: 14, fontWeight: "700" }, copy: { flex: 1, minWidth: 0 },
  narrated: { borderColor: "#FFD260", backgroundColor: "#24383E" },
  spoken: { backgroundColor: "#FFD260", borderWidth: 2, borderColor: "#FFFFFF" },
  dark: { color: "#102631" },
  selected: { borderColor: "#FFD581", backgroundColor: "#223B45" },
  label: { color: "#E2EDF0", fontSize: 15, lineHeight: 20, fontWeight: "600" },
  emphasis: { textDecorationLine: "underline", color: "#FFE7B7" },
  detail: { color: "#C1D4DF", fontSize: 14, lineHeight: 20 },
  caption: { color: "#A4BBC8", fontSize: 12, lineHeight: 18 },
});
