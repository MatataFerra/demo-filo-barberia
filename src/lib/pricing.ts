import { EXCLUSIONS, SERVICES, SERVICES_BY_ID } from "@/data/services";
import type { ServiceId } from "@/lib/schemas";

const ars = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatARS(amount: number): string {
  return ars.format(amount);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function totalPrice(ids: readonly ServiceId[]): number {
  return ids.reduce((sum, id) => sum + SERVICES_BY_ID[id].priceARS, 0);
}

export function totalDuration(ids: readonly ServiceId[]): number {
  return ids.reduce((sum, id) => sum + SERVICES_BY_ID[id].durationMin, 0);
}

export function conflictsWith(id: ServiceId, selected: readonly ServiceId[]): ServiceId[] {
  return selected.filter((other) => EXCLUSIONS[id].includes(other));
}

/**
 * Toggles a service. Selecting a service that conflicts with the current selection
 * replaces the conflicting ones (e.g. picking the combo drops "corte" and "barba").
 * The result keeps catalog order.
 */
export function toggleService(selected: readonly ServiceId[], id: ServiceId): ServiceId[] {
  const next = selected.includes(id)
    ? selected.filter((s) => s !== id)
    : [...selected.filter((s) => !EXCLUSIONS[id].includes(s)), id];
  return SERVICES.map((s) => s.id).filter((sid) => next.includes(sid));
}
