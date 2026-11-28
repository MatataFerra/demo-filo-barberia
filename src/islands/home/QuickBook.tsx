import { useMemo, useState } from "preact/hooks";
import { Beard, BeardedFace, Check, Razor, Scissors } from "@/components/home/icons";
import { BARBERS, BARBERS_BY_ID } from "@/data/barbers";
import { SERVICES_BY_ID } from "@/data/services";
import { nextFreeSlot } from "@/lib/availability";
import { formatARS, formatDuration, toggleService, totalDuration, totalPrice } from "@/lib/pricing";
import { relativeSlotLabel } from "@/lib/relative";
import { ANY_BARBER, type BarberChoice, type ServiceId } from "@/lib/schemas";
import { readBookings } from "@/lib/storage";

const TILES: { id: ServiceId; Icon: typeof Scissors }[] = [
  { id: "corte", Icon: Scissors },
  { id: "combo", Icon: BeardedFace },
  { id: "barba", Icon: Beard },
  { id: "afeitado", Icon: Razor },
];

const BARBER_OPTIONS: { id: BarberChoice; label: string }[] = [
  { id: ANY_BARBER, label: "Cualquier barbero" },
  ...BARBERS.map((b) => ({ id: b.id, label: b.name })),
];

export default function QuickBook() {
  const [selected, setSelected] = useState<ServiceId[]>(["corte"]);
  const [barber, setBarber] = useState<BarberChoice>(ANY_BARBER);
  const [now] = useState(() => new Date());

  const duration = totalDuration(selected);
  const total = totalPrice(selected);
  const next = useMemo(
    () => (duration > 0 ? nextFreeSlot(barber, duration, { now, bookings: readBookings() }) : null),
    [barber, duration, now],
  );
  const step = selected.length === 0 ? 1 : 2;
  const href = `/reservar?servicio=${selected.join(",")}&barbero=${barber}`;

  return (
    <div class="grid gap-8 lg:grid-cols-[1fr_auto_18rem] lg:gap-10">
      {/* Services */}
      <div>
        <div class="flex items-start justify-between gap-6">
          <div>
            <p class="font-body text-[0.75rem] font-medium tracking-[0.14em] uppercase text-forest-700">
              Reservá tu turno
            </p>
            <h2 class="mt-3 font-display font-normal text-[1.75rem] leading-8 tracking-[-0.03em] text-pine-ink sm:text-[2.125rem] sm:leading-10">
              ¿Qué te hacés hoy?
            </h2>
            <p class="mt-1 text-small text-pine-ink/60">Podés combinar más de uno.</p>
          </div>
          <div class="hidden shrink-0 items-center gap-3 pt-1 sm:flex lg:hidden xl:flex">
            <span class="font-body tabular-nums text-[0.75rem] text-pine-ink/60">
              Paso {step} de 2
            </span>
            <span class="flex gap-1" aria-hidden="true">
              <span class="h-1 w-8 rounded-full bg-forest-700" />
              <span
                class={`h-1 w-8 rounded-full transition-colors duration-500 ${step === 2 ? "bg-forest-700" : "bg-cream-300"}`}
              />
            </span>
          </div>
        </div>

        <ul class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TILES.map(({ id, Icon }) => {
            const s = SERVICES_BY_ID[id];
            const on = selected.includes(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={on}
                  style={{ "--tile": on ? "#ffffff" : "var(--color-cream-50)" }}
                  onClick={() => setSelected((cur) => toggleService(cur, id))}
                  class={`group relative flex h-full w-full flex-col items-center gap-3 rounded-2xl border px-3 pt-5 pb-4 text-center transition-[border-color,background-color,transform,box-shadow] duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] ${
                    on
                      ? "border-forest-700 bg-white shadow-[0_0_0_1px_var(--color-forest-700)]"
                      : "border-cream-300 bg-cream-50 hover:border-forest-600/60 hover:bg-white"
                  }`}
                >
                  <span
                    class={`absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-forest-700 text-cream-50 transition-[opacity,scale] duration-300 ${on ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                    aria-hidden="true"
                  >
                    <Check class="size-3.5" />
                  </span>
                  <Icon
                    class={`size-14 transition-colors duration-300 ${on ? "text-forest-800" : "text-pine-ink/85"}`}
                  />
                  <span>
                    <span class="block font-display text-small font-medium text-pine-ink">
                      {s.name}
                    </span>
                    <span class="mt-0.5 block font-body tabular-nums text-[0.75rem] text-pine-ink/55">
                      {formatDuration(s.durationMin)} · {formatARS(s.priceARS)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <a
          href="/servicios"
          class="link-draw mt-4 inline-block text-small font-medium text-forest-700"
        >
          Ver los 7 servicios
        </a>
      </div>

      <div class="hidden w-px bg-cream-300 lg:block" aria-hidden="true" />

      {/* Barber */}
      <fieldset>
        <legend class="font-display text-[1.0625rem] font-medium tracking-[-0.01em] text-pine-ink">
          ¿Con quién?
        </legend>
        <div class="mt-4 grid gap-1">
          {BARBER_OPTIONS.map((o) => {
            const on = barber === o.id;
            return (
              <label
                key={o.id}
                class={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 ${on ? "bg-forest-700/8" : "hover:bg-cream-200/60"}`}
              >
                <input
                  type="radio"
                  name="quick-barber"
                  value={o.id}
                  checked={on}
                  onChange={() => setBarber(o.id)}
                  class="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  class={`grid size-5 place-items-center rounded-full border-[1.5px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest-700 ${on ? "border-forest-700 bg-forest-700" : "border-pine-ink/40"}`}
                >
                  <span
                    class={`size-1.5 rounded-full bg-cream-50 transition-transform duration-200 ${on ? "scale-100" : "scale-0"}`}
                  />
                </span>
                <span class="text-body text-pine-ink">{o.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Footer bar */}
      <div class="flex flex-col gap-4 border-t border-cream-300 pt-6 sm:flex-row sm:items-center lg:col-span-3">
        <dl class="grid flex-1 grid-cols-2 gap-4 sm:flex sm:gap-10" aria-live="polite">
          <div>
            <dt class="text-[0.75rem] text-pine-ink/55">Total</dt>
            <dd class="font-body tabular-nums text-[1.25rem] tracking-tight text-pine-ink tabular-nums">
              {formatARS(total)}
            </dd>
          </div>
          <div>
            <dt class="text-[0.75rem] text-pine-ink/55">Duración</dt>
            <dd class="font-body tabular-nums text-[1.25rem] tracking-tight text-pine-ink tabular-nums">
              {duration ? formatDuration(duration) : "—"}
            </dd>
          </div>
          <div class="col-span-2">
            <dt class="text-[0.75rem] text-pine-ink/55">Próximo turno libre</dt>
            <dd class="flex items-center gap-2 font-body tabular-nums text-[1.25rem] tracking-tight text-pine-ink">
              {next ? (
                <>
                  <span class="size-2 rounded-full bg-mint" aria-hidden="true" />
                  {relativeSlotLabel(next.dateKey, next.minutes, now)}
                  {barber === ANY_BARBER && (
                    <span class="text-small text-pine-ink/55">
                      con {BARBERS_BY_ID[next.barberId].name.split(" ")[0]}
                    </span>
                  )}
                </>
              ) : (
                "—"
              )}
            </dd>
          </div>
        </dl>
        <div class="flex flex-col items-stretch gap-2 sm:items-end">
          <a
            href={selected.length ? href : undefined}
            aria-disabled={selected.length === 0}
            class={`group inline-flex h-14 items-center justify-center gap-3 rounded-full px-8 font-medium transition-[transform,background-color] duration-300 ease-out sm:min-w-64 ${
              selected.length
                ? "bg-forest-800 text-cream-50 hover:bg-forest-700 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
                : "pointer-events-none bg-cream-300 text-pine-ink/50"
            }`}
          >
            Continuar
            <svg
              viewBox="0 0 24 24"
              class="size-5 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          <p class="text-center text-[0.75rem] text-pine-ink/55 sm:text-right">
            Pagás en el local · sin seña
          </p>
        </div>
      </div>
    </div>
  );
}
