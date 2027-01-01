import { useExerciseExit } from "../../ui/useExerciseExit";
import { Asset } from "expo-asset";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import FlipCard from "../flashcards/components/FlipCard";
import {
  Image,
  Linking,
  Platform,
  useWindowDimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  ColorTokens,
  Interaction,
  Radii,
  SemanticStates,
  Spacing,
  Typography,
} from "../../../constants/theme";
import type { Difficulty, Flashcard } from "../../types/Flashcard";
import type { FlashcardTrainingMode } from "../../types/Learning";
import FullscreenEkgImageModal from "../flashcards/components/FullscreenEkgImageModal";
import {
  ProgressHeader,
  PrimaryButton,
  ResultSummary,
  Screen,
  SecondaryButton,
  SelectableChoice,
  SetupDialog,
  Surface,
  ToolPageHeader,
} from "../../ui/primitives";

type QuizScreenProps = {
  currentCard: Flashcard;
  completed: boolean;
  historyCount: number;
  upcomingCount: number;
  showAnswer: boolean;
  setShowAnswer: (value: boolean) => void;
  headingFont: number;
  buttonFont: number;
  subjectFont: number;
  metaFont: number;
  questionFont: number;
  answerFont: number;
  trainingMode?: FlashcardTrainingMode;
  onPrevious: () => void;
  onHome: () => void;
  returnToTheory?: boolean;
  onPause?: () => void;
  onMarkKnown: () => void;
  onMarkUnknown: () => void;
  onReportError: () => void;
};

const difficultyText: Record<Difficulty, string> = {
  easy: "Let",
  medium: "Mellem",
  hard: "Svær",
};

const difficultyColors: Record<Difficulty, string> = {
  easy: SemanticStates.success.foreground,
  medium: SemanticStates.warning.foreground,
  hard: SemanticStates.danger.foreground,
};

function toImageUri(source: any): string | null {
  if (!source) return null;
  if (typeof source === "string") return source;
  if (typeof source === "number") return Asset.fromModule(source)?.uri ?? null;
  if (typeof source === "object" && typeof source.uri === "string") {
    return source.uri;
  }
  return (Image as any)?.resolveAssetSource?.(source)?.uri ?? null;
}

export default function QuizScreen({
  currentCard,
  completed,
  historyCount,
  upcomingCount,
  showAnswer,
  setShowAnswer,
  subjectFont,
  metaFont,
  questionFont,
  answerFont,
  trainingMode = "normal",
  onPrevious,
  onHome,
  returnToTheory,
  onPause,
  onMarkKnown,
  onMarkUnknown,
  onReportError,
}: QuizScreenProps) {
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [detailsCard, setDetailsCard] = useState<string | null>(null);
  const [sourceError, setSourceError] = useState(false);
  const totalQuestions = historyCount + 1 + upcomingCount;
  const currentIndex = historyCount + 1;
  const isExamMode = trainingMode === "exam";
  const requestExit=useExerciseExit(isExamMode && !completed,"Prøven er ikke afsluttet. Vil du forlade den uden at gemme svarene?");
  const isDailyTen = trainingMode === "daily-10";
  const detailKey = `${currentCard.id}:${currentIndex}`;
  const hasDetails = Boolean(currentCard.explanation || currentCard.rationale ||
    currentCard.prehospitalRelevance || currentCard.references?.length);
  const detailsVisible = !isExamMode && showAnswer && detailsCard === detailKey;
  useEffect(() => {
    setDetailsCard(null);
    setSourceError(false);
  }, [detailKey, showAnswer]);

  const { width } = useWindowDimensions();
  useEffect(() => {
    if (Platform.OS !== "web" || completed || imageModalVisible || detailsVisible) return;
    const handle = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input,textarea,select,button,a,[role=button],[role=link],[role=slider],[role=radio],[role=checkbox]"))) return;
      if (event.code === "Space" && !showAnswer) { event.preventDefault(); setShowAnswer(true); }
      else if (event.key === "ArrowLeft" && historyCount > 0 && !isExamMode) { event.preventDefault(); onPrevious(); }
      else if (showAnswer && (event.key === "1" || event.key === "2")) { event.preventDefault(); if (event.key === "1") onMarkKnown(); else onMarkUnknown(); }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [completed, imageModalVisible, detailsVisible, showAnswer, historyCount, isExamMode, onPrevious, onMarkKnown, onMarkUnknown, setShowAnswer]);
  const sessionTitle = isDailyTen
    ? "Daily10"
    : isExamMode
      ? "Mundtlig prøve"
      : "Flashcards";
  const imageUri = useMemo(
    () => toImageUri((currentCard as any).image),
    [currentCard],
  );
  const imageSource = useMemo(
    () =>
      imageUri
        ? ({ uri: imageUri } as any)
        : ((currentCard.image as any) ?? null),
    [currentCard.image, imageUri],
  );

  return (
    <>
      <Screen backgroundVariant="quiet">
        <StatusBar style="light" />
        <ToolPageHeader compact
          action={
            historyCount > 0 && !completed && !isExamMode ? (
              <SecondaryButton
                label="Forrige"
                onPress={onPrevious}
                style={styles.previousButton}
              />
            ) : undefined
          }
          backLabel="Afslut træningen"
          onBack={()=>requestExit(onHome)}
          title={sessionTitle}
        />

        <ProgressHeader
          current={currentIndex}
          label="SPØRGSMÅL"
          style={styles.progress}
          total={totalQuestions}
        />

        <View style={styles.metaRow}>
          <View style={styles.metaCopy}>
            <Text style={[styles.subject, { fontSize: subjectFont }]}>
              {currentCard.subject ?? "Ukendt"}
            </Text>
            <Text style={[styles.topic, { fontSize: metaFont }]}>
              {currentCard.topic ?? "Ukendt"}
              {currentCard.subtopic ? ` · ${currentCard.subtopic}` : ""}
            </Text>
          </View>
          <View style={styles.difficulty}>
            <View
              style={[
                styles.difficultyDot,
                { backgroundColor: difficultyColors[currentCard.difficulty] },
              ]}
            />
            <Text style={styles.difficultyText}>
              {difficultyText[currentCard.difficulty]}
            </Text>
          </View>
        </View>

        <FlipCard key={`${currentCard.id}:${currentIndex}`} revealed={showAnswer} front={(
        <Surface tone="elevated" padding="lg" style={styles.questionCard}>
          {currentCard.image ? (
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
                style={styles.questionImage}
              />
              <Text style={styles.imageHint}>Tryk for at se billedet stort</Text>
            </Pressable>
          ) : null}
          <Text
            style={[
              styles.question,
              { fontSize: questionFont, lineHeight: questionFont * 1.35 },
            ]}
          >
            {currentCard.question}
          </Text>
        </Surface>
        )} back={(
            <Surface tone="default" padding="lg" style={[styles.questionCard,styles.answerCard]}>
            <Text style={styles.semanticLabel}>SVAR</Text>
            {currentCard.reviewStatus !== "reviewed" && <Text style={styles.sourceMeta}>Under faglig gennemgang · kun til øvelse</Text>}
            <Text style={[styles.backQuestion,{fontSize:metaFont}]}>{currentCard.question}</Text>
            <Text
              style={[
                styles.answer,
                { fontSize: answerFont, lineHeight: answerFont * 1.4 },
              ]}
            >
              {currentCard.answer}
            </Text>
            {currentCard.image ? <Pressable accessibilityRole="button" onPress={()=>setImageModalVisible(true)} style={styles.backImageLink}><Text style={styles.imageHint}>Se EKG-billede ↗</Text></Pressable> : null}
            {hasDetails && !isExamMode ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setDetailsCard(detailKey)}
                style={styles.detailsLink}
              >
                <Text style={styles.detailsLinkText}>Forklaring og kilder ↗</Text>
              </Pressable>
            ) : null}
            </Surface>
        )}/>

        {completed ? (
          <ResultSummary
            message={returnToTheory ? "Det sidste kort er registreret. Du kan nu vende tilbage til faglig teori." : "Det sidste kort er registreret. Du kan nu vende tilbage til forsiden."}
            style={styles.completionCard}
            title={isDailyTen ? "Dagens 10 er gennemført" : "Træningen er gennemført"}
          >
            <PrimaryButton label={returnToTheory ? "Tilbage til faglig teori" : "Tilbage til forsiden"} onPress={onHome} />
          </ResultSummary>
        ) : !showAnswer ? (
          <PrimaryButton
            label="Vis svar"
            onPress={() => setShowAnswer(true)}
            style={styles.primaryAction}
          />
        ) : (
          <View style={styles.assessmentSection}>
            <Text style={styles.assessmentTitle}>Vurdér dit svar</Text>
            {isExamMode ? (
              <Text style={styles.assessmentHelp}>
                Din selvvurdering gemmes først, når du har gennemført prøven.
              </Text>
            ) : null}
            <View style={[styles.assessmentActions, width < 380 && styles.assessmentActionsNarrow]}>
              <SelectableChoice
                indicator="✓"
                label="Kunne"
                onPress={onMarkKnown}
                style={styles.assessmentButton}
              />
              <SelectableChoice
                indicator="↺"
                label="Kunne ikke"
                onPress={onMarkUnknown}
                style={styles.assessmentButton}
              />
            </View>
          </View>
        )}

        {Platform.OS === "web" && width >= 900 && !completed ? <Text style={{ color: ColorTokens.text.secondary, textAlign: "center" }}>{showAnswer ? "1: Kunne · 2: Kunne ikke" : "Mellemrum: Vis svar"}{!isExamMode && historyCount > 0 ? " · ← Forrige" : ""}</Text> : null}
        <View style={styles.secondaryActions}>
        {onPause && !completed ? <SecondaryButton label="Sæt træning på pause" onPress={onPause} /> : null}
        <SecondaryButton
          label="Rapportér fejl"
          onPress={onReportError}
          style={styles.reportButton}
        />
        </View>
      </Screen>

      {detailsVisible ? (
        <SetupDialog visible testID="flashcard-explanation-dialog" title="Faglig forklaring"
          onClose={() => { setDetailsCard(null); setSourceError(false); }}>
          {currentCard.explanation ? <Text style={styles.detailText}>{currentCard.explanation}</Text> : null}
          {currentCard.rationale && currentCard.rationale !== currentCard.explanation ? <Text style={styles.detailText}>{currentCard.rationale}</Text> : null}
          {currentCard.prehospitalRelevance ? <>
            <Text style={styles.semanticLabel}>PRÆHOSPITAL SAMMENHÆNG</Text>
            <Text style={styles.detailText}>{currentCard.prehospitalRelevance}</Text>
          </> : null}
          {currentCard.references?.length ? <>
            <Text style={styles.semanticLabel}>KILDER</Text>
            {currentCard.references.map((reference, index) => {
              const url = reference.url;
              return <View key={index} style={styles.reference}>
                {url && /^https?:\/\//i.test(url) ? <Pressable accessibilityRole="link"
                  onPress={() => { setSourceError(false); void Linking.openURL(url).catch(() => setSourceError(true)); }}
                  style={styles.sourceLink}>
                  <Text style={styles.detailsLinkText}>{reference.title} ↗</Text>
                </Pressable> : <Text style={styles.detailText}>{reference.title}</Text>}
                {reference.publisher ? <Text style={styles.sourceMeta}>{reference.publisher}</Text> : null}
                {reference.note ? <Text style={styles.sourceMeta}>{reference.note}</Text> : null}
              </View>;
            })}
            {sourceError ? <Text accessibilityLiveRegion="polite" style={styles.detailText}>Kilden kunne ikke åbnes. Prøv igen senere.</Text> : null}
          </> : null}
        </SetupDialog>
      ) : null}
      {currentCard.image ? (
        <FullscreenEkgImageModal
          imageSource={imageSource}
          onClose={() => setImageModalVisible(false)}
          visible={imageModalVisible}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  previousButton: { minWidth: 88, paddingHorizontal: Spacing.sm },
  progress: { marginBottom: Spacing.sm },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  metaCopy: { flex: 1, minWidth: 0 },
  subject: {
    color: ColorTokens.text.primary,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
  },
  topic: {
    color: ColorTokens.text.secondary,
    lineHeight: Typography.lineHeights.label,
    marginTop: 2,
  },
  difficulty: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  difficultyDot: { width: 8, height: 8, borderRadius: Radii.circular },
  difficultyText: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.semibold,
  },
  semanticLabel: {
    color: ColorTokens.accent.focus,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
    letterSpacing: 0.9,
    marginBottom: Spacing.xs,
  },
  questionCard: { minHeight: 150, justifyContent: "center",borderColor:ColorTokens.border.divider,borderRadius:Radii.md },
  imageButton: { alignItems: "center", marginBottom: Spacing.md },
  imagePressed: { opacity: Interaction.pressedOpacity },
  questionImage: { width: "100%", height: 210 },
  imageHint: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    marginTop: Spacing.xs,
  },
  question: {
    color: ColorTokens.text.primary,
    fontWeight: Typography.weights.semibold,
    textAlign: "left",
  },
  backQuestion: { color: ColorTokens.text.secondary, fontStyle: "italic", marginBottom: Spacing.md },
  backImageLink: {minHeight:44,justifyContent:"center"},
  detailsLink: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", marginTop: Spacing.xs },
  detailsLinkText: { color: ColorTokens.accent.focus, fontSize: Typography.sizes.label, fontWeight: Typography.weights.semibold },
  detailText: { color: ColorTokens.text.primary, fontSize: Typography.sizes.body, lineHeight: Typography.lineHeights.body },
  sourceMeta: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.caption, lineHeight: Typography.lineHeights.caption },
  reference: { gap: Spacing.xs, paddingBottom: Spacing.sm },
  sourceLink: { minHeight: 44, justifyContent: "center" },
  answerCard: { justifyContent: "center",borderLeftWidth:3,borderLeftColor:ColorTokens.accent.focus },
  completionCard: { marginTop: Spacing.lg },
  answer: {
    color: ColorTokens.text.primary,
    textAlign: "left",
  },
  answerPlaceholder: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    textAlign: "center",
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
  },
  primaryAction: { marginTop: Spacing.md },
  assessmentSection: { marginTop: Spacing.md, gap: Spacing.sm },
  assessmentTitle: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.body,
    lineHeight: Typography.lineHeights.body,
    fontWeight: Typography.weights.semibold,
  },
  assessmentHelp: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  assessmentActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  assessmentActionsNarrow: { flexDirection: "column", flexWrap: "nowrap" },
  assessmentButton: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 64,
    minWidth: 0,
  },
  secondaryActions: { marginTop: 24, gap: 16 },
  reportButton: {
    marginBottom: Spacing.lg,
    borderColor: "transparent",
    backgroundColor: "transparent",
  },
  hidden: { display: "none" },
});
