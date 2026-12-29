import { gasReference } from "./gasReferences";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Borders,
  ColorTokens,
  Interaction,
  Radii,
  Spacing,
  Typography,
} from "../../../constants/theme";
import {
  Accordion,
  GroupedRows,
  Screen,
  ToolPageHeader,
} from "../../ui/primitives";
import {
  ambulanceFocusPoints,
  bloodGasAnalytes,
  type BloodGasExampleValue,
  bloodGasPatternExamples,
  type BloodGasValueDirection,
  venousLimitations,
} from "./bloodGasTheoryContent";

type Props = {
  onBack: () => void;
};

type SectionId = "analytes" | "venous" | "patterns" | "ambulance";

function BulletText({ children }: { children: string }) {
  return (
    <View style={styles.bulletRow}>
      <View style={styles.bullet} />
      <Text style={styles.bodyText}>{children}</Text>
    </View>
  );
}

function InfoBlock({ label, text }: { label: string; text: string }) {
  return (
    <View style={styles.infoBlock}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.detailText}>{text}</Text>
    </View>
  );
}

const directionLabels: Record<BloodGasValueDirection, string> = {
  low: "Lav",
  reference: "I intervallet",
  high: "Høj",
  uncertain: "Usikker / kontekstafhængig",
};

function ValueTile({ value }: { value: BloodGasExampleValue }) {
  const isReference = value.direction === "reference";
  const isAbnormal = value.direction === "low" || value.direction === "high";

  return (
    <View style={styles.valueTile}>
      <View style={styles.valueTileMain}>
        <Text style={styles.valueLabel}>{value.label}</Text>
        <View style={styles.valueReading}>
          <Text style={styles.valueNumber}>{value.value}</Text>
          {value.unit ? (
            <Text style={styles.valueUnit}>{value.unit}</Text>
          ) : null}
        </View>
        <Text
          style={[
            styles.valueDirection,
            isReference && styles.valueDirectionReference,
            isAbnormal && styles.valueDirectionAbnormal,
          ]}
        >
          {directionLabels[value.direction]}
        </Text>
      </View>
      <Text style={styles.valueNote}>{gasReference(value.analyteId)}</Text>
      {value.note ? <Text style={styles.valueNote}>{value.note}</Text> : null}
    </View>
  );
}

export function BloodGasReferenceScreen({ onBack }: Props) {
  const [expandedSection, setExpandedSection] = useState<SectionId | null>(
    null,
  );
  const [expandedAnalyteId, setExpandedAnalyteId] = useState<string | null>(
    null,
  );
  const [expandedPatternId, setExpandedPatternId] = useState<string | null>(
    null,
  );

  const toggleSection = (sectionId: SectionId) => {
    setExpandedSection((current) => (current === sectionId ? null : sectionId));
  };
  return (
    <Screen backgroundVariant="quiet" contentContainerStyle={styles.content} testID="blood-gas-reference-screen">
      <StatusBar style="light" />
      <ToolPageHeader compact backLabel="Tilbage til VGAS & CRP" onBack={onBack} title="Opslagsværk" />
      <GroupedRows>
        <Accordion grouped
          eyebrow="ANALYTTER"
          expanded={expandedSection === "analytes"}
          onToggle={() => toggleSection("analytes")}
          subtitle="12 værdier med betydning, faldgruber og begrænsninger."
          title="Lær værdierne"
        >
          <Text style={styles.sectionHint}>
            Intervallerne gælder øvelserne for voksne. Lokale grænser kan variere med prøvetype og apparat.
          </Text>
          <GroupedRows flat>
            {bloodGasAnalytes.map((analyte) => {
              const expanded = expandedAnalyteId === analyte.id;
              const reference = gasReference(analyte.id);
              return (
                <View key={analyte.id}>
                  <Pressable
                    accessibilityLabel={`${analyte.name}. ${analyte.unit}`}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    aria-expanded={expanded}
                    onPress={() =>
                      setExpandedAnalyteId(expanded ? null : analyte.id)
                    }
                    style={({ pressed }) => [
                      styles.nestedHeader,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.headerCopy}>
                      <View style={styles.titleRow}>
                        <Text style={styles.cardTitle}>{analyte.name}</Text>
                        <Text style={styles.unitText}>{analyte.unit}</Text>
                      </View>
                      <Text style={styles.previewText}>{analyte.reflects}</Text>
                    </View>
                    <Text
                      style={styles.nestedExpandIcon}
                      accessibilityElementsHidden
                    >
                      {expanded ? "⌃" : "⌄"}
                    </Text>
                  </Pressable>

                  {expanded ? (
                    <View style={styles.nestedContent}>
                      {reference && <InfoBlock label="Reference i øvelserne" text={reference} />}
                      <InfoBlock
                        label="Præhospital relevans"
                        text={analyte.prehospitalRelevance}
                      />
                      <InfoBlock
                        label="Faldgrube"
                        text={analyte.commonPitfall}
                      />
                      <InfoBlock
                        label="Begrænsning"
                        text={analyte.limitations}
                      />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </GroupedRows>
        </Accordion>

        <Accordion grouped
          eyebrow="PRØVETYPE"
          expanded={expandedSection === "venous"}
          onToggle={() => toggleSection("venous")}
          subtitle="Hvad en venøs prøve kan og ikke kan vise."
          title="Venøse begrænsninger"
        >
          <View style={styles.bulletList}>
            {venousLimitations.map((limitation) => (
              <BulletText key={limitation}>{limitation}</BulletText>
            ))}
          </View>
        </Accordion>

        <Accordion grouped
          eyebrow="MØNSTERFORSTÅELSE"
          expanded={expandedSection === "patterns"}
          onToggle={() => toggleSection("patterns")}
          subtitle="8 statiske eksempler med konkrete værdier."
          title="Eksempler med værdier"
        >
          <GroupedRows flat>
            {bloodGasPatternExamples.map((pattern) => {
              const expanded = expandedPatternId === pattern.id;
              return (
                <View key={pattern.id}>
                  <Pressable
                    accessibilityLabel={pattern.title}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    aria-expanded={expanded}
                    onPress={() =>
                      setExpandedPatternId(expanded ? null : pattern.id)
                    }
                    style={({ pressed }) => [
                      styles.nestedHeader,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.headerCopy}>
                      <Text style={styles.cardTitle}>{pattern.title}</Text>
                      <Text style={styles.patternPreview}>
                        {pattern.oneLineSummary}
                      </Text>
                    </View>
                    <Text
                      style={styles.nestedExpandIcon}
                      accessibilityElementsHidden
                    >
                      {expanded ? "⌃" : "⌄"}
                    </Text>
                  </Pressable>

                  {expanded ? (
                    <View style={styles.nestedContent}>
                      <InfoBlock
                        label="Kontekst"
                        text={pattern.clinicalContext}
                      />
                      <GroupedRows flat>
                        {pattern.values.map((value) => (
                          <ValueTile
                            key={`${pattern.id}-${value.analyteId}`}
                            value={value}
                          />
                        ))}
                      </GroupedRows>
                      <InfoBlock
                        label="Fortolkning"
                        text={pattern.interpretation}
                      />
                      <View style={styles.infoBlock}>
                        <Text style={styles.infoLabel}>
                          Hvorfor passer værdierne?
                        </Text>
                        <View style={styles.bulletList}>
                          {pattern.reasoning.map((reason) => (
                            <BulletText key={reason}>{reason}</BulletText>
                          ))}
                        </View>
                      </View>
                      <InfoBlock
                        label="Præhospital relevans"
                        text={pattern.prehospitalRelevance}
                      />
                      <InfoBlock
                        label="Faldgrube"
                        text={pattern.commonPitfall}
                      />
                      <InfoBlock
                        label="Begrænsning"
                        text={pattern.limitation}
                      />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </GroupedRows>
        </Accordion>

        <Accordion grouped
          eyebrow="PRAKTISK OVERBLIK"
          expanded={expandedSection === "ambulance"}
          onToggle={() => toggleSection("ambulance")}
          subtitle="Klinik, trends, prøvekvalitet og overlevering."
          title="Ambulancefokus"
        >
          <View style={styles.bulletList}>
            {ambulanceFocusPoints.map((point) => (
              <BulletText key={point}>{point}</BulletText>
            ))}
          </View>
        </Accordion>
      </GroupedRows>
    </Screen>
  );
}


const styles = StyleSheet.create({
  content: { paddingTop: Spacing.xs, paddingBottom: Spacing.xl, gap: Spacing.sm },
  cardTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.bold,
  },
  bodyText: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    flexShrink: 1,
  },
  detailText: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
  },
  headerCopy: { flex: 1, minWidth: 0, gap: 2 },
  sectionHint: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    paddingBottom: Spacing.xs,
  },
  nestedHeader: {
    minHeight: Interaction.minimumTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: Spacing.xs,
  },
  unitText: {
    flexShrink: 1,
    color: ColorTokens.accent.muted,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.semibold,
  },
  previewText: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
  patternPreview: {
    color: ColorTokens.accent.muted,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
  nestedExpandIcon: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.bold,
  },
  pressed: { opacity: Interaction.pressedOpacity },
  nestedContent: {
    borderTopWidth: Borders.hairline,
    borderTopColor: ColorTokens.border.divider,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  infoBlock: { gap: 2 },
  infoLabel: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.bold,
  },
  bulletList: { gap: Spacing.sm },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: Radii.circular,
    backgroundColor: ColorTokens.accent.muted,
    marginTop: 7,
  },
  valueTile: { paddingVertical: Spacing.xs, gap: 2 },
  valueTileMain: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: Spacing.xs,
  },
  valueLabel: {
    width: 72,
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  valueReading: {
    minWidth: 84,
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 4,
  },
  valueNumber: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.bold,
  },
  valueUnit: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
  valueDirection: {
    flexGrow: 1,
    flexBasis: 76,
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.semibold,
    textAlign: "right",
  },
  valueDirectionReference: { color: ColorTokens.accent.muted },
  valueDirectionAbnormal: { color: ColorTokens.semantic.warning },
  valueNote: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
});
