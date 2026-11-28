import { describe, expect, it } from "vitest";
import type { Booking } from "@/lib/schemas";
import { cancelBooking, readBookings, STORAGE_KEY, saveBooking } from "@/lib/storage";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

const booking: Booking = {
  id: "b1",
  serviceIds: ["corte"],
  barberId: "tomas",
  startISO: "2026-12-02T13:00:00.000Z",
  durationMin: 30,
  totalARS: 12000,
  customer: { name: "Ana", phone: "2252123456" },
  createdAt: "2026-12-01T12:00:00.000Z",
};

describe("storage", () => {
  it("saves, reads and cancels", () => {
    const s = memoryStorage();
    expect(saveBooking(booking, s)).toBe(true);
    expect(readBookings(s)).toEqual([booking]);
    cancelBooking("b1", s);
    expect(readBookings(s)).toEqual([]);
  });

  it("drops invalid entries and survives corrupt JSON", () => {
    const s = memoryStorage({ [STORAGE_KEY]: JSON.stringify([booking, { id: 1 }]) });
    expect(readBookings(s)).toEqual([booking]);
    expect(readBookings(memoryStorage({ [STORAGE_KEY]: "{nope" }))).toEqual([]);
    expect(readBookings(null)).toEqual([]);
  });

  it("returns false when storage throws", () => {
    const broken = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(saveBooking(booking, broken)).toBe(false);
  });
});
