import { addDays, formatTime, formatWeekdayShort, fromDateKey, toDateKey } from "@/lib/dates";

/** "hoy 15:30", "mañana 10:00", "jue 4 · 11:30" */
export function relativeSlotLabel(dateKey: string, minutes: number, now: Date): string {
  const time = formatTime(minutes);
  if (dateKey === toDateKey(now)) return `hoy ${time}`;
  if (dateKey === toDateKey(addDays(now, 1))) return `mañana ${time}`;
  const date = fromDateKey(dateKey);
  return `${formatWeekdayShort(date)} ${date.getDate()} · ${time}`;
}
