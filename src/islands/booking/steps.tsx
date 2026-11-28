import type { ComponentChildren } from "preact";
import { BARBERS } from "@/data/barbers";
import { SERVICES } from "@/data/services";
import type { BookableDay, Slot } from "@/lib/availability";
import {
  formatLongDate,
  formatMonthShort,
  formatTime,
  formatWeekdayShort,
  fromDateKey,
} from "@/lib/dates";
import { formatARS, formatDuration } from "@/lib/pricing";
import { ANY_BARBER, type BarberChoice, type CustomerInput, type ServiceId } from "@/lib/schemas";
import type { FieldErrors } from "./state";

const choice =
  "group relative flex w-full cursor-pointer items-start justify-between gap-4 border p-4 text-left transition-[border-color,background-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0";
const chosen = "border-ink bg-surface";
const idle = "border-line bg-bg hover:border-ink";

function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      class={`mt-0.5 grid size-5 shrink-0 place-items-center border ${on ? "border-accent bg-accent text-accent-ink" : "border-muted"}`}
    >
      {on && (
        <svg viewBox="0 0 12 12" class="size-3" fill="none" aria-hidden="true">
          <path d="M2 6.5 5 9l5-6" stroke="currentColor" stroke-width="1.75" />
        </svg>
      )}
    </span>
  );
}

/* ---------------------------------------------------------------- step 1 */

export function ServicesStep({
  selected,
  onToggle,
}: {
  selected: readonly ServiceId[];
  onToggle: (id: ServiceId) => void;
}) {
  return (
    <ul class="grid gap-3 sm:grid-cols-2">
      {SERVICES.map((service) => {
        const on = selected.includes(service.id);
        return (
          <li key={service.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(service.id)}
              class={`${choice} h-full ${on ? chosen : idle}`}
            >
              <span class="flex gap-3">
                <Check on={on} />
                <span>
                  <span class="block font-medium">{service.name}</span>
                  <span class="block text-small text-muted">{service.description}</span>
                  <span class="mt-1 block text-small text-muted">
                    {formatDuration(service.durationMin)}
                  </span>
                </span>
              </span>
              <span class="font-medium tabular-nums">{formatARS(service.priceARS)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------------------------------------------------------------- step 2 */

export interface PhotoSrc {
  src: string;
  width: number;
  height: number;
}

export function BarberStep({
  value,
  photos,
  onChoose,
}: {
  value: BarberChoice | null;
  photos: Record<string, PhotoSrc>;
  onChoose: (barber: BarberChoice) => void;
}) {
  const options = [
    {
      id: ANY_BARBER,
      name: "Sin preferencia",
      role: "Te asignamos el primer barbero libre en el horario que elijas.",
    },
    ...BARBERS,
  ];
  return (
    <div class="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const on = value === option.id;
        const photo = photos[option.id];
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChoose(option.id)}
            class={`${choice} items-center justify-start ${on ? chosen : idle}`}
          >
            {photo ? (
              <img
                src={photo.src}
                width={photo.width}
                height={photo.height}
                alt=""
                loading="lazy"
                class="size-16 shrink-0 object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                class="grid size-16 shrink-0 place-items-center bg-surface text-h2 text-muted"
              >
                ·
              </span>
            )}
            <span>
              <span class="block font-medium">{option.name}</span>
              <span class="block text-small text-muted">{option.role}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- step 3 */

export function DateTimeStep({
  days,
  dateKey,
  slots,
  minutes,
  fullDays,
  slotError,
  onDate,
  onSlot,
}: {
  days: BookableDay[];
  dateKey: string | null;
  slots: Slot[];
  minutes: number | null;
  fullDays: Set<string>;
  slotError: string | null;
  onDate: (key: string) => void;
  onSlot: (slot: Slot) => void;
}) {
  const morning = slots.filter((s) => s.minutes < 13 * 60);
  const afternoon = slots.filter((s) => s.minutes >= 13 * 60);
  const freeCount = slots.filter((s) => s.available).length;

  return (
    <div class="grid gap-10">
      <fieldset>
        <legend class="text-label font-medium">Día</legend>
        <ul class="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-8">
          {days.map((day) => {
            const date = fromDateKey(day.dateKey);
            const disabled = !day.open || fullDays.has(day.dateKey);
            const on = dateKey === day.dateKey;
            const reason = !day.open ? "cerrado" : fullDays.has(day.dateKey) ? "completo" : null;
            return (
              <li key={day.dateKey}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={on}
                  aria-label={`${formatLongDate(date)}${reason ? `, ${reason}` : ""}`}
                  onClick={() => onDate(day.dateKey)}
                  class={`flex w-full flex-col items-center border py-2 transition-[border-color,background-color] duration-200 disabled:cursor-not-allowed disabled:border-transparent disabled:text-muted/60 ${
                    on ? "border-accent bg-accent text-accent-ink" : "border-line hover:border-ink"
                  }`}
                >
                  <span class="text-label capitalize">{formatWeekdayShort(date)}</span>
                  <span class="text-name font-medium tabular-nums">{date.getDate()}</span>
                  <span class="text-label">{reason ?? formatMonthShort(date)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {slotError && (
        <p role="alert" class="border-l-2 border-accent pl-3 text-accent">
          {slotError}
        </p>
      )}

      {dateKey && (
        <fieldset>
          <legend class="text-label font-medium">
            Horario · {formatLongDate(fromDateKey(dateKey))}
          </legend>
          <p class="mt-1 text-small text-muted" aria-live="polite">
            {freeCount === 0
              ? "No quedan horarios para este día."
              : `${freeCount} ${freeCount === 1 ? "horario libre" : "horarios libres"}`}
          </p>
          {[
            { label: "Mañana", list: morning },
            { label: "Tarde", list: afternoon },
          ].map(
            (group) =>
              group.list.length > 0 && (
                <div key={group.label} class="mt-5">
                  <p class="text-small text-muted">{group.label}</p>
                  <ul class="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {group.list.map((slot) => {
                      const on = minutes === slot.minutes;
                      return (
                        <li key={slot.minutes}>
                          <button
                            type="button"
                            disabled={!slot.available}
                            aria-pressed={on}
                            aria-label={`${formatTime(slot.minutes)}${slot.available ? "" : ", ocupado"}`}
                            onClick={() => onSlot(slot)}
                            class={`h-11 w-full border font-medium tabular-nums transition-[border-color,background-color] duration-200 disabled:cursor-not-allowed disabled:border-transparent disabled:text-muted/50 disabled:line-through ${
                              on
                                ? "border-accent bg-accent text-accent-ink"
                                : "border-line hover:border-ink"
                            }`}
                          >
                            {formatTime(slot.minutes)}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ),
          )}
        </fieldset>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- step 4 */

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ComponentChildren;
}) {
  return (
    <div>
      <label for={id} class="block font-medium">
        {label}
        {hint && <span class="font-normal text-muted"> · {hint}</span>}
      </label>
      <div class="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} class="mt-2 text-small text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

const input =
  "block h-12 w-full border bg-bg px-4 text-body outline-none transition-colors placeholder:text-muted/70 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function CustomerStep({
  value,
  errors,
  onEdit,
  onSubmit,
}: {
  value: CustomerInput;
  errors: FieldErrors;
  onEdit: (field: keyof CustomerInput, value: string) => void;
  onSubmit: () => void;
}) {
  const props = (field: keyof CustomerInput) => ({
    id: `cliente-${field}`,
    name: field,
    value: value[field] ?? "",
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `cliente-${field}-error` : undefined,
    onInput: (e: Event) => onEdit(field, (e.currentTarget as HTMLInputElement).value),
    class: `${input} ${errors[field] ? "border-accent" : "border-line"}`,
  });

  return (
    <form
      id="customer-form"
      noValidate
      class="grid max-w-xl gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Field id="cliente-name" label="Nombre y apellido" error={errors.name}>
        <input {...props("name")} type="text" autocomplete="name" maxLength={60} />
      </Field>
      <Field id="cliente-phone" label="Teléfono" hint="con característica" error={errors.phone}>
        <input
          {...props("phone")}
          type="tel"
          inputMode="tel"
          autocomplete="tel"
          placeholder="2252 123456"
        />
      </Field>
      <Field id="cliente-email" label="Email" hint="opcional" error={errors.email}>
        <input {...props("email")} type="email" inputMode="email" autocomplete="email" />
      </Field>
      <Field id="cliente-note" label="Nota para el barbero" hint="opcional" error={errors.note}>
        <textarea
          {...props("note")}
          rows={3}
          maxLength={200}
          class={`${props("note").class} h-auto py-3`}
        />
      </Field>
    </form>
  );
}
