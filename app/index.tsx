// app/index.tsx
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Alert, BackHandler, Platform, useWindowDimensions } from "react-native";

import {
  loadStoredProfile,
  profileForSession,
  saveStoredProfile,
  type StoredUserProfile,
} from "../src/services/userService";

import {
  DRUG_TOPICS,
  type DrugCalcQuestion as DrugCalcQuestionV2,
  type DrugCalcTopic,
  createDrugPracticeGenerator,
} from "../src/features/drugCalc/drugCalcContent";
import {evaluateDrugResponse} from "../src/features/drugCalc/drugCalcVariants";

import { ekgImageLookup } from "../src/data/ekg/imageLookup";
import { replacementImageLookup } from "../src/data/ekg/replacementImageLookup";
import { bundledFlashcards, mergeCatalogue } from "../src/data/bundledFlashcards";
import { validateFlashcardDocuments } from "../src/services/flashcardValidation";
import type { Flashcard } from "../src/types/Flashcard";

import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { collectionGroup, getDocs, query } from "firebase/firestore";
import { auth, db } from "../src/firebase/firebase";

import { useStats } from "../src/features/stats/StatsContext";
import StatsScreen from "../src/features/stats/StatsScreen";

import { SKILLS_ENABLED, SkillsScreen } from "../src/features/skills/entry";
import QuestionBankScreen from "../src/features/questionBank/QuestionBankScreen";
import TheoryScreen from "../src/features/theory/TheoryScreen";
import { THEORY_ENABLED, NARRATION_PREVIEW_ENABLED, publicLearningHash } from "../src/features/theory/availability";
import { lessonById } from "../src/features/theory/lessons";
import { questionBankLessonFromHash, theoryPath } from "../src/features/theory/catalogue";
import { useLearningProgress } from "../src/features/theory/learning/useLearningProgress";
import { learningConnector } from "../src/features/theory/learning/learningSync";
import { ownedRelatedPractice, subjectPracticeOptions, practiceSubjectFromHash, practiceActivityFromHash, practiceSubjectName, type RelatedActivity, type RelatedPracticeContext } from "../src/features/theory/learning/relatedPractice";
import { resolvePracticeFocus } from "../src/features/theory/learning/topicPractice";
import { learningPath, type LearningRoute } from "../src/features/theory/learning/catalogue";
import { ownedPracticeReturn, practiceReturnFromHash, theoryPracticePath, validatedPracticeReturn, type TheoryPracticeContext } from "../src/features/theory/learning/practiceNavigation";
import { HASH_ROUTE_EVENT, listenToHashHistory, preserveHashHistoryMetadata } from "../src/navigation/browserHistory";
import { createGuardedPop } from "../src/navigation/guardedPop";
import { createNavigationGuardRegistry } from "../src/ui/navigationGuards";
import { DesktopShell, type DesktopDestination } from "../src/ui/DesktopShell";
import ExamSummaryScreen from "../src/features/flashcards/ExamSummaryScreen";
import {
  createExamAnswer,
  selectExamCards,
  summarizeExamAnswers,
} from "../src/features/flashcards/examMode";
import WeeklyDevScreen from "../src/features/weekly/WeeklyDevScreen";
import { WeeklyHomeScreen } from "../src/features/weekly/WeeklyHomeScreen";
import { WeeklyMatchScreen } from "../src/features/weekly/WeeklyMatchScreen";
import { WeeklyMcqScreen } from "../src/features/weekly/WeeklyMcqScreen";
import { WeeklyWordScreen } from "../src/features/weekly/WeeklyWordScreen";

import { DrugCalcTrainingScreen } from "../src/features/drugCalc/DrugCalcTrainingScreen";
import { AdminScreen } from "../src/features/admin/AdminScreen";
import { useAdminAccess } from "../src/features/admin/useAdminAccess";
import { GuidedModule } from "../src/features/guidedModules/GuidedModule";
import { lessonQuery, moduleLessonFromHash, routeLesson } from "../src/features/guidedModules/navigation";
import type { GuidedLesson } from "../src/features/guidedModules/types";
import { DrugCalcPracticeScreen } from "../src/features/drugCalc/DrugCalcPracticeScreen";
import { DrugCalcTheoryScreen } from "../src/features/drugCalc/DrugCalcTheoryScreen";
import { AuscultationScreen } from "../src/features/auscultation/AuscultationScreen";
import { EkgImageDrillScreen } from "../src/features/ekgTraining/EkgImageDrillScreen";
import { EkgIntroScreen } from "../src/features/ekgTraining/EkgIntroScreen";
import { EkgTrainingHomeScreen } from "../src/features/ekgTraining/EkgTrainingHomeScreen";
import { EkgRhythmTrainerScreen } from "../src/features/ekgTraining/EkgRhythmTrainerScreen";
import { buildEkgInteractiveImageDrillPool } from "../src/features/ekgTraining/ekgImageDrills";
import { BloodGasReferenceScreen } from "../src/features/bloodGasTraining/BloodGasReferenceScreen";
import { BloodGasValueTrainerScreen } from "../src/features/bloodGasTraining/BloodGasValueTrainerScreen";
import { BloodGasPatternTrainerScreen } from "../src/features/bloodGasTraining/BloodGasPatternTrainerScreen";

import { ContactScreen } from "../src/features/contact/ContactScreen";
import { useSupportForm } from "../src/features/contact/useSupportForm";
import AuthScreen from "../src/features/profile/AuthScreen";
import ProfileScreen from "../src/features/profile/ProfileScreen";

import FlashcardsHomeScreen from "../src/features/flashcards/FlashcardsHomeScreen";
import { getQueueAfterFlashcardScore } from "../src/features/flashcards/quizSession";
import {
  deriveTopicStats,
  selectMistakeReviewCards,
  selectWeakTopicCards,
} from "../src/features/flashcards/learningSelectors";
import type {
  ExamAnswerResult,
  ExamSessionAnswer,
  FlashcardTrainingMode,
} from "../src/types/Learning";
import { HomeBottomBar } from "../src/ui/HomeNavigation";
import HomeScreen from "../src/features/home/HomeScreen";
import PatientCasesScreen from "../src/features/patientCases/PatientCasesScreen";
import StartupSplash from "../src/ui/StartupSplash";
import QuizScreen from "../src/features/quiz/QuizScreen";
import { useTrainingCheckpoint } from "../src/features/flashcards/useTrainingCheckpoint";
import { requestTrainingStart, restoreTrainingCheckpoint, visibleExamSummary, type OwnedExamResult } from "../src/features/flashcards/trainingCheckpoint";
import { confirmReplacement } from "../src/ui/useExerciseExit";
import { recordModuleResult, type TrainingModule } from "../src/features/stats/moduleProgress";

// ---------- Types ----------

console.log("✅ Index rendered");

type CardStats = {
  seen: number;
  correct: number;
  incorrect: number;
  lastSeen: string | null;
};
type StatsMap = Record<string, CardStats>;

type Screen =
  | "auth"
  | "home"
  | "flashcardsHome"
  | "quiz"
  | "examSummary"
  | "stats"
  | "profile"
  | "admin"
  | "weeklyDev"
  | "weeklyHome"
  | "weeklyMcq"
  | "weeklyMatch"
  | "weeklyWord"
  | "contact"
  | "auscultation" | "auscultationLearn" | "auscultationPractice"
  | "auscultationLibrary" | "auscultationScope" | "auscultationCredits"
  | "ekgTrainingHome"
  | "ekgIntro"
  | "ekgRhythmTrainer"
  | "ekgImageDrill"
  | "bloodGasTrainingHome"
  | "bloodGasLearn"
  | "bloodGasRound"
  | "bloodGasFinal"
  | "bloodGasReference"
  | "bloodGasValueTrainer"
  | "bloodGasPatternTrainer"
  | "drugCalcHome"
  | "drugCalcLearn"
  | "drugCalcRound"
  | "drugCalcFinal"
  | "drugCalcTraining"
  | "drugCalcPractice"
  | "drugCalcTheory"
  | "skills"
  | "questionBank"
  | "theory"
  | "patientCases";

const SCREEN_PATHS: Record<Screen, string> = {
  auth: "/#/welcome",
  home: "/",
  flashcardsHome: "/#/flashcards",
  quiz: "/#/flashcards/session",
  examSummary: "/#/flashcards/results",
  stats: "/#/stats",
  profile: "/#/profile",
  admin: "/#/admin",
  weeklyDev: "/#/weekly/dev",
  weeklyHome: "/#/weekly",
  weeklyMcq: "/#/weekly/mcq",
  weeklyMatch: "/#/weekly/match",
  weeklyWord: "/#/weekly/word",
  contact: "/#/contact",
  auscultation: "/#/auskultation",
  auscultationLearn: "/#/auskultation/teori",
  auscultationPractice: "/#/auskultation/traening",
  auscultationLibrary: "/#/auskultation/opslag",
  auscultationScope: "/#/auskultation/stetoskop",
  auscultationCredits: "/#/auskultation/kilder",
  ekgTrainingHome: "/#/ekg",
  ekgIntro: "/#/ekg/intro",
  ekgRhythmTrainer: "/#/ekg/rhythm",
  ekgImageDrill: "/#/ekg/images",
  bloodGasTrainingHome: "/#/vgas",
  bloodGasLearn: "/#/vgas/learn",
  bloodGasRound: "/#/vgas/round",
  bloodGasFinal: "/#/vgas/simulation",
  bloodGasReference: "/#/vgas/reference",
  bloodGasValueTrainer: "/#/vgas/values",
  bloodGasPatternTrainer: "/#/vgas/patterns",
  drugCalcHome: "/#/drug-calculation",
  drugCalcLearn: "/#/drug-calculation/learn",
  drugCalcRound: "/#/drug-calculation/round",
  drugCalcFinal: "/#/drug-calculation/simulation",
  drugCalcTraining: "/#/drug-calculation/train",
  drugCalcPractice: "/#/drug-calculation/practice",
  drugCalcTheory: "/#/drug-calculation/theory",
  patientCases: "/#/patient-cases",
  skills: "/#/skills",
  questionBank: "/#/question-bank",
  theory: "/#/theory",
};

const DESKTOP_ROUTES: Record<DesktopDestination, Screen> = {
  home: "home", skills: "skills", theory: "theory", flashcards: "flashcardsHome", qbank: "questionBank",
  auscultation: "auscultation", cases: "patientCases", ekg: "ekgTrainingHome", drug: "drugCalcHome", vgas: "bloodGasTrainingHome",
  challenges: "weeklyHome", stats: "stats", settings: "profile", contact: "contact",
};
function desktopDestination(screen: Screen): DesktopDestination {
  if (["flashcardsHome", "quiz", "examSummary"].includes(screen)) return "flashcards";
  if (screen.startsWith("auscultation")) return "auscultation";
  if (screen.startsWith("ekg")) return "ekg";
  if (screen.startsWith("bloodGas")) return "vgas";
  if (screen.startsWith("drugCalc")) return "drug";
  if (screen.startsWith("weekly")) return "challenges";
  return ({ skills: "skills", admin: "settings", theory: "theory", questionBank: "qbank", patientCases: "cases", stats: "stats", profile: "settings", contact: "contact" } as Partial<Record<Screen, DesktopDestination>>)[screen] ?? "home";
}
const FOCUSED_DESKTOP_SCREENS = new Set<Screen>(["drugCalcRound", "drugCalcFinal", "bloodGasRound", "bloodGasFinal", "quiz", "examSummary", "drugCalcLearn", "bloodGasLearn", "drugCalcPractice", "drugCalcTheory", "ekgIntro", "ekgRhythmTrainer", "ekgImageDrill", "bloodGasValueTrainer", "bloodGasPatternTrainer"]);

const PATH_SCREENS = new Map(
  Object.entries(SCREEN_PATHS).map(([screen, path]) => [path, screen as Screen]),
);

function validLessonScreen(screen: Screen, hash: string): Screen {
  if ((screen === "drugCalcLearn" || screen === "drugCalcRound") && !moduleLessonFromHash(screen, hash)) return "drugCalcHome";
  if ((screen === "bloodGasLearn" || screen === "bloodGasRound") && !moduleLessonFromHash(screen, hash)) return "bloodGasTrainingHome";
  return screen;
}

function screenForBrowserLocation(): Screen {
  if (typeof window === "undefined") return "home";
  const route = window.location.hash ? `/${window.location.hash.split("?")[0]}` : "/";
  const exact = PATH_SCREENS.get(route);
  if (!SKILLS_ENABLED && exact === "skills") return "home";
  if (!THEORY_ENABLED && exact === "theory") return "home";
  if (!THEORY_ENABLED && exact === "ekgIntro") return "ekgTrainingHome";
  if (exact === "quiz" || exact === "examSummary") return "flashcardsHome";
  return exact ?? "home";
}

type TopicGroup = {
  topic: string;
  subtopics: string[];
};

type UserRole =
  | "student"
  | "ambulancebehandler"
  | "paramediciner"
  | "laegeassistent";

type Gender = "male" | "female" | "not_specified";

type Region =
  | "hovedstaden"
  | "sjaelland"
  | "syddanmark"
  | "midtjylland"
  | "nordjylland"
  | "oestdanmark";

type UserProfile = {
  userId: string | null; // Firebase uid (anonymous user still has uid)
  nickname: string;
  classId: number | null;
  role: UserRole | null;
  gender: Gender | null;
  region: Region | null;
  isAnonymous: boolean;
};

type WeeklyDevOverride =
  | {
      enabled: true;
      kind: "mcq" | "match" | "word";
      weekKey: string;
      round?: number;
    }
  | { enabled: false };

// ---------- App identity ----------

const APP_LOGO = require("../assets/her-icon.png");

// ---------- Helpers ----------

function makeRandomAnonName() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `Bruger${n}`;
}

// Fisher–Yates shuffle
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Lower score = shown earlier
// ✅ FIX: stats can be undefined during initial load; guard it.
function scoreCardForQuiz(card: Flashcard, stats?: StatsMap | null): number {
  const safeStats = stats ?? {};
  const s = safeStats[card.id];
  if (!s || s.seen === 0) return 0;
  const accuracy = s.correct / s.seen;
  return accuracy + s.seen * 0.05;
}

function hydrateCardImages(cards: readonly Flashcard[]): Flashcard[] {
  return cards.map((card) =>
    card.imageKey && ekgImageLookup[card.imageKey]
      ? { ...card, image: ekgImageLookup[card.imageKey] }
      : card,
  );
}

const offlineFlashcards = hydrateCardImages(mergeCatalogue(bundledFlashcards, []));

// ---------- MAIN COMPONENT ----------

export default function Index() {
  const [minimumSplashElapsed, setMinimumSplashElapsed] = useState(Platform.OS !== "web");
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [contentRetry, setContentRetry] = useState(0);

  // ✅ Dev override MUST be inside component (hooks rule)
  const [weeklyDevOverride, setWeeklyDevOverride] = useState<WeeklyDevOverride>(
    {
      enabled: false,
    },
  );

  // -------- Flashcards from backend --------
  const [cards, setCards] = useState<Flashcard[]>(offlineFlashcards);
  const [loadingCards, setLoadingCards] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // -------- Screen & profile --------
  const [screen, setScreen] = useState<Screen>("home");
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const [, refreshBrowserRoute] = useState(0);
  const [storedProfile, setProfile] = useState<UserProfile | null>(null);
  const profile = profileForSession(storedProfile, auth.currentUser);
  // A new guest can press play while Firebase is still assigning their first
  // anonymous UID. Keep only the presentation mounted through that handoff.
  // Storage, sync and writes always use the real owner (trainingOwner).
  const [initialGuestUid, setInitialGuestUid] = useState<string | null>(null);
  const [profileBootstrapReady, setProfileBootstrapReady] = useState(false);
  // Give the FlashMedic welcome screen a calm, consistent minimum display time
  // without cutting short genuinely slow profile restoration.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const timer = window.setTimeout(() => setMinimumSplashElapsed(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  // Keep the first-paint HTML splash in place until both conditions are met.
  useEffect(() => {
    if (Platform.OS === "web" && profileBootstrapReady && minimumSplashElapsed) {
      document.getElementById("synapse-startup")?.remove();
    }
  }, [profileBootstrapReady, minimumSplashElapsed]);

  const guards = useRef(createNavigationGuardRegistry()).current;
  const previousEntry = useRef({href:"",depth:0});
  const guardedPop = useMemo(()=>createGuardedPop(guards,
    delta=>window.history.go(delta),
    entry=>{
      window.history.replaceState({flashMedic:true,depth:entry.depth}, "",entry.href);
      if(entry.href!==previousEntry.current.href)window.dispatchEvent(new PopStateEvent("popstate",{state:window.history.state}));
    }),[guards]);
  const historyReadyRef = useRef(false);
  const suppressHistoryPushRef = useRef(false);
  const historyDepthRef = useRef(0);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const restoreHistory = preserveHashHistoryMetadata();
    const initialScreen = validLessonScreen(screenForBrowserLocation(), window.location.hash);
    const initialLesson = moduleLessonFromHash(initialScreen, window.location.hash);
    window.history.replaceState(
      { flashMedic: true, screen: initialScreen, depth: 0 },
      "",
      initialScreen === "theory" || initialScreen === "questionBank" || (THEORY_ENABLED && practiceSubjectFromHash(window.location.hash,initialScreen)) ? window.location.pathname + publicLearningHash(window.location.hash)
        : SCREEN_PATHS[initialScreen] + (initialLesson ? lessonQuery(initialLesson) : ""),
    );
    historyReadyRef.current = true;
    if (initialScreen !== "home") {
      suppressHistoryPushRef.current = true;
      setScreen(initialScreen);
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { flashMedic?: boolean; screen?: Screen; depth?: number } | null;
      const ownedState = state?.flashMedic && state.screen && Object.prototype.hasOwnProperty.call(SCREEN_PATHS, state.screen);
      const knownHash = PATH_SCREENS.has(window.location.hash ? `/${window.location.hash.split("?")[0]}` : "/");
      const appPath = window.location.pathname === "/" || window.location.pathname === "/index.html";
      // Even a malformed in-document link must pass the active exit guard.
      const guardedLink = !ownedState && guards.active();
      const ownedRoute = appPath && (ownedState || knownHash || guardedLink || window.location.hash.startsWith("#/"));
      const requestedScreen = ownedState && (SKILLS_ENABLED || state.screen !== "skills") && (THEORY_ENABLED || (state.screen !== "theory" && state.screen !== "ekgIntro")) ? state.screen! : screenForBrowserLocation();
      const nextScreen = validLessonScreen(requestedScreen, window.location.hash);
      // These hash entries belong to this screen router. Letting Expo Router
      // reset the root for them would remount Index and erase route/filter state.
      // Keep pathname navigation with Expo, and notify our nested hash router.
      if (ownedRoute) {
        event.stopImmediatePropagation();
        // A newly followed hash has no history marker. While an exercise
        // is guarded it is one forward entry, so cancellation must go back
        // one step, not forward by the depth of the entire exercise.
        const depth = guardedLink ? previousEntry.current.depth + 1 : state?.depth ?? 0;
        if(guardedPop.consume(previousEntry.current,{href:window.location.href,depth}))return;
        const safeHash = knownHash && requestedScreen === nextScreen ? publicLearningHash(window.location.hash) : SCREEN_PATHS[nextScreen].slice(1);
        if (!ownedState || safeHash !== window.location.hash) {
          window.history.replaceState({ flashMedic: true, screen: nextScreen, depth }, "", window.location.pathname + safeHash);
        }
        previousEntry.current={href:window.location.href,depth};
      }
      historyDepthRef.current = window.history.state?.depth ?? 0;
      suppressHistoryPushRef.current = screenRef.current !== nextScreen;
      refreshBrowserRoute(value => value + 1);
      setScreen(nextScreen);
      if (ownedRoute) window.dispatchEvent(new Event(HASH_ROUTE_EVENT));
    };
    const stopListening = listenToHashHistory(handlePopState);
    return () => { stopListening(); restoreHistory(); };
  }, [guardedPop, guards]);

  const navigateBack = useCallback((fallback: Screen, approved=false) => {
    if (
      Platform.OS === "web" &&
      historyReadyRef.current &&
      (window.history.state?.depth ?? historyDepthRef.current) > 0
    ) {
      if(approved)guardedPop.allowOnce();
      window.history.back();
      return;
    }
    if (approved) setScreen(fallback);
    else guards.request(() => setScreen(fallback));
  }, [guardedPop, guards]);

  // Browser Back must never skip first-launch guest/account selection.
  useEffect(() => {
    if (profileBootstrapReady && !profile && screen !== "auth") {
      setScreen("auth");
    } else if (profileBootstrapReady && profile && screen === "auth") {
      setScreen("home");
    }
  }, [profileBootstrapReady, profile, screen]);

  const classLabel = useMemo(() => {
    if (profile?.classId == null) return "";
    return `Behandler ${profile.classId}`;
  }, [profile]);

  const { personalStats, mistakes, recordMistakeAttempt } = useStats(
    profile?.isAnonymous === false ? profile.userId : null,
  );

  // -------- Subject selection --------
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  // -------- Quiz state --------
  const [currentCard, setCurrentCard] = useState<Flashcard | null>(null);
  const [history, setHistory] = useState<Flashcard[]>([]);
  const [upcoming, setUpcoming] = useState<Flashcard[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const quizCompletedRef = useRef(false);
  const [trainingMode, setTrainingMode] = useState<FlashcardTrainingMode>("normal");
  const quizOwner = useRef<string | null>(null);
  const trainingOwner = profile ? (profile.userId ?? "local-guest") : null;
  const signedInOwner = profile?.isAnonymous === false ? profile.userId : null;
  const adminAccess = useAdminAccess(signedInOwner);
  useEffect(() => {
    if (screen !== "admin" || !profileBootstrapReady || !profile || adminAccess !== "denied") return;
    if (Platform.OS === "web" && historyReadyRef.current) {
      window.history.replaceState({ flashMedic: true, screen: "home", depth: historyDepthRef.current }, "", SCREEN_PATHS.home);
    }
    setScreen("home");
  }, [screen, profileBootstrapReady, profile, adminAccess]);
  const openAdmin = adminAccess === "allowed" && signedInOwner ? () => setScreen("admin") : undefined;
  // Keep local guided progress per owner. The unapproved cloud rule rollout
  // remains separate; only the protected preview may attach its listener.
  const syncLearning = useMemo(() => learningConnector(auth, db), []);
  const courseOwner = THEORY_ENABLED && (screen === "theory" || profile?.isAnonymous === false) ? trainingOwner : null;
  const learning = useLearningProgress(courseOwner, NARRATION_PREVIEW_ENABLED && courseOwner && profile?.isAnonymous === false ? syncLearning : undefined);
  const [lessonPractice,setLessonPractice] = useState<TheoryPracticeContext|null>(null);
  const [relatedContext, setRelatedContext] = useState<RelatedPracticeContext | null>(null);
  const scopedEntryHash = Platform.OS === "web" && typeof window !== "undefined" ? window.location.hash : "";
  const scopedEntry = useMemo<RelatedPracticeContext | undefined>(() => {
    const activity=THEORY_ENABLED && trainingOwner ? practiceActivityFromHash(scopedEntryHash, screen) : undefined;
    return activity && trainingOwner ? {owner:trainingOwner,origin:{view:"subject",subject:activity.subjectId},activity} : undefined;
  },[scopedEntryHash,screen,trainingOwner]);
  const related = scopedEntry ?? ownedRelatedPractice(relatedContext, trainingOwner);
  // A scoped entry may have been reloaded before the learner starts a round.
  // Retain only the validated public activity under the current owner, so a
  // nested route that replaces the entry cannot lose its subject return.
  useEffect(() => {
    if (scopedEntry) setRelatedContext(current => current?.owner === scopedEntry.owner &&
      JSON.stringify(current.activity) === JSON.stringify(scopedEntry.activity) ? current : scopedEntry);
  },[scopedEntry]);
  const relatedQuestionSubject = related?.activity.kind === "questions" ? related.activity.subjectId : undefined;
  const relatedCasesSubject = related?.activity.kind === "cases" ? related.activity.subjectId : undefined;
  const relatedEkgSubject = related?.activity.kind === "ekg" ? related.activity.subjectId : undefined;
  useEffect(() => { if (relatedContext && (relatedContext.owner !== trainingOwner || !["theory", "questionBank", "quiz", "contact", "patientCases", "bloodGasLearn", "bloodGasRound", "bloodGasValueTrainer", "bloodGasPatternTrainer", "bloodGasFinal", "bloodGasReference", "drugCalcLearn", "drugCalcRound", "drugCalcPractice", "drugCalcTraining", "drugCalcFinal", "drugCalcTheory", "auscultationLearn", "auscultationPractice", "auscultationLibrary", "auscultationScope", "auscultationCredits", "ekgTrainingHome", "ekgRhythmTrainer", "ekgImageDrill", "ekgIntro"].includes(screen))) setRelatedContext(null); }, [screen, trainingOwner, relatedContext]);
  useEffect(() => { if (screen === "theory" && relatedContext) setRelatedContext(null); }, [screen, relatedContext]);
  const returnToRelated = useCallback((fallback: Screen) => {
    if (!related) return navigateBack(fallback);
    if (Platform.OS === "web") {
      window.history.replaceState({ flashMedic: true, screen: "theory", depth: window.history.state?.depth ?? 0 }, "", learningPath(related.origin));
    }
    setLessonPractice(null);
    setScreen("theory");
  }, [related, navigateBack]);
  const [desktopNavigationKey, setDesktopNavigationKey] = useState(0);
  const navigateDesktop = (destination: DesktopDestination) => {
    if (!SKILLS_ENABLED && destination === "skills") return;
    if (!THEORY_ENABLED && destination === "theory") return;
    const target = DESKTOP_ROUTES[destination];
    if (target === screen && ["home", "stats", "profile", "contact"].includes(target)) return;
    setLessonPractice(null);
    setRelatedContext(null);
    if (Platform.OS === "web" && `${window.location.pathname}${window.location.hash}` !== SCREEN_PATHS[target]) {
      historyDepthRef.current = (window.history.state?.depth ?? historyDepthRef.current) + 1;
      suppressHistoryPushRef.current = false;
      window.history.pushState({ flashMedic: true, screen: target, depth: historyDepthRef.current }, "", SCREEN_PATHS[target]);
    }
    setDesktopNavigationKey(value => value + 1);
    setScreen(target);
  };
  const theoryBrowserHash = Platform.OS === "web" && typeof window !== "undefined" ? window.location.hash : "";
  const [nativeLessonId, setNativeLessonId] = useState<string | null>(null);
  const moduleLesson = Platform.OS === "web" ? moduleLessonFromHash(screen, theoryBrowserHash) : routeLesson(screen, nativeLessonId);
  // One history entry per course visit. Advancing lessons replaces the current
  // entry, so Back from practice reaches the originating lesson in one tap.
  const openModuleRoute = (target: Screen, lesson?: GuidedLesson, replace = false, scopeSubject?: string) => {
    if (Platform.OS === "web") {
      const depth = (window.history.state?.depth ?? historyDepthRef.current) + (replace ? 0 : 1);
      historyDepthRef.current = depth;
      const ordinaryPath = SCREEN_PATHS[target] + (lesson ? lessonQuery(lesson) : "");
      const subject = scopeSubject ?? related?.activity.subjectId;
      const scopedPath = subject && lesson ? ordinaryPath + "&practiceSubject=" + encodeURIComponent(subject) : ordinaryPath;
      const path = subject && practiceActivityFromHash(scopedPath.slice(1),target) ? scopedPath : ordinaryPath;
      const state = { flashMedic: true, screen: target, depth };
      if (replace) window.history.replaceState(state, "", path);
      else window.history.pushState(state, "", path);
      refreshBrowserRoute(value => value + 1);
    } else setNativeLessonId(lesson?.id ?? null);
    setScreen(target);
  };
  // A reloaded or pasted link has no app-owned parent. Replacing it keeps
  // Back on the parent from reopening the screen the learner just exited.
  const leaveModule = (fallback: Screen) => {
    if (Platform.OS === "web" && (window.history.state?.depth ?? historyDepthRef.current) === 0) {
      return guards.request(() => openModuleRoute(fallback, undefined, true));
    }
    navigateBack(fallback);
  };
  const leaveModulePractice = (fallback: Screen) => {
    if (!moduleLesson) return leaveModule(fallback);
    const target = moduleLesson.practice.mode === "drug" ? "drugCalcLearn" : "bloodGasLearn";
    if (Platform.OS === "web" && window.history.state?.depth > 0) return navigateBack(target);
    guards.request(() => openModuleRoute(target, moduleLesson, true));
  };
  const explicitBankRoute = screen === "questionBank" && theoryBrowserHash.split("?")[0] === "#/question-bank";
  const activeTheoryLesson = THEORY_ENABLED ? (explicitBankRoute ? questionBankLessonFromHash(theoryBrowserHash) : lessonPractice?.owner===trainingOwner ? lessonById(lessonPractice?.lessonId) : undefined) : undefined;
  const activePracticeReturn = useMemo(() => {
    if (!THEORY_ENABLED || !activeTheoryLesson) return undefined;
    return explicitBankRoute ? practiceReturnFromHash(theoryBrowserHash) : ownedPracticeReturn(lessonPractice, trainingOwner);
  }, [activeTheoryLesson, explicitBankRoute, theoryBrowserHash, lessonPractice, trainingOwner]);
  const bankFocus = useMemo(()=>relatedQuestionSubject ? subjectPracticeOptions([], relatedQuestionSubject)?.questionFocus : resolvePracticeFocus(activeTheoryLesson,activePracticeReturn),[relatedQuestionSubject,activeTheoryLesson,activePracticeReturn]);
  const openLesson = (route:LearningRoute)=>{
    if(!THEORY_ENABLED)return;
    setLessonPractice(null);
    if(Platform.OS==="web"){
      const depth=(window.history.state?.depth??0)+1;
      historyDepthRef.current=depth;
      window.history.pushState({flashMedic:true,screen:"theory",depth},"",learningPath(route));
    }
    setScreen("theory");
  };
  const returnFromQuestionBank = useCallback(() => {
    if (activeTheoryLesson && trainingOwner) {
      setLessonPractice({ owner: trainingOwner, lessonId: activeTheoryLesson.id, returnTo: activePracticeReturn });
      if (Platform.OS === "web" && (window.history.state?.depth ?? historyDepthRef.current) === 0) {
        // A reloaded focused quiz has no app-owned parent. Replace it with the
        // validated topic or original lesson so its exit cannot loop into the quiz.
        const destination = activePracticeReturn ? learningPath(activePracticeReturn) : theoryPath({ course: activeTheoryLesson.course, lesson: activeTheoryLesson.id });
        window.history.replaceState({ flashMedic: true, screen: "theory", depth: 0 }, "", destination);
        setScreen("theory");
        return;
      }
    }
    navigateBack(activeTheoryLesson ? "theory" : "home");
  }, [activeTheoryLesson, activePracticeReturn, trainingOwner, navigateBack]);
  useLayoutEffect(() => {
    if (Platform.OS !== "web" || !historyReadyRef.current) return;
    if (suppressHistoryPushRef.current) {
      suppressHistoryPushRef.current = false;
      return;
    }
    const basePath = SCREEN_PATHS[screen];
    if (`${window.location.pathname}${window.location.hash.split("?")[0]}` === basePath) return;
    const practiceSubject = screen === "questionBank" ? relatedQuestionSubject : screen === "patientCases" ? relatedCasesSubject : screen === "ekgTrainingHome" ? relatedEkgSubject : undefined;
    const nextPath = practiceSubject ? basePath + "?practiceSubject=" + encodeURIComponent(practiceSubject) : activeTheoryLesson && screen === "questionBank" ? theoryPracticePath(activeTheoryLesson, activePracticeReturn)
      : activeTheoryLesson && screen === "theory" ? activePracticeReturn ? learningPath(activePracticeReturn) : theoryPath({ course: activeTheoryLesson.course, lesson: activeTheoryLesson.id }) : basePath;
    historyDepthRef.current = window.history.state?.depth ?? historyDepthRef.current;
    // The welcome screen is a gate, not an additional Back destination.
    if (screen === "auth" || window.history.state?.screen === "auth") {
      window.history.replaceState({ flashMedic: true, screen, depth: historyDepthRef.current }, "", nextPath);
      return;
    }
    historyDepthRef.current += 1;
    window.history.pushState({ flashMedic: true, screen, depth: historyDepthRef.current }, "", nextPath);
  }, [screen, activeTheoryLesson, activePracticeReturn, relatedQuestionSubject, relatedCasesSubject, relatedEkgSubject]);
  useLayoutEffect(()=>{
    if(Platform.OS==="web"&&historyReadyRef.current){
      previousEntry.current={href:window.location.href,depth:window.history.state?.depth??0};
    }
  },[screen,desktopNavigationKey]);
  const recordModule = (module: TrainingModule, correct: number, total: number) => {
    if (!trainingOwner) return;
    void recordModuleResult(trainingOwner, module, correct, total).catch(error => console.warn("Module progress could not be saved", error));
  };
  const [examSessionCards, setExamSessionCards] = useState<Flashcard[]>([]);
  const [examAnswers, setExamAnswers] = useState<ExamSessionAnswer[]>([]);
  const [examResult, setExamResult] = useState<OwnedExamResult | null>(null);
  const examSummary = visibleExamSummary(trainingOwner, examResult);
  const examSubmittedRef = useRef(false);

  const startRequest = useRef(0);
  // Invalidate a pending start or confirmation after navigation or logout.
  const invalidateStart = useCallback(() => { startRequest.current++; }, []);
  useLayoutEffect(() => invalidateStart, [trainingOwner, screen, invalidateStart]);
  const checkpoint = useTrainingCheckpoint(trainingOwner);
  const { save: saveTraining, clear: clearTraining } = checkpoint;
  useEffect(() => {
    if (quizOwner.current !== trainingOwner) {
      quizOwner.current = null;
      setCurrentCard(null); setHistory([]); setUpcoming([]); setShowAnswer(false); setQuizCompleted(false);
      setExamSessionCards([]); setExamAnswers([]); setExamResult(null);
      examSubmittedRef.current = false;
      quizCompletedRef.current = false;
      setTrainingMode("normal");
      if (screen === "quiz" || screen === "examSummary") setScreen("home");
    }
  }, [trainingOwner, screen]);
  useEffect(() => {
    if (screen !== "quiz" || !currentCard || !trainingOwner || quizOwner.current !== trainingOwner) return;
    if (trainingMode === "exam") return;
    if (quizCompleted) { clearTraining(); return; }
    saveTraining({ version: 1, mode: trainingMode, currentId: currentCard.id, historyIds: history.map(card => card.id), upcomingIds: upcoming.map(card => card.id), showAnswer, savedAt: new Date().toISOString() });
  }, [screen, currentCard, trainingOwner, history, upcoming, showAnswer, quizCompleted, trainingMode, saveTraining, clearTraining]);
  const resumeSavedTraining = () => {
    if (!trainingOwner || !checkpoint.value) return;
    const restored = restoreTrainingCheckpoint(checkpoint.value, cards);
    if (!restored) { Alert.alert("Træning kan ikke fortsættes", "Kortene er ikke længere tilgængelige. Start en ny træning."); return; }
    quizOwner.current = trainingOwner;
    setCurrentCard(restored.current); setHistory(restored.history); setUpcoming(restored.upcoming);
    setShowAnswer(restored.showAnswer); setTrainingMode(restored.mode);
    setQuizCompleted(false); quizCompletedRef.current = false; setScreen("quiz");
  };
  // -------- Drug calc state --------
  const [selectedDrugTopics, setSelectedDrugTopics] = useState<DrugCalcTopic[]>(
    [],
  );
  const [currentDrugQuestion, setCurrentDrugQuestion] =
    useState<DrugCalcQuestionV2 | null>(null);
  const drugRecordedRef = useRef(false);
  const exerciseContext = useRef<string | null>(null);
  const drugGeneratorRef = useRef(createDrugPracticeGenerator());
  const [drugQuestionNumber, setDrugQuestionNumber] = useState(1);
  const [drugAnswer, setDrugAnswer] = useState("");
  const [drugAnswerStatus, setDrugAnswerStatus] = useState<
    "neutral" | "correct" | "incorrect"
  >("neutral");

  // -------- Contact form state --------
  const supportForm = useSupportForm(trainingOwner);
  const [supportReturnOwner, setSupportReturnOwner] = useState<string | null>(null);
  useEffect(() => {
    if (screen !== "contact") setSupportReturnOwner(null);
  }, [screen]);
  const [weeklyLockRefreshToken, setWeeklyLockRefreshToken] = useState(0);

  const notifyWeeklyLockChanged = () => {
    setWeeklyLockRefreshToken((current) => current + 1);
  };

  useEffect(() => {
    if (Platform.OS !== "android") return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        switch (screen) {
          case "flashcardsHome":
          case "stats":
          case "admin":
          case "profile":
          case "contact":
          case "weeklyHome":
          case "drugCalcHome":
          case "bloodGasTrainingHome":
            setScreen("home");
            return true;
          case "ekgTrainingHome":
            if (related?.activity.kind === "ekg") returnToRelated("theory");
            else setScreen("home");
            return true;
          case "patientCases":
            if (related?.activity.kind === "cases") returnToRelated("theory");
            else setScreen("home");
            return true;
          case "theory":
            // The theory screen owns course/lesson Back navigation.
            return false;
          case "questionBank":
            if (related?.activity.kind === "questions") returnToRelated("theory");
            else returnFromQuestionBank();
            return true;
          case "drugCalcPractice":
            setScreen(moduleLesson ? "drugCalcLearn" : "drugCalcTraining");
            return true;
          case "drugCalcRound":
            setScreen("drugCalcLearn");
            return true;
          case "drugCalcFinal":
          case "drugCalcTraining":
          case "drugCalcLearn":
            if (related?.activity.kind === "drug") { returnToRelated("theory"); return true; }
            setScreen("drugCalcHome");
            return true;
          case "drugCalcTheory":
            setScreen("drugCalcHome");
            return true;
          case "ekgRhythmTrainer":
          case "ekgImageDrill":
            setScreen("ekgTrainingHome");
            return true;
          case "bloodGasValueTrainer":
          case "bloodGasPatternTrainer":
            setScreen(moduleLesson ? "bloodGasLearn" : "bloodGasTrainingHome");
            return true;
          case "bloodGasRound":
            setScreen("bloodGasLearn");
            return true;
          case "bloodGasLearn":
            if (related?.activity.kind === "vgas") { returnToRelated("theory"); return true; }
            setScreen("bloodGasTrainingHome");
            return true;
          case "bloodGasFinal":
          case "bloodGasReference":
            setScreen("bloodGasTrainingHome");
            return true;
          case "examSummary":
            handleBackToFlashcards();
            return true;
          case "quiz":
            guards.request(handleHome);
            return true;
          case "weeklyMcq":
          case "weeklyMatch":
          case "weeklyWord":
            return false;
          case "weeklyDev":
            if (__DEV__) {
              setScreen("home");
              return true;
            }
            return false;
          case "auth":
          case "home":
          default:
            return false;
        }
      },
    );

    return () => subscription.remove();
  }, [screen,returnFromQuestionBank,moduleLesson,guards,related,returnToRelated]);

  // -------- Responsive typography --------
  const { width: screenWidth } = useWindowDimensions();
  const baseWidth = 375;
  const scale = Math.min(screenWidth / baseWidth, 1.2);

  const headingFont = 40 * scale;
  const subtitleFont = 20 * scale;
  const buttonFont = 18 * scale;
  const subjectFont = 18 * scale;
  const metaFont = 15 * scale;
  const questionFont = 22 * scale;
  const answerFont = 17 * scale;

  // Wait for Firebase's persisted identity before choosing the local guest
  // fallback. A signed-in offline user follows the normal UID-bound path below.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    let active = true;
    const fallbackTimer = window.setTimeout(() => {
      if (active && !auth.currentUser) setProfileBootstrapReady(true);
    }, 2500);
    void auth.authStateReady()
      .then(() => !active || auth.currentUser ? null : loadStoredProfile(null))
      .then((stored) => {
        if (!active || !stored?.isAnonymous || auth.currentUser) return;
        setProfile((current) => current ?? {
          userId: stored.userId,
          nickname: stored.nickname,
          classId: stored.classId ?? null,
          isAnonymous: stored.isAnonymous,
          role: null,
          gender: null,
          region: null,
        });
      })
      .catch((error) => console.warn("Local profile could not be loaded promptly", error))
      .finally(() => {
        if (!active) return;
        window.clearTimeout(fallbackTimer);
        if (!auth.currentUser) setProfileBootstrapReady(true);
      });
    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  // Firebase auth and local profile bootstrap share one source of truth so a
  // returning e-mail account is recognized even if its local display profile is missing.
  useEffect(() => {
    let active = true;
    setAuthError(null);

    let account: string | null | undefined;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active || auth.currentUser !== user) return;
      const next = user && !user.isAnonymous ? user.uid : null;
      if (account !== undefined && account !== next) {
        setProfile(null);
        setScreen("home");
      }
      account = next;
      if (!user) {
        setAuthReady(false);
        if (active && Platform.OS !== "web") setProfileBootstrapReady(false);
        try {
          await signInAnonymously(auth);
        } catch (e) {
          console.error("Anonymous sign-in failed", e);
          if (active) {
            setAuthError(
              "FlashMedic kunne ikke oprette den anonyme forbindelse, som appen bruger til indhold og resultater.",
            );
            // Web readiness belongs to the local-profile bootstrap. A network
            // failure must not send a returning offline learner to the welcome gate
            // while their IndexedDB profile is still loading.
            if (Platform.OS !== "web") setProfileBootstrapReady(true);
          }
        }
        return;
      }

      setAuthError(null);
      setAuthReady(true);
      if (active && Platform.OS !== "web") setProfileBootstrapReady(false);
      try {
        const stored = await loadStoredProfile(user);
        if (!active || auth.currentUser !== user) return;
        if (stored) {
          // A lost signed-in session must not masquerade as an authenticated account.
          if (user.isAnonymous && !stored.isAnonymous) {
            setProfile(null);
            setScreen("auth");
            return;
          }
          const patched: StoredUserProfile = {
            ...stored,
            userId: user.uid,
            isAnonymous: user.isAnonymous ? stored.isAnonymous : false,
          };
          if (
            stored.userId !== user.uid ||
            stored.isAnonymous !== patched.isAnonymous
          ) {
            await saveStoredProfile(patched);
          }
          if (!active || auth.currentUser !== user) return;
          if (stored.isAnonymous && user.isAnonymous && !stored.userId) setInitialGuestUid(user.uid);
          setProfile({
            userId: user.uid,
            nickname: patched.nickname,
            role: null,
            gender: null,
            region: null,
            classId: patched.classId ?? null,
            isAnonymous: patched.isAnonymous,
          });
          setScreen((current) => current === "auth" ? "home" : current);
          return;
        }

        if (!user.isAnonymous) {
          const nickname = makeRandomAnonName();
          const accountProfile: StoredUserProfile = {
            userId: user.uid,
            nickname,
            classId: null,
            isAnonymous: false,
          };
          await saveStoredProfile(accountProfile);
          if (!active || auth.currentUser !== user) return;
          setProfile({
            userId: user.uid,
            nickname,
            classId: null,
            isAnonymous: false,
            role: null,
            gender: null,
            region: null,
          });
          setScreen((current) => current === "auth" ? "home" : current);
          return;
        }

        setProfile(null);
        setScreen("auth");
      } catch (e) {
        if (!active || auth.currentUser !== user) return;
        console.warn("Failed to bootstrap stored profile", e);
        setProfile(null);
        setScreen("auth");
      } finally {
        if (active && auth.currentUser === user) setProfileBootstrapReady(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // -------- Load cards from Firestore --------
  useEffect(() => {
    if (!authReady) return;

    let cancelled = false;

    const withTimeout = async <T,>(p: Promise<T>, ms: number) => {
      return await Promise.race<T>([
        p,
        new Promise<T>((_, reject) =>
          setTimeout(
            () => reject(new Error(`Firestore timeout after ${ms}ms`)),
            ms,
          ),
        ),
      ]);
    };

    async function loadFromFirestore() {
      try {
        setLoadError(null);

        const q = query(collectionGroup(db, "cards"));
        const snap = await withTimeout(getDocs(q), 12000);

        const validatedCards = validateFlashcardDocuments(
          snap.docs.map((document) => ({
            data: document.data(),
            fallbackId: document.id,
            source: document.ref.path,
          })),
        );

        const hydrated = hydrateCardImages(validatedCards);

        if (!cancelled) {
          setCards(mergeCatalogue(offlineFlashcards, hydrated, snap.docs
            .filter(document=>document.get("reviewStatus")==="retired")
            .map(document=>document.get("id")||document.id)));
          setLoadError(null);
        }
      } catch (err: any) {
        console.warn("Using bundled flashcards because Firestore is unavailable", err);
        if (!cancelled) setLoadError("Kunne ikke hente opdaterede kort. Du kan stadig træne med de gemte kort.");
      } finally {
        if (!cancelled) setLoadingCards(false);
      }
    }

    loadFromFirestore();

    return () => {
      cancelled = true;
    };
  }, [authReady, contentRetry]);

  // -------- Subjects, topics, etc. --------
  const subjects = useMemo(() => {
    if (!cards || cards.length === 0) return [];
    return Array.from(new Set(cards.map((c) => c.subject))).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [cards]);
  const cardsForSelectedSubject = useMemo(() => {
    if (!selectedSubject) return [];
    return cards.filter((c) => c.subject === selectedSubject);
  }, [selectedSubject, cards]);

  const topicGroupsForSelectedSubject: TopicGroup[] = useMemo(() => {
    if (!selectedSubject) return [];
    const map = new Map<string, Set<string>>();

    for (const c of cardsForSelectedSubject) {
      const topic = c.topic ?? "Ukendt";
      const sub = c.subtopic ?? "";
      if (!map.has(topic)) map.set(topic, new Set());
      if (sub) map.get(topic)!.add(sub);
    }

    return Array.from(map.entries())
      .map(([topic, subSet]) => ({
        topic,
        subtopics: Array.from(subSet).sort(),
      }))
      .sort((a, b) => a.topic.localeCompare(b.topic));
  }, [selectedSubject, cardsForSelectedSubject]);

  const allSelectableKeys = useMemo(() => {
    const keys: string[] = [];
    for (const group of topicGroupsForSelectedSubject) {
      if (group.subtopics.length === 0) {
        keys.push(`${group.topic}::<ALL>`);
      } else {
        for (const sub of group.subtopics) {
          keys.push(`${group.topic}::${sub}`);
        }
      }
    }
    return keys;
  }, [topicGroupsForSelectedSubject]);

  const allTopicsSelected =
    allSelectableKeys.length > 0 &&
    selectedKeys.length === allSelectableKeys.length;

  const effectiveCardsForQuiz = useMemo(() => {
    if (!selectedSubject) return [];
    if (selectedKeys.length === 0) return cardsForSelectedSubject;

    return cardsForSelectedSubject.filter((card) => {
      const topic = card.topic ?? "";
      const sub = card.subtopic ?? "";
      const topicKey = `${topic}::<ALL>`;
      const subKey = `${topic}::${sub}`;
      return selectedKeys.includes(subKey) || selectedKeys.includes(topicKey);
    });
  }, [selectedSubject, selectedKeys, cardsForSelectedSubject]);

  const topicStats = useMemo(
    () => deriveTopicStats(personalStats ?? {}, cards),
    [personalStats, cards],
  );
  const weakestTopics = useMemo(
    () => topicStats.filter(({ dataQuality }) => dataQuality === "usable").slice(0, 3),
    [topicStats],
  );
  const mistakeSelection = useMemo(
    () => selectMistakeReviewCards(mistakes, cards),
    [mistakes, cards],
  );

  const beginQuizSession = (
    sessionCards: Flashcard[],
    mode: FlashcardTrainingMode,
    options?: { shuffleCards?: boolean; related?: RelatedPracticeContext },
  ) => {
    const deck =
      options?.shuffleCards === false ? sessionCards : shuffle(sessionCards);
    const [first, ...rest] = deck;
    if (!first) return false;
    const request = ++startRequest.current;
    const user = auth.currentUser;
    void requestTrainingStart(mode, checkpoint.hasPause,
      () => request === startRequest.current && auth.currentUser === user && !!trainingOwner,
      confirmReplacement, () => {
        startRequest.current++;
        quizOwner.current = trainingOwner;
        // The first successful checkpoint save replaces the old deck. Do not
        // clear it beforehand or touch it during an oral exam.
        setHistory([]);
        setUpcoming(rest);
        setCurrentCard(first);
        setShowAnswer(false);
        setQuizCompleted(false);
        quizCompletedRef.current = false;
        setTrainingMode(mode);
        setExamSessionCards(mode === "exam" ? deck : []);
        setExamAnswers([]);
        setExamResult(null);
        examSubmittedRef.current = false;
        setRelatedContext(options?.related ?? null);
        setScreen("quiz");
      });
    return true;
  };

  const openRelatedPractice = (activity: RelatedActivity, origin: LearningRoute) => {
    if (!trainingOwner || !THEORY_ENABLED) return;
    const options = subjectPracticeOptions(cards, activity.subjectId);
    if (!options) return;
    const context: RelatedPracticeContext = { owner: trainingOwner, origin, activity };
    if (!ownedRelatedPractice(context, trainingOwner)) return;
    if (activity.kind === "flashcards") {
      const deck = activity.difficulty ? options.cards.filter(card => card.difficulty === activity.difficulty) : options.cards;
      if (deck.length) beginQuizSession(deck, "normal", { related: context });
    } else if (activity.kind === "questions" && options.questionFocus.questionIds.length) {
      setRelatedContext(context);
      setLessonPractice(null);
      setScreen("questionBank");
    } else if (activity.kind === "cases" && options.cases.length) {
      setRelatedContext(context);
      setScreen("patientCases");
    } else if (activity.kind === "ekg" && options.generalEkg) {
      setRelatedContext(context); setScreen("ekgTrainingHome");
    } else if (activity.kind === "vgas" || activity.kind === "drug" || (activity.kind === "auscultation" && Platform.OS === "web")) {
      const lessons = activity.kind === "vgas" ? options.gas : activity.kind === "drug" ? options.drug : options.auscultation;
      const lesson = lessons.find(item => item.id === activity.lessonId);
      if (lesson) { setRelatedContext(context); openModuleRoute(activity.kind === "vgas" ? "bloodGasLearn" : activity.kind === "drug" ? "drugCalcLearn" : "auscultationLearn", lesson, false, activity.subjectId); }
    }
  };

  // ---------- Quiz control ----------

  const ekgImageDrillCount = useMemo(
    () =>
      buildEkgInteractiveImageDrillPool(cards, {
        imageLookup: ekgImageLookup,
        replacementLookup: replacementImageLookup,
      }).length,
    [cards],
  );

  const handleStartExamMode = () => {
    if (loadingCards) {
      Alert.alert(
        "Indlæser kort",
        "Vent et øjeblik, mens kortene hentes.",
      );
      return;
    }

    const examCandidateCards = selectExamCards({ cards, stats: personalStats ?? {}, mistakes, topicStats });
    if (examCandidateCards.length === 0) {
      Alert.alert(
        "Ingen kort",
        "Der er ingen flashcards klar til eksamensmode endnu.",
      );
      return;
    }

    beginQuizSession(examCandidateCards, "exam", { shuffleCards: false });
  };

  const handleStartQuiz = () => {
    if (!selectedSubject) {
      Alert.alert("Vælg fag", "Du skal vælge et fag først.");
      return;
    }

    if (effectiveCardsForQuiz.length === 0) {
      Alert.alert(
        "Ingen spørgsmål",
        "Der er ingen kort i de valgte emner. Prøv at vælge et andet emne eller alle emner.",
      );
      return;
    }

    // ✅ FIX: personalStats can be undefined during initial load
    const statsSafe = (personalStats ?? {}) as any;

    const scored = effectiveCardsForQuiz.map((card) => ({
      card,
      score: scoreCardForQuiz(card, statsSafe),
    }));

    scored.sort((a, b) => a.score - b.score);
    const orderedCards = scored.map((x) => x.card);
    beginQuizSession(orderedCards, "normal");
  };

  const handleStartAllSubjectsQuiz = () => {
    if (!cards || cards.length === 0) {
      Alert.alert("Ingen kort", "Der er ingen kort klar til træning endnu.");
      return;
    }

    // ✅ FIX: personalStats can be undefined during initial load
    const statsSafe = (personalStats ?? {}) as any;

    const scored = cards.map((card) => ({
      card,
      score: scoreCardForQuiz(card, statsSafe),
    }));

    scored.sort((a, b) => a.score - b.score);
    const orderedCards = scored.map((x) => x.card);
    beginQuizSession(orderedCards, "normal");
  };

  const handleStartMistakeReview = () => {
    if (!beginQuizSession(mistakeSelection.cards, "mistakes")) {
      Alert.alert(
        "Ingen forkerte svar",
        mistakeSelection.orphanedCardIds.length
          ? "De gemte kort er ikke længere tilgængelige. Prøv almindelig blandet træning."
          : "Du har ingen kort, der venter på repetition. Prøv almindelig blandet træning.",
      );
    }
  };

  const handleStartWeakTopics = () => {
    const weakCards = selectWeakTopicCards(topicStats, cards);
    if (!beginQuizSession(weakCards, "weak-topics")) {
      Alert.alert(
        "Ikke nok data endnu",
        "Besvar flere flashcards i samme emne, før FlashMedic kan sammensætte denne træning.",
      );
    }
  };

  // ... (rest of your file is unchanged)
  // KEEP EVERYTHING BELOW EXACTLY AS YOU HAD IT

  const advanceToNextCard = (nextCards: Flashcard[]) => {
    if (!currentCard || nextCards.length === 0) return;
    setHistory((prev) => [...prev, currentCard]);
    setCurrentCard(nextCards[0]);
    setUpcoming(nextCards.slice(1));
    setShowAnswer(false);
  };

  const handlePreviousQuestion = () => {
    if (quizCompleted || !currentCard || history.length === 0) return;

    const newHistory = [...history];
    const previous = newHistory.pop()!;

    setHistory(newHistory);
    setUpcoming((prev) => [currentCard, ...prev]);
    setCurrentCard(previous);
    setShowAnswer(true);
  };

  const handleHome = () => {
    quizOwner.current = null;
    if (related?.activity.kind === "flashcards") returnToRelated("home");
    else setScreen("home");
    setCurrentCard(null);
    setShowAnswer(false);
    setHistory([]);
    setUpcoming([]);
    setQuizCompleted(false);
    quizCompletedRef.current = false;
    setTrainingMode("normal");
    setExamSessionCards([]);
    setExamAnswers([]);
    setExamResult(null);
    examSubmittedRef.current = false;
  };

  // Report the selected flashcard through the same in-app support form.
  const handleReportError = () => {
    if (!currentCard) return;
    supportForm.reportCard(String(currentCard.id), currentCard.question);
    setSupportReturnOwner(trainingOwner);
    setScreen("contact");
  };

  // ---------- Spaced repetition actions ----------
  const submitExamAnswers = (answers: ExamSessionAnswer[]) => {
    if (examSubmittedRef.current || !trainingOwner || quizOwner.current !== trainingOwner) return;
    examSubmittedRef.current = true;

    const uniqueAnswers = [
      ...new Map(answers.map((answer) => [answer.cardId, answer])).values(),
    ];
    const cardById = new Map(examSessionCards.map((card) => [card.id, card]));

    for (const answer of uniqueAnswers) {
      const card = cardById.get(answer.cardId);
      if (!card) continue;
      const known = answer.result === "correct";
      recordMistakeAttempt(card, known, "exam");
    }

    setExamAnswers(uniqueAnswers);
    setExamResult({ owner: trainingOwner, summary: summarizeExamAnswers(uniqueAnswers) });
    setCurrentCard(null);
    setShowAnswer(false);
    setHistory([]);
    setUpcoming([]);
    setQuizCompleted(true);
    quizCompletedRef.current = true;
    setScreen("examSummary");
  };

  const handleExamAnswer = (result: ExamAnswerResult) => {
    if (!currentCard || examSubmittedRef.current) return;
    const nextAnswers = [
      ...examAnswers.filter((answer) => answer.cardId !== currentCard.id),
      createExamAnswer(currentCard, result),
    ];

    if (upcoming.length === 0) {
      submitExamAnswers(nextAnswers);
      return;
    }

    setExamAnswers(nextAnswers);
    setHistory((prev) => [...prev, currentCard]);
    setCurrentCard(upcoming[0]);
    setUpcoming(upcoming.slice(1));
    setShowAnswer(false);
  };

  const handleMarkKnown = () => {
    if (trainingMode === "exam") {
      handleExamAnswer("correct");
      return;
    }
    if (!currentCard || quizCompletedRef.current) return;
    const nextCards = getQueueAfterFlashcardScore(currentCard, upcoming, true);

    if (nextCards.length === 0) {
      quizCompletedRef.current = true;
      recordMistakeAttempt(currentCard, true, trainingMode);
      setQuizCompleted(true);
      return;
    }
    recordMistakeAttempt(currentCard, true, trainingMode);
    advanceToNextCard(nextCards);
  };

  const handleMarkUnknown = () => {
    if (trainingMode === "exam") {
      handleExamAnswer("incorrect");
      return;
    }
    if (!currentCard || quizCompletedRef.current) return;
    recordMistakeAttempt(currentCard, false, trainingMode);

    // Unknown cards stay in the current session and are shown again.
    advanceToNextCard(
      getQueueAfterFlashcardScore(currentCard, upcoming, false),
    );
  };

  // ---------- Drug calc helpers ----------
  const prepareDrugPractice = useCallback((topics: DrugCalcTopic[]) => {
    drugRecordedRef.current = false;
    setSelectedDrugTopics(topics);
    drugGeneratorRef.current = createDrugPracticeGenerator();
    setDrugQuestionNumber(1);
    setCurrentDrugQuestion(drugGeneratorRef.current(topics));
    setDrugAnswer("");
    setDrugAnswerStatus("neutral");
  }, []);

  const startDrugCalcPractice = (topics: DrugCalcTopic[]) => {
    exerciseContext.current = JSON.stringify([trainingOwner, null]);
    prepareDrugPractice(topics);
    setNativeLessonId(null);
    setScreen("drugCalcPractice");
  };

  // A reloaded lesson link starts a fresh filtered exercise. A plain legacy
  // practice link keeps the existing topic chooser.
  useLayoutEffect(() => {
    if (screen !== "drugCalcPractice" || !trainingOwner) return;
    const context = JSON.stringify([trainingOwner, moduleLesson?.id]);
    if (exerciseContext.current === context) return;
    exerciseContext.current = context;
    if (moduleLesson?.practice.mode === "drug") {
      prepareDrugPractice(moduleLesson.practice.topics);
    } else {
      // A different owner or an unfiltered link must not inherit the previous answer.
      setCurrentDrugQuestion(null);
      setSelectedDrugTopics([]);
      setDrugAnswer("");
      setDrugAnswerStatus("neutral");
    }
  }, [screen, trainingOwner, moduleLesson, prepareDrugPractice]);

  const checkDrugAnswer = () => {
    if (drugRecordedRef.current || drugAnswerStatus !== "neutral") return;
    if (!currentDrugQuestion) {
      Alert.alert("Ingen spørgsmål", "Start en opgave først.");
      return;
    }

    const isCorrect = evaluateDrugResponse(currentDrugQuestion, drugAnswer);
    if (isCorrect===null) {
      Alert.alert("Manglende eller ugyldigt svar", "Udfyld alle felter med gyldige værdier.");
      return;
    }

    drugRecordedRef.current = true;
    recordModule("drug", isCorrect ? 1 : 0, 1);
    setDrugAnswerStatus(isCorrect ? "correct" : "incorrect");
  };

  const nextDrugQuestion = () => {
    drugRecordedRef.current = false;
    setDrugQuestionNumber(n => n + 1);
    setCurrentDrugQuestion(drugGeneratorRef.current(selectedDrugTopics));
    setDrugAnswer("");
    setDrugAnswerStatus("neutral");
  };

  // ---------- AuthScreen actions ----------
  // Email sign-in is handled by the UID-bound auth observer. A delayed
  // second profile write would overwrite a returning nickname and redirect
  // the learner out of whichever exercise they just started.
  const enterAsGuest = async (nickname: string) => {
    const isAnonymous = true;
    const user = auth.currentUser;
    const uid = user?.uid ?? null;
    if (user && !user.isAnonymous) return;

    const newProfile: UserProfile = {
      userId: uid,
      nickname,
      role: null,
      gender: null,
      region: null,
      classId: null,
      isAnonymous,
    };

    const toStore: StoredUserProfile = {
      userId: uid,
      nickname: newProfile.nickname,
      classId: newProfile.classId,
      isAnonymous: newProfile.isAnonymous,
    };

    try {
      await saveStoredProfile(toStore);
      if (auth.currentUser && !auth.currentUser.isAnonymous) return;
      setProfile(newProfile);
      setScreen("home");
    } catch (error) {
      console.warn("Failed to save local profile", error);
      Alert.alert(
        "Profilen kunne ikke gemmes",
        "Kontrollér, at appen har adgang til lokal lagring, og prøv igen.",
      );
    }
  };

  const handleBackToFlashcards = () => {
    quizOwner.current = null;
    setCurrentCard(null);
    setShowAnswer(false);
    setHistory([]);
    setUpcoming([]);
    setQuizCompleted(false);
    quizCompletedRef.current = false;
    setTrainingMode("normal");
    setScreen("flashcardsHome");
  };

  const handleRetryExamMode = () => {
    handleStartExamMode();
  };

  const renderScreen = () => {
  // ---------- SCREENS ----------
  // Wait for Firebase and the stored profile before displaying any app route.
  if (!profileBootstrapReady || !minimumSplashElapsed) {
    return <StartupSplash />;
  }
  // The app is intentionally usable as a guest, but that choice must be explicit.
  if (screen === "auth" || !profile) {
    return (
      <AuthScreen
        authError={authError}
        onRetryAuth={() => {
          if (auth.currentUser) return;
          setAuthError(null);
          void signInAnonymously(auth).catch(() => setAuthError("Forbindelsen kunne ikke oprettes. Du kan fortsætte som gæst og træne offline."));
        }}
        headingFont={headingFont}
        subtitleFont={subtitleFont}
        buttonFont={buttonFont}
        suggestedAnonName={makeRandomAnonName()}
        onContinueAnonymous={enterAsGuest}
      />
    );
  }

  if (__DEV__ && screen === "weeklyDev") {
    return (
      <WeeklyDevScreen
        headingFont={headingFont}
        buttonFont={buttonFont}
        onBack={() => navigateBack("home")}
        onStartGame={({ kind, weekKey, round }) => {
          setWeeklyDevOverride({
            enabled: true,
            kind,
            weekKey,
            round,
          });

          if (kind === "mcq") setScreen("weeklyMcq");
          if (kind === "match") setScreen("weeklyMatch");
          if (kind === "word") setScreen("weeklyWord");
        }}
        onClearDevOverride={() => setWeeklyDevOverride({ enabled: false })}
      />
    );
  }

  if (screen === "stats") {
    return (
      <StatsScreen
        key={trainingOwner}
        onLesson={THEORY_ENABLED && Platform.OS==="web"?openLesson:undefined}
        progressOwner={signedInOwner}
        moduleOwner={trainingOwner}
        footer={<HomeBottomBar active="stats" onSelect={setScreen}/>}
        headingFont={headingFont}
        buttonFont={buttonFont}
        subtitleFont={subtitleFont}
        cards={cards}
        onBack={() => navigateBack("home")}
        onTrainMistakes={handleStartMistakeReview}
        onTrainWeakTopics={handleStartWeakTopics}
      />
    );
  }

  if (screen === "quiz" && currentCard && quizOwner.current === trainingOwner) {
    return (
      <QuizScreen
        currentCard={currentCard}
        completed={quizCompleted}
        historyCount={history.length}
        upcomingCount={upcoming.length}
        showAnswer={showAnswer}
        setShowAnswer={setShowAnswer}
        headingFont={headingFont}
        buttonFont={buttonFont}
        subjectFont={subjectFont}
        metaFont={metaFont}
        questionFont={questionFont}
        answerFont={answerFont}
        trainingMode={trainingMode}
        onPrevious={handlePreviousQuestion}
        onHome={handleHome}
        returnToTheory={related?.activity.kind === "flashcards"}
        onPause={trainingMode !== "exam" && !quizCompleted && trainingOwner ? () => setScreen("home") : undefined}
        onMarkKnown={handleMarkKnown}
        onMarkUnknown={handleMarkUnknown}
        onReportError={handleReportError}
      />
    );
  }

  if (screen === "examSummary" && examSummary && quizOwner.current === trainingOwner) {
    const incorrectCards = examSummary.incorrectCardIds
      .map((cardId) => examSessionCards.find((card) => card.id === cardId))
      .filter(Boolean) as Flashcard[];

    return (
      <ExamSummaryScreen
        summary={examSummary}
        incorrectCards={incorrectCards}
        onBackToFlashcards={handleBackToFlashcards}
        onRetry={handleRetryExamMode}
        onTrainMistakes={()=>beginQuizSession(incorrectCards,"mistakes")}
      />
    );
  }

  if (screen === "flashcardsHome") {
    return (
      <FlashcardsHomeScreen
        onStartExam={handleStartExamMode}
        headingFont={headingFont}
        buttonFont={buttonFont}
        metaFont={metaFont}
        subjects={subjects}
        loadingCards={loadingCards}
        selectedSubject={selectedSubject}
        setSelectedSubject={setSelectedSubject}
        selectedKeys={selectedKeys}
        setSelectedKeys={setSelectedKeys}
        topicGroupsForSelectedSubject={topicGroupsForSelectedSubject}
        allSelectableKeys={allSelectableKeys}
        allTopicsSelected={allTopicsSelected}
        onStartAllSubjectsQuiz={handleStartAllSubjectsQuiz}
        disableAllSubjectsQuiz={loadingCards || cards.length === 0}
        onBack={() => navigateBack("home")}
        onStartQuiz={handleStartQuiz}
        pendingMistakeCount={mistakeSelection.cards.length}
        weakestTopics={weakestTopics}
        onStartMistakeReview={handleStartMistakeReview}
        onStartWeakTopics={handleStartWeakTopics}
      />
    );
  }

  if (screen === "weeklyHome") {
    return (
      <WeeklyHomeScreen
        key={trainingOwner}
        headingFont={headingFont}
        subtitleFont={subtitleFont}
        buttonFont={buttonFont}
        lockRefreshToken={weeklyLockRefreshToken}
        onBackToHome={() => navigateBack("home")}
        onOpenMcq={() => setScreen("weeklyMcq")}
        onOpenMatch={() => setScreen("weeklyMatch")}
        onOpenWord={() => setScreen("weeklyWord")}
      />
    );
  }

  if (screen === "weeklyMcq") {
    return (
      <WeeklyMcqScreen
        key={trainingOwner}
        headingFont={headingFont}
        buttonFont={buttonFont}
        profileNickname={profile?.nickname}
        onAttemptLocked={notifyWeeklyLockChanged}
        onBack={() => navigateBack("weeklyHome",true)}
        devWeekKey={
          weeklyDevOverride.enabled && weeklyDevOverride.kind === "mcq"
            ? weeklyDevOverride.weekKey
            : null
        }
      />
    );
  }

  if (screen === "weeklyMatch") {
    return (
      <WeeklyMatchScreen
        key={trainingOwner}
        headingFont={headingFont}
        buttonFont={buttonFont}
        profileNickname={profile?.nickname}
        onAttemptLocked={notifyWeeklyLockChanged}
        onBack={() => navigateBack("weeklyHome",true)}
        devWeekKey={
          weeklyDevOverride.enabled && weeklyDevOverride.kind === "match"
            ? weeklyDevOverride.weekKey
            : null
        }
      />
    );
  }

  if (screen === "weeklyWord") {
    return (
      <WeeklyWordScreen
        key={trainingOwner}
        headingFont={headingFont}
        buttonFont={buttonFont}
        profileNickname={profile?.nickname}
        onAttemptLocked={notifyWeeklyLockChanged}
        onBack={() => navigateBack("weeklyHome",true)}
        devWeekKey={
          weeklyDevOverride.enabled && weeklyDevOverride.kind === "word"
            ? weeklyDevOverride.weekKey
            : null
        }
      />
    );
  }

  if (screen === "contact") {
    return (
      <ContactScreen
        footer={<HomeBottomBar active="contact" onSelect={setScreen}/>}
        form={supportForm}
        returnToCard={Boolean(supportReturnOwner && supportReturnOwner === trainingOwner && currentCard && quizOwner.current === trainingOwner)}
        onBack={() => {
          if (supportReturnOwner && supportReturnOwner === trainingOwner && currentCard && quizOwner.current === trainingOwner) navigateBack("quiz");
          else navigateBack("home");
        }}
      />
    );
  }

  if (screen === "admin" && adminAccess === "checking") return <StartupSplash />;
  if (screen === "admin" && signedInOwner && adminAccess === "allowed") {
    return <AdminScreen key={signedInOwner} owner={signedInOwner} onBack={() => leaveModule("home")} />;
  }
  if (screen === "profile") {
    return (
      <ProfileScreen
        key={trainingOwner}
        onOpenAdmin={openAdmin}
        footer={<HomeBottomBar active="profile" onSelect={setScreen}/>}
        headingFont={headingFont}
        subtitleFont={subtitleFont}
        buttonFont={buttonFont}
        firebaseUid={auth.currentUser?.uid ?? null}
        profile={profile}
        setProfile={setProfile}
        onBack={() => navigateBack("home")}
      />
    );
  }

  if (SKILLS_ENABLED && screen === "skills" && profile && trainingOwner) {
    const owner = (profile.isAnonymous ? "guest:" : "account:") + trainingOwner;
    return <SkillsScreen key={owner} owner={owner} onBack={() => navigateDesktop("home")} />;
  }
  if (THEORY_ENABLED && screen === "theory" && trainingOwner) {
    const session = profile?.isAnonymous && trainingOwner === initialGuestUid ? "local-guest" : trainingOwner;
    return <TheoryScreen learning={learning} key={session} owner={trainingOwner} initialLessonId={activeTheoryLesson?.id} initialRoute={related?.origin ?? activePracticeReturn} practiceCards={cards} onRelatedPractice={openRelatedPractice} onBack={()=>navigateDesktop("home")} onPractice={(lesson, returnTo)=>{setLessonPractice({owner:trainingOwner,lessonId:lesson.id,returnTo:validatedPracticeReturn(lesson.id,returnTo)});setScreen("questionBank");}}/>;
  }
  if (screen === "questionBank" && trainingOwner) {
    return <QuestionBankScreen key={JSON.stringify([trainingOwner,activeTheoryLesson?.id,activePracticeReturn?.topic,relatedQuestionSubject])}
      owner={trainingOwner} lessonFocus={bankFocus} focusReturnLabel={relatedQuestionSubject ? "Tilbage til " + (practiceSubjectName(relatedQuestionSubject) ?? "faget").toLocaleLowerCase("da-DK") : undefined} onBack={related?.activity.kind === "questions" ? () => returnToRelated("theory") : returnFromQuestionBank}
      onOpenLesson={THEORY_ENABLED && Platform.OS==="web"?openLesson:undefined} />;
  }

  if (screen === "patientCases") {
    return <PatientCasesScreen onLesson={THEORY_ENABLED && Platform.OS==="web"?openLesson:undefined} key={JSON.stringify([profile?.userId ?? "guest", relatedCasesSubject ?? null])} userId={profile?.userId ?? null} allowedIds={relatedCasesSubject ? subjectPracticeOptions([],relatedCasesSubject)?.cases.map(c=>c.id) : undefined} onBack={() => related?.activity.kind === "cases" ? returnToRelated("theory") : navigateBack("home")} />;
  }

  if (trainingOwner && (screen === "drugCalcHome" || screen === "drugCalcLearn" || screen === "drugCalcRound" ||
      screen === "drugCalcFinal" || screen === "bloodGasTrainingHome" || screen === "bloodGasLearn" ||
      screen === "bloodGasRound" || screen === "bloodGasFinal")) {
    const drug = screen.startsWith("drugCalc");
    const mode = screen.endsWith("Round") ? "round" : screen.endsWith("Final") ? "final" : "learn";
    const landing = screen === "drugCalcHome" || screen === "bloodGasTrainingHome";
    const home = drug ? "drugCalcHome" : "bloodGasTrainingHome";
    const learn = drug ? "drugCalcLearn" : "bloodGasLearn";
    const openGasTrainer = (target: "bloodGasValueTrainer" | "bloodGasPatternTrainer") => {
      setNativeLessonId(null);
      setScreen(target);
    };
    return <GuidedModule key={trainingOwner + (drug ? ":drug" : ":vgas")} owner={trainingOwner}
      signedIn={!!signedInOwner} mode={mode} lesson={moduleLesson}
      onBack={() => mode === "round" && moduleLesson ? guards.request(() => openModuleRoute(learn, moduleLesson, true)) : (related?.activity.kind === "vgas" && screen === "bloodGasLearn" || related?.activity.kind === "drug" && screen === "drugCalcLearn") ? returnToRelated("theory") : leaveModule(landing ? "home" : home)}
      onLearn={lesson => openModuleRoute(learn, lesson, !landing)}
      onRound={lesson => openModuleRoute(drug ? "drugCalcRound" : "bloodGasRound", lesson, !landing)}
      onSimulation={() => openModuleRoute(drug ? "drugCalcFinal" : "bloodGasFinal", undefined, !landing)}
      onResult={correct => recordModule(drug ? "drug" : "vgas", correct ? 1 : 0, 1)}
      onReference={() => setScreen(drug ? "drugCalcTheory" : "bloodGasReference")}
      onPractice={lesson => {
        if (mode === "round") openModuleRoute(learn, lesson, true);
        exerciseContext.current = null;
        openModuleRoute(lesson.practice.mode === "drug" ? "drugCalcPractice"
          : lesson.practice.mode === "patterns" ? "bloodGasPatternTrainer" : "bloodGasValueTrainer", lesson);
      }}
      {...(drug ? { moduleId: "drug" as const, onTrain: () => setScreen("drugCalcTraining") }
        : { moduleId: "vgas" as const, onValues: () => openGasTrainer("bloodGasValueTrainer"),
          onPatterns: () => openGasTrainer("bloodGasPatternTrainer") })} />;
  }

  if (screen === "drugCalcTraining") {
    return <DrugCalcTrainingScreen onBack={() => leaveModule("drugCalcHome")} onStartPractice={startDrugCalcPractice} />;
  }

  if (screen === "drugCalcPractice") {
    return (
      <DrugCalcPracticeScreen
        headingFont={headingFont}
        subtitleFont={subtitleFont}
        buttonFont={buttonFont}
        currentDrugQuestion={currentDrugQuestion}
        questionNumber={drugQuestionNumber}
        drugAnswer={drugAnswer}
        setDrugAnswer={setDrugAnswer}
        drugAnswerStatus={drugAnswerStatus}
        onCheckAnswer={checkDrugAnswer}
        onNextQuestion={nextDrugQuestion}
        backLabel={moduleLesson ? "Tilbage til teorien" : undefined}
        onBack={() => leaveModulePractice("drugCalcTraining")}
        availableTopics={DRUG_TOPICS}
        selectedTopics={selectedDrugTopics}
        setSelectedTopics={setSelectedDrugTopics}
        onStartWithTopics={startDrugCalcPractice}
      />
    );
  }

  if (screen === "drugCalcTheory") {
    return (
      <DrugCalcTheoryScreen
        headingFont={headingFont}
        subtitleFont={subtitleFont}
        buttonFont={buttonFont}
        onBack={() => leaveModule("drugCalcHome")}
      />
    );
  }

  if (Platform.OS === "web" && trainingOwner && (screen === "auscultation" || screen === "auscultationLearn" ||
    screen === "auscultationPractice" || screen === "auscultationLibrary" || screen === "auscultationScope" || screen === "auscultationCredits")) {
    return <AuscultationScreen key={trainingOwner} owner={trainingOwner} view={screen} lesson={moduleLesson}
      open={openModuleRoute} onBack={() => related?.activity.kind === "auscultation" && screen === "auscultationLearn" ? returnToRelated("theory") : leaveModule(screen === "auscultation" ? "home" :
        screen === "auscultationLearn" && moduleLesson ? "auscultationLearn" : "auscultation")} />;
  }

  if (screen === "ekgTrainingHome") {
    return (
      <EkgTrainingHomeScreen key={trainingOwner} onRhythmResult={correct=>recordModule("ekg",Number(correct),1)}
        imageDrillCount={ekgImageDrillCount}
        imageDrillLoading={loadingCards}
        onBack={() => related?.activity.kind === "ekg" ? returnToRelated("theory") : navigateBack("home")}
        onStartRhythmTrainer={() => setScreen("ekgRhythmTrainer")}
        onStartIntro={THEORY_ENABLED ? () => setScreen("ekgIntro") : undefined}
        onStartImageDrill={() => setScreen("ekgImageDrill")}
      />
    );
  }

  if (screen === "bloodGasReference") {
    return <BloodGasReferenceScreen onBack={() => leaveModule("bloodGasTrainingHome")} />;
  }
  if (screen === "bloodGasValueTrainer" || screen === "bloodGasPatternTrainer") {
    const Trainer = screen === "bloodGasValueTrainer" ? BloodGasValueTrainerScreen : BloodGasPatternTrainerScreen;
    return <Trainer key={moduleLesson?.id ?? "direct"}
      related={moduleLesson?.practice.mode !== "drug" ? moduleLesson?.practice.related : undefined}
      backLabel={moduleLesson ? "Tilbage til teorien" : undefined}
      onResult={(correct, total) => recordModule("vgas", correct, total)}
      onBack={() => leaveModulePractice("bloodGasTrainingHome")} />;
  }

  if (screen === "ekgIntro" && THEORY_ENABLED) {
    return <EkgIntroScreen onBack={() => navigateBack("ekgTrainingHome", true)} onStartRhythmTrainer={() => setScreen("ekgRhythmTrainer")} />;
  }

  if (screen === "ekgRhythmTrainer") {
    return <EkgRhythmTrainerScreen onBack={() => navigateBack("ekgTrainingHome", true)} />;
  }

  if (screen === "ekgImageDrill") {
    return (
      <EkgImageDrillScreen
        onResult={(correct, total) => recordModule("ekg", correct, total)}
        cards={cards}
        loadingCards={loadingCards}
        onBack={() => navigateBack("ekgTrainingHome", true)}
      />
    );
  }

  // HOME
  return (
    <HomeScreen
      onResume={checkpoint.value && restoreTrainingCheckpoint(checkpoint.value, cards) ? resumeSavedTraining : undefined}
      resumeError={checkpoint.error}
      onDiscardResume={checkpoint.value ? checkpoint.clear : undefined}
      onSelectTab={setScreen}
      headingFont={headingFont}
      subtitleFont={subtitleFont}
      loadingCards={loadingCards}
      loadError={loadError ?? authError}
      onRetryContent={() => {
        if (auth.currentUser) setContentRetry((value) => value + 1);
        else {
          setAuthError(null);
          void signInAnonymously(auth).catch(() => setAuthError("Forbindelsen kunne ikke oprettes. Du kan stadig træne offline."));
        }
      }}
      profileIsAnonymous={auth.currentUser?.isAnonymous ?? !!profile?.isAnonymous}
      classLabel={classLabel}
      appLogo={APP_LOGO}
      onOpenProfile={() => setScreen("profile")}
      onOpenAdmin={openAdmin}
      onOpenWeeklyHome={() => setScreen("weeklyHome")}
      onOpenWeeklyDev={__DEV__ ? () => setScreen("weeklyDev") : undefined}
      onOpenSkills={SKILLS_ENABLED ? () => setScreen("skills") : undefined}
      onOpenTheory={THEORY_ENABLED?()=>{setLessonPractice(null);setScreen("theory");}:undefined}
      onOpenQuestionBank={() => {setLessonPractice(null);setScreen("questionBank");}}
      onOpenFlashcardsHome={() => setScreen("flashcardsHome")}
      onOpenPatientCases={() => setScreen("patientCases")}
      onOpenDrugCalcHome={() => setScreen("drugCalcHome")}
      onOpenAuscultation={Platform.OS === "web" ? () => setScreen("auscultation") : undefined}
      onOpenEkgTraining={() => setScreen("ekgTrainingHome")}
      onOpenBloodGasTraining={() => setScreen("bloodGasTrainingHome")}
    />
  );
  };
  return <DesktopShell guards={guards} skillsEnabled={SKILLS_ENABLED} enabled={profileBootstrapReady && minimumSplashElapsed && Boolean(profile) && screen !== "auth"} active={desktopDestination(screen)} focused={FOCUSED_DESKTOP_SCREENS.has(screen)} onNavigate={navigateDesktop}>
    <React.Fragment key={desktopNavigationKey}>{renderScreen()}</React.Fragment>
  </DesktopShell>;
}
