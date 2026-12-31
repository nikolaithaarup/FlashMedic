import { LearningOverview } from "./LearningOverview";
import type { LearningRoute } from "../theory/learning/catalogue";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Borders,
  ColorTokens,
  SemanticStates,
  Spacing,
  Typography,
} from "../../../constants/theme";
import type { Flashcard } from "../../types/Flashcard";
import { deriveTopicStats, selectMistakeReviewCards } from "../flashcards/learningSelectors";
import { EmptyState, PrimaryButton, Screen, SecondaryButton, SectionHeader, ToolPageHeader } from "../../ui/primitives";
import { useStats, type StatsMap } from "./StatsContext";
import { getPersonalTotals } from "./statsSelectors";
import { loadSyncedModuleProgress, type ModuleProgress, type TrainingModule } from "./moduleProgress";

type Props = {
  progressOwner?: string|null;
  onLesson?:(route:LearningRoute)=>void;
  moduleOwner?: string | null;
  headingFont: number;
  buttonFont: number;
  subtitleFont: number;
  cards: Flashcard[];
  onBack: () => void;
  footer?: React.ReactNode;
  onTrainMistakes: () => void;
  onTrainWeakTopics: () => void;
};

function asStatsMap(value: unknown): StatsMap {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as StatsMap;
}

export default function StatsScreen({ cards, onBack, onTrainMistakes, onTrainWeakTopics, footer, moduleOwner, progressOwner, onLesson }: Props) {
  const { personalStats, mistakes } = useStats(progressOwner);
  const statsMap = useMemo(() => asStatsMap(personalStats), [personalStats]);
  const { totalSeen, totalCorrect, totalIncorrect, accuracy } = useMemo(
    () => getPersonalTotals(statsMap),
    [statsMap],
  );
  const subjectStats = useMemo(() => {
    const cardById = new Map<string, Flashcard>();
    for (const card of cards ?? []) cardById.set(card.id, card);
    const totals = new Map<string, { seen: number; correct: number }>();
    for (const [cardId, stats] of Object.entries(statsMap)) {
      const card = cardById.get(cardId);
      if (!card) continue;
      const subject = card.subject || "Ukendt";
      const entry = totals.get(subject) ?? { seen: 0, correct: 0 };
      entry.seen += Number(stats?.seen ?? 0) || 0;
      entry.correct += Number(stats?.correct ?? 0) || 0;
      totals.set(subject, entry);
    }
    return Array.from(totals.entries())
      .map(([subject, values]) => ({
        subject,
        ...values,
        accuracy: values.seen > 0 ? (values.correct / values.seen) * 100 : 0,
      }))
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }, [cards, statsMap]);

  const safeAccuracy = Number.isFinite(accuracy) ? accuracy : 0;
  const pendingMistakes = useMemo(
    () => selectMistakeReviewCards(mistakes, cards).cards.length,
    [mistakes, cards],
  );
  const topics = useMemo(() => deriveTopicStats(statsMap, cards), [statsMap, cards]);
  const weakTopics = topics.filter(({dataQuality}) => dataQuality === "usable").slice(0,3);
  const recentTopics = [...topics].filter(topic=>topic.lastPracticedAt).sort((a,b)=>(b.lastPracticedAt??"").localeCompare(a.lastPracticedAt??"")).slice(0,4);
  const [expanded,setExpanded] = useState<string[]>([]);
  const [moduleSnapshot, setModuleSnapshot] = useState<{
    owner: string;
    progress: ModuleProgress;
    scope: "local" | "cloud" | "pending";
    error?: boolean;
  }>();
  const [moduleRetry, setModuleRetry] = useState(0);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
    const retry = () => setModuleRetry(n => n + 1);
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);
  useEffect(() => {
    if (!moduleOwner) return;
    let active = true;
    void loadSyncedModuleProgress(moduleOwner)
      .then(value => { if (active) setModuleSnapshot({ owner: moduleOwner, ...value }); })
      .catch(() => {
        if (active) setModuleSnapshot({ owner: moduleOwner, progress: {}, scope: "local", error: true });
      });
    return () => { active = false; };
  }, [moduleOwner, moduleRetry]);
  const currentModules = moduleSnapshot?.owner === moduleOwner ? moduleSnapshot : undefined;
  const moduleProgress = currentModules?.progress ?? {};
  const moduleScope = currentModules?.scope ?? "local";
  const moduleError = currentModules?.error ?? false;
  const moduleLabels: Record<TrainingModule, string> = { drug: "Lægemiddelregning", ekg: "EKG-analyse og rytmespil", vgas: "VGAS & CRP", cases: "Patientcases" };
  const percent = (value:number)=>Math.round(Math.min(100,Math.max(0,value)));
  const progress = (value:number) => <View style={styles.track}><View style={[styles.fill,{width:`${percent(value)}%`}]}/></View>;

  return (
    <Screen backgroundVariant="quiet" width="wide" footer={footer} testID="flash-statistics">
      <StatusBar style="light" />
      <ToolPageHeader compact
        backLabel="Tilbage til forsiden"
        onBack={onBack}
        hideBack={Boolean(footer)}
        title="Statistik"
      />

      {moduleOwner&&<LearningOverview key={moduleOwner} owner={moduleOwner} guest={!progressOwner}
        cards={selectMistakeReviewCards(mistakes,cards).cards} onLesson={onLesson}/>}
      <SectionHeader compact label="BEDØMTE ØVELSESSVAR" />
      <View><Text style={styles.subjectMeta}>{moduleScope === "cloud" ? "Resultater på tværs af synkroniserede enheder" : moduleScope === "pending" ? "Resultater på denne enhed · synkronisering afventer" : "Resultater på denne enhed"}</Text>{moduleScope === "pending" ? <SecondaryButton label="Prøv synkronisering igen" onPress={() => setModuleRetry(n => n + 1)} /> : null}{moduleError ? <Text style={styles.subjectMeta}>Kunne ikke indlæse øvelsesresultater.</Text> : (Object.keys(moduleLabels) as TrainingModule[]).map(module => { const value = moduleProgress[module]; return <View key={module} style={styles.subjectRow}><View style={styles.subjectCopy}><Text style={styles.subjectTitle}>{moduleLabels[module]}</Text><Text style={styles.subjectMeta}>{value ? value.total + " svar" : "Ingen registrerede svar"}</Text>{value ? progress(100 * value.correct / value.total) : null}</View><Text style={styles.subjectAccuracy}>{value ? percent(100 * value.correct / value.total) + "%" : "—"}</Text></View>; })}</View>
      <View style={styles.overviewGrid}>
      <View style={styles.overviewColumn}>
        <SectionHeader compact label="FLASHCARDS · SELVVURDERING" />
        <View style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View style={styles.subjectCopy}><Text style={styles.summaryLabel}>Vurderinger</Text><Text style={styles.summaryValue}>{totalSeen}</Text></View>
          <View style={styles.subjectCopy}><Text style={styles.summaryLabel}>Andel »kunne«</Text><Text style={styles.summaryValue}>{totalSeen>0?percent(safeAccuracy)+"%":"—"}</Text></View>
        </View>
        {progress(totalSeen>0?safeAccuracy:0)}
        <View style={styles.metricRow}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Kunne</Text>
            <Text style={[styles.metricValue, styles.success]}>{totalCorrect}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Kunne ikke</Text>
            <Text style={[styles.metricValue, styles.danger]}>{totalIncorrect}</Text>
          </View>
          <View style={styles.metric}><Text style={styles.metricLabel}>Øvede emner</Text><Text style={[styles.metricValue,styles.info]}>{topics.length}</Text></View>
        </View>
        </View>
      </View>

      <View style={styles.overviewColumn}>
        <SectionHeader compact label="REPETITION" />
        <View style={styles.learningCard}>
        <View style={styles.learningRow}>
          <View style={styles.subjectCopy}>
            <Text style={styles.subjectTitle}>Kort til repetition</Text>
            <Text style={styles.subjectMeta}>{pendingMistakes} kort venter på repetition</Text>
          </View>
          <PrimaryButton
            disabled={pendingMistakes === 0}
            label="Træn"
            onPress={onTrainMistakes}
            style={styles.learningButton}
          />
        </View>
        <View style={styles.learningDivider} />
        <Text style={styles.subjectTitle}>Svage emner</Text>
        {weakTopics.length === 0 ? (
          <Text style={styles.subjectMeta}>
            Visning kræver mindst fem svar i samme emne.
          </Text>
        ) : (
          weakTopics.map((topic) => (
            <Text key={topic.key} style={styles.subjectMeta}>
              {topic.subject} · {topic.topic}{topic.subtopic ? ` · ${topic.subtopic}` : ""} · {Math.round(topic.accuracy * 100)}%
            </Text>
          ))
        )}
        <SecondaryButton
          disabled={weakTopics.length === 0}
          label="Træn svage emner"
          onPress={onTrainWeakTopics}
          style={styles.weakButton}
        />
        </View>
      </View>
      </View>

      <SectionHeader compact label="FLASHCARDS PR. FAG" />
      <View>
        {subjectStats.length === 0 ? (
          <EmptyState
            message="Statistik vises efter din første træning."
            title="Ingen besvarelser"
          />
        ) : (
          subjectStats.map((subject) => {
            const open=expanded.includes(subject.subject);
            return <View key={subject.subject} style={styles.subjectGroup}>
              <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>setExpanded(old=>open?old.filter(v=>v!==subject.subject):[...old,subject.subject])} style={styles.subjectRow}>
                <View style={styles.subjectCopy}><Text style={styles.subjectTitle}>{subject.subject}</Text><Text style={styles.subjectMeta}>{subject.seen} svar</Text>{progress(subject.accuracy)}</View>
                <Text style={styles.subjectAccuracy}>{percent(subject.accuracy)}% {open?"⌃":"⌄"}</Text>
              </Pressable>
              {open&&topics.filter(topic=>topic.subject===subject.subject).map(topic=><View key={topic.key} style={styles.topicRow}>
                <View style={styles.subjectCopy}><Text style={styles.subjectTitle}>{topic.topic}{topic.subtopic?" · "+topic.subtopic:""}</Text><Text style={styles.subjectMeta}>{topic.attempts} svar · {topic.correct} korrekte</Text></View>
                <Text style={styles.subjectAccuracy}>{percent(topic.accuracy*100)}%</Text>
              </View>)}
            </View>;
          })
        )}
      </View>

      {recentTopics.length>0&&<>
        <SectionHeader compact label="SENEST ØVET" />
        <View>{recentTopics.map(topic=><View key={topic.key} style={styles.subjectRow}><View style={styles.subjectCopy}><Text style={styles.subjectTitle}>{topic.topic}{topic.subtopic?" · "+topic.subtopic:""}</Text><Text style={styles.subjectMeta}>{topic.subject}</Text></View><Text style={styles.subjectMeta}>{new Date(topic.lastPracticedAt!).toLocaleDateString("da-DK",{day:"numeric",month:"short"})}</Text></View>)}</View>
      </>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { gap: Spacing.sm, paddingVertical: Spacing.xs },
  summaryTop: { flexDirection: "row", alignItems: "flex-end", gap: Spacing.md },
  track:{height:6,borderRadius:3,backgroundColor:ColorTokens.border.divider,overflow:"hidden",marginTop:5},
  fill:{height:6,borderRadius:3,backgroundColor:ColorTokens.accent.focus},
  subjectGroup: { gap: Spacing.xs },
  topicRow:{flexDirection:"row",alignItems:"center",gap:Spacing.sm,paddingLeft:Spacing.md,paddingVertical:Spacing.sm},
  overviewGrid: { flexDirection: "row", flexWrap: "wrap", columnGap: Spacing.lg },
  overviewColumn: { flexGrow: 1, flexShrink: 1, flexBasis: 320, maxWidth: "100%", minWidth: 0 },
  summaryLabel: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.label },
  summaryValue: {
    color: ColorTokens.text.primary,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: Typography.weights.heavy,
  },
  metricRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginTop: Spacing.xs },
  metric: {
    flex: 1,
    minWidth: 70,
    borderTopWidth: Borders.hairline,
    borderTopColor: ColorTokens.border.divider,
    paddingTop: Spacing.sm,
  },
  metricLabel: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.caption },
  metricValue: { fontSize: Typography.sizes.cardTitle, fontWeight: Typography.weights.bold },
  success: { color: SemanticStates.success.foreground },
  danger: { color: SemanticStates.danger.foreground },
  info: { color: SemanticStates.info.foreground },
  subjectRow: {
    minHeight: 52,
    paddingVertical: Spacing.xs,
    gap: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: Borders.hairline,
    borderBottomColor: ColorTokens.border.divider,
  },
  subjectCopy: { flex: 1, minWidth: 0 },
  subjectTitle: { color: ColorTokens.text.primary, fontWeight: Typography.weights.semibold },
  subjectMeta: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.caption },
  subjectAccuracy: { color: ColorTokens.accent.focus, fontWeight: Typography.weights.bold, fontVariant: ["tabular-nums"] },
  learningCard: { gap: Spacing.sm, paddingVertical: Spacing.xs },
  learningRow: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  learningButton: { minWidth: 96 },
  learningDivider: { height: Borders.hairline, backgroundColor: ColorTokens.border.divider },
  weakButton: { marginTop: Spacing.xs },
});
