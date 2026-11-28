import { useEffect, useMemo, useReducer, useRef, useState } from "preact/hooks";
import { BARBERS_BY_ID } from "@/data/barbers";
import { BUSINESS } from "@/data/business";
import { EXCLUSIONS, SERVICES_BY_ID } from "@/data/services";
import { getBookableDays, getSlots, hasAvailability, type Slot } from "@/lib/availability";
import { formatLongDate, formatTime, fromDateKey } from "@/lib/dates";
import { buildIcs } from "@/lib/ics";
import { formatARS, formatDuration, toggleService, totalDuration, totalPrice } from "@/lib/pricing";
import {
  ANY_BARBER,
  type BarberChoice,
  type Booking,
  barberIdSchema,
  type CustomerInput,
  customerSchema,
  type ServiceId,
  serviceIdSchema,
} from "@/lib/schemas";
import { readBookings, saveBooking } from "@/lib/storage";
import {
  type FieldErrors,
  initialState,
  maxReachableStep,
  reducer,
  STEPS,
  type StepId,
} from "./state";
import { BarberStep, CustomerStep, DateTimeStep, type PhotoSrc, ServicesStep } from "./steps";

interface Props {
  photos: Record<string, PhotoSrc>;
}

const primaryBtn =
  "inline-flex h-12 items-center justify-center bg-accent px-7 font-medium text-accent-ink transition-[transform,background-color] duration-200 hover:bg-accent-hover motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0";
const secondaryBtn =
  "inline-flex h-12 items-center justify-center border border-ink px-6 font-medium transition-[transform,background-color,color] duration-200 hover:bg-ink hover:text-bg motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px";

function presetFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const serviceIds = (params.get("servicio") ?? "")
    .split(",")
    .flatMap((raw) => {
      const r = serviceIdSchema.safeParse(raw);
      return r.success ? [r.data] : [];
    })
    .reduce<ServiceId[]>((acc, id) => toggleService(acc, id), []);
  const rawBarber = params.get("barbero");
  const barber = barberIdSchema.safeParse(rawBarber);
  return {
    serviceIds,
    barber: rawBarber === ANY_BARBER ? ANY_BARBER : barber.success ? barber.data : null,
  };
}

function customerErrors(customer: CustomerInput): FieldErrors | null {
  const result = customerSchema.safeParse(customer);
  if (result.success) return null;
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof CustomerInput;
    errors[field] ??= issue.message;
  }
  return errors;
}

function downloadIcs(booking: Booking) {
  const services = booking.serviceIds.map((id) => SERVICES_BY_ID[id].name).join(", ");
  const ics = buildIcs({
    uid: booking.id,
    start: new Date(booking.startISO),
    durationMin: booking.durationMin,
    summary: `Turno en ${BUSINESS.name}`,
    description: `${services} con ${BARBERS_BY_ID[booking.barberId].name}. Total ${formatARS(booking.totalARS)}, se paga en el local.`,
  });
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "turno-filo-barberia.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function BookingFlow({ photos }: Props) {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(presetFromUrl()));
  const [now] = useState(() => new Date());
  const [stored, setStored] = useState<Booking[]>(() => readBookings());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const duration = totalDuration(state.serviceIds);
  const total = totalPrice(state.serviceIds);
  const options = { now, bookings: stored };

  const days = useMemo(() => getBookableDays(now), [now]);
  const fullDays = useMemo(() => {
    if (!state.barber || duration === 0) return new Set<string>();
    const barber = state.barber;
    return new Set(
      days
        .filter((d) => d.open && !hasAvailability(d.dateKey, barber, duration, options))
        .map((d) => d.dateKey),
    );
  }, [days, state.barber, duration, stored]);

  const slots = useMemo(
    () =>
      state.barber && state.dateKey ? getSlots(state.dateKey, state.barber, duration, options) : [],
    [state.barber, state.dateKey, duration, stored],
  );

  // Move focus to the step heading whenever the step changes (not on first paint).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [state.step, state.confirmed]);

  const reachable = maxReachableStep(state);
  const customerValid = customerErrors(state.customer) === null;

  function toggle(id: (typeof state.serviceIds)[number]) {
    const replaced = state.serviceIds.includes(id)
      ? []
      : state.serviceIds.filter((s) => EXCLUSIONS[id].includes(s));
    const notice =
      replaced.length > 0
        ? `${SERVICES_BY_ID[id].name} reemplaza a ${replaced.map((r) => SERVICES_BY_ID[r].name.toLowerCase()).join(" y ")}.`
        : null;
    dispatch({ type: "toggleService", id, notice });
  }

  function next() {
    if (state.step === 4) {
      const errors = customerErrors(state.customer);
      if (errors) {
        dispatch({ type: "setErrors", errors });
        const first = Object.keys(errors)[0];
        document.getElementById(`cliente-${first}`)?.focus();
        return;
      }
    }
    dispatch({ type: "goTo", step: Math.min(5, state.step + 1) as StepId });
  }

  function confirm() {
    const { barber, dateKey, minutes } = state;
    if (!barber || !dateKey || minutes === null) return;
    // Re-check availability with the freshest stored bookings.
    const latest = readBookings();
    const slot = getSlots(dateKey, barber, duration, { now: new Date(), bookings: latest }).find(
      (s) => s.minutes === minutes,
    );
    if (!slot?.available || !slot.barberId) {
      setStored(latest);
      dispatch({ type: "slotTaken" });
      return;
    }
    const customer = customerSchema.parse(state.customer);
    const booking: Booking = {
      id: crypto.randomUUID(),
      serviceIds: state.serviceIds,
      barberId: slot.barberId,
      startISO: fromDateKey(dateKey, minutes).toISOString(),
      durationMin: duration,
      totalARS: total,
      customer,
      createdAt: new Date().toISOString(),
    };
    saveBooking(booking);
    setStored(readBookings());
    dispatch({ type: "confirmed", booking });
  }

  const canContinue =
    (state.step === 1 && state.serviceIds.length > 0) ||
    (state.step === 2 && state.barber !== null) ||
    (state.step === 3 && state.minutes !== null) ||
    state.step === 4;

  const barberLabel = (choice: BarberChoice | null) =>
    choice === null ? null : choice === ANY_BARBER ? "Sin preferencia" : BARBERS_BY_ID[choice].name;

  /* ------------------------------------------------------------ confirmed */
  if (state.confirmed) {
    const b = state.confirmed;
    const start = new Date(b.startISO);
    return (
      <div class="grid gap-10 md:grid-cols-12 md:gap-6">
        <div class="md:col-span-7">
          <h2
            ref={headingRef}
            tabIndex={-1}
            class="text-[1.5rem] leading-[1.875rem] tracking-tight outline-none md:text-h2"
          >
            Turno confirmado
          </h2>
          <p class="mt-3 text-lead text-muted">
            Te esperamos el {formatLongDate(start).toLowerCase()} a las{" "}
            {formatTime(start.getHours() * 60 + start.getMinutes())} h.
          </p>
          <dl class="mt-8 border-t border-line">
            {[
              ["Servicios", b.serviceIds.map((id) => SERVICES_BY_ID[id].name).join(", ")],
              ["Barbero", BARBERS_BY_ID[b.barberId].name],
              ["Duración", formatDuration(b.durationMin)],
              ["Total", `${formatARS(b.totalARS)}, se paga en el local`],
              ["A nombre de", b.customer.name],
            ].map(([k, v]) => (
              <div key={k} class="flex justify-between gap-6 border-b border-line py-3">
                <dt class="text-muted">{k}</dt>
                <dd class="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" class={primaryBtn} onClick={() => downloadIcs(b)}>
              Agregar al calendario
            </button>
            <a href="/mis-turnos" class={secondaryBtn}>
              Ver mis turnos
            </a>
          </div>
          <button
            type="button"
            class="link-draw mt-6 text-small font-medium"
            onClick={() => dispatch({ type: "reset" })}
          >
            Reservar otro turno
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------ flow */
  const step = STEPS[state.step - 1];
  const summary = [
    {
      k: "Servicios",
      v: state.serviceIds.length
        ? state.serviceIds.map((id) => SERVICES_BY_ID[id].name).join(", ")
        : null,
    },
    { k: "Barbero", v: barberLabel(state.barber) },
    {
      k: "Fecha",
      v:
        state.dateKey && state.minutes !== null
          ? `${formatLongDate(fromDateKey(state.dateKey))}, ${formatTime(state.minutes)} h`
          : null,
    },
  ];

  return (
    <div class="grid gap-10 pb-28 md:grid-cols-12 md:gap-6 md:pb-0">
      {/* Stepper */}
      <ol class="flex gap-2 md:col-span-12" aria-label="Pasos de la reserva">
        {STEPS.map((s) => {
          const done = s.id < state.step;
          const active = s.id === state.step;
          const enabled = s.id <= reachable && (s.id < 5 || customerValid) && !active;
          return (
            <li key={s.id} class="flex-1">
              <button
                type="button"
                disabled={!enabled}
                aria-current={active ? "step" : undefined}
                onClick={() => dispatch({ type: "goTo", step: s.id })}
                class="group block w-full text-left disabled:cursor-default"
              >
                <span
                  class={`block h-0.5 transition-colors duration-300 ${active || done ? "bg-accent" : "bg-line"}`}
                />
                <span
                  class={`mt-2 block text-label ${active ? "font-medium text-ink" : "text-muted"} ${enabled ? "group-hover:text-ink" : ""}`}
                >
                  <span class="tabular-nums">{s.id}</span>
                  <span class="hidden sm:inline"> · {s.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div class="md:col-span-8">
        <h2
          ref={headingRef}
          tabIndex={-1}
          class="text-[1.5rem] leading-[1.875rem] tracking-tight outline-none md:text-h2"
        >
          <span class="sr-only">
            Paso {state.step} de {STEPS.length}:{" "}
          </span>
          {step.label}
        </h2>
        <p class="mt-2 text-muted">
          {
            {
              1: "Podés elegir más de uno. El combo reemplaza al corte y la barba por separado.",
              2: "Todos cobran lo mismo.",
              3: `Turnos de ${formatDuration(duration)}. Abrimos de martes a sábado.`,
              4: "Solo para avisarte si hay algún cambio.",
              5: "Revisá que esté todo bien antes de confirmar.",
            }[state.step]
          }
        </p>
        <p class="sr-only" aria-live="polite">
          {state.notice}
        </p>
        {state.notice && state.step === 1 && (
          <p class="mt-4 border-l-2 border-accent pl-3 text-small">{state.notice}</p>
        )}

        <div class="mt-8">
          {state.step === 1 && <ServicesStep selected={state.serviceIds} onToggle={toggle} />}
          {state.step === 2 && (
            <BarberStep
              value={state.barber}
              photos={photos}
              onChoose={(barber) => dispatch({ type: "chooseBarber", barber })}
            />
          )}
          {state.step === 3 && (
            <DateTimeStep
              days={days}
              dateKey={state.dateKey}
              slots={slots}
              minutes={state.minutes}
              fullDays={fullDays}
              slotError={state.slotError}
              onDate={(dateKey) => dispatch({ type: "chooseDate", dateKey })}
              onSlot={(slot: Slot) =>
                slot.barberId &&
                dispatch({ type: "chooseSlot", minutes: slot.minutes, barberId: slot.barberId })
              }
            />
          )}
          {state.step === 4 && (
            <CustomerStep
              value={state.customer}
              errors={state.errors}
              onEdit={(field, value) => dispatch({ type: "editCustomer", field, value })}
              onSubmit={next}
            />
          )}
          {state.step === 5 && (
            <dl class="max-w-xl border-t border-line">
              {[
                ...summary.map(({ k, v }) => [k, v ?? ""]),
                [
                  "Barbero asignado",
                  state.assignedBarber && state.barber === ANY_BARBER
                    ? BARBERS_BY_ID[state.assignedBarber].name
                    : null,
                ],
                ["A nombre de", state.customer.name.trim()],
                ["Teléfono", state.customer.phone.trim()],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} class="flex justify-between gap-6 border-b border-line py-3">
                    <dt class="text-muted">{k}</dt>
                    <dd class="text-right font-medium">{v}</dd>
                  </div>
                ))}
            </dl>
          )}
        </div>

        {/* Desktop navigation */}
        <div class="mt-10 hidden items-center gap-4 md:flex">
          {state.step > 1 && (
            <button
              type="button"
              class={secondaryBtn}
              onClick={() => dispatch({ type: "goTo", step: (state.step - 1) as StepId })}
            >
              Volver
            </button>
          )}
          {state.step < 5 ? (
            <button type="button" class={primaryBtn} disabled={!canContinue} onClick={next}>
              Continuar
            </button>
          ) : (
            <button type="button" class={primaryBtn} onClick={confirm}>
              Confirmar turno
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      <aside class="hidden self-start bg-surface p-8 md:col-span-4 md:block" aria-label="Resumen">
        <h3 class="text-label font-medium">Tu turno</h3>
        <dl class="mt-4">
          {summary.map(({ k, v }) => (
            <div key={k} class="border-b border-line py-3">
              <dt class="text-small text-muted">{k}</dt>
              <dd class={v ? "font-medium" : "text-muted"}>{v ?? "Sin elegir"}</dd>
            </div>
          ))}
        </dl>
        <div class="mt-6 flex items-baseline justify-between" aria-live="polite">
          <span class="text-muted">Total · {formatDuration(duration || 0)}</span>
          <span class="text-name font-medium tabular-nums">{formatARS(total)}</span>
        </div>
        <p class="mt-2 text-small text-muted">Pagás en el local. Sin seña.</p>
      </aside>

      {/* Phone bar: total + next action */}
      <div class="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line bg-bg px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div class="min-w-0 flex-1">
          <p class="text-name font-medium tabular-nums">{formatARS(total)}</p>
          <p class="truncate text-small text-muted">
            {duration ? formatDuration(duration) : "Elegí un servicio"}
          </p>
        </div>
        {state.step > 1 && (
          <button
            type="button"
            class="h-12 px-3 text-small font-medium"
            onClick={() => dispatch({ type: "goTo", step: (state.step - 1) as StepId })}
          >
            Volver
          </button>
        )}
        {state.step < 5 ? (
          <button type="button" class={primaryBtn} disabled={!canContinue} onClick={next}>
            Continuar
          </button>
        ) : (
          <button type="button" class={primaryBtn} onClick={confirm}>
            Confirmar turno
          </button>
        )}
      </div>
    </div>
  );
}
