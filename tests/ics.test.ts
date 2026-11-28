import { describe, expect, it } from "vitest";
import { buildIcs, escapeIcsText, toIcsDate } from "@/lib/ics";

describe("ics", () => {
  it("formats UTC dates", () => {
    expect(toIcsDate(new Date("2026-12-02T13:00:00.000Z"))).toBe("20261202T130000Z");
  });

  it("escapes special characters", () => {
    expect(escapeIcsText("a,b;c\\d\ne")).toBe("a\\,b;c\\\\d\\ne");
  });

  it("builds a valid VEVENT with CRLF line endings", () => {
    const ics = buildIcs({
      uid: "b1",
      start: new Date("2026-12-02T13:00:00.000Z"),
      durationMin: 60,
      summary: "Turno en Filo",
      description: "Corte + barba",
      now: new Date("2026-12-01T12:00:00.000Z"),
    });
    expect(ics).toContain("BEGIN:VEVENT\r\n");
    expect(ics).toContain("DTSTART:20261202T130000Z");
    expect(ics).toContain("DTEND:20261202T140000Z");
    expect(ics).toContain("UID:b1@filo-barberia");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
});
