import { StatusBar } from "expo-status-bar";
import React, { type ReactNode, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Borders,
  ColorTokens,
  Radii,
  Spacing,
  Typography,
} from "../../../constants/theme";
import {
  Accordion,
  PrimaryButton,
  ProgressHeader,
  ResultRow,
  ResultSummary,
  Screen,
  SecondaryButton,
  Surface,
  ToolPageHeader,
} from "../../ui/primitives";

type FrameProps = {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
  keyboardAware?: boolean;
  focusNavigation?: boolean;
};

export function WeeklyGameFrame({ title, subtitle, onBack, children, keyboardAware = false, focusNavigation = false }: FrameProps) {
  return (
    <Screen backgroundVariant="quiet" focusNavigation={focusNavigation} contentContainerStyle={styles.screen} keyboardAware={keyboardAware} testID="weekly-game-screen" scrollViewProps={{ keyboardShouldPersistTaps: "handled" }}>
      <StatusBar style="light" />
      <ToolPageHeader compact
        backLabel="Tilbage til Ugens udfordringer"
        onBack={onBack}
        subtitle={focusNavigation ? undefined : subtitle}
        title={title}
      />
      {children}
    </Screen>
  );
}

type IntroProps = {
  description: string;
  rules: string[];
  topicLabel: string;
  topic: string;
  locked: boolean;
  checking?: boolean;
  failed?: boolean;
  onStart: () => void;
};

export function WeeklyGameIntro({
  description,
  rules,
  topicLabel,
  topic,
  locked,
  checking,
  failed,
  onStart,
}: IntroProps) {
  const [rulesExpanded, setRulesExpanded] = useState(false);

  return (
    <View style={styles.introStack}>
      <Surface presentation="flat" style={styles.introCard}>
        <View style={styles.topic}>
          <Text style={styles.eyebrow}>{topicLabel}</Text>
          <Text style={styles.topicText}>{topic}</Text>
        </View>
        <Text style={styles.body}>{description}</Text>
        <PrimaryButton
          accessibilityHint={
            locked ? "Viser at ugens forsøg allerede er brugt" : undefined
          }
          disabled={locked || checking}
          label={failed ? "Lager utilgængeligt" : checking ? "Tjekker forsøg…" : locked ? "Allerede spillet" : "Start spil"}
          onPress={onStart}
        />
      </Surface>
      <Accordion
        expanded={rulesExpanded}
        onToggle={() => setRulesExpanded((current) => !current)}
        subtitle="Regler, tid og point"
        title="Sådan fungerer spillet"
      >
        <View style={styles.ruleList}>
          {rules.map((rule) => (
            <View key={rule} style={styles.ruleRow}>
              <View style={styles.bullet} />
              <Text style={[styles.body, styles.ruleText]}>{rule}</Text>
            </View>
          ))}
        </View>
      </Accordion>
    </View>
  );
}

type StatusProps = {
  label: string;
  value: string;
  current?: number;
  total?: number;
};

export function WeeklyGameStatus({ label, value, current, total }: StatusProps) {
  return (
    <Surface presentation="flat" style={styles.status}>
      {current != null && total != null ? (
        <ProgressHeader current={current} label={label} total={total} />
      ) : (
        <Text style={styles.eyebrow}>{label}</Text>
      )}
      <Text style={styles.statusValue}>{value}</Text>
    </Surface>
  );
}

type WeeklyResultModalProps = {
  visible: boolean;
  onRequestClose: () => void;
  title: string;
  value: string;
  message?: string;
  tone?: "accent" | "success" | "warning" | "danger";
  rows: { label: string; value: string }[];
  primaryLabel?: string;
  onPrimary?: () => void;
  closeLabel: string;
};

export function WeeklyResultModal({
  visible,
  onRequestClose,
  title,
  value,
  message,
  tone = "accent",
  rows,
  primaryLabel,
  onPrimary,
  closeLabel,
}: WeeklyResultModalProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onRequestClose}
      transparent
      visible={visible}
    >
      <SafeAreaView style={styles.modalBackdrop}>
        <ScrollView
          contentContainerStyle={styles.modalScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View accessibilityViewIsModal style={styles.modalPanel}>
            <ResultSummary
              message={message}
              presentation={tone === "accent" ? "flat" : "panel"}
              title={title}
              tone={tone}
              value={value}
            >
              {rows.map((row, index) => (
                <ResultRow
                  key={row.label}
                  label={row.label}
                  last={index === rows.length - 1}
                  value={row.value}
                />
              ))}
            </ResultSummary>
            {primaryLabel && onPrimary ? (
              <PrimaryButton label={primaryLabel} onPress={onPrimary} />
            ) : null}
            <SecondaryButton label={closeLabel} onPress={onRequestClose} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export const weeklyGameStyles = StyleSheet.create({
  gameStack: { gap: Spacing.sm },
  questionCard: { gap: Spacing.sm },
  eyebrow: {
    color: ColorTokens.accent.focus,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.semibold,
    letterSpacing: 0.7,
  },
  title: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.sectionTitle,
    lineHeight: Typography.lineHeights.sectionTitle,
    fontWeight: Typography.weights.semibold,
  },
  body: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
  },
  meta: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
  choiceList: { gap: Spacing.xs },
  feedback: { gap: Spacing.sm },
  matchHeader: { flexDirection: "row", gap: Spacing.xs },
  matchHeaderText: {
    flex: 1,
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.bold,
  },
  matchRow: { flexDirection: "row", gap: Spacing.xs },
  matchChoice: { flex: 1, minWidth: 0, minHeight: 60, paddingHorizontal: Spacing.xs, gap: Spacing.xs },
  actionStack: { gap: Spacing.sm },
  wordLetters: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  letterTile: {
    minWidth: 36,
    minHeight: 48,
    borderRadius: Radii.sm,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.accent.selectedBorder,
    backgroundColor: ColorTokens.accent.selected,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xs,
  },
  letterText: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.heavy,
  },
  inputLabel: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  input: {
    minHeight: 52,
    borderRadius: Radii.md,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: "#10262e",
    color: "#f8f9fa",
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
    textAlign: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  inputFocused: { borderColor: ColorTokens.accent.focus, borderWidth: 2 },
});

const styles = StyleSheet.create({
  screen: { paddingBottom: Spacing.xxl },
  introStack: { gap: Spacing.md },
  introCard: { gap: Spacing.sm },
  topic: { gap: Spacing.xs },
  eyebrow: {
    color: ColorTokens.accent.focus,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
    letterSpacing: 0.7,
  },
  body: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
  },
  ruleList: { gap: Spacing.sm },
  ruleText: { flex: 1, minWidth: 0 },
  ruleRow: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: Radii.circular,
    backgroundColor: ColorTokens.accent.primary,
    marginTop: 8,
  },
  topicText: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.semibold,
  },
  status: { gap: Spacing.xs, marginBottom: Spacing.sm },
  statusValue: {
    color: ColorTokens.text.primary,
    fontVariant: ["tabular-nums"],
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
  },
  modalBackdrop: { flex: 1, backgroundColor: ColorTokens.background.scrim },
  modalScroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.md,
  },
  modalPanel: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    borderRadius: Radii.lg,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.background.base,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
});
