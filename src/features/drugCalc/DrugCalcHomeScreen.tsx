import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ColorTokens, Spacing, Typography } from "../../../constants/theme";
import { Chip, MenuGroup, PrimaryButton, Screen, SectionHeader, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { drugTopicGroups, shortTopicNames } from "./drugCalcMenu";
import type { DrugCalcTopic } from "./drugCalcContent";

type Props = { headingFont: number; subtitleFont: number; buttonFont: number; onBackHome: () => void; onStartPractice: (topicIds: string[]) => void; onOpenTheory?: () => void };

export default function DrugCalcHomeScreen({ onBackHome, onStartPractice, onOpenTheory }: Props) {
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 1100;
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<DrugCalcTopic[]>([]);
  const toggle = (id: DrugCalcTopic) => setSelected(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const mixedTraining = <PrimaryButton label="Start blandet træning" onPress={() => onStartPractice([])} />;
  const topics = <MenuGroup items={drugTopicGroups.map(group => ({ id: group.id, title: group.title, description: group.description, onPress: () => onStartPractice(group.topics), testID: "drug-topic-" + group.id }))} />;
  const customTraining = <MenuGroup items={[{ id: "custom", title: "Vælg selv emner", onPress: () => setExpanded(true) }]} />;
  const theory = onOpenTheory ? <>
    <SectionHeader compact label="TEORI" />
    <MenuGroup items={[{ id: "theory", title: "Formler og eksempler", onPress: onOpenTheory }]} />
  </> : null;

  return <Screen backgroundVariant="quiet" width={desktop ? "wide" : "reading"} contentContainerStyle={styles.content} testID="drug-calc-home-screen">
    <StatusBar style="light" />
    <ToolPageHeader compact backLabel="Tilbage til forsiden" onBack={onBackHome} title="Lægemiddelregning" />
    {desktop ? <View style={styles.landingColumns}>
      <View style={styles.landingColumn}>
        <SectionHeader compact label="START TRÆNING" />
        {mixedTraining}
        {customTraining}
        {theory}
      </View>
      <View style={styles.landingColumn}>
        <SectionHeader compact label="TRÆN EFTER EMNE" />
        {topics}
      </View>
    </View> : <>
      {mixedTraining}
      <SectionHeader compact label="TRÆN EFTER EMNE" />
      {topics}
      {customTraining}
    </>}
    <SetupDialog visible={expanded} title="Vælg selv emner" onClose={() => setExpanded(false)} testID="drug-setup-dialog" footer={<PrimaryButton disabled={!selected.length} label={"Start valgte emner" + (selected.length ? " (" + selected.length + ")" : "")} onPress={() => { setExpanded(false); onStartPractice(selected); }} />}>
      <View style={styles.picker}>{drugTopicGroups.map(group => <View key={group.id} style={styles.pickGroup}>
        <Text style={styles.groupLabel}>{group.title}</Text>
        <View style={styles.chips}>{group.topics.map(topic => <Chip key={topic} label={shortTopicNames[topic]} selected={selected.includes(topic)} onPress={() => toggle(topic)} />)}</View>
      </View>)}</View>
    </SetupDialog>
    {!desktop && theory}
  </Screen>;
}

const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.xl, gap: Spacing.sm },
  landingColumns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.lg },
  landingColumn: { flex: 1, minWidth: 0, gap: Spacing.sm },
  picker: { gap: Spacing.sm },
  pickGroup: { gap: Spacing.xs },
  groupLabel: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.label, fontWeight: "600" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xs },
});
