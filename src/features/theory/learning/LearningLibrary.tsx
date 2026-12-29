import React, { useEffect, useMemo, useRef, useState } from "react";
import { Image, Keyboard, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { Screen, SecondaryButton, SetupDialog, ToolPageHeader } from "../../../ui/primitives";
import { illustrations } from "./illustrations";
import { learningSubjects, topicById, type LearningRoute } from "./catalogue";
import { ProgressCircle, progressColors, progressLabels } from "./ProgressCircle";
import { topicFraction, topicState, unfinishedAttempt } from "./progress";
import type { LearningSubject, LearningTopic, ProgressState } from "./types";
import type { useLearningProgress } from "./useLearningProgress";
import { TheorySelect } from "./TheorySelect";
import { SlidePanel } from "../../../ui/SlidePanel";
import { NARRATION_PREVIEW_ENABLED } from "../availability";
import { lessonPlaybackUrl } from "../narration/batchPreview";
import { privateRuntimeLesson } from "../narration/privateRuntime";
import { createLearningSearch } from "./search";
import { allFilters, categories, categoriesFor, matchesTopic, medicineGroups, type Category, type Filters, type LibraryPosition } from "./classification";

type Props = { subject?: LearningSubject; navigate: (route: LearningRoute, replace?: boolean) => void; learning: ReturnType<typeof useLearningProgress>; onBack: () => void; position: LibraryPosition; onPosition: (position: LibraryPosition) => void };
const areas = [...new Set(learningSubjects.map(item => item.area))];
const areaOptions = [{ value: "all" as const, label: "Alle fag" }, ...areas.map(value => ({ value, label: value }))];
const hasNarration = (id: string) => Platform.OS === "web" && Boolean(lessonPlaybackUrl(id) || privateRuntimeLesson(id));
const searchTopics = createLearningSearch(learningSubjects);
const searchPageSize = 10;
const entries = learningSubjects.flatMap(subject => subject.topics.map(topic => ({ subject, topic })));
const levelOrder = ["Elev", "Behandler", "Paramediciner"] as const;

function orderedLevels(available: readonly LearningTopic["level"][]) {
  return levelOrder.filter(level => available.includes(level));
}

const audioAvailable = entries.some(({ topic }) => hasNarration(topic.id));
const categoryOptions = [
  { value: "all" as const, label: "Alle emner (" + entries.length + ")" },
  ...categories.map(({ id, label, topics }) => ({ value: id, label: label + " (" + topics.length + ")" })),
];
const groupOptions = [
  { value: "all" as const, label: "Alle lægemiddelgrupper" },
  ...medicineGroups.map(({ id, label, topics }) => ({ value: id, label: label + " (" + topics.length + ")" })),
];
const audioOptions = [
  { value: "all", label: "Lyd · Alle" }, { value: "with", label: "Med lyd" }, { value: "without", label: "Uden lyd" },
] as const;

export function LearningLibrary({ subject, navigate, learning, onBack, position, onPosition }: Props) {
  const windowSize = useWindowDimensions();
  const [layout, setLayout] = useState<{ width: number; height: number } | null>(null);
  const [dialog, setDialog] = useState<"info" | "bookmarks" | "practice" | "credits" | "search" | null>(null);
  const byCategory = !subject && position.category !== undefined;
  const showTopics = !!subject || byCategory;
  const scope = subject?.id ?? (byCategory ? "category-" + position.category : "library");
  const search = position.search?.scope === scope ? position.search : undefined;
  const query = search?.query ?? "";
  const searchLimit = search?.limit ?? searchPageSize;
  const within = search?.within ?? !!subject;
  const results = useMemo(() => dialog === "search" ? searchTopics(query, within ? subject?.id : undefined) : [], [dialog, query, within, subject?.id]);
  const changeSearch = (query: string, local = within, limit = searchPageSize) =>
    onPosition({ ...position, search: { scope, query, within: local, limit } });
  const input = useRef<TextInput>(null);
  const [linkError, setLinkError] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const width = layout?.width ?? windowSize.width - 32;
  const height = layout?.height ?? windowSize.height - 32;
  // Measure the usable surface, including asymmetric safe areas and the desktop rail.
  const columns = width >= 740 ? 2 : 1;
  const { progress, status, reload } = learning;
  const lastTopic = topicById(progress.lastTopicId);
  const lastSubject = lastTopic && entries.find(item => item.topic.id === lastTopic.id)?.subject;
  const canResume = !showTopics && lastTopic && lastSubject && topicState(lastTopic, progress.topics[lastTopic.id]) !== "complete";
  const needsPractice = entries.filter(item => topicState(item.topic, progress.topics[item.topic.id]) === "practice");
  const bookmarks = entries.filter(item => progress.topics[item.topic.id]?.bookmark);
  const current = position.topics[scope] ?? { ...allFilters, offset: 0 };
  const filter = (patch: Partial<Filters>) => onPosition({ ...position, topics: {
    ...position.topics, [scope]: { ...current, ...patch, offset: 0 },
  } });
  const changeCategory = (category?: Category) => onPosition({
    ...position, category, returnTo: undefined,
    ...(category === undefined ? { area: "all", subjectOffset: 0 } : {}),
  });
  const collection = useMemo(() => subject ? entries.filter(item => item.subject === subject)
    : byCategory && position.category !== "all" ? entries.filter(item => categoriesFor(item.topic.id).some(c => c.id === position.category)) : entries,
  [byCategory, position.category, subject]);
  const levels = orderedLevels(collection.map(({ topic }) => topic.level));
  const grouped = subject?.id === "pharmacology" || (byCategory && position.category === "pharmacology");
  const selectedTopics = collection.filter(({ topic }) => matchesTopic(topic, current, hasNarration(topic.id)));
  const selectedSubjects = position.area === "all" ? learningSubjects : learningSubjects.filter(item => item.area === position.area);
  const count = showTopics ? selectedTopics.length : selectedSubjects.length;
  const filtered = current.level !== "all" || current.group !== "all" || current.audio !== "all";
  const showUtilities = !subject && (bookmarks.length > 0 || needsPractice.length > 0 || columns === 2);
  // On phones even one saved/practice action adds a 44px row, divider and gap.
  // Allow the resume title to wrap to two lines without shrinking touch targets.
  const utilityHeight = (showUtilities && columns === 1 ? 53 : 0) + (bookmarks.length && needsPractice.length ? 44 : 0);
  const resumeHeight = canResume ? (columns === 1 ? 80 : 64) : 0;
  // Allow for wrapping full titles. The scroll view remains available at high zoom.
  const overhead = (subject ? 226 + (NARRATION_PREVIEW_ENABLED && subject.id === "heart" ? 64 : 0)
    : (columns === 2 ? 210 : 256) + resumeHeight + utilityHeight)
    + (byCategory ? 54 : 0) + (grouped && columns !== 2 ? 54 : 0);
  const rows = Math.max(2, Math.min(8, Math.floor((height - overhead) / (byCategory ? 100 : showTopics ? 87 : 78))));
  const perPage = rows * columns;
  const pageCount = Math.max(1, Math.ceil(count / perPage));
  const offset = showTopics ? current.offset : position.subjectOffset;
  const page = Math.min(Math.floor(offset / perPage), pageCount - 1);
  const visibleSubjects = selectedSubjects.slice(page * perPage, (page + 1) * perPage);
  const visibleTopics = selectedTopics.slice(page * perPage, (page + 1) * perPage);
  const openTopic = (item: LearningTopic, inSubject: LearningSubject) => {
    const saved = progress.topics[item.id];
    const last = item.steps.find(step => step.id === saved?.lastStepId);
    const index = selectedTopics.findIndex(entry => entry.topic.id === item.id);
    // A cross-subject result must not replace the filters of the list it came from.
    onPosition({ ...position,
      returnTo: byCategory || (dialog === "search" && (subject || position.area !== "all")) ? { subject: subject?.id, topic: item.id } : undefined,
      topics: showTopics && index >= 0 ? { ...position.topics, [scope]: { ...current, offset: index } } : position.topics,
    });
    if (dialog === "search") Keyboard.dismiss();
    setDialog(null);
    navigate({ view: "topic", subject: inSubject.id, topic: item.id,
      ...(unfinishedAttempt(saved) ? { assessment: true } : last && !lessonPlaybackUrl(item.id) ? { step: last.id } : {}) });
  };
  const setPage = (next: number) => {
    const offset = next * perPage;
    if (showTopics) onPosition({ ...position, topics: { ...position.topics, [scope]: { ...current, offset } } });
    else onPosition({ ...position, subjectOffset: offset });
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  useEffect(() => {
    setDialog(null);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [subject?.id]);

  const pager = pageCount > 1 && <View testID="learning-library-pager" style={s.pager}>
    <Pressable accessibilityRole="button" accessibilityLabel={"Forrige " + (showTopics ? "emner" : "fag")} disabled={page === 0} onPress={() => setPage(page - 1)} style={[s.pageButton, page === 0 && s.disabled]}><Feather name="chevron-left" size={20} color={C.accent.focus} /><Text style={s.pageText}>Forrige</Text></Pressable>
    <Text accessibilityLiveRegion="polite" style={s.meta}>{page * perPage + 1}{page * perPage + 1 < count ? "–" + Math.min(count, (page + 1) * perPage) : ""} af {count}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={"Næste " + (showTopics ? "emner" : "fag")} disabled={page === pageCount - 1} onPress={() => setPage(page + 1)} style={[s.pageButton, page === pageCount - 1 && s.disabled]}><Text style={s.pageText}>Næste</Text><Feather name="chevron-right" size={20} color={C.accent.focus} /></Pressable>
  </View>;

  const topicRow = (topic: LearningTopic, parent: LearningSubject, inDialog = false) => {
    const saved = progress.topics[topic.id], state = topicState(topic, saved);
    const narrated = hasNarration(topic.id);
    return <Pressable key={topic.id} testID={"learning-topic-" + topic.id} accessibilityRole="button"
      accessibilityLabel={topic.title + ". " + (inDialog || byCategory ? parent.title + ". " : "") + topic.level + ". " + progressLabels[state] + (narrated ? ". Med oplæsning" : "")}
      onPress={() => openTopic(topic, parent)} style={({ pressed }) => [s.listRow, !inDialog && columns === 2 && s.half, pressed && s.pressed]}>
      <ProgressCircle fraction={topicFraction(topic, saved)} state={state} label={topic.title} size={34} />
      <View style={s.grow}><View style={s.topicTitleRow}>
        <Text style={[s.rowTitle, s.topicTitle]}>{topic.title}</Text>
        {narrated && <View testID={"learning-narration-" + topic.id} aria-hidden={true} style={s.narrationMark}><Feather name="volume-2" size={15} color={C.accent.focus} /></View>}
      </View>
        <Text style={s.meta}>{inDialog || byCategory ? parent.title + " · " : ""}{topic.steps.length} trin · {topic.minutes} min. · {topic.level}</Text>
        {state !== "not-started" && <Text style={[s.meta, { color: progressColors[state] }]}>{progressLabels[state]}</Text>}
      </View>
      {saved?.bookmark && <Feather name="bookmark" color={C.accent.focus} size={15} />}<Feather name="chevron-right" size={18} color={C.accent.focus} />
    </Pressable>;
  };
  const subjectRow = (item: LearningSubject) => {
    const states = item.topics.map(topic => topicState(topic, progress.topics[topic.id]));
    const state: ProgressState = states.every(value => value === "complete") ? "complete" : states.includes("practice") ? "practice" : states.every(value => value === "not-started") ? "not-started" : "learning";
    const fraction = item.topics.reduce((sum, topic) => sum + topicFraction(topic, progress.topics[topic.id]), 0) / item.topics.length;
    const image = illustrations[item.illustration];
    return <Pressable key={item.id} testID={"learning-subject-" + item.id} accessibilityRole="button" accessibilityLabel={item.title + ". " + progressLabels[state]}
      onPress={() => {
        onPosition({ ...position, subjectOffset: selectedSubjects.indexOf(item) });
        navigate({ view: "subject", subject: item.id });
      }} style={({ pressed }) => [s.listRow, columns === 2 && s.half, pressed && s.pressed]}>
      <ProgressCircle fraction={fraction} state={state} label={item.title} size={35} />
      <View style={s.grow}><Text style={s.rowTitle}>{item.title}</Text>
        <Text style={s.meta}>{item.topics.length} emner · {state === "not-started" ? orderedLevels(item.topics.map(topic => topic.level)).join(" · ") : states.filter(value => value === "complete").length + " gennemført"}</Text>
        {state !== "not-started" && <Text style={[s.meta, { color: progressColors[state] }]}>{progressLabels[state]}</Text>}
      </View>
      {columns === 2 && <View style={s.thumbnail}><Image source={image.image} accessibilityLabel={image.alt + " · " + image.attribution.creator} resizeMode="contain" style={s.thumbnailImage} /></View>}
      <Feather name="chevron-right" size={18} color={C.accent.focus} />
    </Pressable>;
  };
  const utility = (title: string, icon: React.ComponentProps<typeof Feather>["name"], action: () => void, testID: string) => <Pressable accessibilityRole="button" testID={testID} onPress={action} style={({ pressed }) => [s.utility, pressed && s.pressed]}><Feather name={icon} size={16} color={C.accent.focus} /><Text style={s.utilityText}>{title}</Text></Pressable>;
  const syncText = learning.syncStatus === "synced" ? "Din fremgang er synkroniseret med din konto."
    : learning.syncStatus === "pending" ? "Din fremgang gemmes på enheden og afventer synkronisering."
    : learning.syncStatus === "partial" ? "En del af din fremgang kunne ikke synkroniseres. De lokale data er bevaret."
    : learning.syncStatus === "unavailable" ? "Synkronisering er ikke tilgængelig. Din fremgang gemmes på enheden."
    : "Din fremgang gemmes kun på denne enhed.";
  const overall = showTopics ? selectedTopics.map(item => item.topic) : entries.map(item => item.topic);
  const completed = overall.filter(topic => topicState(topic, progress.topics[topic.id]) === "complete").length;
  const progressSummary = <View style={s.summary}><Text style={s.meta}>{completed} af {overall.length} {overall.length === 1 ? "emne" : "emner"} gennemført</Text><Text testID="learning-sync-status" style={s.meta}>{learning.syncStatus === "synced" ? "Synkroniseret" : learning.syncStatus === "pending" ? "Afventer synk." : learning.syncStatus === "partial" ? "Delvis synk." : learning.syncStatus === "unavailable" ? "Kun lokalt · synk. utilgængelig" : "På enheden"}</Text></View>;

  return <Screen width="wide" scroll={false} backgroundVariant="quiet" testID={subject ? "learning-subject" : "theory-library"}>
    <View style={s.surface} onLayout={event => {
      const { width, height } = event.nativeEvent.layout;
      if (width > 0 && height > 0) setLayout(previous => previous?.width === width && previous.height === height ? previous : { width, height });
    }}>
      <ScrollView testID="learning-library-scroll" ref={scroll} style={s.scroll} contentContainerStyle={[s.page, height < 600 && s.compactPage]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator>
        <ToolPageHeader compact title={subject?.title ?? "Faglig teori"} onBack={onBack} backLabel={subject ? "Til alle fag" : "Til forsiden"} action={<View style={s.headerActions}>
          <Pressable accessibilityRole="button" accessibilityLabel={subject ? "Om faget" : "Om faglig teori"} testID="learning-library-info" onPress={() => setDialog("info")} style={s.icon}><Feather name="info" size={21} color={C.accent.focus} /></Pressable>
        </View>} />
        {status === "error" && <View style={s.notice}><Text style={s.body}>Din fremgang kunne ikke indlæses. De gemte data er bevaret. Du kan læse videre, men nye resultater kan ikke gemmes endnu.</Text><SecondaryButton label="Indlæs fremgang igen" onPress={reload} /></View>}
        {canResume && <Pressable accessibilityRole="button" testID="learning-resume" accessibilityLabel={"Fortsæt: " + lastTopic.title} onPress={() => openTopic(lastTopic, lastSubject)} style={s.resume}>
          <Feather name="play-circle" size={23} color={C.accent.focus} /><View style={s.grow}><Text style={s.eyebrow}>FORTSÆT</Text><Text style={s.rowTitle}>{lastTopic.title}</Text></View><Feather name="chevron-right" size={18} color={C.accent.focus} />
        </Pressable>}
        {NARRATION_PREVIEW_ENABLED && subject?.id === "heart" && <Pressable accessibilityRole="button" accessibilityLabel="Åbn fortællepiloten Fra impuls til hjerteslag" testID="learning-open-narration" onPress={() => navigate({ view: "narrated", subject: "heart" })} style={s.resume}>
          <Feather name="play-circle" size={23} color={C.accent.focus} /><View style={s.grow}><Text style={s.eyebrow}>FORTÆLLEPILOT</Text><Text style={s.rowTitle}>Fra impuls til hjerteslag</Text></View><Feather name="chevron-right" size={18} color={C.accent.focus} />
        </Pressable>}
        <View style={columns === 2 && !subject ? s.dual : s.stack}>
          <View style={[s.controls, columns === 2 && !subject && s.half]}>
            {!subject && <View style={s.switcher}>
              {toggle("Fag", !byCategory, () => changeCategory(), "learning-by-subject")}
              {toggle("Kategorier", byCategory, () => changeCategory("all"), "learning-by-category")}
            </View>}
            <Pressable accessibilityRole="button" accessibilityLabel={subject ? "Søg i " + subject.title : "Søg i faglig teori"}
              testID="learning-library-search" onPress={() => setDialog("search")} style={({ pressed }) => [s.openSearch, subject && s.grow, pressed && s.pressed]}>
              <Feather name="search" size={17} color={C.accent.focus} />
              <Text style={s.action}>{subject ? "Søg i faget" : width > 480 ? "Søg i faglig teori" : "Søg"}</Text>
            </Pressable>
            {showTopics && (!byCategory || (filtered && width >= 331) || width >= 480) && <Text accessibilityLiveRegion="polite" style={s.count}>{count} {count === 1 ? "emne" : "emner"}</Text>}
            {showTopics && filtered && <Pressable accessibilityLabel="Nulstil filtre" accessibilityRole="button"
              style={s.icon} onPress={() => filter(allFilters)}><Feather name="x-circle" size={19} color={C.accent.focus} /></Pressable>}
          </View>
          {!subject && <View style={[s.toolbar, columns === 2 && s.half]}>
            {byCategory ? <TheorySelect label="Kategori" value={position.category ?? "all"} options={categoryOptions} onChange={changeCategory} testID="learning-category-select" />
              : <TheorySelect label="Fagområde" value={position.area} options={areaOptions} onChange={area => onPosition({ ...position, area, subjectOffset: 0 })} testID="learning-area-select" />}
            {!byCategory && <Text style={s.count}>{count} fag</Text>}
          </View>}
        </View>
        {showTopics && <View style={columns === 2 && grouped ? s.dual : s.stack}>
          {grouped && <View style={[s.toolbar, columns === 2 && s.half]}>
            <TheorySelect label="Lægemiddelgruppe" testID="learning-group-select" value={current.group} options={groupOptions} onChange={group => filter({ group })} />
          </View>}
          <View style={[s.toolbar, grouped && columns === 2 && s.half]}>
            {levels.length > 1 ? <TheorySelect label="Niveau" value={current.level} testID="learning-level-select"
              options={[{ value: "all" as const, label: "Alle niveauer" }, ...levels.map(value => ({ value, label: value }))]}
              onChange={level => filter({ level })} /> : <Text style={s.category}>{levels[0]}</Text>}
            {audioAvailable && <TheorySelect label="Oplæsning" testID="learning-audio-select" value={current.audio} options={audioOptions} onChange={audio => filter({ audio })} />}
            {byCategory && filtered && width < 331 && !audioAvailable && <Text style={s.count}>{count} {count === 1 ? "emne" : "emner"}</Text>}
          </View>
        </View>}
        {count === 0 && <View style={s.notice}><Text style={s.body}>Ingen emner passer til filtrene.</Text>
          <SecondaryButton label="Vis alle emner" onPress={() => filter(allFilters)} /></View>}
        <SlidePanel testID="learning-library-motion" identity={page} order={page}
          scope={[scope, position.area, current.level, current.group, current.audio, perPage].join(":")} reserveSpace>
          <View testID={showTopics ? "learning-topic-grid" : "learning-subject-grid"} style={[s.list, columns === 2 && s.columns]}>
            {showTopics ? visibleTopics.map(({ topic, subject }) => topicRow(topic, subject)) : visibleSubjects.map(subjectRow)}
          </View>
        </SlidePanel>
        {pager}
        {count > 0 && progressSummary}
        {showUtilities && <View style={s.utilities}>
          {bookmarks.length > 0 && utility("Gemte emner (" + bookmarks.length + ")", "bookmark", () => setDialog("bookmarks"), "learning-bookmarks")}
          {needsPractice.length > 0 && utility("Øv videre (" + needsPractice.length + ")", "rotate-ccw", () => setDialog("practice"), "learning-practice")}
          {columns === 2 && utility("Illustrationer og licenser", "image", () => setDialog("credits"), "learning-library-credits")}
        </View>}
      </ScrollView>
    </View>
    <SetupDialog visible={dialog !== null} onClose={() => setDialog(null)}
      title={dialog === "search" ? (subject && within ? "Søg i " + subject.title : "Søg i faglig teori") : dialog === "bookmarks" ? "Gemte emner" : dialog === "practice" ? "Øv videre" : dialog === "credits" ? "Illustrationer og licenser" : subject ? "Om faget" : "Om faglig teori"}
      testID="learning-library-dialog">
      {dialog === "search" ? <>
        {subject && <View style={s.switcher}>
          {toggle("I dette fag", within, () => changeSearch(query, true), "learning-scope-local")}
          {toggle("Alle fag", !within, () => changeSearch(query, false), "learning-scope-all")}
        </View>}
        <View style={s.searchField}><Feather name="search" size={19} color={C.accent.focus} />
          <TextInput ref={input} testID="learning-search-input" maxLength={100} accessibilityLabel="Søg efter fag, emner eller begreber" autoFocus autoCorrect={false} autoCapitalize="none" returnKeyType="search" placeholder="Fx RAAS, EKG eller nyrefunktion" placeholderTextColor={C.text.secondary}
            value={query} onChangeText={value => changeSearch(value)} style={s.searchInput} />
          {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Ryd søgning" onPress={() => { changeSearch(""); input.current?.focus(); }} style={s.icon}><Feather name="x" size={19} color={C.accent.focus} /></Pressable>}
        </View>
        <Text accessibilityLiveRegion="polite" style={s.meta}>
          {query.trim().length < 2 ? (subject && within ? "Søg i hele faget " + subject.title + "." : "Søg på tværs af alle fag og lektioner.")
            : results.length === 0 ? "Ingen emner fundet. Prøv et andet søgeord."
            : results.length === 1 ? "1 emne fundet"
            : results.length + " emner fundet (viser " + Math.min(searchLimit, results.length) + ")"}
        </Text>
        <View testID="learning-search-results">{results.slice(0, searchLimit).map(item => topicRow(item.topic, item.subject, true))}</View>
        {searchLimit < results.length && <SecondaryButton label="Vis flere emner" onPress={() => changeSearch(query, within, searchLimit + searchPageSize)} />}
      </> : dialog === "bookmarks" || dialog === "practice" ? (dialog === "bookmarks" ? bookmarks : needsPractice).map(item => topicRow(item.topic, item.subject, true)) : dialog === "credits" ? <>
        {[...new Set(learningSubjects.map(item => item.illustration))].map(id => {
          const { attribution: credit } = illustrations[id];
          return <View key={id} style={s.notice}><Text style={s.body}>{credit.title} · {credit.creator}</Text><Text style={s.meta}>{credit.license} · {credit.changes}</Text>
            {[[credit.sourceUrl, "Original illustration"], [credit.licenseUrl, "Læs licensen"]].map(([url, label]) => <Pressable key={label} accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(url).catch(() => setLinkError(true)); }} style={s.utility}><Text style={s.pageText}>{label} ↗</Text></Pressable>)}</View>;
        })}
        {linkError && <Text style={s.meta}>Linket kunne ikke åbnes.</Text>}
      </> : <>
        <Text style={s.body}>{subject?.description ?? "Fra anatomi til de fund, du møder hos patienten. Lær et trin ad gangen, og afprøv din forståelse undervejs."}</Text>
        {(["not-started", "learning", "practice", "complete"] as const).map(state => <View key={state} style={s.legendItem}><View style={[s.dot, { backgroundColor: progressColors[state] }]} /><Text style={s.body}>{progressLabels[state]}</Text></View>)}
        <Text style={s.body}>En fyldt cirkel kræver gennemførte trin og en emnetest uden ubesvarede læringspunkter. Emnetesten dokumenterer ikke klinisk kompetence.</Text>
        <Text style={s.body}>{syncText}</Text>
        {!subject && <SecondaryButton label="Illustrationer og licenser" onPress={() => setDialog("credits")} />}
      </>}
    </SetupDialog>
  </Screen>;
}
function toggle(label: string, selected: boolean, action: () => void, testID: string) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected }} onPress={action}
    style={({ pressed }) => [s.toggle, selected && s.selected, pressed && s.pressed]}>
    <Text style={[s.action, !selected && s.inactive]}>{label}</Text>
  </Pressable>;
}
const s = StyleSheet.create({
  stack: { gap: 8 }, dual: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  controls: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, maxWidth: 540 },
  switcher: { flexDirection: "row", alignItems: "center", flexGrow: 1, minWidth: 134, borderRadius: Radii.control, backgroundColor: "#14262E" },
  toggle: { flexGrow: 1, justifyContent: "center", alignItems: "center", minHeight: 44, paddingHorizontal: 6, borderRadius: Radii.control },
  selected: { backgroundColor: C.accent.selected },
  action: { color: C.accent.focus, fontSize: 14, lineHeight: 19, fontWeight: "600", flexShrink: 1 },
  inactive: { color: "#BCCCD5" },
  openSearch: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 12, backgroundColor: C.accent.surface, borderRadius: Radii.control },

  surface: { flex: 1, minHeight: 0, minWidth: 0 }, scroll: { flex: 1, minHeight: 0 },
  page: { width: "100%", maxWidth: 1040, alignSelf: "center", gap: 8, paddingBottom: 8 }, compactPage: { gap: 6, paddingBottom: 4 }, grow: { flex: 1, minWidth: 0 },
  eyebrow: { color: C.accent.focus, fontSize: 10, fontWeight: "700", lineHeight: 14, letterSpacing: .5 },
  body: { color: "#BCCCD5", fontSize: 15, lineHeight: 22 }, meta: { color: "#A8BDC9", fontSize: 12, lineHeight: 17 },
  headerActions: { flexDirection: "row", alignItems: "center" },
  searchField: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.control, paddingLeft: 12, minHeight: 48 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 48, paddingVertical: 8, paddingRight: 8, color: C.text.primary, fontSize: 16 },
  toolbar: {
    width: "100%", maxWidth: 540, flexDirection: "row", alignItems: "center", gap: 12, minHeight: 38,
    // The level selector must switch to half width in the same frame as the medicine group appears.
    ...(Platform.OS === "web" ? { transitionProperty: "none" } : {}),
  },
  count: { color: "#A8BDC9", fontSize: 12, lineHeight: 17, flexShrink: 0 }, category: { color: "#A8BDC9", fontSize: 14, lineHeight: 20 },
  list: { gap: 0 }, columns: { flexDirection: "row", flexWrap: "wrap", columnGap: "4%" },
  listRow: { width: "100%", minWidth: 0, flexDirection: "row", minHeight: 62, alignItems: "center", borderBottomWidth: 1, borderColor: C.border.divider, paddingVertical: 8, gap: 10 },
  half: { width: "48%" }, rowTitle: { fontSize: 16, lineHeight: 21, fontWeight: "600", color: "#EEF4F5", letterSpacing: -.12 },
  topicTitleRow: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  topicTitle: { flexShrink: 1 },
  narrationMark: { flexShrink: 0, paddingTop: 3 },
  thumbnail: { width: 42, height: 46, borderRadius: Radii.sm, backgroundColor: "#DCE5E3", padding: 3 }, thumbnailImage: { flex: 1, width: "100%" },
  resume: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 54, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radii.control, backgroundColor: C.accent.surface, borderWidth: 1, borderColor: C.border.divider },
  pressed: { opacity: .8 }, notice: { gap: 6 }, icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  summary: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 5, paddingTop: 2 },
  utilities: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, borderTopWidth: 1, borderColor: C.border.divider },
  utility: { flexDirection: "row", alignItems: "center", minHeight: 44, gap: 6, maxWidth: "100%" }, utilityText: { color: C.accent.focus, fontSize: 13, lineHeight: 19, flexShrink: 1 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 10 }, dot: { width: 9, height: 9, borderRadius: 5 },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 }, pageButton: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 2, paddingHorizontal: 4 }, pageText: { color: C.accent.focus, fontSize: 13, lineHeight: 20 }, disabled: { opacity: .35 },
});
