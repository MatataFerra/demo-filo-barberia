import { BUSINESS } from "@/data/business";

interface IcsEvent {
  uid: string;
  start: Date;
  durationMin: number;
  summary: string;
  description: string;
  now?: Date;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function toIcsDate(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(
    date.getUTCHours(),
  )}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

export function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, ";")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildIcs({ uid, start, durationMin, summary, description, now }: IcsEvent): string {
  const end = new Date(start.getTime() + durationMin * 60_000);
  const { street, locality, region } = BUSINESS.address;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Filo Barberia//Turnos//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}@filo-barberia`,
    `DTSTAMP:${toIcsDate(now ?? new Date())}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(`${BUSINESS.name}, ${street}, ${locality}, ${region}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
