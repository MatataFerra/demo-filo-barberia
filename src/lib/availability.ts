import { BARBERS } from "@/data/barbers";
import { BOOKING_RULES, BUSINESS, type Shift } from "@/data/business";
import { addDays, fromDateKey, minutesOfDay, toDateKey } from "@/lib/dates";
import { seededRandom } from "@/lib/random";
import { ANY_BARBER, type BarberChoice, type BarberId, type Booking } from "@/lib/schemas";

interface Interval {
  start: number;
  end: number;
}

export interface Slot {
  /** Minutes from midnight (local). */
  minutes: number;
  available: boolean;
  /** Barber that would take the slot (first free one for "Sin preferencia"). */
  barberId: BarberId | null;
}

export interface BookableDay {
  dateKey: string;
  open: boolean;
}

interface Options {
  now: Date;
  bookings?: readonly Pick<Booking, "barberId" | "startISO" | "durationMin">[];
  shifts?: readonly Shift[];
  occupancyRate?: number;
}

export function isOpenDay(date: Date): boolean {
  return BUSINESS.openDays.includes(date.getDay());
}

/** Days from today to today + horizonDays (inclusive), flagging closed days. */
export function getBookableDays(now: Date, horizonDays: number = BOOKING_RULES.horizonDays) {
  const days: BookableDay[] = [];
  for (let i = 0; i <= horizonDays; i++) {
    const date = addDays(now, i);
    days.push({ dateKey: toDateKey(date), open: isOpenDay(date) });
  }
  return days;
}

/** Simulated, deterministic busy 30-min blocks for a barber on a given day. */
export function simulatedBusy(
  barberId: BarberId,
  dateKey: string,
  shifts: readonly Shift[] = BUSINESS.shifts,
  rate: number = BOOKING_RULES.occupancyRate,
): Interval[] {
  const step = BOOKING_RULES.slotStepMin;
  const rand = seededRandom(`${barberId}|${dateKey}`);
  const busy: Interval[] = [];
  for (const shift of shifts) {
    for (let t = shift.start; t + step <= shift.end; t += step) {
      if (rand() < rate) busy.push({ start: t, end: t + step });
    }
  }
  return busy;
}

function bookedIntervals(
  barberId: BarberId,
  dateKey: string,
  bookings: Options["bookings"] = [],
): Interval[] {
  return bookings
    .filter((b) => b.barberId === barberId)
    .map((b) => ({ date: new Date(b.startISO), duration: b.durationMin }))
    .filter(({ date }) => toDateKey(date) === dateKey)
    .map(({ date, duration }) => {
      const start = minutesOfDay(date);
      return { start, end: start + duration };
    });
}

const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end;

/** All candidate start times for a day, ignoring availability. */
function candidateStarts(shifts: readonly Shift[], durationMin: number): number[] {
  const step = BOOKING_RULES.slotStepMin;
  const starts: number[] = [];
  for (const shift of shifts) {
    for (let t = shift.start; t + Math.max(durationMin, step) <= shift.end; t += step) {
      starts.push(t);
    }
  }
  return starts;
}

export function getSlots(
  dateKey: string,
  choice: BarberChoice,
  durationMin: number,
  { now, bookings = [], shifts = BUSINESS.shifts, occupancyRate }: Options,
): Slot[] {
  const day = fromDateKey(dateKey);
  if (!isOpenDay(day)) return [];

  const earliest = new Date(now.getTime() + BOOKING_RULES.minLeadMin * 60_000);
  const lastDay = toDateKey(addDays(now, BOOKING_RULES.horizonDays));
  if (dateKey < toDateKey(now) || dateKey > lastDay) return [];

  const candidates: BarberId[] = choice === ANY_BARBER ? BARBERS.map((b) => b.id) : [choice];
  const busyByBarber = new Map(
    candidates.map((id) => [
      id,
      [
        ...simulatedBusy(id, dateKey, shifts, occupancyRate),
        ...bookedIntervals(id, dateKey, bookings),
      ],
    ]),
  );

  return candidateStarts(shifts, durationMin).map((minutes) => {
    const wanted = { start: minutes, end: minutes + durationMin };
    const inFuture = fromDateKey(dateKey, minutes) >= earliest;
    const barberId = inFuture
      ? (candidates.find((id) => !busyByBarber.get(id)?.some((busy) => overlaps(busy, wanted))) ??
        null)
      : null;
    return { minutes, available: barberId !== null, barberId };
  });
}

/** Whether a day has at least one free slot (used to grey-out full days). */
export function hasAvailability(
  dateKey: string,
  choice: BarberChoice,
  durationMin: number,
  options: Options,
): boolean {
  return getSlots(dateKey, choice, durationMin, options).some((s) => s.available);
}

export interface NextSlot {
  dateKey: string;
  minutes: number;
  barberId: BarberId;
}

/** First free slot from now within the booking horizon, or null. */
export function nextFreeSlot(
  choice: BarberChoice,
  durationMin: number,
  options: Options,
): NextSlot | null {
  for (const day of getBookableDays(options.now)) {
    if (!day.open) continue;
    const slot = getSlots(day.dateKey, choice, durationMin, options).find((s) => s.available);
    if (slot?.barberId)
      return { dateKey: day.dateKey, minutes: slot.minutes, barberId: slot.barberId };
  }
  return null;
}

/** Free 30-min starts per open day (for the week chart). */
export function freeSlotsByDay(choice: BarberChoice, days: number, options: Options) {
  return getBookableDays(options.now)
    .filter((d) => d.open)
    .slice(0, days)
    .map((d) => ({
      dateKey: d.dateKey,
      free: getSlots(d.dateKey, choice, BOOKING_RULES.slotStepMin, options).filter(
        (s) => s.available,
      ).length,
    }));
}
