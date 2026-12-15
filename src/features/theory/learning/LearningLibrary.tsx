import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { Screen, SecondaryButton, ToolPageHeader } from "../../../ui/primitives";
import { illustrations } from "./illustrations";
import { learningSubjects, topicById, type LearningRoute } from "./catalogue";
import { ProgressCircle, progressColors, progressLabels } from "./ProgressCircle";
import { topicFraction, topicState, unfinishedAttempt } from "./progress";
import type { LearningSubject, LearningTopic, ProgressState } from "./types";
import type { useLearningProgress } from "./useLearningProgress";

type Props = { subject?: LearningSubject; navigate: (route: LearningRoute, replace?: boolean) => void; learning: ReturnType<typeof useLearningProgress>; onBack: () => void };
export function LearningLibrary({ subject, navigate, learning, onBack }: Props) {
  const { width, height } = useWindowDimensions();
  const [subjectPage, setSubjectPage] = useState(0);
  const [practicePage, setPracticePage] = useState(0);
  const [bookmarkPage, setBookmarkPage] = useState(0);
  const [area, setArea] = useState<LearningSubject["area"] | "all">("all");
  const areas = [...new Set(learningSubjects.map(item => item.area))];
  const selectedSubjects = area === "all" ? learningSubjects : learningSubjects.filter(item => item.area === area);
  const perPage = width >= 980 ? 6 : height < 750 ? 3 : 4;
  const pageCount = Math.max(1, Math.ceil(selectedSubjects.length / perPage));
  const currentPage = Math.min(subjectPage, pageCount - 1);
  const visibleSubjects = selectedSubjects.slice(currentPage * perPage, (currentPage + 1) * perPage);
  const { progress, status, reload } = learning;
  const openTopic = (item: LearningTopic, inSubject: LearningSubject) => {
    const saved = progress.topics[item.id];
    const last = item.steps.find(step => step.id === saved?.lastStepId);
    navigate({ view: "topic", subject: inSubject.id, topic: item.id,
      ...(unfinishedAttempt(saved) ? { assessment: true } : last ? { step: last.id } : {}) });
  };
  const lastTopic = topicById(progress.lastTopicId);
  const lastSubject = lastTopic && learningSubjects.find(item => item.topics.some(topic => topic.id === lastTopic.id));
  const needsPractice = learningSubjects.flatMap(item => item.topics.map(topic => ({ subject: item, topic })))
    .filter(item => topicState(item.topic, progress.topics[item.topic.id]) === "practice");
  const bookmarks = learningSubjects.flatMap(item => item.topics.map(topic => ({ subject: item, topic })))
    .filter(item => progress.topics[item.topic.id]?.bookmark);
  const pager = (page: number, pages: number, setPage: (value: number) => void, label: string) => pages > 1 && <View style={s.pager}>
    <Pressable accessibilityRole="button" accessibilityLabel={"Forrige " + label} accessibilityState={{ disabled: page === 0 }} disabled={page === 0} onPress={() => setPage(page - 1)} style={[s.pageButton, page === 0 && s.disabled]}><Feather name="chevron-left" size={18} color={C.accent.focus} /><Text style={s.pageText}>Forrige</Text></Pressable>
    <Text accessibilityLiveRegion="polite" style={s.meta}>{page + 1} af {pages}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={"Næste " + label} accessibilityState={{ disabled: page === pages - 1 }} disabled={page === pages - 1} onPress={() => setPage(page + 1)} style={[s.pageButton, page === pages - 1 && s.disabled]}><Text style={s.pageText}>Næste</Text><Feather name="chevron-right" size={18} color={C.accent.focus} /></Pressable>
  </View>;
  const topicSection = (title: string, items: { topic: LearningTopic; subject: LearningSubject }[], savedPage: number, setPage: (value: number) => void) => {
    const pages = Math.ceil(items.length / 3), page = Math.min(savedPage, Math.max(0, pages - 1));
    return items.length > 0 && <View style={s.section}><Text style={s.eyebrow}>{title}</Text>{items.slice(page * 3, (page + 1) * 3).map(item => topicRow(item.topic, item.subject))}{pager(page, pages, setPage, title.toLocaleLowerCase("da-DK"))}</View>;
  };
  const topicRow = (topic: LearningTopic, parent: LearningSubject, index?: number) => {
    const saved = progress.topics[topic.id], state = topicState(topic, saved);
    return <Pressable key={topic.id} testID={"learning-topic-" + topic.id} accessibilityRole="button" accessibilityLabel={topic.title + ". " + progressLabels[state]}
      onPress={() => openTopic(topic, parent)} style={({ pressed }) => [s.topic, pressed && s.pressed]}>
      <ProgressCircle fraction={topicFraction(topic, saved)} state={state} label={topic.title} />
      <View style={s.grow}><Text style={s.topicTitle}>{index !== undefined ? `${index + 1}. ` : ""}{topic.title}</Text>
        <Text style={s.meta}>{topic.steps.length} trin · {topic.minutes} min. · {topic.level} <Text style={{ color: progressColors[state] }}> · {progressLabels[state]}</Text></Text></View>
      {saved?.bookmark && <Feather name="bookmark" color={C.accent.focus} size={15} />}<Feather name="chevron-right" size={19} color={C.accent.focus} />
    </Pressable>;
  };
  return <Screen width="wide" backgroundVariant="quiet" testID={subject ? "learning-subject" : "theory-library"}>
    <ToolPageHeader compact title={subject?.title ?? "Faglig teori"} onBack={onBack} backLabel={subject ? "Til alle fag" : "Til forsiden"} />
    <View style={s.page}>
      {status === "error" && <View style={s.notice}><Text style={s.body}>Din fremgang kunne ikke indlæses. De gemte data er bevaret. Du kan læse videre, men nye resultater kan ikke gemmes endnu.</Text><SecondaryButton label="Indlæs fremgang igen" onPress={reload} /></View>}
      {subject ? <>
        <View style={s.subjectIntro}><Text style={s.eyebrow}>{subject.area.toLocaleUpperCase("da-DK")}</Text><Text style={s.body}>{subject.description}</Text></View>
        {subject.id === "heart" && <Pressable accessibilityRole="button" accessibilityLabel="Åbn fortællepiloten Fra impuls til hjerteslag" testID="learning-open-narration" onPress={() => navigate({ view: "narrated", subject: "heart" })} style={s.resume}>
          <Feather name="play-circle" size={24} color={C.accent.focus} /><View style={s.grow}><Text style={s.eyebrow}>FORTÆLLEPILOT</Text><Text style={s.resumeTitle}>Fra impuls til hjerteslag</Text><Text style={s.meta}>Følg impulsen trin for trin i figuren.</Text></View><Feather name="arrow-right" size={20} color={C.accent.focus} />
        </Pressable>}
        <View style={s.topicList}>{subject.topics.map((topic, index) => topicRow(topic, subject, index))}</View>
        <View style={s.legend}>{(["not-started", "learning", "practice", "complete"] as const).map(state => <View key={state} style={s.legendItem}><View style={[s.dot, { backgroundColor: progressColors[state] }]} /><Text style={s.meta}>{progressLabels[state]}</Text></View>)}</View>
        <Text style={s.note}>En fyldt cirkel kræver gennemførte trin og en emnetest uden ubesvarede læringspunkter. Læsning alene tæller ikke som forståelse.</Text>
      </> : <>
        {lastTopic && lastSubject && topicState(lastTopic, progress.topics[lastTopic.id]) !== "complete" && <Pressable accessibilityRole="button" testID="learning-resume" onPress={() => openTopic(lastTopic, lastSubject)} style={s.resume}>
          <Feather name="play" size={20} color={C.accent.focus} /><View style={s.grow}><Text style={s.eyebrow}>FORTSÆT HVOR DU SLAP</Text><Text style={s.resumeTitle}>{lastTopic.title}</Text></View><Feather name="arrow-right" size={20} color={C.accent.focus} />
        </Pressable>}
        <View style={s.intro}><Text style={s.eyebrow}>{area === "all" ? "FAG OG EMNER" : area.toLocaleUpperCase("da-DK")}</Text><Text style={s.body}>Fra anatomi til de fund, du møder hos patienten. Lær et trin ad gangen, og afprøv din forståelse undervejs.</Text></View>
        {areas.length > 1 && <View style={s.areaFilters}>{(["all", ...areas] as const).map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: area === item }} onPress={() => { setArea(item); setSubjectPage(0); }} style={[s.areaFilter, area === item && s.areaSelected]}><Text style={s.pageText}>{item === "all" ? "Alle fag" : item}</Text></Pressable>)}</View>}
        <View testID="learning-subject-grid" style={[s.subjects, width >= 980 && s.twoColumns]}>{visibleSubjects.map(item => {
          const states = item.topics.map(topic => topicState(topic, progress.topics[topic.id]));
          const state: ProgressState = states.every(value => value === "complete") ? "complete" : states.includes("practice") ? "practice" : states.every(value => value === "not-started") ? "not-started" : "learning";
          const fraction = item.topics.reduce((sum, topic) => sum + topicFraction(topic, progress.topics[topic.id]), 0) / item.topics.length;
          const image = illustrations[item.illustration];
          return <Pressable key={item.id} testID={"learning-subject-" + item.id} accessibilityRole="button" accessibilityLabel={item.title + ". " + progressLabels[state]}
            onPress={() => navigate({ view: "subject", subject: item.id })} style={({ pressed }) => [s.subject, width >= 980 && s.subjectWide, pressed && s.pressed]}>
            <View style={s.subjectCopy}><View style={s.subjectHeading}><ProgressCircle fraction={fraction} state={state} label={item.title} size={40} /><Text style={s.subjectTitle}>{item.title}</Text></View>
              <Text style={s.meta}>{item.topics.length} emner · {[...new Set(item.topics.map(topic => topic.level))].join(" · ")}</Text><Text style={[s.meta, { color: progressColors[state] }]}>{progressLabels[state]}</Text></View>
            <View style={s.thumbnail}><Image source={image.image} accessibilityLabel={image.alt} resizeMode="contain" style={s.thumbnailImage} /><Text style={s.thumbnailCredit}>{image.attribution.creator}</Text></View>
          </Pressable>;
        })}</View>
        {pager(currentPage, pageCount, setSubjectPage, "fag")}
        {topicSection("ØV VIDERE", needsPractice, practicePage, setPracticePage)}
        {topicSection("GEMTE EMNER", bookmarks, bookmarkPage, setBookmarkPage)}
        <Pressable accessibilityRole="button" accessibilityLabel="Åbn alle øvrige lektioner" testID="learning-open-archive" onPress={() => navigate({ view: "legacy" })} style={s.archive}>
          <View style={s.grow}><Text style={s.archiveTitle}>Alle øvrige lektioner</Text><Text style={s.meta}>Find fag, søg i tekster, og åbn de udvidede niveauer.</Text></View><Feather name="arrow-right" size={19} color={C.accent.focus} />
        </Pressable>
        <Text style={s.note} testID="learning-sync-status">{learning.syncStatus === "synced"
          ? "Din fremgang er synkroniseret med din konto."
          : learning.syncStatus === "pending" ? "Din fremgang gemmes på enheden og afventer synkronisering."
          : learning.syncStatus === "partial" ? "En del af din fremgang kunne ikke synkroniseres. De lokale data er bevaret."
          : learning.syncStatus === "unavailable" ? "Synkronisering er ikke tilgængelig. Din fremgang gemmes på enheden."
          : "Din fremgang gemmes kun på denne enhed."} Emnetesten viser, hvad du skal øve. Den dokumenterer ikke klinisk kompetence.</Text>
      </>}
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  page: { width: "100%", maxWidth: 1040, alignSelf: "center", gap: 20, paddingTop: 8, paddingBottom: 20 }, grow: { flex: 1, minWidth: 0 },
  intro: { gap: 8, maxWidth: 650 }, eyebrow: { color: C.accent.focus, fontSize: 12, fontWeight: "600", lineHeight: 18, letterSpacing: .7 },
  body: { color: "#BCCCD5", fontSize: 16, lineHeight: 24 }, meta: { color: "#A8BDC9", fontSize: 12, lineHeight: 19 }, note: { color: "#97ADB9", fontSize: 12, lineHeight: 19, maxWidth: 720 },
  subjects: { gap: 10 }, twoColumns: { flexDirection: "row", flexWrap: "wrap", columnGap: "4%" }, subject: { width: "100%", minWidth: 0, flexDirection: "row", minHeight: 106, alignItems: "center", borderBottomWidth: 1, borderColor: C.border.divider, paddingVertical: 10, gap: 12 }, subjectWide: { width: "48%" },
  subjectCopy: { flex: 1, gap: 6 }, subjectHeading: { flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 4 }, subjectTitle: { flex: 1, fontSize: 21, lineHeight: 28, fontWeight: "600", color: "#EEF4F5", letterSpacing: -.4 },
  thumbnail: { width: 72, height: 90, borderRadius: Radii.sm, backgroundColor: "#DCE5E3", padding: 5, alignItems: "center" }, thumbnailImage: { flex: 1, width: "100%" }, thumbnailCredit: { color: "#345257", fontSize: 7, lineHeight: 9, paddingTop: 3 },
  resume: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.border.divider }, resumeTitle: { fontSize: 17, lineHeight: 25, color: "#E2EDF0", fontWeight: "500" },
  section: { gap: 6 }, archive: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 }, archiveTitle: { color: "#D6E4EA", fontSize: 16, lineHeight: 24, fontWeight: "500" },
  subjectIntro: { gap: 7, maxWidth: 740 }, topicList: { gap: 0 }, topic: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 76, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.border.divider }, topicTitle: { color: "#E1ECF0", fontSize: 17, lineHeight: 24, fontWeight: "500" },
  pressed: { opacity: .8 }, legend: { flexDirection: "row", flexWrap: "wrap", gap: 14 }, legendItem: { flexDirection: "row", alignItems: "center", gap: 6 }, dot: { width: 6, height: 6, borderRadius: 3 }, notice: { gap: 10 },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }, pageButton: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 5 }, pageText: { color: C.accent.focus, fontSize: 13, lineHeight: 20 }, disabled: { opacity: .3 }, areaFilters: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, areaFilter: { minHeight: 44, justifyContent: "center", paddingHorizontal: 10, borderRadius: Radii.sm, borderWidth: 1, borderColor: C.border.divider }, areaSelected: { backgroundColor: "#123D46", borderColor: C.accent.focus },
});
