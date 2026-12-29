import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ColorTokens as C, Spacing, Typography } from "../../../constants/theme";
import { Chip } from "../../ui/primitives";
import type { DrugCalcTopic } from "./drugCalcContent";
import { drugTopicGroups, shortTopicNames } from "./drugCalcMenu";

type Props = {
  selected: DrugCalcTopic[];
  onChange: (selection: DrugCalcTopic[]) => void;
};

export function DrugTopicPicker({ selected, onChange }: Props) {
  return <>{drugTopicGroups.map(group => <View key={group.id} style={styles.group}>
    <Text style={styles.label}>{group.title}</Text>
    <View style={styles.chips}>
      {group.topics.map(topic => {
        const active = selected.includes(topic);
        return <Chip key={topic} label={shortTopicNames[topic]} selected={active}
          onPress={() => onChange(active ? selected.filter(id => id !== topic) : [...selected, topic])} />;
      })}
    </View>
  </View>)}</>;
}

const styles = StyleSheet.create({
  group: { gap: Spacing.xs },
  label: { color: C.text.secondary, fontSize: Typography.sizes.label, fontWeight: "600" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xs },
});
