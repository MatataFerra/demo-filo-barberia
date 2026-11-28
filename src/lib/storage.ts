import { type Booking, bookingSchema } from "@/lib/schemas";

export const STORAGE_KEY = "filo:bookings:v1";

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Reads bookings, silently dropping anything that doesn't match the schema. */
export function readBookings(storage: StorageLike | null = defaultStorage()): Booking[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const result = bookingSchema.safeParse(item);
      return result.success ? [result.data] : [];
    });
  } catch {
    return [];
  }
}

function writeBookings(bookings: Booking[], storage: StorageLike | null): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    return true;
  } catch {
    return false;
  }
}

export function saveBooking(
  booking: Booking,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  const valid = bookingSchema.parse(booking);
  return writeBookings([...readBookings(storage), valid], storage);
}

export function cancelBooking(id: string, storage: StorageLike | null = defaultStorage()): boolean {
  return writeBookings(
    readBookings(storage).filter((b) => b.id !== id),
    storage,
  );
}
