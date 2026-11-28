import type { ComponentChildren } from "preact";
import { Check as CheckIcon } from "@/components/home/icons";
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
import { choice, eyebrow, input } from "@/styles/ui";
import type { FieldErrors } from "./state";

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      class={`grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-200 ${
        on ? "border-forest-700 bg-forest-700 text-cream-50" : "border-pine-ink/25"
      }`}
    >
      <CheckIcon
        class={`size-3.5 transition-[opacity,scale] duration-200 ${on ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
      />
    </span>
  );
}

const legend = `${eyebrow} text-forest-700`;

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
              class={`${choice(on)} h-full`}
            >
              <Tick on={on} />
              <span class="min-w-0 flex-1">
                <span class="block font-display font-medium tracking-[-0.01em] text-pine-ink">
                  {service.name}
                </span>
                <span class="mt-0.5 block text-small text-pine-ink/60">{service.description}</span>
              </span>
              <span class="text-right">
                <span class="block font-body text-[1.0625rem] tabular-nums">
                  {formatARS(service.priceARS)}
                </span>
                <span class="block text-[0.75rem] text-pine-ink/50 tabular-nums">
                  {formatDuration(service.durationMin)}
                </span>
              </span>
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

function Avatar({ photo, class: cls = "" }: { photo?: PhotoSrc; class?: string }) {
  return photo ? (
    <img
      src={photo.src}
      width={photo.width}
      height={photo.height}
      alt=""
      loading="lazy"
      class={`rounded-full object-cover ${cls}`}
    />
  ) : (
    <span aria-hidden="true" class={`rounded-full bg-cream-200 ${cls}`} />
  );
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
      role: "Te toca el primero libre en el horario que elijas.",
    },
    ...BARBERS,
  ];
  return (
    <div class="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const on = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChoose(option.id)}
            class={`${choice(on)} items-center`}
          >
            {option.id === ANY_BARBER ? (
              <span class="flex shrink-0 -space-x-4 sm:-space-x-5" aria-hidden="true">
                {BARBERS.map((b) => (
                  <Avatar
                    key={b.id}
                    photo={photos[b.id]}
                    class="size-9 ring-2 ring-cream-50 sm:size-12"
                  />
                ))}
              </span>
            ) : (
              <Avatar photo={photos[option.id]} class="size-14 shrink-0" />
            )}
            <span class="min-w-0 flex-1">
              <span class="block font-display font-medium tracking-[-0.01em] text-pine-ink">
                {option.name}
              </span>
              <span class="mt-0.5 block text-small text-pine-ink/60">{option.role}</span>
            </span>
            <Tick on={on} />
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
        <legend class={legend}>Día</legend>
        <ul class="mt-4 grid grid-cols-5 gap-2">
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
                  class={`flex w-full flex-col items-center rounded-2xl border py-3 transition-[border-color,background-color,color,transform] duration-200 motion-safe:active:scale-[0.97] disabled:cursor-not-allowed disabled:border-dashed disabled:border-cream-300 disabled:bg-transparent disabled:text-pine-ink/30 ${
                    on
                      ? "border-forest-800 bg-forest-800 text-cream-50"
                      : "border-cream-300 bg-white text-pine-ink hover:border-forest-600/60"
                  }`}
                >
                  <span class="text-[0.75rem] font-medium uppercase tracking-[0.08em] opacity-70">
                    {formatWeekdayShort(date)}
                  </span>
                  <span class="mt-0.5 font-display text-[1.5rem] leading-8 font-medium tabular-nums">
                    {date.getDate()}
                  </span>
                  <span class="text-[0.75rem] opacity-60">{reason ?? formatMonthShort(date)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {slotError && (
        <p role="alert" class="rounded-xl bg-danger/8 px-4 py-3 text-small font-medium text-danger">
          {slotError}
        </p>
      )}

      {dateKey && (
        <fieldset>
          <legend class={legend}>Horario · {formatLongDate(fromDateKey(dateKey))}</legend>
          <p class="mt-2 flex items-center gap-2 text-small text-pine-ink/60" aria-live="polite">
            <span
              class={`size-2 rounded-full ${freeCount ? "bg-mint" : "bg-closed"}`}
              aria-hidden="true"
            />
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
                <div key={group.label} class="mt-6">
                  <p class="text-small font-medium text-pine-ink/70">{group.label}</p>
                  <ul class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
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
                            class={`h-11 w-full rounded-full border font-body tabular-nums transition-[border-color,background-color,color,transform] duration-200 motion-safe:active:scale-[0.97] disabled:cursor-not-allowed disabled:border-transparent disabled:bg-cream-100 disabled:text-pine-ink/30 disabled:line-through ${
                              on
                                ? "border-forest-800 bg-forest-800 font-medium text-cream-50"
                                : "border-cream-300 bg-white text-pine-ink hover:border-forest-600/60"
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
      <label for={id} class="block text-small font-medium text-pine-ink">
        {label}
        {hint && <span class="font-normal text-pine-ink/50"> · {hint}</span>}
      </label>
      <div class="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} class="mt-2 text-small font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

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
    class: `${input} ${errors[field] ? "border-danger" : "border-cream-300"}`,
  });

  return (
    <form
      id="customer-form"
      noValidate
      class="grid gap-6 sm:grid-cols-2"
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
      <div class="sm:col-span-2">
        <Field id="cliente-email" label="Email" hint="opcional" error={errors.email}>
          <input {...props("email")} type="email" inputMode="email" autocomplete="email" />
        </Field>
      </div>
      <div class="sm:col-span-2">
        <Field id="cliente-note" label="Nota para el barbero" hint="opcional" error={errors.note}>
          <textarea
            {...props("note")}
            rows={3}
            maxLength={200}
            class={`${props("note").class} h-auto py-3`}
          />
        </Field>
      </div>
    </form>
  );
}
