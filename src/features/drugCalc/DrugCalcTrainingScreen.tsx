import { Feather } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { ColorTokens as C, Spacing } from "../../../constants/theme";
import { MenuGroup, PrimaryButton, Screen, SectionHeader, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import type { DrugCalcTopic } from "./drugCalcContent";
import { drugTopicGroups } from "./drugCalcMenu";
import { DrugTopicPicker } from "./DrugTopicPicker";

type Props = { onBack: () => void; onStartPractice: (topicIds: DrugCalcTopic[]) => void };

export function DrugCalcTrainingScreen({ onBack, onStartPractice }: Props) {
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 1100;
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<DrugCalcTopic[]>([]);

  return <Screen backgroundVariant="quiet" width={desktop ? "wide" : "reading"}
    contentContainerStyle={styles.content} testID="drug-calc-training-screen">
    <StatusBar style="light" />
    <ToolPageHeader compact backLabel="Tilbage til Lægemiddelregning" onBack={onBack} title="Træn beregninger" />
    <View style={[styles.groups, desktop && styles.columns]}>
      <View style={[styles.group, desktop && styles.column]}>
        <SectionHeader compact label="FRI TRÆNING" style={styles.heading} />
        <MenuGroup items={[
          { id: "mixed", title: "Start blandet træning", onPress: () => onStartPractice([]),
            leadingIcon: <Feather name="shuffle" size={19} color={C.text.disabled} /> },
          { id: "custom", title: "Vælg selv emner", onPress: () => setExpanded(true),
            leadingIcon: <Feather name="sliders" size={19} color={C.text.disabled} /> },
        ]} />
      </View>
      <View style={[styles.group, desktop && styles.column]}>
        <SectionHeader compact label="TRÆN EFTER EMNE" style={styles.heading} />
        <MenuGroup items={drugTopicGroups.map(group => ({
          id: group.id, title: group.title, description: group.description,
          onPress: () => onStartPractice(group.topics), testID: "drug-topic-" + group.id,
        }))} />
      </View>
    </View>
    <SetupDialog visible={expanded} title="Vælg selv emner" onClose={() => setExpanded(false)} testID="drug-setup-dialog"
      footer={<PrimaryButton disabled={!selected.length}
        label={"Start valgte emner" + (selected.length ? " (" + selected.length + ")" : "")}
        onPress={() => { setExpanded(false); onStartPractice(selected); }} />}>
      <DrugTopicPicker selected={selected} onChange={setSelected} />
    </SetupDialog>
  </Screen>;
}

const styles = StyleSheet.create({
  content: { paddingTop: Spacing.xs, paddingBottom: Spacing.xl, gap: Spacing.sm },
  groups: { gap: Spacing.lg },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xl },
  group: { minWidth: 0, gap: Spacing.sm },
  column: { flex: 1 },
  heading: { marginTop: 0, marginBottom: 0 },
});
