import { describe, expect, it } from "vitest";
import { getBookableDays, getSlots, simulatedBusy } from "@/lib/availability";

// Tuesday 1 Dec 2026, 09:00 local
const now = new Date(2026, 11, 1, 9, 0);
const TUESDAY = "2026-12-01";
const WEDNESDAY = "2026-12-02";

describe("bookable days", () => {
  it("covers today + 14 days and closes Sunday/Monday", () => {
    const days = getBookableDays(now);
    expect(days).toHaveLength(15);
    expect(days[0]).toEqual({ dateKey: TUESDAY, open: true });
    expect(days.find((d) => d.dateKey === "2026-12-06")?.open).toBe(false); // domingo
    expect(days.find((d) => d.dateKey === "2026-12-07")?.open).toBe(false); // lunes
  });
});

describe("simulated occupancy", () => {
  it("is deterministic", () => {
    expect(simulatedBusy("tomas", WEDNESDAY)).toEqual(simulatedBusy("tomas", WEDNESDAY));
  });

  it("differs between barbers and days", () => {
    expect(simulatedBusy("tomas", WEDNESDAY)).not.toEqual(simulatedBusy("bruno", WEDNESDAY));
    expect(simulatedBusy("tomas", WEDNESDAY)).not.toEqual(simulatedBusy("tomas", "2026-12-03"));
  });

  it("stays in a realistic range over many days", () => {
    let busy = 0;
    let total = 0;
    for (let d = 1; d <= 28; d++) {
      const key = `2027-02-${String(d).padStart(2, "0")}`;
      busy += simulatedBusy("joaquin", key).length;
      total += 18; // 6 blocks morning + 12 afternoon
    }
    const ratio = busy / total;
    expect(ratio).toBeGreaterThan(0.3);
    expect(ratio).toBeLessThan(0.5);
  });
});

describe("slots", () => {
  const allFree = { now, occupancyRate: 0 };

  it("returns nothing on closed days or outside the horizon", () => {
    expect(getSlots("2026-12-06", "tomas", 30, allFree)).toEqual([]);
    expect(getSlots("2026-11-28", "tomas", 30, allFree)).toEqual([]);
    expect(getSlots("2026-12-16", "tomas", 30, allFree)).toEqual([]);
  });

  it("generates 30-min starts that fit before the break and closing", () => {
    const slots = getSlots(WEDNESDAY, "tomas", 60, allFree);
    const starts = slots.map((s) => s.minutes);
    expect(starts).toContain(10 * 60);
    expect(starts).toContain(12 * 60); // 12:00–13:00 fits
    expect(starts).not.toContain(12 * 60 + 30); // would cross the break
    expect(starts).toContain(19 * 60);
    expect(starts).not.toContain(19 * 60 + 30);
    expect(slots.every((s) => s.available)).toBe(true);
  });

  it("blocks past times and the 1-hour lead", () => {
    const at1015 = new Date(2026, 11, 1, 10, 15);
    const slots = getSlots(TUESDAY, "tomas", 30, { now: at1015, occupancyRate: 0 });
    const byStart = new Map(slots.map((s) => [s.minutes, s.available]));
    expect(byStart.get(10 * 60 + 30)).toBe(false);
    expect(byStart.get(11 * 60)).toBe(false); // only 45 min ahead
    expect(byStart.get(11 * 60 + 30)).toBe(true);
  });

  it("marks stored bookings as busy, respecting their duration", () => {
    const bookings = [
      {
        barberId: "tomas" as const,
        startISO: new Date(2026, 11, 2, 15, 0).toISOString(),
        durationMin: 60,
      },
    ];
    const slots = getSlots(WEDNESDAY, "tomas", 30, { now, bookings, occupancyRate: 0 });
    const byStart = new Map(slots.map((s) => [s.minutes, s.available]));
    expect(byStart.get(14 * 60 + 30)).toBe(true);
    expect(byStart.get(15 * 60)).toBe(false);
    expect(byStart.get(15 * 60 + 30)).toBe(false);
    expect(byStart.get(16 * 60)).toBe(true);
  });

  it("'Sin preferencia' assigns the first free barber in order", () => {
    const bookings = [
      {
        barberId: "tomas" as const,
        startISO: new Date(2026, 11, 2, 10, 0).toISOString(),
        durationMin: 30,
      },
    ];
    const slots = getSlots(WEDNESDAY, "any", 30, { now, bookings, occupancyRate: 0 });
    expect(slots.find((s) => s.minutes === 600)?.barberId).toBe("joaquin");
    expect(slots.find((s) => s.minutes === 630)?.barberId).toBe("tomas");
  });

  it("is fully busy when occupancy is total", () => {
    const slots = getSlots(WEDNESDAY, "any", 30, { now, occupancyRate: 1 });
    expect(slots.some((s) => s.available)).toBe(false);
  });
});

describe("next free slot and weekly counts", () => {
  it("returns the first available slot", async () => {
    const { nextFreeSlot } = await import("@/lib/availability");
    expect(nextFreeSlot("tomas", 30, { now, occupancyRate: 0 })).toEqual({
      dateKey: TUESDAY,
      minutes: 10 * 60,
      barberId: "tomas",
    });
  });

  it("skips to the next open day when today is full", async () => {
    const { nextFreeSlot } = await import("@/lib/availability");
    const late = new Date(2026, 11, 5, 19, 30); // sábado tarde → martes
    expect(nextFreeSlot("any", 30, { now: late, occupancyRate: 0 })?.dateKey).toBe("2026-12-08");
  });

  it("counts free slots per open day", async () => {
    const { freeSlotsByDay } = await import("@/lib/availability");
    const counts = freeSlotsByDay("tomas", 5, { now, occupancyRate: 0 });
    expect(counts).toHaveLength(5);
    expect(counts[1]).toEqual({ dateKey: WEDNESDAY, free: 18 });
  });
});

describe("relative labels", () => {
  it("formats today, tomorrow and later days", async () => {
    const { relativeSlotLabel } = await import("@/lib/relative");
    expect(relativeSlotLabel(TUESDAY, 930, now)).toBe("hoy 15:30");
    expect(relativeSlotLabel(WEDNESDAY, 600, now)).toBe("mañana 10:00");
    expect(relativeSlotLabel("2026-12-04", 690, now)).toMatch(/^vie 4 · 11:30$/);
  });
});
