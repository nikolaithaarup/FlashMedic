// src/features/weekly/WeeklyMcqScreen.tsx

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  Platform,
  Text,
  View,
} from "react-native";

import { useUnloadWarning } from "../../ui/useExerciseExit";
import { useDesktopNavigationGuard } from "../../ui/DesktopShell";
import {
  type ResolvedWeeklyBundle,
} from "../../services/weeklyIndexService";
import { WeeklyPackValidationError } from "../../services/weeklyPackValidation";
import { type QuizAnswer } from "../../services/weeklyEvidence";
import { useWeeklySubmission } from "./useWeeklySubmission";
import {
  EmptyState,
  GroupedRows,
  ErrorState,
  LoadingState,
  NoticeCard,
  PrimaryButton,
  ResultSummary,
  SelectableChoice,
  SecondaryButton,
  Surface,
} from "../../ui/primitives";
import { getWeeklyLockKey, useWeeklyLock } from "./useWeeklyLock";
import { remainingRoundSeconds, quizAnswerPoints } from "./weeklyRoundLogic";
import {
  WeeklyGameFrame,
  WeeklyGameIntro,
  WeeklyGameStatus,
  WeeklyResultModal,
  weeklyGameStyles as styles,
} from "./WeeklyGameUI";

import {
  loadMcqPackByWeekKey,
  loadThisWeeksMcqPack,
  type WeeklyMcqOption,
  type WeeklyMcqQuestion,
} from "../../services/weeklyMcqService";

// ---------- Helpers ----------
function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const mm = minutes.toString().padStart(2, "0");
  const ss = seconds.toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}

type WeeklyMcqScreenProps = {
  headingFont: number;
  buttonFont: number;

  profileNickname?: string | null;
  onAttemptLocked: () => void;
  onBack: () => void;

  // ✅ DEV: force-load specific week doc id (e.g. "2026-W06")
  devWeekKey?: string | null;
};

export function WeeklyMcqScreen({
  headingFont,
  buttonFont,
  profileNickname,
  onAttemptLocked,
  onBack,
  devWeekKey = null,
}: WeeklyMcqScreenProps) {
  // Pack state
  const [packLoaded, setPackLoaded] = useState(false);
  const [loadStatus, setLoadStatus] = useState<
    "loading" | "ready" | "missing" | "invalid" | "error"
  >("loading");
  const [loadMessage, setLoadMessage] = useState("");
  const [loadVersion, setLoadVersion] = useState(0);
  const [resolution, setResolution] =
    useState<ResolvedWeeklyBundle | null>(null);
  const answers = useRef<QuizAnswer[]>([]);
  const submission = useWeeklySubmission("mcq", profileNickname);
  const [weekKey, setWeekKey] = useState<string | null>(null);
  const [topicTitle, setTopicTitle] = useState<string>("Ugens emne");
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [questions, setQuestions] = useState<WeeklyMcqQuestion[]>([]);

  // Game state
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);

  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastPoints, setLastPoints] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);

  const startedAt = useRef(0);
  const answeredRef = useRef(false);
  const advanceRef = useRef(false);
  const startingRef = useRef(false);

  // Use the effective weekKey for lock keys
  const effectiveWeekKey =
    resolution?.canonicalWeekKey ?? devWeekKey ?? weekKey ?? null;

  const lockKey = effectiveWeekKey
    ? getWeeklyLockKey("mcq", effectiveWeekKey)
    : "weekly_lock_mcq_unknown";
  const lock = useWeeklyLock(lockKey);
  const [forceLocked, setForceLocked] = useState(false);

  const isLocked = (lock.locked || forceLocked) && !lock.ignoreLocks;

  const currentQuestion = questions[index];
  const shuffledOptions = useMemo<WeeklyMcqOption[]>(() => currentQuestion ? shuffle(currentQuestion.options) : [], [currentQuestion]);
  const totalQuestions = questions.length;
  const questionNumber = index + 1;
  const timeLabel = formatSeconds(secondsLeft);

  const weeklyTopicBullet = useMemo(() => `- ${topicTitle}`, [topicTitle]);

  // Load pack on mount / when devWeekKey changes
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setPackLoaded(false);
      setLoadStatus("loading");
      setLoadMessage("");

      try {
        const res = devWeekKey
          ? await loadMcqPackByWeekKey(devWeekKey)
          : await loadThisWeeksMcqPack();

        if (cancelled) return;

        if (!res) {
          setWeekKey(devWeekKey ?? null);
          setTopicTitle(
            devWeekKey ? `Ingen quizindhold for ${devWeekKey}` : "Ugens emne",
          );
          setTimeLimit(30);
          setQuestions([]);
          setResolution(null);
          setLoadStatus("missing");
          return;
        }

        setWeekKey(res.weekKey);
        setResolution(res.resolution);
        setTopicTitle(res.pack.topicTitle || "Ugens emne");
        setTimeLimit(res.pack.timeLimitSec || 30);
        setQuestions(res.pack.questions || []);
        setLoadStatus("ready");
      } catch (e) {
        console.error("Failed to load weekly MCQ pack", e);
        if (!cancelled) {
          setQuestions([]);
          setLoadStatus(
            e instanceof WeeklyPackValidationError ? "invalid" : "error",
          );
          setLoadMessage(
            e instanceof Error
              ? e.message
              : "Ugens spørgsmål kunne ikke hentes.",
          );
        }
      } finally {
        if (!cancelled) setPackLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [devWeekKey, loadVersion]);

  useEffect(() => {
    if (!started) setSecondsLeft(timeLimit);
  }, [timeLimit, started]);

  // Use elapsed wall time, not interval ticks. Finalize a question only once.
  const expireQuestion = () => {
    if(answeredRef.current) return;
    answeredRef.current=true;
    advanceRef.current=false;
    answers.current.push({ elapsed: timeLimit, choice: null });
    setSecondsLeft(0);
    setSelectedId(null);
    setTimerRunning(false);
    setShowFeedback(true);
    setLastPoints(0);
    setWrongCount(w=>w+1);
  };
  useEffect(() => {
    if (!timerRunning || !started || showFeedback || finished) return;
    const tick=()=>{
      const remaining=remainingRoundSeconds(startedAt.current,timeLimit,Date.now());
      setSecondsLeft(remaining);
      if(!remaining) expireQuestion();
    };
    tick();
    const interval=setInterval(tick,200);
    return ()=>clearInterval(interval);
  }, [timerRunning, started, showFeedback, finished, timeLimit, index]);

  useEffect(() => {
    setForceLocked(false);
  }, [effectiveWeekKey]);

  const hardResetUi = () => {
    setTimerRunning(false);
    setStarted(false);
    setFinished(false);
    setShowFeedback(false);
    setShowResults(false);
    setIndex(0);
    setSecondsLeft(timeLimit);
    setSelectedId(null);
    setLastPoints(0);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
  };

  const activeRun = started && !finished;
  const exitingRef = useRef(false);
  const lockAndExit = async (proceed: () => void) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setForceLocked(true);
    if (!lock.ignoreLocks) {
      try {
        await lock.lock();
        onAttemptLocked();
      } catch (err) {
        console.error("Failed to lock MCQ game on exit", err);
      }
    }

    hardResetUi();
    proceed();
  };

  const requestExit = (proceed: () => void) => {
    if (exitingRef.current) return;
    if (startingRef.current || activeRun) {
      if(Platform.OS==="web" && typeof window!=="undefined"){if(window.confirm("Afslut spil? Du har kun én chance pr. uge."))void lockAndExit(proceed);return;}
      Alert.alert(
        "Afslut spil?",
        "Er du sikker på, at du vil afslutte spillet? Du har kun én chance pr. uge.",
        [
          { text: "Nej", style: "cancel" },
          {
            text: "Ja",
            style: "destructive",
            onPress: () => void lockAndExit(proceed),
          },
        ],
      );
      return;
    }
    hardResetUi();
    proceed();
  };

  const handleBack = () => requestExit(onBack);
  useDesktopNavigationGuard(requestExit);
  useUnloadWarning(activeRun);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        handleBack();
        return true;
      },
    );
    return () => subscription.remove();
  });

  const handleStart = async () => {
    if (startingRef.current) return;
    if (!lock.loaded) {
      Alert.alert("Indlæser", "Tjekker spilstatus...");
      return;
    }
    if (!packLoaded) {
      Alert.alert("Indlæser", "Henter ugens spørgsmål...");
      return;
    }
    if (isLocked) {
      Alert.alert(
        "Spillet er låst",
        "Du har allerede spillet denne uges quiz.",
      );
      return;
    }
    if (!questions || questions.length === 0) {
      Alert.alert(
        "Ingen spørgsmål",
        devWeekKey
          ? `Ingen MCQ-spørgsmål for ${devWeekKey}.`
          : "Ingen MCQ-spørgsmål til denne uge endnu.",
      );
      return;
    }

    startingRef.current=true;
    if (!lock.ignoreLocks) {
      setForceLocked(true);
      try {
        if (!await lock.lock(true)) {
          startingRef.current = false;
          return;
        }
        onAttemptLocked();
      } catch (err) {
        startingRef.current=false;
        setForceLocked(false);
        console.error("Failed to lock MCQ attempt on start", err);
        Alert.alert("Kunne ikke starte", "Forsøget kunne ikke gemmes sikkert. Prøv igen.");
        return;
      }
    }

    if (exitingRef.current) { startingRef.current = false; return; }
    startingRef.current=false;
    answers.current = [];
    answeredRef.current=false;
    advanceRef.current=false;
    startedAt.current=Date.now();
    setStarted(true);
    setFinished(false);
    setIndex(0);
    setSecondsLeft(timeLimit);
    setSelectedId(null);
    setShowFeedback(false);
    setLastPoints(0);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setTimerRunning(true);
  };

  const handleAnswer = (optionId: string) => {
    if (!started || showFeedback || !currentQuestion || answeredRef.current) return;
    const remaining=remainingRoundSeconds(startedAt.current,timeLimit,Date.now());
    if(!remaining){expireQuestion();return;}

    const sourceOptions =
      shuffledOptions.length > 0 ? shuffledOptions : currentQuestion.options;
    const selectedOption = sourceOptions.find((o) => o.id === optionId);
    if (!selectedOption) return;

    answeredRef.current=true;
    advanceRef.current=false;
    setSecondsLeft(remaining);
    setSelectedId(optionId);
    answers.current.push({
      elapsed: timeLimit - remaining,
      choice: currentQuestion.options.indexOf(selectedOption),
    });
    const isCorrect=!!selectedOption.isCorrect;
    const points=quizAnswerPoints(isCorrect,remaining,timeLimit);

    setLastPoints(points);
    setShowFeedback(true);
    setTimerRunning(false);

    setScore((prev) => prev + points);
    if (isCorrect) setCorrectCount((prev) => prev + 1);
    else setWrongCount((prev) => prev + 1);
  };

  const finishRun = async (finalScore: number) => {
    setForceLocked(true);
    if (!lock.ignoreLocks) {
      try {
        await lock.lock();
        onAttemptLocked();
      } catch (err) {
        console.error("Failed to lock MCQ game on finish", err);
      }
    }

    await submission.submit(finalScore, resolution, !!devWeekKey || lock.ignoreLocks, {
      game: "mcq", rounds: answers.current,
    });
  };

  const handleNext = async () => {
    if(!showFeedback || !answeredRef.current || advanceRef.current) return;
    advanceRef.current=true;
    const nextIndex = index + 1;

    if (nextIndex >= totalQuestions) {
      setStarted(false);
      setFinished(true);
      setShowFeedback(false);
      setSelectedId(null);
      setSecondsLeft(timeLimit);
      setShowResults(true);

      const finalScore = score;
      await finishRun(finalScore);
      return;
    }

    answeredRef.current=false;
    startedAt.current=Date.now();
    setIndex(nextIndex);
    setSelectedId(null);
    setShowFeedback(false);
    setLastPoints(0);
    setSecondsLeft(timeLimit);
    setTimerRunning(true);
  };

  const handleCloseResults = () => {
    setShowResults(false);
    hardResetUi();
    onBack();
  };

  // ---------- Render ----------
  return (
    <WeeklyGameFrame
      focusNavigation={activeRun}
      onBack={handleBack}
      subtitle="Hurtige spørgsmål om ugens emne"
      title="Ugens quiz"
    >
        {resolution?.isFallback ? (
          <NoticeCard title="Kompatibilitetsindhold">
            Ugens spil bruger en ældre version af indholdet. Du kan stadig
            spille og gemme dit resultat.
          </NoticeCard>
        ) : null}
        {loadStatus === "loading" ? (
          <LoadingState title="Henter spørgsmål" />
        ) : null}

        {loadStatus === "missing" ? (
          <EmptyState
            message="Der er endnu ikke udgivet quizindhold til den valgte uge."
            title="Ingen spørgsmål denne uge"
          />
        ) : null}
        {loadStatus === "invalid" || loadStatus === "error" ? (
          <ErrorState
            action={
              <SecondaryButton
                label="Prøv igen"
                onPress={() => setLoadVersion((version) => version + 1)}
              />
            }
            message={loadMessage}
            title={
              loadStatus === "invalid"
                ? "Ugens indhold kunne ikke åbnes"
                : "Ugens spørgsmål kunne ikke hentes"
            }
          />
        ) : null}

        {packLoaded && loadStatus === "ready" && !started && !finished ? (
          <WeeklyGameIntro
            description="Svar så hurtigt og korrekt som muligt på ugens spørgsmål."
            locked={isLocked}
            checking={!lock.loaded}
            failed={lock.failed}
            onStart={handleStart}
            rules={[
              `${totalQuestions} spørgsmål om ugens emne`,
              `${timeLimit} sekunder pr. spørgsmål`,
              "Korrekt svar inden for de første 5 sekunder giver 1000 point",
              "Derefter falder scoren med ca. 32 point pr. sekund",
              "Minimum 200 point for et korrekt svar",
              "Forkert svar eller timeout giver 0 point",
              "Spillet kan kun gennemføres én gang pr. uge",
            ]}
            topic={weeklyTopicBullet}
            topicLabel={
              devWeekKey ? `FORHÅNDSVISNING · ${devWeekKey}` : "UGENS EMNE"
            }
          />
        ) : null}

        {started && currentQuestion ? (
          <>
            <WeeklyGameStatus
              current={questionNumber}
              label="SPØRGSMÅL"
              total={totalQuestions}
              value={`Tid tilbage: ${timeLabel}`}
            />
            <View style={styles.gameStack}>
              <Surface presentation="flat" style={styles.questionCard}>
                <Text style={styles.eyebrow}>{topicTitle}</Text>
                <Text style={styles.title}>{currentQuestion.text}</Text>
              </Surface>
              <GroupedRows>
                {(shuffledOptions.length > 0
                  ? shuffledOptions
                  : currentQuestion.options
                ).map((opt, position) => {
                  const isSelected = selectedId === opt.id;
                  return (
                    <SelectableChoice
                      variant="row"
                      indicator={String.fromCharCode(65 + position)}
                      dimWhenDisabled={false}
                      disabled={showFeedback}
                      key={opt.id}
                      label={opt.text}
                      onPress={() => handleAnswer(opt.id)}
                      state={
                        showFeedback
                          ? opt.isCorrect
                            ? "correct"
                            : isSelected
                              ? "incorrect"
                              : "default"
                          : isSelected
                            ? "selected"
                            : "default"
                      }
                    />
                  );
                })}
              </GroupedRows>

              {showFeedback ? (
                <View style={styles.feedback}>
                  <ResultSummary
                    message={
                      [`${lastPoints} point.`, currentQuestion.explanation]
                        .filter(Boolean)
                        .join(" ")
                    }
                    title={lastPoints > 0 ? "Korrekt svar" : "Ikke korrekt"}
                    tone={lastPoints > 0 ? "success" : "danger"}
                  />
                  <PrimaryButton
                    label={
                      questionNumber === totalQuestions
                        ? "Se resultat"
                        : "Næste spørgsmål"
                    }
                    onPress={handleNext}
                  />
                </View>
              ) : null}
            </View>
          </>
        ) : null}

        <WeeklyResultModal
          closeLabel="Luk"
          message={submission.message || "Ugens quiz er afsluttet."}
          onRequestClose={handleCloseResults}
          rows={[
            {
              label: "Korrekte svar",
              value: `${correctCount} / ${totalQuestions}`,
            },
            { label: "Forkerte / ubesvarede", value: String(wrongCount) },
          ]}
          title="Resultat · Ugens quiz"
          value={`${score} point`}
          visible={showResults}
        />
    </WeeklyGameFrame>
  );
}

export default WeeklyMcqScreen;
