/** Local-time date helpers. A "date key" is YYYY-MM-DD in the browser's local time. */

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string, minutes = 0): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function formatTime(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

const longDate = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const weekdayShort = new Intl.DateTimeFormat("es-AR", { weekday: "short" });
const monthShort = new Intl.DateTimeFormat("es-AR", { month: "short" });

export function formatLongDate(date: Date): string {
  const text = longDate.format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatWeekdayShort(date: Date): string {
  return weekdayShort.format(date).replace(".", "");
}

export function formatMonthShort(date: Date): string {
  return monthShort.format(date).replace(".", "");
}
