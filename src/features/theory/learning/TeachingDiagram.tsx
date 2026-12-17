import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../../../constants/theme";
import { mechanisms } from "./mechanismModels";
import { MechanismExplorer } from "./MechanismExplorer";
import type { TeachingDiagramData } from "./types";

/** Original explanatory diagrams. Text stays selectable, scalable and available to screen readers. */
export function TeachingDiagram({ diagram }: { diagram: TeachingDiagramData }) {
  const [expanded, setExpanded] = useState(false);
  const sequence = diagram.kind === "sequence";
  return <View style={s.wrap} testID="learning-diagram">
    {!diagram.mechanism && <Text style={s.title}>{diagram.title}</Text>}
    {diagram.mechanism && <MechanismExplorer key={diagram.mechanism} id={diagram.mechanism} expanded={expanded} onToggle={() => setExpanded(value => !value)} />}
    {(!diagram.mechanism || expanded) && <>
    {diagram.mechanism && <Text style={s.caption}>{mechanisms[diagram.mechanism].note}</Text>}
    <View style={s.items}>
      {diagram.items.map((item, index) => <View key={item.label} style={s.row}>
        {sequence && <View style={s.rail}>
          {index < diagram.items.length - 1 && <View style={s.line} />}
          <View style={s.marker}><Text style={s.number}>{index + 1}</Text></View>
        </View>}
        <View style={[s.copy, !sequence && s.comparison]}>
          <Text style={s.label}>{item.label}</Text><Text style={s.detail}>{item.detail}</Text>
        </View>
      </View>)}
    </View>
    {diagram.caption && <Text style={s.caption}>{diagram.caption}</Text>}
    </>}
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 10, maxWidth: 620, width: "100%", alignSelf: "center" },
  title: { color: C.accent.focus, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  items: { gap: 0 }, row: { flexDirection: "row", minHeight: 50, gap: 12 },
  rail: { width: 28, alignItems: "center" }, line: { position: "absolute", width: 2, top: 24, bottom: -6, backgroundColor: "#416773" },
  marker: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#21454F", alignItems: "center", justifyContent: "center" },
  number: { color: "#BCF0E5", fontSize: 13, fontWeight: "600" }, copy: { flex: 1, minWidth: 0, paddingBottom: 10, gap: 2 },
  comparison: { borderLeftWidth: 2, borderColor: "#416773", paddingLeft: 12 },
  label: { color: "#E2EDF0", fontSize: 15, lineHeight: 21, fontWeight: "600" },
  detail: { color: "#B9CCD5", fontSize: 14, lineHeight: 20 },
  caption: { color: "#A4BBC8", fontSize: 12, lineHeight: 18 },
});
