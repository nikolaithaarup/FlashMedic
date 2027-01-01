import { useExerciseExit } from "../../ui/useExerciseExit";
import { gasReference } from "./gasReferences";
import { practiceOrder } from "./practiceOrder";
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
  Card,
  GroupedRows,
  NoticeCard,
  PrimaryButton,
  Screen,
  SecondaryButton,
  ToolPageHeader,
} from "../../ui/primitives";
import {
  buildBloodGasTrainingDeck,
  patternOptions,
  phStatusOptions,
  primaryProcessOptions,
  measuredDirectionOptions,
  type BloodGasPatternId,
  type BloodGasPhStatus,
  type BloodGasPrimaryProcess,
  type BloodGasTrainingCase,
  type BloodGasValueDirection,
} from "./bloodGasTrainingCases";

type Props = { related?: string[]; backLabel?: string; onBack: () => void; onResult?: (correct: number, total: number) => void };
type DirectionAnswers = Record<string, BloodGasValueDirection>;
type FeedbackSection =
  | "reasoning"
  | "abnormalities"
  | "pitfall"
  | "ambulance"
  | "limitation";

const levelLabels: Record<BloodGasTrainingCase["level"], string> = {
  intro: "Intro",
  intermediate: "Øvet",
  advanced: "Avanceret",
};

function ChoiceGroup<T extends string>({
  label,
  options,
  selected,
  expected,
  accepted = [],
  checked,
  onSelect,
}: {
  label: string;
  options: { id: T; label: string }[];
  selected: T | null;
  expected: T;
  accepted?: T[];
  checked: boolean;
  onSelect: (id: T) => void;
}) {
  const correct =
    checked && selected !== null && [expected, ...accepted].includes(selected);
  return (
    <Card variant="flat" style={styles.answerCard}>
      <Text style={styles.answerTitle}>{label}</Text>
      <GroupedRows>
        {options.map((option) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={selected === option.id}
            accessibilityState={{
              checked: selected === option.id,
              disabled: checked,
            }}
            disabled={checked}
            key={option.id}
            onPress={() => onSelect(option.id)}
            style={({ pressed }) => [
              styles.option,
              selected === option.id && styles.optionSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text accessibilityElementsHidden style={styles.choiceMark}>{selected === option.id ? "✓" : "○"}</Text>
            <Text
              style={[
                styles.optionText,
                selected === option.id && styles.optionTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </GroupedRows>
      {checked ? (
        <Text
          style={[
            styles.feedbackLabel,
            correct ? styles.correctText : styles.incorrectText,
          ]}
        >
          {correct
            ? "Det passer"
            : `Bedste svar · ${options.find((item) => item.id === expected)?.label}`}
        </Text>
      ) : null}
    </Card>
  );
}

function FeedbackAccordion({
  id,
  title,
  expanded,
  onToggle,
  children,
}: {
  id: FeedbackSection;
  title: string;
  expanded: boolean;
  onToggle: (id: FeedbackSection) => void;
  children: React.ReactNode;
}) {
  return (
    <Accordion grouped title={title} expanded={expanded} onToggle={() => onToggle(id)}>
      <View style={styles.detailContent}>{children}</View>
    </Accordion>
  );
}

export function BloodGasValueTrainerScreen({ related, backLabel, onBack, onResult }: Props) {
  const [deck, setDeck] = useState(() => practiceOrder(buildBloodGasTrainingDeck(), related));
  const [caseIndex, setCaseIndex] = useState(0);
  const [directions, setDirections] = useState<DirectionAnswers>({});
  const [phStatus, setPhStatus] = useState<BloodGasPhStatus | null>(null);
  const [primaryProcess, setPrimaryProcess] =
    useState<BloodGasPrimaryProcess | null>(null);
  const [patternId, setPatternId] = useState<BloodGasPatternId | null>(null);
  const [checked, setChecked] = useState(false);
  const recorded = React.useRef(false);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [contextExpanded, setContextExpanded] = useState(false);
  const [expandedFeedback, setExpandedFeedback] =
    useState<FeedbackSection | null>(null);

  const currentCase = deck[caseIndex];
  useExerciseExit(!checked && Boolean(phStatus||primaryProcess||patternId||Object.keys(directions).length));
  const resetAnswers = () => {
    recorded.current = false;
    setDirections({});
    setPhStatus(null);
    setPrimaryProcess(null);
    setPatternId(null);
    setChecked(false);
    setPrompt(null);
    setContextExpanded(false);
    setExpandedFeedback(null);
  };

  const checkAnswers = () => {
    if (!currentCase) return;
    const missingValues = currentCase.values.filter(
      (value) => !directions[value.analyteId],
    );
    if (missingValues.length || !phStatus || !primaryProcess || !patternId) {
      setPrompt(
        "Vurder alle værdier, og vælg et svar i de tre felter nedenfor.",
      );
      return;
    }
    if (recorded.current) return;
    recorded.current = true;
    const correctDirections = currentCase.values.filter(value => directions[value.analyteId] === currentCase.expected.valueDirections[value.analyteId]).length;
    const correctInterpretation = Number([currentCase.expected.phStatus, ...(currentCase.acceptedAlternatives?.phStatus ?? [])].includes(phStatus)) + Number([currentCase.expected.primaryProcess, ...(currentCase.acceptedAlternatives?.primaryProcess ?? [])].includes(primaryProcess)) + Number([currentCase.expected.patternId, ...(currentCase.acceptedAlternatives?.patternId ?? [])].includes(patternId));
    onResult?.(correctDirections + correctInterpretation, currentCase.values.length + 3);
    setPrompt(null);
    setExpandedFeedback("reasoning");
    setChecked(true);
  };

  const nextCase = () => {
    setCaseIndex((index) => index + 1);
    resetAnswers();
  };

  const restart = () => {
    setDeck(buildBloodGasTrainingDeck());
    setCaseIndex(0);
    resetAnswers();
  };

  if (!currentCase) {
    return (
      <Screen backgroundVariant="quiet"
        contentContainerStyle={styles.content}
        testID="blood-gas-value-trainer-empty"
      >
        <StatusBar style="light" />
        <ToolPageHeader compact backLabel={backLabel}
          title="Tolk en blodgas"
          subtitle="VGAS & CRP"
          onBack={onBack}
        />
        <NoticeCard
          title={deck.length ? "Runden er færdig" : "Ingen cases tilgængelige"}
          tone="info"
        >
          {deck.length
            ? "Du har gennemgået alle cases uden gentagelser i denne runde."
            : "Der er ingen lokale træningscases at vise lige nu."}
        </NoticeCard>
        {deck.length ? (
          <PrimaryButton label="Start forfra" onPress={restart} />
        ) : null}
        <SecondaryButton label={backLabel ?? "Tilbage til VGAS & CRP"} onPress={onBack} />
      </Screen>
    );
  }

  return (
    <Screen backgroundVariant="quiet"
      contentContainerStyle={styles.content}
      scrollToTopKey={currentCase.id}
      testID="blood-gas-value-trainer-screen"
    >
      <StatusBar style="light" />
      <ToolPageHeader compact backLabel={backLabel ?? "Tilbage til VGAS & CRP"}
        title="Tolk en blodgas"
        subtitle={`Case ${caseIndex + 1} af ${deck.length}`}
        onBack={onBack}
      />

      <View style={styles.instructions}>
        <Text style={styles.badge}>Til faglig træning</Text>
        <Text style={styles.bodyText}>
          Sammenlign hvert tal med intervallet under det. Tallene er fiktive. Brug lokale grænser i praksis.
        </Text>
      </View>

      <Card variant="flat" style={styles.caseCard}>
        <View style={styles.badgeRow}>
          <Text style={styles.badge}>Veneblod · voksen</Text>
          <Text style={styles.badge}>{levelLabels[currentCase.level]}</Text>
        </View>
        <Text style={styles.caseTitle}>{`VGAS-case ${caseIndex + 1}`}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: contextExpanded }}
          aria-expanded={contextExpanded}
          onPress={() => setContextExpanded((value) => !value)}
          style={({ pressed }) => [
            styles.contextToggle,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.contextLabel}>Kontekst</Text>
          <Text style={styles.detailIcon}>{contextExpanded ? "−" : "+"}</Text>
        </Pressable>
        {contextExpanded ? (
          <Text style={styles.bodyText}>{currentCase.clinicalContext}</Text>
        ) : null}
      </Card>

      <View style={styles.sectionGap}>
        <Text style={styles.sectionTitle}>1. Vurder værdier</Text>
        {currentCase.values.map((value) => {
          const selected = directions[value.analyteId];
          const correct =
            selected === currentCase.expected.valueDirections[value.analyteId];
          return (
            <Card
              key={value.analyteId}
              variant="section"
              style={styles.valueCard}
            >
              <View style={styles.valueHeader}>
                <Text style={styles.valueLabel}>{value.label}</Text>
                <Text style={styles.valueReading}>
                  {value.value} {value.unit}
                </Text>
              </View>
              <Text style={styles.reference}>{gasReference(value.analyteId)}</Text>
              <View style={styles.compactOptions}>
                {measuredDirectionOptions.map((option) => (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityLabel={`${value.label}: ${option.label}`}
                    aria-checked={selected === option.id}
                    accessibilityState={{
                      checked: selected === option.id,
                      disabled: checked,
                    }}
                    disabled={checked}
                    key={option.id}
                    onPress={() =>
                      setDirections((answers) => ({
                        ...answers,
                        [value.analyteId]: option.id,
                      }))
                    }
                    style={({ pressed }) => [
                      styles.compactOption,
                      selected === option.id && styles.optionSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.compactOptionText,
                        selected === option.id && styles.optionTextSelected,
                      ]}
                    >
                      {selected === option.id ? `✓ ${option.label}` : option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {checked ? (
                <Text
                  style={[
                    styles.feedbackLabel,
                    correct ? styles.correctText : styles.incorrectText,
                  ]}
                >
                  {correct
                    ? "Korrekt retning"
                    : `Korrekt svar · ${measuredDirectionOptions.find((item) => item.id === currentCase.expected.valueDirections[value.analyteId])?.label}`}
                  {value.note ? ` · ${value.note}` : ""}
                </Text>
              ) : null}
            </Card>
          );
        })}
      </View>

      <ChoiceGroup
        label="2. pH-status"
        options={phStatusOptions}
        selected={phStatus}
        expected={currentCase.expected.phStatus}
        accepted={currentCase.acceptedAlternatives?.phStatus}
        checked={checked}
        onSelect={setPhStatus}
      />
      <ChoiceGroup
        label="3. Hvad påvirker syre-base-balancen?"
        options={primaryProcessOptions}
        selected={primaryProcess}
        expected={currentCase.expected.primaryProcess}
        accepted={currentCase.acceptedAlternatives?.primaryProcess}
        checked={checked}
        onSelect={setPrimaryProcess}
      />
      <ChoiceGroup
        label="4. Hvilket samlet mønster passer bedst?"
        options={patternOptions}
        selected={patternId}
        expected={currentCase.expected.patternId}
        accepted={currentCase.acceptedAlternatives?.patternId}
        checked={checked}
        onSelect={setPatternId}
      />

      {prompt ? (
        <NoticeCard title="Mangler svar" tone="warning">
          {prompt}
        </NoticeCard>
      ) : null}

      {!checked ? (
        <PrimaryButton
          label="Tjek svar"
          onPress={checkAnswers}
          testID="blood-gas-check-answer"
        />
      ) : null}

      {checked ? (
        <View style={styles.feedbackSection} testID="blood-gas-feedback">
          <NoticeCard title="Samlet vurdering" tone="info">
            {`${patternOptions.find((option) => option.id === currentCase.expected.patternId)?.label}. ${currentCase.keyAbnormalities.join(" · ")}. ${currentCase.limitation}`}
          </NoticeCard>
          <GroupedRows>
            <FeedbackAccordion
              id="reasoning"
              title="Se begrundelse"
              expanded={expandedFeedback === "reasoning"}
              onToggle={(id) =>
                setExpandedFeedback((value) => (value === id ? null : id))
              }
            >
              {currentCase.reasoning.map((item) => (
                <Text key={item} style={styles.bodyText}>
                  • {item}
                </Text>
              ))}
            </FeedbackAccordion>
            <FeedbackAccordion
              id="abnormalities"
              title="Nøgleafvigelser"
              expanded={expandedFeedback === "abnormalities"}
              onToggle={(id) =>
                setExpandedFeedback((value) => (value === id ? null : id))
              }
            >
              {currentCase.keyAbnormalities.map((item) => (
                <Text key={item} style={styles.bodyText}>
                  • {item}
                </Text>
              ))}
            </FeedbackAccordion>
            <FeedbackAccordion
              id="pitfall"
              title="Typisk faldgrube"
              expanded={expandedFeedback === "pitfall"}
              onToggle={(id) =>
                setExpandedFeedback((value) => (value === id ? null : id))
              }
            >
              <Text style={styles.bodyText}>{currentCase.commonPitfall}</Text>
            </FeedbackAccordion>
            <FeedbackAccordion
              id="ambulance"
              title="Ambulancefokus"
              expanded={expandedFeedback === "ambulance"}
              onToggle={(id) =>
                setExpandedFeedback((value) => (value === id ? null : id))
              }
            >
              <Text style={styles.bodyText}>
                {currentCase.prehospitalRelevance}
              </Text>
            </FeedbackAccordion>
            <FeedbackAccordion
              id="limitation"
              title="Begrænsning"
              expanded={expandedFeedback === "limitation"}
              onToggle={(id) =>
                setExpandedFeedback((value) => (value === id ? null : id))
              }
            >
              <Text style={styles.bodyText}>{currentCase.limitation}</Text>
            </FeedbackAccordion>
          </GroupedRows>
          <PrimaryButton
            label={
              caseIndex === deck.length - 1 ? "Afslut runde" : "Næste case"
            }
            onPress={nextCase}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sm, paddingTop: Spacing.xs, paddingBottom: Spacing.xl },
  instructions: { gap: 2 },
  caseCard: { gap: Spacing.xs, paddingVertical: Spacing.xs },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xs },
  badge: {
    color: ColorTokens.accent.muted,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.bold,
  },
  caseTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.sectionTitle,
    lineHeight: Typography.lineHeights.sectionTitle,
    fontWeight: Typography.weights.bold,
  },
  bodyText: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
  },
  sectionGap: { gap: Spacing.xs },
  sectionTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
  },
  valueCard: { gap: Spacing.xs, paddingVertical: Spacing.sm },
  reference: { color: ColorTokens.text.secondary, fontSize: 13, lineHeight: 18 },
  valueHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  valueLabel: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.bold,
  },
  valueReading: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.semibold,
  },
  contextToggle: {
    minHeight: Interaction.compactTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  contextLabel: {
    color: ColorTokens.accent.muted,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  compactOptions: {
    flexDirection: "row",
    borderRadius: Radii.sm,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.divider,
    backgroundColor: ColorTokens.surface.tool,
  },
  compactOption: {
    flex: 1,
    minWidth: 0,
    minHeight: Interaction.compactTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radii.sm,
    borderWidth: Borders.hairline,
    borderColor: "transparent",
    paddingHorizontal: 4,
    paddingVertical: Spacing.xs,
  },
  compactOptionText: {
    textAlign: "center",
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.semibold,
  },
  answerCard: { gap: Spacing.xs, paddingVertical: Spacing.sm },
  answerTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.bold,
  },
  option: {
    minHeight: Interaction.compactTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderWidth: Borders.hairline,
    borderColor: "transparent",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  choiceMark: { width: 20, color: ColorTokens.accent.focus, textAlign: "center", fontSize: Typography.sizes.body },
  optionSelected: {
    borderColor: ColorTokens.accent.selectedBorder,
    backgroundColor: ColorTokens.accent.selected,
  },
  optionText: {
    flex: 1,
    minWidth: 0,
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.medium,
  },
  optionTextSelected: {
    color: ColorTokens.text.onAccent,
    fontWeight: Typography.weights.bold,
  },
  feedbackLabel: {
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  correctText: { color: ColorTokens.semantic.success },
  incorrectText: { color: ColorTokens.semantic.warning },
  feedbackSection: { gap: Spacing.xs },
  detailIcon: {
    color: ColorTokens.accent.muted,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.sectionTitle,
    lineHeight: Typography.lineHeights.sectionTitle,
    fontWeight: Typography.weights.bold,
  },
  detailContent: { gap: Spacing.xs },
  pressed: { opacity: Interaction.pressedOpacity },
});
