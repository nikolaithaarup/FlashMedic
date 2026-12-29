import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import {
  Borders,
  ColorTokens,
  Radii,
  Spacing,
  Typography,
} from "../../../constants/theme";
import {
  Accordion,
  Card,
  MenuGroup,
  Screen,
  SetupDialog,
  ToolPageHeader,
} from "../../ui/primitives";
import { QuietAction, TrainingFooter } from "../../ui/TrainingControls";
import {
  COMMON_PITFALLS,
  DRUG_TOPICS,
  THEORY,
  type DrugCalcTopic,
  type WorkedExample,
} from "./drugCalcContent";

type Props = {
  headingFont: number;
  subtitleFont: number;
  buttonFont: number;
  onBack: () => void;
};

function BulletText({ children }: { children: string }) {
  return (
    <View style={styles.bulletRow}>
      <View style={styles.bullet} />
      <Text style={styles.bodyText}>{children}</Text>
    </View>
  );
}

function WorkedExampleCard({ example }: { example: WorkedExample }) {
  const steps = example.calculation.at(-1) === example.finalAnswer
    ? example.calculation.slice(0, -1) : example.calculation;
  return (
    <Card variant="flat" style={styles.section}>
      <Text style={styles.cardTitle}>{example.title}</Text>
      {example.problem !== example.title && <View style={styles.infoBlock}>
        <Text style={styles.infoLabel}>Problem</Text>
        <Text style={styles.bodyText}>{example.problem}</Text>
      </View>}
      <View style={styles.infoBlock}>
        <Text style={styles.infoLabel}>Formel</Text>
        <Text style={styles.formulaText}>{example.formula}</Text>
      </View>
      {steps.length > 0 && <View style={styles.infoBlock}>
        <Text style={styles.infoLabel}>Beregning</Text>
        <View style={styles.bulletList}>
          {steps.map((calculation) => (
            <BulletText key={calculation}>{calculation}</BulletText>
          ))}
        </View>
      </View>}
      <View style={styles.answerBlock}>
        <Text style={styles.answerLabel}>Slutsvar</Text>
        <Text style={styles.answerText}>{example.finalAnswer}</Text>
      </View>
      <View style={styles.infoBlock}>
        <Text style={styles.infoLabel}>Typisk faldgrube</Text>
        <Text style={styles.bodyText}>{example.commonPitfall}</Text>
      </View>
    </Card>
  );
}

export function DrugCalcTheoryScreen({ onBack }: Props) {
  const [topic, setTopic] = useState<DrugCalcTopic>("strength");
  const [topicsExpanded, setTopicsExpanded] = useState(false);
  const [moreExamplesExpanded, setMoreExamplesExpanded] = useState(false);
  const [pitfallsExpanded, setPitfallsExpanded] = useState(false);
  const section = useMemo(() => THEORY.find((item) => item.topic === topic), [topic]);
  const topicIndex = DRUG_TOPICS.findIndex((item) => item.id === topic);
  const { width } = useWindowDimensions();
  const wide = Platform.OS === "web" && width >= 1100;
  const selectTopic = (nextTopic: DrugCalcTopic) => {
    setTopic(nextTopic);
    setTopicsExpanded(false);
    setMoreExamplesExpanded(false);
  };

  const footer = <TrainingFooter label="Næste emne" disabled={topicIndex >= DRUG_TOPICS.length - 1}
    onPress={() => selectTopic(DRUG_TOPICS[topicIndex + 1].id)}
    back={topicIndex > 0 ? { label: "Forrige emne", onPress: () => selectTopic(DRUG_TOPICS[topicIndex - 1].id) } : undefined}
    secondary={<Text style={styles.position}>{topicIndex + 1} af {DRUG_TOPICS.length}</Text>} />;

  return (
    <Screen backgroundVariant="quiet" contentContainerStyle={styles.content} testID="drug-calc-theory-screen"
      scrollToTopKey={topic} footer={footer} footerPlacement="bottom" width={wide ? "wide" : "reading"}>
      <StatusBar style="light" />
      <ToolPageHeader compact backLabel="Tilbage til Lægemiddelregning" onBack={onBack}
        title={width < 365 ? "Formler" : "Formler og eksempler"}
        action={<QuietAction icon="list" iconOnly={width < 420} label="Vælg emne" onPress={() => setTopicsExpanded(true)} />} />
      <SetupDialog visible={topicsExpanded} title="Vælg emne" onClose={() => setTopicsExpanded(false)}
        subtitle="Vælg et emne, og tjek enhederne i beregningen." testID="drug-reference-dialog">
        <MenuGroup flat items={DRUG_TOPICS.map(item => ({
          id: item.id, title: item.title, trailing: item.id === topic ? "✓" : "›",
          description: item.id === topic ? "Valgt" : undefined, onPress: () => selectTopic(item.id),
        }))} />
      </SetupDialog>

      {section ? (
        <View style={wide && styles.columns}>
          <View style={wide && styles.column}>
            <Text style={styles.eyebrow}>LÆR METODEN</Text>
            <Card variant="flat" style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.bulletList}>
                {section.bullets.map((bullet) => (
                  <BulletText key={bullet}>{bullet}</BulletText>
                ))}
              </View>
            </Card>

            <Accordion
              expanded={pitfallsExpanded}
              onToggle={() => setPitfallsExpanded((current) => !current)}
              style={styles.section}
              subtitle="Enheder, regneretning og plausibilitet"
              title="Typiske fejl"
            >
              <View style={styles.bulletList}>
                {COMMON_PITFALLS.map((pitfall) => (
                  <BulletText key={pitfall}>{pitfall}</BulletText>
                ))}
              </View>
            </Accordion>
          </View>
          <View style={wide && styles.column}>
            <Text style={styles.eyebrow}>EKSEMPEL TRIN FOR TRIN</Text>
            {section.workedExamples[0] ? (
              <WorkedExampleCard example={section.workedExamples[0]} />
            ) : null}
            {section.workedExamples.length > 1 ? (
              <Accordion
                expanded={moreExamplesExpanded}
                onToggle={() =>
                  setMoreExamplesExpanded((current) => !current)
                }
                style={styles.section}
                subtitle={`${section.workedExamples.length - 1} ekstra`}
                title="Flere eksempler"
              >
                <View style={styles.exampleList}>
                  {section.workedExamples.slice(1).map((example) => (
                    <WorkedExampleCard example={example} key={example.title} />
                  ))}
                </View>
              </Accordion>
            ) : null}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

export default DrugCalcTheoryScreen;

const styles = StyleSheet.create({
  content: { paddingTop: Spacing.xs, paddingBottom: Spacing.lg, gap: Spacing.sm },
  position: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.label, marginRight: Spacing.xs },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xl },
  column: { flex: 1, minWidth: 0 },
  section: { gap: Spacing.sm, marginBottom: Spacing.md },
  eyebrow: {
    color: ColorTokens.accent.focus,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
  },
  sectionTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.sectionTitle,
    lineHeight: Typography.lineHeights.sectionTitle,
    fontWeight: Typography.weights.bold,
  },
  cardTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
  },
  bodyText: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    flex: 1,
  },
  exampleList: { gap: Spacing.md },
  bulletList: { gap: Spacing.sm },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: Radii.circular,
    backgroundColor: ColorTokens.accent.focus,
    marginTop: 8,
  },
  infoBlock: { gap: Spacing.xs },
  infoLabel: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  formulaText: {
    color: ColorTokens.accent.focus,
    fontFamily: Typography.families.mono,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.body,
  },
  answerBlock: {
    borderRadius: Radii.md,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.accent.border,
    backgroundColor: ColorTokens.accent.surface,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  answerLabel: {
    color: ColorTokens.accent.focus,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
  },
  answerText: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.bold,
  },
});
