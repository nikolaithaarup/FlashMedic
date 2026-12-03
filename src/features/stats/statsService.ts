// src/features/stats/statsService.ts
import { loadActiveWeek, loadLeaderboardTop10 } from "../weekly/weeklyService";

export async function loadWeeklyGlobalStats() {
  const week = await loadActiveWeek();
  if (!week?.weekId) {
    return { week: null, leaderboard: [] };
  }

  const leaderboard = await loadLeaderboardTop10(week.weekId);
  return { week, leaderboard };
}
