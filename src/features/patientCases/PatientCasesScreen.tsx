import { firstImpression } from './firstImpression';
import { CaseBriefing, CaseSound, PriorFindings } from './CaseBriefing';
import { PracticeSyringe, practiceStrength } from './CaseEquipment';
import { sceneAt, casePhase, presentStep, priorMeasurements, type Briefing } from './caseJourney';
import { useCaseProgress } from './useCaseProgress';
import { useCaseCheckpoint } from './useCaseCheckpoint';
import { createCaseCheckpoint, restoreCaseCheckpoint } from './caseCheckpoint';
import {
  filterProgress,
  progressFilters,
  summarizeProgress,
  progressForMonth,
  subjectProgress,
  recommendedCase,
  type ProgressFilter,
} from './caseProgress';
import { curriculumMap } from './curriculumMap';
import React, { useState } from 'react';
import {
  Image,
  Keyboard,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { ColorTokens as C, Spacing, Radii } from '../../../constants/theme';
import { MenuGroup, Screen, SetupDialog, ToolPageHeader } from '../../ui/primitives';
import { patientCases } from './cases';
import {
  type Answer,
  type PatientCase,
  type Step,
  correctText,
  grade,
  parseNumber,
  pickCase,
  ready,
  levels,
  subjects,
  assignPair,
  type Level,
} from './caseEngine';
import CaseScale from './CaseScale';
import PatientMonitorModal from './PatientMonitorModal';
import { monitorRhythm, monitorReadings, otherCaseObservations } from './patientMonitorModel';
import { EkgLiveMonitor } from '../ekgTraining/game/EkgLiveMonitor';
import { liveRhythmForStep, caseRhythmSeed } from './caseRhythms';
import { VisualExercise, ChainExercise } from './VisualExercise';
import { danishWeekStart, weeklySchedule } from './weeklyCase';
import { monthlyCase, monthEdition } from './monthlyCase';
import { ekgImageLookup } from '../../data/ekg/imageLookup';
import FullscreenEkgImageModal from '../flashcards/components/FullscreenEkgImageModal';

function Button({
  label,
  onPress,
  selected = false,
  disabled = false,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.button,
        selected && s.selected,
        primary && s.primary,
        disabled && s.disabled,
        pressed && s.pressed,
      ]}
    >
      <Text style={[s.body, primary && s.primaryText]}>{label}</Text>
    </Pressable>
  );
}
function Question({
  step,
  caseId,
  edition,
  onNext,
  last,
  header,
  context,
  onSubmit,
}: {
  step: Step;
  caseId: string;
  edition?: string;
  onNext: (correct: boolean) => void;
  last: boolean;
  header: React.ReactNode;
  context: React.ReactNode;
  onSubmit: () => void;
}) {
  const strength = practiceStrength(caseId, step);
  const [answer, setAnswer] = useState<Answer>(null);
  const [raw, setRaw] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [rightActive, setRightActive] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [monitorPaused, setMonitorPaused] = useState(
    () =>
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const rhythm = Platform.OS === 'web' ? liveRhythmForStep(caseId, step) : undefined;
  const image = step.imageKey ? ekgImageLookup[step.imageKey] : undefined;
  const list = Array.isArray(answer) ? answer : [];
  const pairs = answer !== null && typeof answer === 'object' && !Array.isArray(answer) ? answer : {};
  const correct = grade(step, answer);
  const toggle = (id: string) => setAnswer(list.includes(id) ? list.filter((v) => v !== id) : [...list, id]);
  const pair = (leftId: string, rightId: string) => {
    setAnswer(assignPair(pairs, leftId, rightId));
    setActive(null);
    setRightActive(null);
  };
  const unpair = (leftId: string) => {
    setAnswer(Object.fromEntries(Object.entries(pairs).filter(([key]) => key !== leftId)));
    setActive(null);
    setRightActive(null);
  };
  const tapLeft = (id: string) => {
    if (submitted) return;
    if (rightActive !== null) {
      pair(id, rightActive);
      return;
    }
    if (pairs[id]) {
      unpair(id);
      return;
    }
    setActive(active === id ? null : id);
  };
  const tapRight = (id: string) => {
    if (submitted) return;
    if (active !== null) {
      pair(active, id);
      return;
    }
    const owner = Object.keys(pairs).find((key) => pairs[key] === id);
    if (owner) {
      unpair(owner);
      return;
    }
    setRightActive(rightActive === id ? null : id);
  };
  const pairColors = ['#5EEAD4', '#F2CE78', '#A9B9FF', '#F3A9C7', '#A9DA87', '#D4B5FF'];
  const renderTile = (item: { id: string; text: string }, side: 'left' | 'right') => {
    if (step.kind !== 'match') return null;
    const owner = side === 'left' ? item.id : Object.keys(pairs).find((k) => pairs[k] === item.id);
    const paired = owner !== undefined && !!pairs[owner];
    const i = step.left.findIndex((l) => l.id === owner);
    const picked = side === 'left' ? active === item.id : rightActive === item.id;
    const color = paired
      ? submitted
        ? pairs[owner!] === step.correct[owner!]
          ? C.semantic.success
          : C.semantic.warning
        : pairColors[Math.max(0, i) % pairColors.length]
      : picked
        ? C.accent.focus
        : C.border.default;
    const partner = paired
      ? side === 'left'
        ? step.right.find((r) => r.id === pairs[owner!])?.text
        : step.left.find((l) => l.id === owner)?.text
      : undefined;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        accessibilityState={{ selected: picked, disabled: submitted }}
        accessibilityLabel={item.text + (partner ? ', parret med ' + partner : '')}
        accessibilityHint={paired ? 'Tryk for at fjerne parret' : 'Tryk for at vælge'}
        disabled={submitted}
        onPress={() => (side === 'left' ? tapLeft(item.id) : tapRight(item.id))}
        style={({ pressed }) => [
          s.matchTile,
          { borderColor: color },
          picked && s.selected,
          paired && { backgroundColor: color + '18' },
          pressed && s.pressed,
        ]}
      >
        <Text style={s.matchText}>{item.text}</Text>
        {paired && (
          <View style={s.pairMarker}>
            <Feather
              name={submitted ? (pairs[owner!] === step.correct[owner!] ? 'check' : 'x') : 'link'}
              size={13}
              color={color}
            />
            <Text style={[s.pairLabel, { color }]}>{i + 1}</Text>
          </View>
        )}
      </Pressable>
    );
  };
  const action = submitted ? (
    <Button primary label={last ? 'Se resultat' : 'Næste spørgsmål'} onPress={() => onNext(correct)} />
  ) : (
    <Button
      primary
      label="Bekræft svar"
      disabled={!ready(step, answer) || Boolean(!rhythm && step.imageKey && (!image || imageFailed))}
      onPress={() => {
        Keyboard.dismiss();
        setSubmitted(true);
        onSubmit();
      }}
    />
  );
  return (
    <Screen
      backgroundVariant="quiet"
      focusNavigation
      testID="patient-cases-screen"
      keyboardAware
      contentContainerStyle={s.container}
      scrollToTopKey={submitted ? 'feedback' : 'answer'}
      footerPlacement="bottom"
      footer={<View style={s.footer}>{action}</View>}
    >
      <StatusBar style="light" />
      {header}
      <View style={s.caseLayout}>
        <View style={s.contextPanel}>{context}</View>
        <View style={[s.questionPanel, s.stack]}>
          {submitted && (
            <View
              accessibilityLiveRegion="polite"
              testID="case-feedback"
              style={[s.feedback, { borderColor: correct ? C.semantic.success : C.semantic.warning }]}
            >
              <Text style={[s.question, { color: correct ? C.semantic.success : C.semantic.warning }]}>
                {correct ? 'Korrekt!' : 'Ikke helt'}
              </Text>
              <Text style={s.body}>{step.explanation}</Text>
              {!correct && (
                <>
                  <Text style={s.accent}>KORREKT SVAR</Text>
                  <Text style={s.body}>{correctText(step)}</Text>
                </>
              )}
            </View>
          )}
          {rhythm ? (
            <View style={s.monitorStack}>
              <EkgLiveMonitor
                rhythmId={rhythm}
                seed={caseRhythmSeed(caseId, step.id, edition)}
                paused={monitorPaused || submitted}
                compact
              />
              <View style={s.monitorControls}>
                <Text style={[s.caption, s.grow]}>Rytmesimulation · ikke 12-aflednings-EKG</Text>
                {!submitted && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={monitorPaused ? 'Afspil EKG' : 'Sæt EKG på pause'}
                    onPress={() => setMonitorPaused((v) => !v)}
                    style={s.monitorAction}
                  >
                    <Feather name={monitorPaused ? 'play' : 'pause'} size={16} color={C.accent.focus} />
                    <Text style={s.caption}>{monitorPaused ? 'Afspil' : 'Pause'}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ) : (
            step.imageKey &&
            (image && !imageFailed ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Åbn EKG i fuld skærm"
                  onPress={() => setZoom(true)}
                  style={s.ecgFrame}
                >
                  <Image
                    source={image}
                    resizeMode="contain"
                    style={s.ecgImage}
                    accessibilityLabel="EKG til fortolkning"
                    onError={() => setImageFailed(true)}
                  />
                  <Text style={s.ecgHint}>Forstør EKG ↗</Text>
                </Pressable>
                {zoom && (
                  <FullscreenEkgImageModal
                    visible
                    imageSource={image}
                    rotate={false}
                    onClose={() => setZoom(false)}
                  />
                )}
              </>
            ) : (
              <View style={s.update}>
                <Text style={s.body}>EKG kunne ikke indlæses. Gå tilbage og prøv igen.</Text>
              </View>
            ))
          )}
          <Text testID="case-question" style={s.question}>
            {step.prompt}
          </Text>
          {strength && (
            <PracticeSyringe
              strength={strength}
              volume={typeof answer === 'number' ? answer : 0}
              onChange={setAnswer}
              disabled={submitted}
            />
          )}
          {(step.kind === 'choice' || step.kind === 'multi') && (
            <View style={s.answerGroup}>
              {step.options.map((o) => {
                const chosen = step.kind === 'choice' ? answer === o.id : list.includes(o.id);
                const right = step.kind === 'choice' ? o.id === step.correct : step.correct.includes(o.id);
                const feedback = submitted ? (right ? 'right' : chosen ? 'wrong' : null) : null;
                return (
                  <Pressable
                    key={o.id}
                    accessibilityRole={step.kind === 'multi' ? 'checkbox' : 'button'}
                    accessibilityState={{
                      selected: chosen,
                      checked: step.kind === 'multi' ? chosen : undefined,
                      disabled: submitted,
                    }}
                    disabled={submitted}
                    onPress={() => (step.kind === 'choice' ? setAnswer(o.id) : toggle(o.id))}
                    style={({ pressed }) => [
                      s.button,
                      s.answerOption,
                      chosen && s.selected,
                      feedback === 'right' && s.rightOption,
                      feedback === 'wrong' && s.wrongOption,
                      pressed && s.pressed,
                    ]}
                  >
                    <Text style={[s.body, s.grow]}>{o.text}</Text>
                    {feedback ? (
                      <Feather
                        name={feedback === 'right' ? 'check-circle' : 'x-circle'}
                        size={19}
                        color={feedback === 'right' ? C.semantic.success : C.semantic.warning}
                      />
                    ) : step.kind === 'multi' ? (
                      <Feather
                        name={chosen ? 'check-square' : 'square'}
                        size={18}
                        color={chosen ? C.accent.focus : C.text.secondary}
                      />
                    ) : chosen ? (
                      <Feather name="check" size={18} color={C.accent.focus} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          )}
          {!strength && step.kind === 'number' && (
            <View style={s.numberRow}>
              {step.unit === 'ml' && step.id === 'balance' && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Skift fortegn"
                  disabled={submitted}
                  style={s.button}
                  onPress={() => {
                    const v = raw.startsWith('-') ? raw.slice(1) : '-' + raw;
                    setRaw(v);
                    setAnswer(parseNumber(v));
                  }}
                >
                  <Text style={s.body}>±</Text>
                </Pressable>
              )}
              <TextInput
                accessibilityLabel={`Svar i ${step.unit}`}
                style={s.input}
                keyboardType="decimal-pad"
                inputMode="decimal"
                autoCorrect={false}
                autoCapitalize="none"
                selectTextOnFocus={false}
                value={raw}
                placeholder="Indtast svar"
                placeholderTextColor={C.text.muted}
                editable={!submitted}
                onChangeText={(v) => {
                  setRaw(v);
                  setAnswer(parseNumber(v));
                }}
              />
              <Text style={s.body}>{step.unit}</Text>
            </View>
          )}
          {step.kind === 'scale' && (
            <CaseScale
              min={step.min}
              max={step.max}
              step={step.step}
              unit={step.unit}
              value={typeof answer === 'number' ? answer : null}
              disabled={submitted}
              onChange={setAnswer}
            />
          )}
          {step.kind === 'match' && (
            <View style={s.stack}>
              <View style={s.summaryRow}>
                <Text style={s.meta}>Forbind felterne.</Text>
                <Text style={s.accent}>
                  {Object.keys(pairs).length}/{step.left.length}
                </Text>
              </View>
              <View style={s.matchGrid}>
                <View style={s.matchColumn}>{step.left.map((item) => renderTile(item, 'left'))}</View>
                <View style={s.matchColumn}>{step.right.map((item) => renderTile(item, 'right'))}</View>
              </View>
              {!submitted && Object.keys(pairs).length > 0 && (
                <View style={s.summaryRow}>
                  <Text style={s.caption}>Tryk på et par for at ophæve.</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setAnswer(null);
                      setActive(null);
                      setRightActive(null);
                    }}
                    style={s.smallAction}
                  >
                    <Text style={s.link}>Nulstil</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
          {step.kind === 'short' && (
            <TextInput
              accessibilityLabel="Skriv kort fagligt svar"
              style={s.input}
              value={raw}
              placeholder="Skriv svaret"
              placeholderTextColor={C.text.muted}
              editable={!submitted}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="done"
              onChangeText={(v) => {
                setRaw(v);
                setAnswer(v);
              }}
            />
          )}
          {step.kind === 'classify' && (
            <View style={s.stack}>
              <Text style={s.meta}>
                {Object.keys(pairs).length}/{step.items.length} placeret
              </Text>
              {step.items.map((item) => (
                <View key={item.id} style={s.classifyRow}>
                  <Text style={s.rowTitle}>{item.text}</Text>
                  <View style={s.classifyChoices}>
                    {step.categories.map((cat) => {
                      const chosen = pairs[item.id] === cat.id;
                      const good = submitted && chosen && step.correct[item.id] === cat.id;
                      const bad = submitted && chosen && !good;
                      return (
                        <Pressable
                          key={cat.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected: chosen, disabled: submitted }}
                          accessibilityLabel={item.text + ': ' + cat.text}
                          disabled={submitted}
                          onPress={() => setAnswer({ ...pairs, [item.id]: cat.id })}
                          style={({ pressed }) => [
                            s.classifyChoice,
                            chosen && s.selected,
                            good && { borderColor: C.semantic.success },
                            bad && { borderColor: C.semantic.warning },
                            pressed && s.pressed,
                          ]}
                        >
                          <Text style={[s.chipText, chosen && s.activeText]}>{cat.text}</Text>
                          {(good || bad || chosen) && (
                            <Feather
                              name={bad ? 'x' : good ? 'check' : 'check-circle'}
                              size={15}
                              color={bad ? C.semantic.warning : good ? C.semantic.success : C.accent.focus}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          )}
          {step.kind === 'order' && (
            <ChainExercise step={step} selected={list} disabled={submitted} onChange={setAnswer} />
          )}
          {!strength && (step.kind === 'hotspot' || step.kind === 'model' || step.kind === 'clues') && (
            <VisualExercise step={step} answer={answer} submitted={submitted} onChange={setAnswer} />
          )}
        </View>
      </View>
    </Screen>
  );
}
function Chip({
  label,
  onPress,
  selected = false,
  disabled = false,
  done = false,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  done?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.chip, selected && s.selected, disabled && s.disabled, pressed && s.pressed]}
    >
      <Text style={[s.chipText, selected && s.activeText]}>{label}</Text>
      {done && <Feather name="check" color={C.semantic.success} size={14} />}
    </Pressable>
  );
}
type CasesProps = {
  onBack: () => void;
  userId?: string | null;
  onResult?: (correct: number, total: number) => void;
};
export default function PatientCasesScreen(props: CasesProps) {
  return <OwnedCases key={props.userId ?? 'local-guest'} {...props} />;
}
function OwnedCases({ onBack, userId = null, onResult }: CasesProps) {
  const [briefing, setBriefing] = useState<Briefing>();
  const [legacyCount, setLegacyCount] = useState(0);
  const [audio, setAudio] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [replace, setReplace] = useState<PatientCase | null>(null);

  const wide = useWindowDimensions().width >= 980;
  const owner = userId ?? 'local-guest';
  const { progress, status, saveError, complete } = useCaseProgress(owner);
  const checkpoint = useCaseCheckpoint(owner);
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>('Alle');
  const completionGuard = React.useRef(false);
  const [month, setMonth] = useState(() => monthEdition().key);
  React.useEffect(() => {
    const timer = setInterval(() => setMonth(monthEdition().key), 30000);
    return () => clearInterval(timer);
  }, []);
  const monthlyProgress = progressForMonth(progress, month);
  const [selected, setSelected] = useState<PatientCase | null>(null);
  const [category, setCategory] = useState('Alle');
  const [difficulty, setDifficulty] = useState<Level | null>(null);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [previous, setPrevious] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [openMonitor, setOpenMonitor] = useState<string | null>(null);
  const [contextOverride, setShowContext] = useState<boolean>();
  const showContext = contextOverride ?? wide;
  const [showReview, setShowReview] = useState(false);
  const [onlyMissed, setOnlyMissed] = useState(true);
  const [showLearning, setShowLearning] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const [subject, setSubject] = useState('Alle');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const levelPool = patientCases.filter((c) => c.difficulty === difficulty);
  const summary = summarizeProgress(levelPool, monthlyProgress);
  const learning = subjectProgress(levelPool, progress);
  const recommendation = recommendedCase(levelPool, progress, monthlyProgress, previous);
  const weekIndex = Math.floor((danishWeekStart(new Date()) - Date.UTC(2026, 10, 23)) / 604800000);
  const levelSchedule = weeklySchedule.filter((id) => levelPool.some((c) => c.id === id));
  const featured =
    weekIndex >= 0 && levelSchedule.length
      ? levelPool.find((c) => c.id === levelSchedule[weekIndex % levelSchedule.length])
      : undefined;
  const resetFilters = () => {
    setSubject('Alle');
    setCategory('Alle');
    setQuery('');
    setProgressFilter('Alle');
  };
  const extraCount = Number(subject !== 'Alle') + Number(category !== 'Alle') + Number(progressFilter !== 'Alle');
  const hasFilters = extraCount > 0 || !!query.trim();
  const filteredPool = levelPool.filter(
    (c) =>
      (category === 'Alle' || c.category === category) &&
      (subject === 'Alle' || c.subjects.some((t) => t === subject)) &&
      (!query.trim() ||
        `${c.title} ${c.category} ${c.subjects.join(' ')}`
          .toLocaleLowerCase('da-DK')
          .includes(query.trim().toLocaleLowerCase('da-DK'))),
  );
  const pool = filterProgress(filteredPool, monthlyProgress, progressFilter);

  const start = (c: PatientCase, keepEdition = false, confirmed = false) => {
    if (status === 'loading' || checkpoint.loading) return;
    if (!confirmed && checkpoint.value && !selected) {
      setReplace(c);
      return;
    }
    setReplace(null);
    const first = c.dispatch ? 'dispatch' : 'arrival';
    setBriefing(first);
    setLegacyCount(0);
    setAnswered(false);
    completionGuard.current = false;
    const now = new Date();
    const edition = keepEdition && c.edition ? c.edition : monthEdition(now).key;
    const chosen = keepEdition ? { ...c, edition } : { ...monthlyCase(c, now), edition };
    setMonth(monthEdition(now).key);
    setSelected(chosen);
    checkpoint.write(createCaseCheckpoint(chosen, [], first));
    setShowContext(undefined);
    setShowReview(false);
    setOnlyMissed(true);
    setPrevious(c.id);
    setIndex(0);
    setResults([]);
    setAttempt((a) => a + 1);
  };
  const recovered = checkpoint.value ? restoreCaseCheckpoint(checkpoint.value, patientCases) : null;
  const resume = () => {
    if (!recovered || status === 'loading' || checkpoint.loading) return;
    completionGuard.current = false;
    setBriefing(recovered.briefing);
    setLegacyCount(recovered.legacyCount);
    setAnswered(false);
    setDifficulty(recovered.case.difficulty);
    setSelected(recovered.case);
    setPrevious(recovered.case.id);
    setIndex(recovered.results.length);
    setResults(recovered.results);
    setShowContext(recovered.legacyCount > 0 ? true : undefined);
    setShowReview(false);
    setOnlyMissed(true);
    setAttempt((a) => a + 1);
  };
  const back = () => {
    setOpenMonitor(null);
    if (selected) {
      setSelected(null);
      setIndex(0);
      setResults([]);
    } else if (difficulty) {
      setDifficulty(null);
      resetFilters();
      setShowFilters(false);
      setShowLearning(false);
    } else onBack();
  };
  React.useEffect(() => {
    setVisibleCount(12);
  }, [category, difficulty, subject, query, progressFilter]);
  const done = !!selected && index >= selected.steps.length;

  const scene = selected ? sceneAt(selected, briefing ?? index) : null;
  const sound = scene?.current ? (
    <CaseSound key={scene.current.id} segment={scene.current} enabled={audio} toggle={() => setAudio((v) => !v)} />
  ) : null;
  const header = (
    <ToolPageHeader
      compact
      title={selected?.title ?? difficulty ?? 'Patientcases'}
      backLabel={selected ? 'Cases' : difficulty ? 'Niveau' : 'Forside'}
      onBack={back}
    />
  );
  if (selected && scene && !done && !briefing) {
    const step = selected.steps[index];
    const otherObservations = otherCaseObservations(scene.vitals);
    const current = scene.current;
    const toolbar = (
      <>
        {header}
        <View style={s.progressLabel}>
          <Text style={s.accent}>{casePhase(selected, index).toLocaleUpperCase('da-DK')}</Text>
          <Text style={s.meta}>
            {index + 1} / {selected.steps.length}
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Fremgang i casen"
          accessibilityValue={{ min: 0, max: selected.steps.length, now: index + 1 }}
          {...(Platform.OS === 'web'
            ? { 'aria-valuemin': 0, 'aria-valuemax': selected.steps.length, 'aria-valuenow': index + 1 }
            : {})}
          style={[s.track, { marginBottom: 8 }]}
        >
          <View style={[s.fill, { width: `${((index + 1) / selected.steps.length) * 100}%` }]} />
        </View>
      </>
    );
    const context = (
      <>
        {showContext && wide && <PriorFindings item={selected} history={scene.history} />}
        {current && (
          <View style={s.update} testID="case-update">
            {index > 0 && <Text style={s.accent}>{step.vitalsUpdate ? 'NYE FUND' : 'NY OPLYSNING'}</Text>}
            <Text style={s.body} accessibilityLiveRegion="polite">
              {current.text}
            </Text>
          </View>
        )}
        {!current && index === 0 && !showContext && <Text style={s.body}>{selected.intro}</Text>}
        {otherObservations.length > 0 && (
          <View testID="patient-case-other-observations" style={s.vitals}>
            {otherObservations.map(([k, v]) => (
              <View key={k} style={s.vital}>
                <Text style={s.meta}>{k}</Text>
                <Text style={s.vitalValue}>{v}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={s.quickRow}>
          {scene.hasMonitor && (
            <Pressable
              testID="patient-case-defi"
              accessibilityRole="button"
              accessibilityLabel="Defi – åbn patientmonitor"
              onPress={() => setOpenMonitor(`${attempt}:${index}`)}
              style={({ pressed }) => [s.instrument, pressed && s.pressed]}
            >
              <Feather name="activity" size={19} color={C.accent.focus} />
              <Text style={s.rowTitle}>
                {step.vitalsUpdate && index && Object.values(monitorReadings(step.vitalsUpdate)).some(Boolean)
                  ? 'Defi · ny måling'
                  : 'Defi'}
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showContext }}
            onPress={() => setShowContext(!showContext)}
            style={[s.instrument, showContext && s.selected]}
          >
            <Feather name="list" color={C.accent.focus} size={17} />
            <Text style={s.rowTitle}>{showContext ? 'Luk forløb' : 'Forløb'}</Text>
            <Feather name={showContext ? 'chevron-up' : 'chevron-down'} size={15} color={C.text.secondary} />
          </Pressable>
          {!answered && sound}
        </View>
        {showContext && !wide && <PriorFindings item={selected} history={scene.history} />}
        {openMonitor === `${attempt}:${index}` && (
          <PatientMonitorModal
            vitals={scene.vitals}
            previous={priorMeasurements(selected, index)}
            rhythm={monitorRhythm(selected.id, step)}
            seed={caseRhythmSeed(selected.id, step.id, selected.edition)}
            onClose={() => setOpenMonitor(null)}
          />
        )}
      </>
    );
    return (
      <Question
        key={`${selected.id}:${attempt}:${index}`}
        step={presentStep(selected, step)}
        header={toolbar}
        context={context}
        onSubmit={() => {
          setShowContext(wide);
          setAnswered(true);
        }}
        caseId={selected.id}
        edition={selected.edition}
        last={index === selected.steps.length - 1}
        onNext={(correct) => {
          if (results.length !== index) return;
          const next = [...results, correct];
          if (index === selected.steps.length - 1) {
            if (completionGuard.current) return;
            completionGuard.current = true;
            complete(selected, next);
            onResult?.(next.filter(Boolean).length, next.length);
            checkpoint.write(null);
          } else {
            checkpoint.write(createCaseCheckpoint(selected, next, undefined, legacyCount));
          }
          setResults(next);
          setIndex(index + 1);
          setShowContext(undefined);
          setAnswered(false);
        }}
      />
    );
  }
  return (
    <Screen
      backgroundVariant="quiet"
      focusNavigation={!!selected}
      key={selected ? `${attempt}:${briefing ?? index}` : 'library'}
      testID="patient-cases-screen"
      keyboardAware
      contentContainerStyle={s.container}
    >
      <StatusBar style="light" />
      {selected ? (
        <ToolPageHeader compact title={done ? 'Afrunding' : selected.difficulty} backLabel="Cases" onBack={back} />
      ) : (
        header
      )}
      {selected && sound}
      {replace && (
        <SetupDialog
          testID="case-switch-dialog"
          visible
          title="Start en ny case?"
          onClose={() => setReplace(null)}
          footer={<Button label="Start ny case" primary onPress={() => start(replace, false, true)} />}
        >
          <Text style={s.body}>
            Du har en igangværende case. Starter du en ny, erstatter den din gemte plads. Tidligere resultater
            bliver bevaret.
          </Text>
          <Button label="Annuller" onPress={() => setReplace(null)} />
        </SetupDialog>
      )}
      {!selected && checkpoint.value ? (
        <View style={s.stack}>
          {recovered ? (
            <>
              <Button
                primary
                label={`Fortsæt case: ${recovered.case.title} (${recovered.results.length + 1}/${recovered.case.steps.length})`}
                onPress={resume}
                disabled={status === 'loading' || checkpoint.loading}
              />
              <Button label="Fjern gemt case" onPress={() => checkpoint.write(null)} />
            </>
          ) : (
            <>
              <Text style={s.meta}>Den gemte case er ændret siden sidste forsøg. Start en ny case.</Text>
              <Button label="Fjern gemt case" onPress={() => checkpoint.write(null)} />
            </>
          )}
        </View>
      ) : null}
      {checkpoint.error ? (
        <View style={s.stack}>
          <Text style={s.meta} accessibilityLiveRegion="polite">
            Den gemte case kunne ikke indlæses eller gemmes.
          </Text>
          {!selected && <Button label="Fjern gemt case" onPress={() => checkpoint.write(null)} />}
        </View>
      ) : null}
      {!difficulty ? (
        <View style={s.library}>
          <Text style={s.accent}>VÆLG NIVEAU</Text>
          <MenuGroup
            items={levels.map((level) => {
              const cases = patientCases.filter((c) => c.difficulty === level);
              const count = cases.filter((c) => monthlyProgress[c.id]).length;
              return {
                id: level,
                title: level,
                description: count + '/' + cases.length + ' gennemført',
                disabled: checkpoint.loading,
                onPress: () => {
                  resetFilters();
                  setDifficulty(level);
                },
              };
            })}
          />
          <Text style={s.educationNote}>
            Fiktive undervisningscases. Ikke fagligt godkendte kliniske instrukser.
          </Text>
        </View>
      ) : !selected ? (
        <View style={s.library}>
          <View style={s.summaryRow}>
            <Text style={s.meta}>
              {status === 'loading'
                ? 'Henter fremgang…'
                : status === 'unavailable'
                  ? 'Fremgang utilgængelig'
                  : `${summary.completed}/${summary.total} gennemført`}
            </Text>
            <Text style={s.meta}>
              {new Date(month + '-15T12:00:00Z').toLocaleDateString('da-DK', { month: 'long', year: 'numeric' })}
            </Text>
          </View>
          <View style={s.track}>
            <View
              style={[s.fill, { width: `${summary.total ? (summary.completed / summary.total) * 100 : 0}%` }]}
            />
          </View>
          {saveError && <Text style={s.meta}>Fremgang kunne ikke gemmes.</Text>}
          <View style={s.quickRow}>
            <Pressable
              accessibilityRole="button"
              disabled={status === 'loading' || !pool.length}
              onPress={() => {
                const c = pickCase(pool, previous);
                if (c) start(c);
              }}
              style={({ pressed }) => [
                s.quick,
                s.quickPrimary,
                (status === 'loading' || !pool.length) && s.disabled,
                pressed && s.pressed,
              ]}
            >
              <Feather name="shuffle" size={18} color={C.background.base} />
              <Text style={s.quickPrimaryText}>Tilfældig case</Text>
            </Pressable>
            {featured && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ugens case: ${featured.title}, ${featured.difficulty}`}
                disabled={status === 'loading'}
                onPress={() => start(featured)}
                style={({ pressed }) => [s.quick, status === 'loading' && s.disabled, pressed && s.pressed]}
              >
                <Feather name="calendar" size={18} color={C.accent.focus} />
                <View style={s.grow}>
                  <Text style={s.rowTitle}>Ugens case</Text>
                  <Text style={s.caption} numberOfLines={1}>
                    {featured.title}
                  </Text>
                </View>
                <Feather name="chevron-right" size={16} color={C.text.secondary} />
              </Pressable>
            )}
          </View>
          {status === 'ready' && recommendation && (
            <Pressable
              accessibilityRole="button"
              onPress={() => start(recommendation)}
              style={({ pressed }) => [s.quick, { flexBasis: 'auto', flexGrow: 0 }, pressed && s.pressed]}
            >
              <Feather name="target" size={18} color={C.accent.focus} />
              <View style={s.grow}>
                <Text style={s.rowTitle}>Anbefalet case</Text>
                <Text style={s.caption} numberOfLines={1}>
                  {recommendation.title}
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={C.text.secondary} />
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showLearning }}
            onPress={() => setShowLearning((v) => !v)}
            style={s.learningHeader}
          >
            <Feather name="bar-chart-2" size={17} color={C.accent.focus} />
            <Text style={[s.rowTitle, s.grow]}>Min læring</Text>
            <Feather name={showLearning ? 'chevron-up' : 'chevron-down'} size={18} color={C.text.secondary} />
          </Pressable>
          {showLearning && (
            <View style={s.learningPanel}>
              <Text style={s.caption}>
                Seneste forsøg i cases med hvert fag · samme case kan indgå i flere fag.
              </Text>
              {learning.map((item) => (
                <Pressable
                  key={item.subject}
                  accessibilityRole="button"
                  accessibilityLabel={
                    item.subject +
                    ', ' +
                    item.completed +
                    ' af ' +
                    item.total +
                    ' cases gennemført' +
                    (item.accuracy === null ? '' : ', ' + item.accuracy + ' procent i seneste forsøg')
                  }
                  onPress={() => {
                    resetFilters();
                    setSubject(item.subject);
                    setShowLearning(false);
                  }}
                  style={s.learningRow}
                >
                  <View style={s.grow}>
                    <Text style={s.rowTitle}>{item.subject}</Text>
                    <View style={s.track}>
                      <View style={[s.fill, { width: `${item.accuracy ?? 0}%` }]} />
                    </View>
                  </View>
                  <View style={s.learningValue}>
                    <Text style={s.rowTitle}>{item.accuracy === null ? '—' : item.accuracy + '%'}</Text>
                    <Text style={s.caption}>
                      {item.completed}/{item.total} cases
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={15} color={C.text.secondary} />
                </Pressable>
              ))}
            </View>
          )}
          <View style={s.searchRow}>
            <View style={s.searchField}>
              <Feather name="search" size={18} color={C.text.secondary} />
              <TextInput
                accessibilityLabel="Søg i patientcases"
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                placeholder="Søg cases"
                placeholderTextColor={C.text.secondary}
                style={s.searchInput}
              />
              {!!query && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ryd søgning"
                  onPress={() => setQuery('')}
                  style={s.iconAction}
                >
                  <Feather name="x" size={18} color={C.text.secondary} />
                </Pressable>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Filtre"
              accessibilityState={{ expanded: showFilters }}
              onPress={() => setShowFilters((v) => !v)}
              style={[s.filterAction, (showFilters || extraCount > 0) && s.selected]}
            >
              <Feather name="sliders" size={17} color={C.accent.focus} />
              <Text style={s.chipText}>Filtre{extraCount > 0 ? ` (${extraCount})` : ''}</Text>
            </Pressable>
          </View>
          <SetupDialog
            visible={showFilters}
            title="Filtre"
            onClose={() => setShowFilters(false)}
            testID="patient-case-filter-dialog"
            footer={
              <View style={s.summaryRow}>
                <Chip label="Nulstil" onPress={resetFilters} />
                <Chip label="Vis cases" selected onPress={() => setShowFilters(false)} />
              </View>
            }
          >
            <Text style={s.accent}>STATUS</Text>
            <View style={s.filters}>
              {progressFilters.map((f) => (
                <Chip key={f} label={f} selected={progressFilter === f} onPress={() => setProgressFilter(f)} />
              ))}
            </View>
            <Text style={s.accent}>FAG</Text>
            <View style={s.filters}>
              {['Alle', ...subjects].map((t) => (
                <Chip key={t} label={t} selected={subject === t} onPress={() => setSubject(t)} />
              ))}
            </View>
            <Text style={s.accent}>EMNE</Text>
            <View style={s.filters}>
              {['Alle', ...new Set(patientCases.map((c) => c.category))].map((c) => (
                <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
              ))}
            </View>
          </SetupDialog>
          <View style={s.summaryRow}>
            <Text style={s.accent}>CASES · {pool.length}</Text>
            {hasFilters && (
              <Pressable accessibilityRole="button" onPress={resetFilters} style={s.smallReset}>
                <Text style={s.caption}>Nulstil filtre</Text>
              </Pressable>
            )}
          </View>
          <View style={s.caseGrid}>
            {pool.slice(0, visibleCount).map((c) => {
              const completed = !!monthlyProgress[c.id];
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${c.title}${completed ? ', gennemført denne måned' : ''}`}
                  disabled={status === 'loading'}
                  onPress={() => start(c)}
                  style={({ pressed }) => [
                    s.caseRow,
                    s.singleCase,
                    completed && s.completedCase,
                    status === 'loading' && s.disabled,
                    pressed && s.pressed,
                  ]}
                >
                  <View style={s.grow}>
                    <Text style={s.rowTitle}>{c.title}</Text>
                    <Text style={s.caption}>
                      {c.dispatch ? 'Patientforløb' : 'Øvelse'} · {c.steps.length} opgaver
                    </Text>
                  </View>
                  <Feather
                    name={completed ? 'check-circle' : 'chevron-right'}
                    size={19}
                    color={completed ? C.semantic.success : C.text.secondary}
                  />
                </Pressable>
              );
            })}
          </View>
          {pool.length > visibleCount && (
            <Button
              label={`Vis flere (${pool.length - visibleCount})`}
              onPress={() => setVisibleCount((v) => v + 12)}
            />
          )}
          {!pool.length && <Text style={s.meta}>Ingen cases matcher filtrene.</Text>}
          <Text style={s.educationNote}>
            Fiktive undervisningscases. Ikke fagligt godkendte kliniske instrukser.
          </Text>
        </View>
      ) : done ? (
        <View style={s.stack}>
          <Text style={s.title}>{selected.title}</Text>
          <Text style={s.score}>
            {results.filter(Boolean).length} / {selected.steps.length}
          </Text>
          <Text style={s.meta}>Korrekte svar</Text>
          {(saveError || status === 'unavailable') && (
            <Text style={s.meta}>Fremgang kunne ikke gemmes på enheden.</Text>
          )}
          {firstImpression(selected) && (
            <View style={s.update}>
              <Text style={s.accent}>DIT FØRSTE INDTRYK</Text>
              <Text style={s.body}>{firstImpression(selected)}</Text>
              <Text style={s.meta}>Hvilke af de senere fund ændrede din vurdering?</Text>
            </View>
          )}
          <Text style={s.question}>Det vigtigste i denne case</Text>
          <Text style={s.body}>{selected.takeaway}</Text>
          {legacyCount > 0 && (
            <Text style={s.meta}>
              De første {legacyCount} svar er gemt fra en tidligere version. De tæller med i resultatet og er
              udeladt fra gennemgangen.
            </Text>
          )}
          <Text style={s.meta}>
            Fiktiv undervisningscase. Følg dine lokale instrukser og kompetencer i praksis.
          </Text>
          <Button
            label={
              showReview
                ? 'Skjul gennemgang'
                : results.slice(legacyCount).some((r) => !r)
                  ? `Gennemgå fejl (${results.slice(legacyCount).filter((r) => !r).length})`
                  : 'Gennemgang'
            }
            onPress={() => {
              setOnlyMissed(results.slice(legacyCount).some((r) => !r));
              setShowReview((v) => !v);
            }}
          />
          {showReview && (
            <>
              <Text style={s.accent}>LÆRINGSMÅL</Text>
              {selected.objectives.map((objective) => (
                <Text key={objective} style={s.body}>
                  • {objective}
                </Text>
              ))}
              <View style={s.summaryRow}>
                <Text style={s.accent}>GENNEMGANG</Text>
                {results.slice(legacyCount).some((r) => !r) && (
                  <Chip label={onlyMissed ? 'Vis alle' : 'Kun fejl'} onPress={() => setOnlyMissed((v) => !v)} />
                )}
              </View>
              {selected.steps.map((step, i) =>
                i < legacyCount || (onlyMissed && results[i]) ? null : (
                  <View key={step.id} style={s.review}>
                    <Text
                      style={{ color: results[i] ? C.semantic.success : C.semantic.warning, fontWeight: '700' }}
                    >
                      {results[i] ? '✓ Korrekt' : '✕ Forkert'}
                    </Text>
                    <Text style={s.question}>{step.prompt}</Text>
                    <Text style={s.body}>{correctText(step)}</Text>
                    <Text style={s.meta}>{step.explanation}</Text>
                  </View>
                ),
              )}
              {curriculumMap[selected.id] && (
                <>
                  <Text style={s.accent}>LUP · EMNETILKNYTNING</Text>
                  <Text style={s.meta}>
                    U/NORD, august 2024 · {curriculumMap[selected.id].topic}, s. {curriculumMap[selected.id].page}
                    .{' '}
                  </Text>
                </>
              )}
              <Text style={s.accent}>KILDER OG LÆSEFORSLAG</Text>
              {selected.sources.map((source) => (
                <Pressable
                  key={source.url}
                  accessibilityRole="link"
                  onPress={() => {
                    void Linking.openURL(source.url).catch(() => {});
                  }}
                >
                  <Text style={s.link}>{source.title} ↗</Text>
                </Pressable>
              ))}
            </>
          )}
          <Button
            primary
            label="Næste tilfældige case"
            onPress={() => {
              const c = pickCase(pool, selected.id);
              if (c) start(c);
            }}
            disabled={!pool.length}
          />
          <Button label="Prøv igen" onPress={() => start(selected, true)} />
          <Button label="Alle cases" onPress={back} />
        </View>
      ) : (
        scene?.current && (
          <CaseBriefing
            item={selected}
            current={scene.current}
            history={scene.history}
            onNext={() => {
              const next = briefing === 'dispatch' ? 'arrival' : undefined;
              setBriefing(next);
              checkpoint.write(createCaseCheckpoint(selected, [], next));
            }}
          />
        )
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  footer: { width: '100%', maxWidth: 872, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 10 },
  instrument: {
    flexDirection: 'row',
    flexGrow: 1,
    flexShrink: 1,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: C.border.default,
    backgroundColor: C.surface.tool,
  },
  library: { gap: 8 },
  learningHeader: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  learningPanel: { gap: 7, paddingVertical: 4 },
  learningRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: C.border.divider,
  },
  learningValue: { alignItems: 'flex-end', minWidth: 76 },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  grow: { flex: 1, minWidth: 0 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  quick: {
    flexBasis: 145,
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.sm,
    backgroundColor: C.surface.tool,
  },
  quickPrimary: { backgroundColor: C.accent.focus, borderColor: C.accent.focus, justifyContent: 'center' },
  quickPrimaryText: { color: C.background.base, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  rowTitle: { color: C.text.primary, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  caption: { color: C.text.secondary, fontSize: 12, lineHeight: 16 },
  searchRow: { flexDirection: 'row', gap: 6, alignItems: 'stretch' },
  searchField: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.sm,
    backgroundColor: C.surface.inverse,
  },
  searchInput: { flex: 1, minWidth: 0, minHeight: 44, color: C.text.primary, fontSize: 16, paddingVertical: 6 },
  iconAction: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  filterAction: {
    minHeight: 44,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    minHeight: 44,
    paddingHorizontal: 7,
    paddingVertical: 5,
    gap: 3,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.sm,
    backgroundColor: C.surface.tool,
  },
  chipText: { color: C.text.primary, fontSize: 12, fontWeight: '600', flexShrink: 1, textAlign: 'center' },
  activeText: { color: C.accent.focus },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  variantRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  filterPanel: {
    gap: 6,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.border.divider,
  },
  smallReset: { minHeight: 44, justifyContent: 'center' },
  caseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  caseRow: {
    flexBasis: 325,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: C.border.divider,
    backgroundColor: 'transparent',
  },
  completedCase: { borderColor: C.semantic.success, backgroundColor: C.surface.success },
  levelChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 64,
    padding: 12,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: C.border.default,
    backgroundColor: C.surface.tool,
  },
  singleCase: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  educationNote: { color: C.text.secondary, fontSize: 11, lineHeight: 15, marginTop: 4 },
  matchGrid: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  matchColumn: { flex: 1, minWidth: 0, gap: 6 },
  matchTile: {
    minHeight: 54,
    padding: 8,
    gap: 3,
    borderWidth: 1,
    borderRadius: Radii.sm,
    backgroundColor: C.surface.tool,
    justifyContent: 'center',
  },
  matchText: { fontSize: 13, lineHeight: 18, color: C.text.primary, flexShrink: 1 },
  pairMarker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  pairLabel: { fontSize: 11, fontWeight: '700' },
  classifyRow: { paddingVertical: 7, gap: 5, borderBottomWidth: 1, borderBottomColor: C.border.divider },
  classifyChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  classifyChoice: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 90,
    minWidth: 72,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.sm,
    backgroundColor: C.surface.tool,
  },
  family: {
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.md,
    backgroundColor: C.surface.tool,
  },
  container: { maxWidth: 900, paddingBottom: Spacing.lg },
  stack: { gap: 7 },
  caseLayout: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' },
  contextPanel: { flexGrow: 1, flexShrink: 1, flexBasis: 250, maxWidth: '100%', minWidth: 0, gap: 7 },
  questionPanel: { flexGrow: 2, flexShrink: 1, flexBasis: 400, maxWidth: '100%', minWidth: 0 },
  smallAction: { minHeight: 44, justifyContent: 'center' },
  monitorStack: { gap: 2 },
  monitorControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  monitorAction: {
    minHeight: 44,
    minWidth: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  ecgFrame: { backgroundColor: '#fff', borderRadius: 8, overflow: 'hidden' },
  ecgImage: { width: '100%', height: 156 },
  ecgHint: { color: '#163d45', textAlign: 'right', fontWeight: '600', fontSize: 12, padding: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  body: { flexShrink: 1, color: C.text.primary, fontSize: 15, lineHeight: 21 },
  meta: { color: C.text.secondary, fontSize: 13, lineHeight: 19 },
  accent: { color: C.accent.focus, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  title: { color: C.text.primary, fontSize: 20, fontWeight: '700', lineHeight: 26 },
  question: { color: C.text.primary, fontSize: 18, fontWeight: '600', lineHeight: 25 },
  button: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
    justifyContent: 'center',
    backgroundColor: C.surface.tool,
  },
  selected: { borderColor: C.accent.focus, backgroundColor: C.accent.selected },
  answerGroup: {
    borderRadius: Radii.md,
    backgroundColor: C.surface.inverse,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border.divider,
  },
  answerOption: {
    borderRadius: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderColor: C.border.divider,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rightOption: { borderColor: C.semantic.success, backgroundColor: C.surface.success },
  wrongOption: { borderColor: C.semantic.warning, backgroundColor: C.surface.warning },
  primary: { backgroundColor: C.accent.focus, borderColor: C.accent.focus, alignItems: 'center' },
  primaryText: { color: C.background.base, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
  feedback: { borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 8, gap: 6 },
  numberRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: {
    minHeight: 48,
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border.default,
    paddingHorizontal: 12,
    color: C.text.primary,
    fontSize: 18,
    backgroundColor: C.surface.inverse,
  },
  vitals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: C.surface.inverse,
    borderRadius: 10,
    padding: 10,
  },
  vital: { flexGrow: 1, minWidth: 78, gap: 1 },
  vitalValue: { fontSize: 17, color: C.accent.focus, fontWeight: '700' },
  progressLabel: { paddingBottom: 5, flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 5, backgroundColor: C.border.default, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 5, backgroundColor: C.accent.focus },
  update: { paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: C.accent.focus, gap: 3 },
  score: { color: C.accent.focus, fontSize: 42, fontWeight: '800' },
  review: { borderBottomWidth: 1, borderBottomColor: C.border.divider, paddingVertical: 10, gap: 4 },
  link: { color: C.accent.focus, textDecorationLine: 'underline', paddingVertical: 8 },
});
