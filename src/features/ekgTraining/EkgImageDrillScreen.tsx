import { useExerciseExit } from "../../ui/useExerciseExit";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import {
  Borders,
  ColorTokens,
  Interaction,
  Radii,
  SemanticStates,
  Spacing,
  Typography,
} from "../../../constants/theme";
import { ekgImageLookup } from "../../data/ekg/imageLookup";
import { replacementImageLookup } from "../../data/ekg/replacementImageLookup";
import type { Flashcard } from "../../types/Flashcard";
import {
  Accordion,
  Card,
  EmptyState,
  GroupedRows,
  PrimaryButton,
  ProgressHeader,
  ResultSummary,
  Screen,
  SecondaryButton,
  SelectableChoice,
  Surface,
  ToolPageHeader,
} from "../../ui/primitives";
import FullscreenEkgImageModal from "../flashcards/components/FullscreenEkgImageModal";
import {
  ekgAssessmentStepOrder,
  ekgStepLabels,
  getEkgStepOptions,
  getEkgStepOptionLabel,
  type EkgAssessmentStep,
  type EkgInteractiveAssessment,
} from "./ekgInteractiveAssessments";
import { canScoreImageDrill, selectEkgInteractiveImageDrillCards } from "./ekgImageDrills";

type Props = {
  cards: Flashcard[];
  loadingCards: boolean;
  onBack: () => void;
  onResult?: (correct: number, total: number) => void;
};

type AnswerMap = Partial<Record<EkgAssessmentStep, string>>;

type StepCardProps = {
  stepName: EkgAssessmentStep;
  assessment: EkgInteractiveAssessment;
  selectedOptionId?: string;
  checked: boolean;
  graded: boolean;
  expanded: boolean;
  onSelect: (stepName: EkgAssessmentStep, optionId: string) => void;
  onToggle: (stepName: EkgAssessmentStep) => void;
};

function makeDeckSeed() {
  return `${Date.now()}-${Math.random()}`;
}

function StepCard({
  stepName,
  assessment,
  selectedOptionId,
  checked,
  graded,
  expanded,
  onSelect,
  onToggle,
}: StepCardProps) {
  const stepAssessment = assessment.steps[stepName];
  const correct = selectedOptionId === stepAssessment.correctOptionId;
  const missing = !selectedOptionId;
  const statusLabel = checked && !graded ? "Se" : checked
    ? correct
      ? "Rigtig"
      : "Tjek"
    : selectedOptionId
      ? "Valgt"
      : "Åbn";

  return (
    <Accordion
      expanded={expanded}
      eyebrow={ekgStepLabels[stepName]}
      onToggle={() => onToggle(stepName)}
      grouped
      title={
        selectedOptionId
          ? getEkgStepOptionLabel(stepName, selectedOptionId, !graded)
          : "Vælg observation"
      }
      trailing={
        <View
          style={[
            styles.feedbackBadge,
            checked && graded
              ? correct
                ? styles.correctBadge
                : styles.incorrectBadge
              : selectedOptionId
                ? styles.selectedBadge
                : styles.neutralBadge,
          ]}
        >
          <Text style={styles.feedbackBadgeText}>{statusLabel}</Text>
        </View>
      }
    >
        <>
          <GroupedRows flat>
            {getEkgStepOptions(stepName, !graded).map((option) => {
              const selected = selectedOptionId === option.id;
              const isCorrectOption =
                checked && graded && option.id === stepAssessment.correctOptionId;
              const isWrongSelected = checked && graded && selected && !isCorrectOption;
              return (
                <SelectableChoice
                  variant="row"
                  disabled={checked}
                  dimWhenDisabled={false}
                  key={option.id}
                  label={option.label}
                  onPress={() => onSelect(stepName, option.id)}
                  state={
                    isCorrectOption
                      ? "correct"
                      : isWrongSelected
                        ? "incorrect"
                        : selected
                          ? "selected"
                          : "default"
                  }
                  style={styles.optionButton}
                />
              );
            })}
          </GroupedRows>

          {checked ? (
            <View
              style={[
                styles.feedbackBox,
                !graded ? styles.selectedBadge : correct ? styles.feedbackBoxCorrect : styles.feedbackBoxIncorrect,
              ]}
            >
              <Text style={styles.feedbackTitle}>
                {!graded ? "Gennemgå med din underviser" : correct
                  ? "Korrekt observation"
                  : missing
                    ? "Intet valg angivet"
                    : "Andet svar end vurderingen"}
              </Text>
              <Text style={styles.feedbackText}>
                {graded ? "Korrekt svar" : "Forslag"}{" · "}
                {getEkgStepOptionLabel(stepName, stepAssessment.correctOptionId, !graded)}
              </Text>
              <Text style={styles.feedbackText}>{stepAssessment.explanation}</Text>
            </View>
          ) : null}
        </>
    </Accordion>
  );
}

function BulletText({ children }: { children: string }) {
  return (
    <View style={styles.bulletRow}>
      <View style={styles.bullet} />
      <Text style={styles.bodyText}>{children}</Text>
    </View>
  );
}

export function EkgImageDrillScreen({ cards, onBack, onResult }: Props) {
  const { width } = useWindowDimensions();
  const [deckSeed, setDeckSeed] = useState(makeDeckSeed);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [checked, setChecked] = useState(false);
  const requestExit = useExerciseExit(!checked && Object.keys(answers).length > 0);
  const recorded = React.useRef(false);
  const [expandedStep, setExpandedStep] = useState<EkgAssessmentStep | null>(
    null,
  );
  const [imageModalVisible, setImageModalVisible] = useState(false);

  const deck = useMemo(
    () =>
      selectEkgInteractiveImageDrillCards(cards, {
        imageLookup: ekgImageLookup,
        replacementLookup: replacementImageLookup,
        seed: deckSeed,
      }),
    [cards, deckSeed],
  );

  const currentCard = currentIndex < deck.length ? deck[currentIndex] : null;
  const assessment = currentCard?.interactiveAssessment ?? null;
  const graded = canScoreImageDrill(currentCard);
  const imageHeight = Math.min(280, Math.max(170, width * 0.52));
  const isComplete = deck.length > 0 && currentIndex >= deck.length;
  const answeredCount = ekgAssessmentStepOrder.filter((stepName) =>
    Boolean(answers[stepName]),
  ).length;
  const correctCount =
    assessment && checked && graded
      ? ekgAssessmentStepOrder.filter(
          (stepName) =>
            answers[stepName] === assessment.steps[stepName].correctOptionId,
        ).length
      : 0;

  const updateAnswer = (stepName: EkgAssessmentStep, optionId: string) => {
    setAnswers((current) => ({ ...current, [stepName]: optionId }));
    const currentStepIndex = ekgAssessmentStepOrder.indexOf(stepName);
    setExpandedStep(ekgAssessmentStepOrder[currentStepIndex + 1] ?? null);
  };

  const toggleStep = (stepName: EkgAssessmentStep) => {
    setExpandedStep((current) => (current === stepName ? null : stepName));
  };

  const resetItemState = () => {
    recorded.current = false;
    setAnswers({});
    setChecked(false);
    setExpandedStep(null);
    setImageModalVisible(false);
  };

  const restartSameOrder = () => {
    setCurrentIndex(0);
    resetItemState();
  };

  const reshuffle = () => {
    setDeckSeed(makeDeckSeed());
    setCurrentIndex(0);
    resetItemState();
  };

  const goNext = () => {
    setCurrentIndex((index) => index + 1);
    resetItemState();
  };

  return (
    <>
      <Screen backgroundVariant="quiet"
        contentContainerStyle={styles.content}
        scrollToTopKey={`${deckSeed}:${currentIndex}`}
        testID="ekg-image-drill-screen"
      >
        <StatusBar style="light" />
        <ToolPageHeader compact
          backLabel="Tilbage til EKG-træning"
          onBack={() => requestExit(onBack)}
          title="EKG-analyse"
        />

        <Text style={styles.analysisGuide}>
          Frekvens · regelmæssighed · P-takker · PR · QRS · rytme · klinik
        </Text>

        {deck.length === 0 ? (
          <Card variant="flat" style={styles.sectionCard}>
            <EmptyState
              message="Billedbanken afventer faglig kontrol og brugsrettigheder. Brug Guidet rytmeanalyse eller Rytmespil imens."
              title="EKG-billedbank tilbageholdt"
            />
            <SecondaryButton label="Tilbage til EKG-træning" onPress={() => requestExit(onBack)} />
          </Card>
        ) : isComplete ? (
          <Card variant="flat" style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Runden er færdig</Text>
            <Text style={styles.bodyText}>
              Du har været gennem alle {deck.length} interaktive EKG-billeder i
              denne blanding.
            </Text>
            <PrimaryButton label="Bland igen" onPress={() => requestExit(reshuffle)} />
            <SecondaryButton label="Start forfra" onPress={restartSameOrder} />
            <SecondaryButton label="Tilbage til EKG-træning" onPress={() => requestExit(onBack)} />
          </Card>
        ) : currentCard && assessment ? (
          <>
            {!graded && <Text testID="ekg-image-ungraded" style={styles.noticeText}>
              Øvelse uden point. Sammenlign dine observationer med et foreløbigt svar, og drøft forskelle med en underviser.
            </Text>}
            <Surface
              presentation="flat"
              tone="elevated"
              style={styles.imageCard}
              testID={`ekg-case-${currentCard.id}`}
            >
              <View style={styles.imageHeader}>
                <Text style={styles.eyebrow}>
                  EKG {currentIndex + 1} / {deck.length}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Åbn EKG-billede i fuld skærm"
                accessibilityRole="button"
                onPress={() => setImageModalVisible(true)}
                style={({ pressed }) => [
                  styles.imageButton,
                  pressed && styles.imagePressed,
                ]}
              >
                <Image
                  resizeMode="contain"
                  source={currentCard.image as any}
                  style={[styles.ekgImage, { height: imageHeight }]}
                />
                <Text style={styles.imageHint}>Tryk for at åbne billedet</Text>
                {currentCard.imageCaption ? <Text style={styles.sourceNote}>{currentCard.imageCaption}</Text> : null}
              </Pressable>
            </Surface>

            <ProgressHeader
              current={answeredCount}
              label={checked ? "SVAR AFGIVET" : "OBSERVATIONER VALGT"}
              style={styles.progressRow}
              total={ekgAssessmentStepOrder.length}
            />

            <View style={styles.stepList}>
              <GroupedRows>
                {ekgAssessmentStepOrder.map((stepName) => (
                  <StepCard
                    assessment={assessment}
                    checked={checked}
                    graded={graded}
                    expanded={expandedStep === stepName}
                    key={stepName}
                    onSelect={updateAnswer}
                    onToggle={toggleStep}
                    selectedOptionId={answers[stepName]}
                    stepName={stepName}
                  />
                ))}
              </GroupedRows>
            </View>

            {checked ? (
              <ResultSummary
                presentation="flat"
                style={styles.summaryCard}
                label={graded ? "RESULTAT" : "FORSLAG TIL DRØFTELSE"}
                title={graded ? `Rytmen passer bedst med ${assessment.rhythmName}` : assessment.rhythmName}
                value={graded ? `${correctCount} / ${ekgAssessmentStepOrder.length}` : undefined}
              >

                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Nøglefund</Text>
                  <View style={styles.bulletList}>
                    {assessment.keyFindings.map((finding) => (
                      <BulletText key={finding}>{finding}</BulletText>
                    ))}
                  </View>
                </View>

                {assessment.commonPitfall ? (
                  <View style={styles.summaryBlock}>
                    <Text style={styles.summaryLabel}>Typisk faldgrube</Text>
                    <Text style={styles.bodyText}>{assessment.commonPitfall}</Text>
                  </View>
                ) : null}

                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Ambulancefaglig relevans</Text>
                  <Text style={styles.bodyText}>
                    {assessment.ambulanceRelevance}
                  </Text>
                </View>

                {assessment.sourceNote ? (
                  <Text style={styles.sourceNote}>{assessment.sourceNote}</Text>
                ) : null}
              </ResultSummary>
            ) : null}

            <View style={styles.buttonStack}>
              {checked ? (
                <PrimaryButton label="Næste billede" onPress={goNext} />
              ) : (
                <PrimaryButton label={graded ? "Tjek svar" : "Sammenlign observationer"} onPress={() => {
                  if (recorded.current) return;
                  recorded.current = true;
                  if (graded) onResult?.(
                    ekgAssessmentStepOrder.filter(step => answers[step] === assessment.steps[step].correctOptionId).length,
                    ekgAssessmentStepOrder.length,
                  );
                  setChecked(true);
                }} />
              )}
              <SecondaryButton label="Bland igen" onPress={() => requestExit(reshuffle)} />
              <SecondaryButton label="Tilbage til EKG-træning" onPress={() => requestExit(onBack)} />
            </View>
          </>
        ) : null}
      </Screen>

      {currentCard ? (
        <FullscreenEkgImageModal
          imageSource={currentCard.image}
          onClose={() => setImageModalVisible(false)}
          rotate={false}
          visible={imageModalVisible}
        />
      ) : null}
    </>
  );
}

export default EkgImageDrillScreen;

const styles = StyleSheet.create({
  analysisGuide: { color: ColorTokens.text.secondary, fontFamily: Typography.families.sans, fontSize: Typography.sizes.caption, lineHeight: Typography.lineHeights.caption, marginBottom: Spacing.sm },
  content: { paddingTop: Spacing.xs, paddingBottom: Spacing.xl },
  notice: {
    marginBottom: Spacing.md,
  },
  noticeText: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
  },
  sectionCard: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  imageCard: {
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  imageHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  imageHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    color: ColorTokens.accent.muted,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
    letterSpacing: 0.7,
  },
  sectionTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.sectionTitle,
    lineHeight: Typography.lineHeights.sectionTitle,
    fontWeight: Typography.weights.bold,
  },
  bodyText: {
    flexShrink: 1,
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
  },
  countBadge: {
    minHeight: 34,
    justifyContent: "center",
    borderRadius: Radii.control,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.inverse,
    paddingHorizontal: Spacing.sm,
  },
  countBadgeText: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.bold,
  },
  imageButton: {
    borderRadius: Radii.md,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.divider,
    backgroundColor: ColorTokens.surface.inverse,
    overflow: "hidden",
  },
  imagePressed: {
    opacity: Interaction.pressedOpacity,
  },
  ekgImage: {
    width: "100%",
    backgroundColor: ColorTokens.surface.inverse,
  },
  imageHint: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    textAlign: "center",
  },
  progressRow: { marginBottom: Spacing.md },
  stepList: { marginBottom: Spacing.md },
  optionButton: { width: "100%", minHeight: Interaction.compactTouchTarget, paddingHorizontal: Spacing.xs },
  feedbackBadge: {
    minHeight: 30,
    justifyContent: "center",
    borderRadius: Radii.control,
    borderWidth: Borders.hairline,
    paddingHorizontal: Spacing.sm,
  },
  correctBadge: {
    borderColor: SemanticStates.success.foreground,
    backgroundColor: "rgba(18,184,134,0.18)",
  },
  incorrectBadge: {
    borderColor: SemanticStates.danger.foreground,
    backgroundColor: "rgba(250,82,82,0.16)",
  },
  selectedBadge: {
    borderColor: ColorTokens.accent.muted,
    backgroundColor: ColorTokens.accent.surface,
  },
  neutralBadge: {
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.inverse,
  },
  feedbackBadgeText: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
  },
  feedbackBox: {
    borderRadius: 0,
    borderLeftWidth: 3,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  feedbackBoxCorrect: {
    borderColor: SemanticStates.success.foreground,
    backgroundColor: "rgba(18,184,134,0.12)",
  },
  feedbackBoxIncorrect: {
    borderColor: SemanticStates.danger.foreground,
    backgroundColor: "rgba(250,82,82,0.11)",
  },
  feedbackTitle: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  feedbackText: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
  },
  summaryCard: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  summaryBlock: {
    gap: Spacing.xs,
  },
  summaryLabel: {
    color: ColorTokens.text.primary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.bold,
  },
  bulletList: {
    gap: Spacing.sm,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: Radii.circular,
    backgroundColor: ColorTokens.accent.muted,
    marginTop: 8,
  },
  sourceNote: {
    color: ColorTokens.text.secondary,
    fontFamily: Typography.families.sans,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
  buttonStack: {
    gap: Spacing.sm,
  },
});
