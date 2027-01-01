import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import {
  Borders,
  ColorTokens,
  Interaction,
  Spacing,
  Typography,
} from "../../../constants/theme";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  MenuGroup,
  NoticeCard,
  PrimaryButton,
  Screen,
  ToolPageHeader,
} from "../../ui/primitives";
import { getCurrentIsoWeekInfo } from "../../utils/week";
import { useStats } from "../stats/StatsContext";
import {
  useWeeklyLeaderboard,
  type LeaderboardRow,
  type LeaderboardScope,
} from "../../services/weeklyLeaderboardService";
import { getWeeklyLockKey, useWeeklyLock } from "./useWeeklyLock";

type WeeklyHomeScreenProps = {
  headingFont: number;
  subtitleFont: number;
  buttonFont: number;
  lockRefreshToken: number;
  onBackToHome: () => void;
  onOpenMcq: () => void;
  onOpenMatch: () => void;
  onOpenWord: () => void;
};

function RankMarker({ rank }: { rank: number }) {
  const medalColor = rank === 1 ? "#D4A017" : rank === 2 ? "#9AA0A6" : "#B87333";
  return rank <= 3 ? (
    <MaterialCommunityIcons
      accessibilityLabel={`Placering ${rank}`}
      color={medalColor}
      name="medal-outline"
      size={20}
    />
  ) : (
    <Text style={styles.rankPosition}>{rank}</Text>
  );
}

function RankRow({ item, current }: { item: LeaderboardRow; current: boolean }) {
  return (
    <View style={[styles.rankRow, current && styles.currentRankRow]}>
      <View style={styles.rankMarker}><RankMarker rank={item.rank} /></View>
      <Text numberOfLines={1} style={styles.rankName}>{item.nickname}</Text>
      <Text style={styles.rankScore}>{item.totalPoints.toLocaleString("da-DK")}</Text>
    </View>
  );
}

export function WeeklyHomeScreen({
  onBackToHome,
  onOpenMcq,
  onOpenMatch,
  onOpenWord,
  lockRefreshToken,
}: WeeklyHomeScreenProps) {
  const [scope, setScope] = useState<LeaderboardScope>("week");
  const {
    weeklyGlobal,
    loadingWeekly,
    weeklyError,
    pendingWeeklyUploads,
    refreshWeeklyGlobal,
  } = useStats();

  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  const [calendar, setCalendar] = useState(() => getCurrentIsoWeekInfo());
  useEffect(() => {
    const checkDate = () => {
      const current = getCurrentIsoWeekInfo();
      if (current.weekKey !== calendar.weekKey) setCalendar(current);
    };
    // Use the contest's Danish week even when a device travels across time zones.
    const timer = setInterval(checkDate, 30_000);
    const subscription = AppState.addEventListener("change", state => { if (state === "active") checkDate(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, [calendar.weekKey]);

  const week = weeklyGlobal?.week?.weekId === calendar.weekKey ? weeklyGlobal.week : null;
  useEffect(() => {
    if (!week) void refreshWeeklyGlobal();
  }, [calendar.weekKey, week, refreshWeeklyGlobal]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => void refreshWeeklyGlobal();
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [refreshWeeklyGlobal]);

  const weekId = week?.weekId ?? null;
  const lockWeekKey = calendar.weekKey;
  const mcqLock = useWeeklyLock(getWeeklyLockKey("mcq", lockWeekKey), {
    refreshToken: lockRefreshToken,
  });
  const matchLock = useWeeklyLock(getWeeklyLockKey("match", lockWeekKey), {
    refreshToken: lockRefreshToken,
  });
  const wordLock = useWeeklyLock(getWeeklyLockKey("word", lockWeekKey), {
    refreshToken: lockRefreshToken,
  });
  const topics = week ? [...new Set(Object.values(week.topics).filter(Boolean))] : [];
  const commonTopic = topics.length === 1 ? topics[0] : null;
  const games = [
    { id: "mcq" as const, title: "Ugens quiz", lock: mcqLock, onPress: onOpenMcq },
    { id: "match" as const, title: "Match parrene", lock: matchLock, onPress: onOpenMatch },
    { id: "word" as const, title: "Ugens ord", lock: wordLock, onPress: onOpenWord },
  ];
  const available = games.filter(g => !!week?.counts[g.id]);
  const played = available.filter(g => g.lock.locked).length;
  const leaderboard = useWeeklyLeaderboard(scope, weekId);
  const currentUid = leaderboard.current?.uid ?? null;
  const currentInTop = currentUid
    ? leaderboard.top.some((row) => row.uid === currentUid)
    : false;

  return (
    <Screen backgroundVariant="quiet" testID="weekly-home" width={wide ? "wide" : "reading"}>
      <StatusBar style="light" />
      <ToolPageHeader compact
        backLabel="Tilbage til forsiden"
        onBack={onBackToHome}
        title="Ugens udfordringer"
      />

      <View style={[styles.groups, wide && styles.wide]}>
        <View style={[styles.games, wide && styles.column]}>
          <View style={styles.caption}>
            <Text style={styles.sectionLabel} testID="weekly-date">UGE {calendar.isoWeek} · {calendar.isoYear}</Text>
            {available.length > 0 && <Text style={styles.played}>{played} af {available.length} forsøg brugt</Text>}
          </View>
          {!!commonTopic && <Text accessibilityRole="header" style={styles.topic}>{commonTopic}</Text>}
          {week && <MenuGroup testID="weekly-games" items={games.map(({id, title, onPress, lock}) => {
            const count = week.counts[id];
            const length = id === "mcq" ? count + " spørgsmål" : count + (count === 1 ? " runde" : " runder");
            return {
              id, title, testID: "weekly-open-" + id, onPress, disabled: !lock.loaded || lock.locked || !count,
              description: lock.failed ? "Lager utilgængeligt" : !count ? "Ikke tilgængelig" : lock.locked ? "Forsøg brugt" :
                commonTopic || !week.topics[id] ? length : week.topics[id] + " · " + length,
              trailing: !count ? "–" : lock.locked ? "✓" : "›",
              accentLine: lock.locked ? ColorTokens.semantic.success : ColorTokens.accent.focus,
            };
          })} />}
          {pendingWeeklyUploads > 0 && <NoticeCard title="Resultat afventer" tone="warning">
            Resultatet er gemt på denne enhed.
          </NoticeCard>}
          {weeklyError ? (
            <Card variant="flat">
              <ErrorState
                action={
                  <PrimaryButton
                    label="Prøv igen"
                    onPress={refreshWeeklyGlobal}
                  />
                }
                message={weeklyError}
                title="Kunne ikke hente ugens indhold"
              />
            </Card>
          ) : loadingWeekly && !week ? (
            <LoadingState title="Henter ugens indhold" />
          ) : !week || !available.length ? (
            <Card variant="flat">
              <EmptyState
                message="Kom tilbage senere."
                title="Intet indhold denne uge"
              />
            </Card>
          ) : null}

        </View>
        <View style={wide && styles.column}>
          <View style={styles.leaderboardHeader}>
            <Text style={styles.sectionTitle}>Rangliste</Text>
            <View accessibilityRole="tablist" style={styles.tabs}>
              {(["week", "all-time"] as const).map((value) => (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: scope === value }}
                  aria-selected={scope === value}
                  key={value}
                  onPress={() => setScope(value)}
                  style={[styles.tab, scope === value && styles.tabActive]}
                >
                  <Text style={[styles.tabText, scope === value && styles.tabTextActive]}>
                    {value === "week" ? "Denne uge" : "Alle tider"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {leaderboard.offline ? (
            <Text style={styles.leaderboardState}>Ranglisten vises, når du er online igen.</Text>
          ) : leaderboard.loading && leaderboard.top.length === 0 ? (
            <Text style={styles.leaderboardState}>Henter rangliste…</Text>
          ) : leaderboard.error && leaderboard.top.length === 0 ? (
            <Text style={styles.leaderboardState}>Ranglisten er ikke tilgængelig.</Text>
          ) : leaderboard.top.length === 0 ? (
            <Text style={styles.leaderboardState}>Ingen resultater endnu.</Text>
          ) : (
            <View>
              {leaderboard.top.map((row) => (
                <RankRow current={row.uid === currentUid} item={row} key={row.uid} />
              ))}
              {leaderboard.current && !currentInTop && leaderboard.current.rank > 0 ? (
                <View style={styles.personalRank}>
                  <RankRow current item={leaderboard.current} />
                </View>
              ) : null}
            </View>
          )}

        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    color: ColorTokens.accent.focus,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.semibold,
    letterSpacing: 0.3,
  },
  sectionTitle: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.sectionTitle,
    lineHeight: Typography.lineHeights.sectionTitle,
    fontWeight: Typography.weights.bold,
    marginTop: 2,
  },
  groups: { gap: Spacing.lg, marginTop: Spacing.xs },
  wide: { flexDirection: "row", gap: Spacing.lg, alignItems: "flex-start" },
  column: { flex: 1, minWidth: 0 },
  games: { gap: Spacing.sm },
  caption: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 4 },
  played: { color: ColorTokens.text.secondary, fontSize: 13, lineHeight: 18 },
  topic: { fontSize: Typography.sizes.cardTitle, lineHeight: Typography.lineHeights.cardTitle, color: ColorTokens.text.primary, fontWeight: Typography.weights.semibold },
  leaderboardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: 0,
    marginBottom: Spacing.sm,
  },
  tabs: { flexDirection: "row", gap: Spacing.xs },
  tab: {
    minHeight: Interaction.minimumTouchTarget,
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: { borderBottomColor: ColorTokens.accent.focus },
  tabText: { color: ColorTokens.text.secondary, fontWeight: Typography.weights.semibold },
  tabTextActive: { color: ColorTokens.text.primary },
  rankRow: {
    minHeight: Interaction.minimumTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderBottomWidth: Borders.hairline,
    borderBottomColor: ColorTokens.border.divider,
  },
  rankMarker: { width: 28, alignItems: "center" },
  rankPosition: {
    color: ColorTokens.accent.muted,
    fontWeight: Typography.weights.bold,
  },
  rankName: { flex: 1, minWidth: 0, color: ColorTokens.text.primary, fontWeight: Typography.weights.semibold },
  rankScore: { color: ColorTokens.accent.focus, fontWeight: Typography.weights.bold, fontVariant: ["tabular-nums"] },
  currentRankRow: { backgroundColor: ColorTokens.surface.subtle },
  personalRank: {
    marginTop: Spacing.sm,
    borderTopWidth: Borders.hairline,
    borderTopColor: ColorTokens.border.divider,
  },
  leaderboardState: { color: ColorTokens.text.secondary, paddingVertical: Spacing.md },
});

export default WeeklyHomeScreen;
