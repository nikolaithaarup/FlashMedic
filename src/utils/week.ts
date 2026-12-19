export type IsoWeekInfo = {
  isoYear: number;
  isoWeek: number;
  weekKey: string;
};

// Use one Danish competition calendar on the device and on UTC servers.
// Work in whole civil days after conversion. Subtracting 168 hours from an
// instant can land in the wrong ISO week on a daylight-saving boundary.
const danishDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Copenhagen", year: "numeric", month: "numeric", day: "numeric",
});

function civilDay(date: Date) {
  const parts = danishDate.formatToParts(date);
  const number = (field: "year" | "month" | "day") => Number(parts.find(p => p.type === field)?.value);
  return Date.UTC(number("year"), number("month") - 1, number("day"));
}

export function getCurrentIsoWeekInfo(date = new Date()): IsoWeekInfo {
  return isoWeek(civilDay(date));
}

export function recentWeekKeys(count: number, date = new Date()): string[] {
  const today = civilDay(date);
  return Array.from({ length: count }, (_, i) => isoWeek(today - i * 7 * 86_400_000).weekKey);
}

function isoWeek(dayStamp: number): IsoWeekInfo {
  const thursday = new Date(dayStamp);
  const day = thursday.getUTCDay() || 7;
  thursday.setUTCDate(thursday.getUTCDate() + 4 - day);

  const isoYear = thursday.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const isoWeek = Math.ceil(
    ((thursday.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7,
  );

  return {
    isoYear,
    isoWeek,
    weekKey: `${isoYear}-W${String(isoWeek).padStart(2, "0")}`,
  };
}

export function getWeekId(date = new Date()): string {
  return getCurrentIsoWeekInfo(date).weekKey;
}

export function getLegacyWeekKeyCandidates(date = new Date()): string[] {
  const { isoWeek } = getCurrentIsoWeekInfo(date);
  const paddedWeek = String(isoWeek).padStart(2, "0");
  return [`week_${paddedWeek}`, `W${paddedWeek}`, paddedWeek];
}
