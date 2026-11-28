import { toggleService } from "@/lib/pricing";
import type { BarberChoice, BarberId, Booking, CustomerInput, ServiceId } from "@/lib/schemas";

export const STEPS = [
  { id: 1, label: "Servicios" },
  { id: 2, label: "Barbero" },
  { id: 3, label: "Fecha y hora" },
  { id: 4, label: "Tus datos" },
  { id: 5, label: "Confirmar" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export type FieldErrors = Partial<Record<keyof CustomerInput, string>>;

export interface BookingState {
  step: StepId;
  serviceIds: ServiceId[];
  barber: BarberChoice | null;
  dateKey: string | null;
  minutes: number | null;
  /** Barber that will actually take the slot (resolved for "Sin preferencia"). */
  assignedBarber: BarberId | null;
  customer: CustomerInput;
  errors: FieldErrors;
  /** Set when the slot was taken between choosing it and confirming. */
  slotError: string | null;
  confirmed: Booking | null;
  /** Short note announced when a selection replaced another service. */
  notice: string | null;
}

export type Action =
  | { type: "toggleService"; id: ServiceId; notice: string | null }
  | { type: "chooseBarber"; barber: BarberChoice }
  | { type: "chooseDate"; dateKey: string }
  | { type: "chooseSlot"; minutes: number; barberId: BarberId }
  | { type: "editCustomer"; field: keyof CustomerInput; value: string }
  | { type: "setErrors"; errors: FieldErrors }
  | { type: "slotTaken" }
  | { type: "goTo"; step: StepId }
  | { type: "confirmed"; booking: Booking }
  | { type: "reset" };

export function initialState(preset?: {
  serviceIds?: ServiceId[];
  barber?: BarberChoice | null;
}): BookingState {
  const serviceIds = preset?.serviceIds ?? [];
  const barber = preset?.barber ?? null;
  // Deep links from the home widget skip the steps already answered.
  const step: StepId = serviceIds.length === 0 ? 1 : barber ? 3 : 2;
  return {
    step,
    serviceIds,
    barber,
    dateKey: null,
    minutes: null,
    assignedBarber: null,
    customer: { name: "", phone: "", email: "", note: "" },
    errors: {},
    slotError: null,
    confirmed: null,
    notice: null,
  };
}

const clearSlot = { dateKey: null, minutes: null, assignedBarber: null, slotError: null };

export function reducer(state: BookingState, action: Action): BookingState {
  switch (action.type) {
    case "toggleService":
      // Changing services changes the duration, so a chosen slot may no longer fit.
      return {
        ...state,
        ...clearSlot,
        serviceIds: toggleService(state.serviceIds, action.id),
        notice: action.notice,
      };
    case "chooseBarber":
      return { ...state, ...clearSlot, barber: action.barber };
    case "chooseDate":
      return { ...state, ...clearSlot, dateKey: action.dateKey };
    case "chooseSlot":
      return {
        ...state,
        minutes: action.minutes,
        assignedBarber: action.barberId,
        slotError: null,
      };
    case "editCustomer": {
      const errors = { ...state.errors };
      delete errors[action.field];
      return { ...state, customer: { ...state.customer, [action.field]: action.value }, errors };
    }
    case "setErrors":
      return { ...state, errors: action.errors };
    case "slotTaken":
      return {
        ...state,
        step: 3,
        minutes: null,
        assignedBarber: null,
        slotError: "Ese horario se acaba de ocupar. Elegí otro, por favor.",
      };
    case "goTo":
      return { ...state, step: action.step, notice: null };
    case "confirmed":
      return { ...state, confirmed: action.booking };
    case "reset":
      return initialState();
  }
}

/** Highest step the user may jump to, given what's already chosen. */
export function maxReachableStep(state: BookingState): StepId {
  if (state.serviceIds.length === 0) return 1;
  if (!state.barber) return 2;
  if (state.dateKey === null || state.minutes === null) return 3;
  return 5;
}
