import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../../constants/theme";
import { Illustration } from "../Illustration";
import { SceneFigure } from "./SceneFigure";
import { scenes } from "./catalogue";
import type { LearningStep } from "../types";

/** Preserve the image node between steps on the same anatomical plate.
 * Timing cues always refer to regions of that plate, never the alternative. */
export function TopicFigure({ step, maxHeight, expanded, spoken, repeated }: {
  step: LearningStep; maxHeight: number; expanded: boolean; spoken?: readonly string[]; repeated: boolean;
}) {
  const [chosen, setChosen] = useState<{ id: string; sketch: boolean }>();
  const plate = step.illustration;
  const scene = scenes[step.id];
  if (!plate) return null;
  const sketch = scene && (chosen?.id === step.id ? chosen.sketch : repeated && !spoken?.length);
  const switcher = scene && <Pressable testID="switch-teaching-figure" accessibilityRole="button"
    accessibilityLabel={sketch ? "Vis original illustration" : "Vis skitse"}
    style={s.switcher} onPress={() => setChosen({ id: step.id, sketch: !sketch })}>
    <Feather name={sketch ? "image" : "layers"} color={C.accent.focus} size={18} />
    {sketch && <Text style={s.text}>Vis original</Text>}
  </Pressable>;
  // Keep the old image loaded while switching. A hidden plate is absent
  // from keyboard and accessibility navigation.
  return <View>
    {sketch && <SceneFigure key={step.id} scene={scene} maxHeight={maxHeight} />}
    {sketch && switcher}
    <View style={sketch ? s.inactive : undefined} accessibilityElementsHidden={!!sketch}
      importantForAccessibility={sketch ? "no-hide-descendants" : "auto"}>
      <Illustration id={plate.id} teachingStepId={step.id} focus={plate.focus} narrationFocus={spoken}
        caption={expanded ? undefined : plate.caption} maxHeight={maxHeight} extraTool={!sketch && switcher} />
    </View>
  </View>;
}
const s = StyleSheet.create({
  inactive: { display: "none" },
  switcher: { minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center", gap: 7, flexDirection: "row" },
  text: { fontSize: 14, fontWeight: "600", color: C.accent.focus },
});
