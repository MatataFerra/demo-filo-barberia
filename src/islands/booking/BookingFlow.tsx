import { useEffect, useMemo, useReducer, useRef, useState } from "preact/hooks";
import { Arrow, Calendar, Check } from "@/components/home/icons";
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
import { btn, eyebrow, h3 } from "@/styles/ui";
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

const primaryBtn = btn.primary;
const secondaryBtn = btn.secondary;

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
      <div class="mx-auto max-w-2xl py-4 text-center sm:py-8">
        <span class="mx-auto grid size-16 place-items-center rounded-full bg-forest-800 text-mint">
          <Check class="size-7" />
        </span>
        <h2 ref={headingRef} id="step-title" tabIndex={-1} class={`${h3} mt-6 outline-none`}>
          Turno confirmado
        </h2>
        <p class="mt-2 text-pine-ink/65">
          Te esperamos el {formatLongDate(start).toLowerCase()} a las{" "}
          <span class="font-medium text-pine-ink tabular-nums">
            {formatTime(start.getHours() * 60 + start.getMinutes())} h
          </span>
          .
        </p>
        <dl class="mt-8 divide-y divide-cream-300 rounded-2xl bg-white px-5 text-left ring-1 ring-cream-300">
          {[
            ["Servicios", b.serviceIds.map((id) => SERVICES_BY_ID[id].name).join(", ")],
            ["Barbero", BARBERS_BY_ID[b.barberId].name],
            ["Duración", formatDuration(b.durationMin)],
            ["A nombre de", b.customer.name],
            ["Total", `${formatARS(b.totalARS)} · en el local`],
          ].map(([k, v]) => (
            <div key={k} class="flex justify-between gap-6 py-3.5">
              <dt class="text-small text-pine-ink/65">{k}</dt>
              <dd class="text-right text-small font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" class={primaryBtn} onClick={() => downloadIcs(b)}>
            <Calendar class="size-5" />
            Agregar al calendario
          </button>
          <a href="/mis-turnos" class={secondaryBtn}>
            Ver mis turnos
          </a>
        </div>
        <button
          type="button"
          class="link-draw mt-6 text-small font-medium text-forest-700"
          onClick={() => dispatch({ type: "reset" })}
        >
          Reservar otro turno
        </button>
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
  const back = () => dispatch({ type: "goTo", step: (state.step - 1) as StepId });
  const action =
    state.step < 5 ? (
      <button type="button" class={primaryBtn} disabled={!canContinue} onClick={next}>
        Continuar
        <Arrow class="size-5 transition-transform duration-300 group-hover:translate-x-1" />
      </button>
    ) : (
      <button type="button" class={primaryBtn} onClick={confirm}>
        Confirmar turno
        <Check class="size-5" />
      </button>
    );

  return (
    <div class="grid gap-10 pb-28 lg:grid-cols-[1fr_20rem] lg:gap-10 lg:pb-0">
      {/* Stepper */}
      <ol class="flex gap-2 lg:col-span-2" aria-label="Pasos de la reserva">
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
                <span class="block h-1 overflow-hidden rounded-full bg-cream-300">
                  <span
                    class={`block h-full rounded-full bg-forest-700 transition-[width] duration-500 ease-out ${done || active ? "w-full" : "w-0"}`}
                  />
                </span>
                <span
                  class={`mt-3 flex items-center gap-1.5 text-[0.75rem] ${active ? "font-medium text-pine-ink" : "text-pine-ink/45"} ${enabled ? "group-hover:text-pine-ink" : ""}`}
                >
                  <span class="font-body tabular-nums">0{s.id}</span>
                  <span class="hidden sm:inline">{s.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div class="min-w-0">
        <p class={`${eyebrow} text-forest-700`}>
          Paso {state.step} de {STEPS.length}
        </p>
        <h2 ref={headingRef} id="step-title" tabIndex={-1} class={`${h3} mt-3 outline-none`}>
          {step.label}
        </h2>
        <p class="mt-1 text-small text-pine-ink/65">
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
          <p class="mt-4 rounded-xl bg-forest-700/8 px-4 py-3 text-small text-forest-800">
            {state.notice}
          </p>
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
            <dl class="divide-y divide-cream-300 rounded-2xl bg-white px-5 ring-1 ring-cream-300">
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
                  <div key={k} class="flex justify-between gap-6 py-3.5">
                    <dt class="text-small text-pine-ink/65">{k}</dt>
                    <dd class="text-right text-small font-medium">{v}</dd>
                  </div>
                ))}
            </dl>
          )}
        </div>

        {/* Desktop navigation */}
        <div class="mt-10 hidden items-center gap-3 lg:flex">
          {state.step > 1 && (
            <button type="button" class={secondaryBtn} onClick={back}>
              Volver
            </button>
          )}
          {action}
        </div>
      </div>

      {/* Summary */}
      <aside
        class="on-dark hidden self-start rounded-[1.5rem] bg-forest-900 p-7 text-cream-50 lg:sticky lg:top-6 lg:block"
        aria-label="Resumen"
      >
        <h3 class={`${eyebrow} text-sage-300`}>Tu turno</h3>
        <dl class="mt-4">
          {summary.map(({ k, v }) => (
            <div key={k} class="border-b border-white/10 py-3">
              <dt class="text-[0.75rem] text-sage-300">{k}</dt>
              <dd class={`mt-0.5 text-small ${v ? "font-medium" : "text-cream-50/40"}`}>
                {v ?? "Sin elegir"}
              </dd>
            </div>
          ))}
        </dl>
        <div class="mt-6" aria-live="polite">
          <p class="text-[0.75rem] text-sage-300">
            Total{duration ? ` · ${formatDuration(duration)}` : ""}
          </p>
          <p class="mt-1 font-body text-[2.25rem] leading-none tracking-[-0.03em] tabular-nums">
            {formatARS(total)}
          </p>
        </div>
        <p class="mt-4 flex items-center gap-2 text-small text-sage-200">
          <span class="size-1.5 rounded-full bg-mint" aria-hidden="true" />
          Pagás en el local. Sin seña.
        </p>
      </aside>

      {/* Phone bar: total + next action */}
      <div class="on-dark fixed inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-[1.5rem] bg-forest-900 p-2 pl-5 text-cream-50 shadow-float pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <div class="min-w-0 flex-1">
          <p class="font-body text-[1.25rem] leading-6 tracking-[-0.02em] tabular-nums">
            {formatARS(total)}
          </p>
          <p class="truncate text-[0.75rem] text-sage-300">
            {duration ? formatDuration(duration) : "Elegí un servicio"}
          </p>
        </div>
        {state.step > 1 && (
          <button
            type="button"
            class="h-12 rounded-full px-3 text-small font-medium text-cream-50/80"
            onClick={back}
          >
            Volver
          </button>
        )}
        {state.step < 5 ? (
          <button
            type="button"
            class={`${btn.small} h-12 px-6 bg-cream-50 text-pine-ink`}
            disabled={!canContinue}
            onClick={next}
          >
            Continuar
          </button>
        ) : (
          <button
            type="button"
            class={`${btn.small} h-12 bg-mint px-6 text-pine-ink`}
            onClick={confirm}
          >
            Confirmar
          </button>
        )}
      </div>
    </div>
  );
}
