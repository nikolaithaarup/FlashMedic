import { useExerciseExit } from "../../../ui/useExerciseExit";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { ColorTokens, Spacing, Typography } from "../../../../constants/theme";
import { MenuGroup, PrimaryButton, Screen, SetupDialog, ToolPageHeader } from "../../../ui/primitives";
import { EkgLiveMonitor } from "./EkgLiveMonitor";
import { createAnswerOptions, type RhythmGameDifficulty } from "./ekgRhythmGameLogic";
import { RHYTHMS, getRhythm, type RhythmId } from "./rhythmModel";

type Props = { onResult:(correct:boolean)=>void; onBack: () => void };
type Mode = "rounds" | "timed";
type Phase = "intro" | "playing" | "summary";
type Difficulty = RhythmGameDifficulty;
const ALL_RHYTHM_IDS = RHYTHMS.map((rhythm) => rhythm.id);
const ROUND_LIMIT = 10;
const DURATION = 60;

function shuffle<T>(source: readonly T[]): T[] {
  const items = [...source];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function EkgRhythmGameScreen({ onBack,onResult }: Props) {
  const { width } = useWindowDimensions();
  const narrow = width < 350;
  const compactSetup = width < 350;
  const wideAnswers = width >= 760;
  const [phase, setPhase] = useState<Phase>("intro");
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [mode, setMode] = useState<Mode>("rounds");
  const [setupMode, setSetupMode] = useState<Mode | null>(null);
  const [setupVisible, setSetupVisible] = useState(false);
  const [rhythmId, setRhythmId] = useState<RhythmId>("sinus");
  const [seed, setSeed] = useState(1);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [selected, setSelected] = useState<RhythmId | null>(null);
  const [options, setOptions] = useState<RhythmId[]>(["sinus", "af", "sinus_tachy", "sinus_brady"]);
  const answeredRef=useRef(false);
  const requestExit=useExerciseExit(phase==="playing"&&answered>0,"Vil du afslutte rytmespillet? Spillets stilling går tabt.");
  const [paused, setPaused] = useState(false);
  const [remaining, setRemaining] = useState(DURATION);
  const queue = useRef<RhythmId[]>([]);
  const deadline = useRef<number | null>(null);
  const feedbackOpenedAt = useRef<number | null>(null);
  useEffect(() => {
    if (phase !== "playing" || mode !== "timed") return;
    const interval = setInterval(() => {
      if (feedbackOpenedAt.current !== null) return;
      const left = Math.max(0, Math.ceil(((deadline.current ?? 0) - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setPhase("summary");
    }, 250);
    return () => clearInterval(interval);
  }, [phase, mode]);

  // Both difficulties draw from the same complete rhythm library.
  // Only the number of visible answers changes.
  const active = ALL_RHYTHM_IDS;
  const nextFromQueue = (pool: readonly RhythmId[]) => {
    if (!queue.current.length) queue.current = shuffle(pool);
    return queue.current.shift()!;
  };

  const start = (gameMode: Mode, gameDifficulty: Difficulty) => {
    const pool = ALL_RHYTHM_IDS;
    queue.current = shuffle(pool);
    const nextId = nextFromQueue(pool);
    deadline.current = gameMode === "timed" ? Date.now() + DURATION * 1000 : null;
    feedbackOpenedAt.current = null;
    setMode(gameMode);
    setDifficulty(gameDifficulty);
    setRound(1);
    setCorrect(0);
    setAnswered(0);
    setRemaining(DURATION);
    answeredRef.current=false;
    setSelected(null);
    setPaused(false);
    setRhythmId(nextId);
    setOptions(createAnswerOptions(nextId, gameDifficulty, pool));
    setSeed((value) => value + 1);
    setPhase("playing");
  };

  const chooseMode = (gameMode: Mode) => {
    setSetupMode(gameMode);
    setDifficulty(null);
    setSetupVisible(true);
  };

  const closeSetup = () => setSetupVisible(false);

  const startSelectedGame = () => {
    if (!setupMode || !difficulty) return;
    setSetupVisible(false);
    start(setupMode, difficulty);
  };

  const answer = (choice: RhythmId) => {
    if (phase !== "playing" || selected !== null || (mode === "timed" && remaining === 0)) return;
    if (mode === "timed") feedbackOpenedAt.current = Date.now();
    if(answeredRef.current)return;
    answeredRef.current=true;
    onResult(choice===rhythmId);
    setSelected(choice);
    setAnswered((n) => n + 1);
    if (choice === rhythmId) {
      setCorrect((n) => n + 1);
    }
  };

  const next = () => {
    if (phase !== "playing" || selected === null) return;
    if (feedbackOpenedAt.current !== null) {
      deadline.current = (deadline.current ?? Date.now()) + Date.now() - feedbackOpenedAt.current;
      feedbackOpenedAt.current = null;
    }
    if (mode === "rounds" && round >= ROUND_LIMIT) { setPhase("summary"); return; }
    const nextId = nextFromQueue(active);
    setRhythmId(nextId);
    setOptions(createAnswerOptions(nextId, difficulty ?? "behandler", active));
    answeredRef.current=false;
    setSelected(null);
    setPaused(false);
    setRound((n) => n + 1);
    setSeed((n) => n + 1);
  };

  const answerButtons = options.map((id) => {
    const value = getRhythm(id);
    const right = selected !== null && id === rhythmId;
    const wrong = selected === id && id !== rhythmId;
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityLabel={value.label}
        accessibilityState={{ disabled: selected !== null }}
        disabled={selected !== null}
        onPress={() => answer(id)}
        style={({ pressed }) => [
          styles.answer,
          difficulty === "paramediciner" && wideAnswers && styles.answerMany,
          narrow && styles.answerCompact,
          right && styles.answerCorrect,
          wrong && styles.answerWrong,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.answerText}>{value.label}</Text>
      </Pressable>
    );
  });

  const correctRhythm = getRhythm(rhythmId);
  const scorePercent = answered ? Math.round(100 * correct / answered) : 0;
  const progress = mode === "rounds" ? (round - (selected ? 0 : 1)) / ROUND_LIMIT : (DURATION - remaining) / DURATION;

  return (
    <Screen backgroundVariant="quiet" focusNavigation={phase === "playing"} contentContainerStyle={styles.page} width={phase === "playing" ? "wide" : "reading"} testID="ekg-rhythm-game-screen">
      <StatusBar style="light" />
      <ToolPageHeader compact backLabel="Tilbage til EKG-træning" onBack={()=>requestExit(onBack)} title="Rytmespil" />

      {phase === "intro" ? (
        <View style={styles.startWrap}>
          <View style={styles.scoreBar}>
            <Text style={styles.overline}>EKG · RYTMEGENKENDELSE</Text>
            <Text style={styles.helper}>Klar til start?</Text>
          </View>
          <EkgLiveMonitor rhythmId="sinus" seed={10} paused={false} />
          <MenuGroup items={[
            { id: "rounds", title: "10 rytmer", description: "Uden tidspres", onPress: () => chooseMode("rounds"), testID: "rhythm-mode-rounds" },
            { id: "timed", title: "60 sekunder", description: "Flest mulige rigtige", onPress: () => chooseMode("timed"), testID: "rhythm-mode-timed" },
          ]} />
          <Text style={styles.disclaimer}>Kurverne er skematiske og ikke klinisk validerede.</Text>
        </View>
      ) : null}

      {phase === "playing" ? (
        <View style={styles.gameWrap}>
          <View style={styles.scoreBar}>
            <Text style={styles.scorePrimary}>{difficulty === "behandler" ? "Behandler" : "Paramediciner"} · {mode === "rounds" ? `Rytme ${round} / ${ROUND_LIMIT}` : `${remaining} sek. tilbage`}</Text>
            <Text style={styles.scoreSecondary}>{correct} / {answered} rigtige</Text>
          </View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, progress * 100))}%` as `${number}%` }]} /></View>
          <EkgLiveMonitor rhythmId={rhythmId} seed={seed} paused={paused || selected !== null} />
          <View style={styles.questionRow}>
            <Text style={styles.question}>Hvilken rytme ser du?</Text>
            {mode === "rounds" ? (
              <Pressable style={styles.pauseButton} onPress={() => setPaused((x) => !x)} accessibilityRole="button">
                <Text style={styles.pauseText}>{paused ? "Afspil" : "Pause"}</Text>
              </Pressable>
            ) : null}
          </View>
          {difficulty === "paramediciner" ? (
            <>
              <Text style={styles.optionHint}>Alle {RHYTHMS.length} svarmuligheder · Rul i listen</Text>
              <ScrollView
                nestedScrollEnabled
                showsVerticalScrollIndicator
                style={styles.optionScroll}
                contentContainerStyle={[styles.answerGrid, narrow && styles.answerGridCompact]}
                testID="rhythm-answer-scroll"
              >
                {answerButtons}
              </ScrollView>
            </>
          ) : (
            <View style={[styles.answerGrid, narrow && styles.answerGridCompact]}>
              {answerButtons}
            </View>
          )}
        </View>
      ) : null}

      {phase === "summary" ? (
        <View style={styles.summary}>
          <Text style={styles.overline}>RUNDE AFSLUTTET</Text>
          <Text style={styles.heroTitle}>Resultat</Text>
          <Text style={styles.bigScore}>{correct} <Text style={styles.bigScoreUnit}>/ {answered}</Text></Text>
          <Text style={styles.helper}>{difficulty === "behandler" ? "Behandler" : "Paramediciner"} · {scorePercent}% korrekte</Text>
          <MenuGroup items={[
            { id: "retry", title: "Spil igen", description: mode === "rounds" ? "Ny runde med 10 rytmer" : "Ny runde på 60 sekunder",
              onPress: () => start(mode, difficulty ?? "behandler") },
            { id: "change", title: "Skift niveau eller spiltype", description: "Tilbage til start", onPress: () => setPhase("intro") },
          ]} />
        </View>
      ) : null}
      <SetupDialog visible={phase === "intro" && setupVisible} title="Vælg sværhedsgrad"
        subtitle={setupMode === "timed" ? "60 sekunder" : "10 rytmer"} onClose={closeSetup}
        testID="difficulty-modal" backdropTestID="difficulty-modal-backdrop"
        footer={<PrimaryButton label="Start spil" disabled={difficulty === null} onPress={startSelectedGame} testID="difficulty-start" />}>
        <View style={[styles.levelBar, compactSetup && styles.levelStack]}>
          {(["behandler", "paramediciner"] as const).map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`${value === "behandler" ? "Behandler" : "Paramediciner"}, ${value === "behandler" ? "4" : RHYTHMS.length} svarmuligheder`}
              accessibilityState={{ selected: difficulty === value }}
              onPress={() => setDifficulty(value)}
              style={({ pressed }) => [styles.levelButton, !compactSetup && styles.levelColumn,
                difficulty === value && styles.levelSelected, pressed && styles.pressed]}
              testID={`difficulty-${value}`}
            >
              <Text style={[styles.levelText, difficulty === value && styles.levelSelectedText]}>
                {value === "behandler" ? "Behandler" : "Paramediciner"}
              </Text>
              <Text style={styles.levelHint}>
                {value === "behandler" ? "4 svarmuligheder" : `Alle ${RHYTHMS.length} rytmer`}
              </Text>
            </Pressable>
          ))}
        </View>
      </SetupDialog>
      <Modal
        visible={phase === "playing" && selected !== null}
        transparent
        animationType="fade"
        onRequestClose={next}
      >
        <View style={styles.resultOverlay}>
          <View style={styles.resultDialog} accessibilityViewIsModal>
            <ScrollView bounces={false} contentContainerStyle={styles.resultBody}>
              <Text style={[styles.resultTitle, { color: selected === rhythmId ? "#67efd4" : "#ffb0a0" }]}>
                {selected === rhythmId ? "Korrekt!" : "Ikke helt"}
              </Text>
              <Text style={styles.resultRhythm}>
                {selected === rhythmId ? correctRhythm.label : `Rigtigt svar: ${correctRhythm.label}`}
              </Text>
              <Text style={styles.resultClue}>{correctRhythm.clue}</Text>
              <Text style={styles.resultScore}>{correct} / {answered} rigtige i alt</Text>
              <PrimaryButton label={mode === "rounds" && round >= ROUND_LIMIT ? "Se resultat" : "Næste rytme"} onPress={next} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const font = Typography.families.sans;
const styles = StyleSheet.create({
  page: { paddingTop: Spacing.xs, paddingBottom: Spacing.xl },
  startWrap: { width: "100%", gap: Spacing.sm },
  gameWrap: { width: "100%", gap: Spacing.sm },
  overline: { fontFamily: font, fontWeight: "600", color: ColorTokens.accent.focus, fontSize: Typography.sizes.caption, letterSpacing: 0.3 },
  heroTitle: { fontFamily: font, color: ColorTokens.text.primary, fontSize: Typography.sizes.sectionTitle, fontWeight: "600" },
  helper: { fontFamily: font, fontSize: 14, color: ColorTokens.text.secondary, lineHeight: 20 },
  levelBar: { flexDirection: "row", gap: Spacing.sm },
  levelStack: { flexDirection: "column" },
  levelColumn: { flex: 1 },
  levelButton: { minWidth: 0, minHeight: 60, alignItems: "center", justifyContent: "center", gap: 3, padding: Spacing.xs,
    borderWidth: 1, borderColor: ColorTokens.border.default, borderRadius: 12, backgroundColor: ColorTokens.surface.tool },
  levelSelected: { borderColor: ColorTokens.accent.selectedBorder, backgroundColor: ColorTokens.accent.selected },
  levelText: { fontFamily: font, color: ColorTokens.text.primary, fontSize: 15, fontWeight: "600" },
  levelSelectedText: { color: ColorTokens.accent.focus },
  levelHint: { fontFamily: font, color: ColorTokens.text.secondary, fontSize: Typography.sizes.caption, textAlign: "center" },
  pressed: { opacity: 0.78 },
  disclaimer: { fontFamily: font, color: ColorTokens.text.secondary, fontSize: Typography.sizes.caption, lineHeight: 16 },
  scoreBar: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", gap: 8 },
  scorePrimary: { fontFamily: font, fontSize: 15, fontWeight: "800", color: "#eaf9f8" },
  scoreSecondary: { fontFamily: font, fontSize: 13, fontWeight: "700", color: "#67efd4" },
  progressTrack: { height: 5, borderRadius: 10, overflow: "hidden", backgroundColor: "rgba(164,222,225,0.18)" },
  progressFill: { height: "100%", backgroundColor: "#65dfd5" },
  questionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  question: { fontFamily: font, flex: 1, color: "#fff", fontSize: 19, fontWeight: "800" },
  pauseButton: { minHeight: 44, paddingHorizontal: 13, justifyContent: "center", borderWidth: 1, borderColor: ColorTokens.border.default, borderRadius: 10 },
  pauseText: { fontFamily: font, fontSize: 13, fontWeight: "700", color: "#fff" },
  answerGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, width: "100%" },
  answerGridCompact: { flexDirection: "column", alignItems: "stretch" },
  optionHint: { fontFamily: font, color: "#c2d6d8", fontSize: 12 },
  optionScroll: { width: "100%", maxHeight: 310 },
  answer: { flexGrow: 1, flexBasis: "47%", minWidth: 0, minHeight: 44, justifyContent: "center", borderRadius: 10, borderWidth: 1, borderColor: ColorTokens.border.divider, backgroundColor: ColorTokens.surface.inverse, paddingHorizontal: 12, paddingVertical: 9 },
  answerMany: { flexBasis: "30%" },
  answerCompact: { flexGrow: 0, flexBasis: "auto", width: "100%" },
  answerCorrect: { backgroundColor: "rgba(41,169,119,0.30)", borderColor: "#67efd4" },
  answerWrong: { backgroundColor: "rgba(184,58,55,0.3)", borderColor: "#ff9c90" },
  answerText: { fontFamily: font, fontSize: 14, lineHeight: 18, fontWeight: "600", color: "#fff" },
  resultOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0, 13, 20, 0.80)", paddingHorizontal: 14, paddingVertical: 20 },
  resultDialog: { width: "100%", maxWidth: 460, maxHeight: "90%", overflow: "hidden", borderRadius: 18, borderWidth: 1, borderColor: "rgba(119,225,214,0.52)", backgroundColor: "#092c35" },
  resultBody: { padding: 20, gap: 12 },
  resultTitle: { fontFamily: font, fontSize: 30, fontWeight: "800" },
  resultRhythm: { fontFamily: font, fontSize: 18, fontWeight: "800", color: "#fff" },
  resultClue: { fontFamily: font, fontSize: 14, lineHeight: 21, color: "#dae7e9" },
  resultScore: { fontFamily: font, fontSize: 17, fontWeight: "800", color: "#67efd4", marginTop: 4 },
  summary: { width: "100%", maxWidth: 580, alignSelf: "center", gap: Spacing.sm },
  bigScore: { fontFamily: font, fontWeight: "800", color: "#67efd4", fontSize: 46 },
  bigScoreUnit: { fontFamily: font, color: "#dcebec", fontSize: 24 },
});
