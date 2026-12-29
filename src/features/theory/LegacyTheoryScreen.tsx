import React, { useEffect, useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii, Spacing, Typography } from "../../../constants/theme";
import { Accordion, Chip, GroupedRows, MenuGroup, PrimaryButton, SecondaryButton, Screen, SectionHeader, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { appStorage } from "../../storage/appStorage";
import { VisualExercise } from "../patientCases/VisualExercise";
import { diagrams } from "../patientCases/visualModels";
import { grade, ready, type Answer } from "../patientCases/caseEngine";
import { courses, courseLessons, lessonById, lessons, type Lesson, type LearningStage } from "./lessons";
import { defaultTheoryFilter, learningStages, matchingLessons, type TheoryFilter } from "./catalogue";
import { changeReadingStatus, decodeTheoryProgress, theoryProgressKey } from "./progress";
import { useTheoryNavigation } from "./useTheoryNavigation";
import { LessonModel } from "./LessonModel";

type Props = { owner: string; initialLessonId?: string; onBack: () => void; onPractice: (lesson: Lesson) => void };
function LessonCheck({ lesson }: { lesson: Lesson }) {
  const [answer, setAnswer] = useState<Answer>(null);
  const [submitted, setSubmitted] = useState(false);
  const step = lesson.hotspot;
  if (!step) return null;
  const correct = grade(step, answer);
  return <View style={s.section} testID="theory-visual-check">
    <SectionHeader compact label="PRØV SELV" />
    <Text style={s.heading}>{step.prompt}</Text>
    <VisualExercise step={step} answer={answer} submitted={submitted} onChange={setAnswer} />
    {submitted && <View testID="theory-anatomy-legend" style={s.list}>{diagrams[step.diagram].regions.map((region, index) => <Text key={region.id} style={s.body}>{String.fromCharCode(65 + index)} · {region.label}</Text>)}</View>}
    {submitted ? <><Text accessibilityLiveRegion="polite" style={[s.body, { color: correct ? C.semantic.success : C.semantic.warning }]}>{correct ? "Korrekt" : "Ikke helt"} · {step.explanation}</Text><SecondaryButton label="Prøv igen" onPress={() => { setAnswer(null); setSubmitted(false); }} /></> : <PrimaryButton label="Tjek placering" disabled={!ready(step, answer)} onPress={() => setSubmitted(true)} />}
  </View>;
}
function Recall({ lesson }: { lesson: Lesson }) {
  const [revealed, setRevealed] = useState(false);
  return <View style={s.section}>
    <SectionHeader compact label="FORKLAR MED EGNE ORD" />
    <Text style={s.body}>{lesson.recall.prompt}</Text>
    <Text style={s.meta}>Forklar det højt, før du ser nøglepunkterne. Brug dem til at finde det, du skal læse igen.</Text>
    <SecondaryButton label={revealed ? "Skjul nøglepunkter" : "Vis nøglepunkter"} onPress={() => setRevealed(value => !value)} />
    {revealed && <View testID="theory-recall" style={s.list}>{lesson.recall.points.map(point => <View key={point} style={s.line}><Feather name="check" size={16} color={C.accent.focus} /><Text style={[s.body, s.grow]}>{point}</Text></View>)}</View>}
  </View>;
}
function Sources({ lesson }: { lesson: Lesson }) {
  const [expanded, setExpanded] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const course = courses.find(item => item.id === lesson.course)!;
  return <Accordion title="Kilder og faglig afgrænsning" expanded={expanded} onToggle={() => setExpanded(value => !value)}>
    <View style={s.section}>
      {lesson.sources.map(source => <Pressable key={source.url} accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(source.url).catch(() => setLinkError(true)); }} style={s.link}><Text style={s.linkText}>{source.title} ↗</Text></Pressable>)}
      {linkError && <Text accessibilityLiveRegion="polite" style={s.meta}>Kilden kunne ikke åbnes. Kontrollér din forbindelse og prøv igen.</Text>}
      <Text style={s.meta}>U/NORD LUP, 01.08.2024 · {course.subject}, s. {course.pages.join(", ")}. Emnerne er knyttet tematisk til LUP; læsestatus er ikke dokumentation for opnåede kompetencer.</Text>
      <Text style={s.meta}>{lesson.scope === "danish-law" ? "Danske regler. Anvend den aktuelle lovtekst og lokale instrukser i den konkrete situation." : lesson.scope === "danish-guidance" ? "Dansk faglig vejledning. Den konkrete opgavefordeling og anvendelse skal afstemmes med gældende lokale instrukser." : lesson.scope === "regional" ? "Regionalt indhold: gyldighed og anvendelse skal kontrolleres lokalt." : "Almen faglig viden. Undervisningseksempler erstatter ikke lokale instrukser eller klinisk vurdering."}</Text>
      <Text style={s.meta}>Kilder kontrolleret 14. december 2026. Uafhængig faglig gennemgang af det nye materiale udestår.{lesson.reviewNote ? " " + lesson.reviewNote : ""}</Text>
    </View>
  </Accordion>;
}
export default function TheoryScreen({ owner, initialLessonId, onBack, onPractice }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 850;
  const { course, lessonId, openCourse, openLesson, back } = useTheoryNavigation(owner, initialLessonId, onBack);
  const [read, setRead] = useState<string[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false), [saveError, setSaveError] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TheoryFilter>(() => ({ ...defaultTheoryFilter, level: lessonById(lessonId)?.level ?? "Elev" }));
  const [draftFilter, setDraftFilter] = useState(filter);
  const [filterOpen, setFilterOpen] = useState(false);
  const [openStage, setOpenStage] = useState<LearningStage | null>("foundation");
  const [collapsedStages, setCollapsedStages] = useState<LearningStage[]>(["assessment", "clinical", "practice"]);
  const mounted = useRef(false), writeLock = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    let active = true;
    setStatus("loading");
    appStorage.getItem(theoryProgressKey(owner)).then(raw => {
      if (active) { setRead(decodeTheoryProgress(raw)); setStatus("ready"); }
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [owner, retry]);
  const lesson = lessonById(lessonId);
  const selectedCourse = courses.find(item => item.id === course);
  const matches = matchingLessons(query, filter, read);
  const openFilters = () => { setDraftFilter(filter); setFilterOpen(true); };
  async function mark(item: Lesson, value: boolean) {
    if (status !== "ready" || writeLock.current) return;
    writeLock.current = true; setSaving(true); setSaveError(false);
    try {
      const raw = await appStorage.updateItem(theoryProgressKey(owner), old => changeReadingStatus(old, item.id, value));
      if (mounted.current) setRead(decodeTheoryProgress(raw));
    } catch { if (mounted.current) setSaveError(true); }
    finally { writeLock.current = false; if (mounted.current) setSaving(false); }
  }
  const notice = status === "error" ? <View style={s.list}><Text accessibilityLiveRegion="polite" style={s.meta}>Læsestatus kunne ikke indlæses. Dine data er ikke nulstillet.</Text><SecondaryButton label="Prøv igen" onPress={() => setRetry(value => value + 1)} /></View> : null;
  const filters = <SetupDialog visible={filterOpen} title="Find din undervisning" onClose={() => setFilterOpen(false)} testID="theory-filter-dialog" footer={<PrimaryButton label="Vis lektioner" onPress={() => { setFilter(draftFilter); setFilterOpen(false); }} />}>
    <Text style={s.meta}>Niveau</Text>
    <View style={s.wrap}>{(["Elev", "Behandler", "Paramediciner", "Alle"] as const).map(level => <Chip key={level} label={level} selected={draftFilter.level === level} onPress={() => setDraftFilter(value => ({ ...value, level }))} />)}</View>
    <Text style={s.meta}>Niveauet beskriver sværhedsgrad, ikke behandlingskompetence.</Text>
    <Text style={s.meta}>Læsestatus på denne enhed</Text>
    <View style={s.wrap}>{([{ id: "all", label: "Alle lektioner" }, { id: "unread", label: "Ulæste" }, { id: "read", label: "Læste" }] as const).map(item => <Chip key={item.id} label={item.label} selected={draftFilter.reading === item.id} disabled={item.id !== "all" && status !== "ready"} onPress={() => setDraftFilter(value => ({ ...value, reading: item.id }))} />)}</View>
    <SecondaryButton label="Nulstil filtre" onPress={() => setDraftFilter(defaultTheoryFilter)} />
  </SetupDialog>;
  if (lesson && selectedCourse) {
    const sequence = courseLessons(selectedCourse.id).filter(item => (item.level ?? "Elev") === (lesson.level ?? "Elev"));
    const index = sequence.findIndex(item => item.id === lesson.id), next = sequence[index + 1], isRead = read.includes(lesson.id);
    return <Screen key={lesson.id} backgroundVariant="quiet" testID="theory-lesson" footerPlacement="bottom" footer={<View style={s.footer}><PrimaryButton label={"Træn " + lesson.questionIds.length + " spørgsmål"} onPress={() => onPractice(lesson)} /></View>}>
      <ToolPageHeader compact title={selectedCourse.title} backLabel="Tilbage til lektioner" onBack={back} />
      <View style={s.page}>
        <View style={s.list}><Text style={s.meta}>{lesson.level ?? "Elev"} · Lektion {index + 1} af {sequence.length} · ca. {lesson.minutes} min.</Text><Text accessibilityRole="header" style={s.title}>{lesson.title}</Text><Text style={s.intro}>{lesson.objective}</Text></View>
        {lesson.sections.map(([title, body]) => <View key={title} style={s.section}><Text accessibilityRole="header" style={s.heading}>{title}</Text><Text style={s.body}>{body}</Text></View>)}
        {lesson.flow && <View style={s.flow}>{lesson.flow.map((step, index) => <View key={step} style={s.list}><View style={s.line}><View style={s.number}><Text style={s.numberText}>{index + 1}</Text></View><Text style={[s.body, s.grow]}>{step}</Text></View>{index < lesson.flow!.length - 1 && <View style={s.connector} />}</View>)}</View>}
        {lesson.model && <LessonModel kind={lesson.model} />}
        {lesson.hotspot && <LessonCheck lesson={lesson} />}
        <View style={s.clinical}><Text style={s.accent}>PRÆHOSPITAL SAMMENHÆNG</Text><Text style={s.body}>{lesson.clinical}</Text></View>
        <Recall lesson={lesson} />
        <Sources lesson={lesson} />
        {notice}
        {saveError && <Text accessibilityLiveRegion="polite" style={s.meta}>Læsestatus kunne ikke gemmes. Prøv igen.</Text>}
        <SecondaryButton label={isRead ? "Markér som ulæst" : "Markér som læst"} onPress={() => { void mark(lesson, !isRead); }} disabled={status !== "ready" || saving} />
        {next && <MenuGroup items={[{ id: next.id, title: "Næste lektion", description: next.title, onPress: () => openLesson(next, true) }]} />}
      </View>
    </Screen>;
  }
  const courseMatches = selectedCourse ? matches.filter(item => item.course === selectedCourse.id) : [];
  // Reading/search filters change the list; progress describes the chosen level.
  const levelLessons = lessons.filter(item => filter.level === "Alle" || (item.level ?? "Elev") === filter.level);
  const progressLessons = selectedCourse ? levelLessons.filter(item => item.course === selectedCourse.id) : levelLessons;
  const readCount = progressLessons.filter(item => read.includes(item.id)).length;
  const searching = query.trim().length > 0;
  const renderStage = (id: LearningStage) => {
    const stage = learningStages.find(item => item.id === id)!;
    const available = courses.filter(item => (item.stage ?? "foundation") === stage.id && matches.some(lesson => lesson.course === item.id));
    if (!available.length) return null;
    return <Accordion grouped key={stage.id} title={stage.title} subtitle={available.length + " fag · " + stage.description} expanded={isDesktop ? !collapsedStages.includes(stage.id) : openStage === stage.id} onToggle={() => isDesktop ? setCollapsedStages(value => value.includes(stage.id) ? value.filter(id => id !== stage.id) : [...value, stage.id]) : setOpenStage(value => value === stage.id ? null : stage.id)}>
        <MenuGroup flat items={available.map(item => {
          const visible = matches.filter(lesson => lesson.course === item.id);
          const visibleRead = visible.filter(lesson => read.includes(lesson.id)).length;
          return { id: item.id, title: item.title, description: visible.length + (visible.length === 1 ? " lektion" : " lektioner") + (status === "ready" && visibleRead ? " · " + visibleRead + " læst" : ""), testID: "theory-course-" + item.id, onPress: () => openCourse(item.id) };
        })} />
    </Accordion>;
  };
  return <Screen key={selectedCourse?.id ?? "library"} width="wide" keyboardAware backgroundVariant="quiet" testID="theory-library">
    <ToolPageHeader compact title={selectedCourse?.title ?? "Faglig teori"} onBack={back} backLabel={selectedCourse ? "Tilbage til fag" : "Til forsiden"} />
    <View style={s.page}>
      {notice}
      <View style={s.list}>
        <Text style={s.intro}>{selectedCourse?.description ?? courses.length + " fagområder · " + lessons.length + " lektioner"}</Text>
        <Text testID="theory-progress-summary" style={s.meta}>{filter.level === "Alle" ? "Alle niveauer" : filter.level}{status === "ready" ? " · " + readCount + "/" + progressLessons.length + " læst" : status === "loading" ? " · Indlæser læsestatus…" : ""}</Text>
      </View>
      <View style={s.searchRow}>
        <TextInput testID="theory-search" accessibilityLabel="Søg i fag og lektioner" placeholder="Søg i fag og lektioner" placeholderTextColor={C.text.secondary} value={query} onChangeText={setQuery} style={s.search} returnKeyType="search" autoCorrect={false} />
        <Pressable accessibilityRole="button" accessibilityLabel="Filtrér lektioner" onPress={openFilters} style={s.filterButton}><Feather name="sliders" size={20} color={C.accent.focus} /></Pressable>
      </View>
      {filter.reading !== "all" && <Text style={s.meta}>{filter.reading === "read" ? "Viser læste lektioner" : "Viser ulæste lektioner"}</Text>}
      {selectedCourse ? <>
        {status === "ready" && progressLessons.length > 0 && <View accessibilityRole="progressbar" accessibilityLabel="Læste lektioner i faget på det valgte niveau" accessibilityValue={{ min: 0, max: progressLessons.length, now: readCount }} aria-valuemin={0} aria-valuemax={progressLessons.length} aria-valuenow={readCount} style={s.track}><View style={[s.fill, { width: ((100 * readCount / progressLessons.length) + "%") as `${number}%` }]} /></View>}
        {courseMatches.length > 0 ? <MenuGroup items={courseMatches.map(item => ({ id: item.id, title: item.title, description: (read.includes(item.id) ? "Læst · " : "") + (item.level ?? "Elev") + " · ca. " + item.minutes + " min.", testID: "theory-lesson-" + item.id, onPress: () => openLesson(item) }))} /> : <Text style={s.body}>Ingen lektioner matcher valget. Prøv en anden søgning eller et andet niveau.</Text>}
        <Text style={s.meta}>{selectedCourse.subject} · LUP s. {selectedCourse.pages.join(", ")}. Læsestatus gemmes på denne enhed.</Text>
      </> : searching ? <>
        <Text accessibilityLiveRegion="polite" style={s.meta}>{matches.length} {matches.length === 1 ? "lektion" : "lektioner"} fundet</Text>
        {matches.length ? <MenuGroup items={matches.map(item => ({ id: item.id, title: item.title, description: courses.find(course => course.id === item.course)?.title + " · " + (item.level ?? "Elev"), testID: "theory-result-" + item.id, onPress: () => openLesson(item) }))} /> : <Text style={s.body}>Ingen lektioner matcher søgningen. Prøv færre ord eller et andet niveau.</Text>}
      </> : <View style={s.groups}>
        {isDesktop ? <View style={s.columns}>
          <View style={s.column}><GroupedRows>{renderStage("foundation")}{renderStage("assessment")}</GroupedRows></View>
          <View style={s.column}><GroupedRows>{renderStage("clinical")}{renderStage("practice")}</GroupedRows></View>
        </View> : <GroupedRows>{learningStages.map(stage => renderStage(stage.id))}</GroupedRows>}
        {!matches.length && <Text style={s.body}>Ingen lektioner matcher filtrene. Vælg et andet niveau eller en anden læsestatus.</Text>}
      </View>}
      {!selectedCourse && <Text style={s.meta}>Start med kroppens normale funktion, og brug de kliniske fag til at forstå patientens fund. Praktiske færdigheder trænes og vurderes sammen med din vejleder.</Text>}
    </View>
    {filters}
  </Screen>;
}
const s = StyleSheet.create({
  page: { gap: Spacing.md, paddingBottom: Spacing.md }, list: { gap: Spacing.xs }, section: { gap: Spacing.sm },
  title: { fontSize: 28, lineHeight: 35, color: C.text.primary, fontWeight: "700", letterSpacing: -.6 },
  heading: { fontSize: 20, lineHeight: 27, color: C.text.primary, fontWeight: "600" },
  intro: { fontSize: Typography.sizes.body, lineHeight: 24, color: C.text.secondary },
  body: { fontSize: Typography.sizes.body, lineHeight: 24, color: C.text.primary },
  meta: { fontSize: Typography.sizes.caption, lineHeight: 18, color: C.text.secondary },
  accent: { color: C.accent.focus, fontSize: Typography.sizes.caption, fontWeight: "700", letterSpacing: .5 },
  clinical: { gap: Spacing.xs, borderLeftWidth: 3, borderLeftColor: C.accent.focus, paddingLeft: Spacing.md, paddingVertical: Spacing.xs },
  flow: { gap: Spacing.xs, paddingVertical: Spacing.sm }, line: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  grow: { flex: 1, minWidth: 0 }, number: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.surface.accent, alignItems: "center", justifyContent: "center" },
  numberText: { fontSize: 13, color: C.accent.focus, fontWeight: "700" }, connector: { height: 14, width: 1, marginLeft: 13, backgroundColor: C.border.default },
  link: { minHeight: 44, justifyContent: "center" }, linkText: { fontSize: Typography.sizes.label, color: C.accent.focus },
  track: { height: 4, overflow: "hidden", backgroundColor: C.border.divider, borderRadius: 2 }, fill: { height: 4, backgroundColor: C.accent.focus },
  footer: { paddingVertical: Spacing.sm, borderTopWidth: 1, borderColor: C.border.divider, backgroundColor: C.background.bottom },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xs }, searchRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  search: { flex: 1, minWidth: 0, minHeight: 48, borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.control, paddingHorizontal: Spacing.sm, color: C.text.primary, backgroundColor: C.surface.tool, fontSize: Typography.sizes.body },
  filterButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.control },
  groups: { gap: Spacing.md }, columns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.md },
  column: { flex: 1, minWidth: 0 },
});
