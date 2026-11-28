import { useMemo, useState } from "preact/hooks";
import { BARBERS } from "@/data/barbers";
import { freeSlotsByDay } from "@/lib/availability";
import { formatWeekdayShort, fromDateKey, toDateKey } from "@/lib/dates";
import { ANY_BARBER, type BarberChoice } from "@/lib/schemas";
import { readBookings } from "@/lib/storage";

const TABS: { id: BarberChoice; label: string }[] = [
  { id: ANY_BARBER, label: "Todos" },
  ...BARBERS.map((b) => ({ id: b.id, label: b.name.split(" ")[0] })),
];

/** 30-min starts per day for one barber: 6 in the morning + 12 in the afternoon. */
const SLOTS_PER_DAY = 18;

export default function WeekChart() {
  const [barber, setBarber] = useState<BarberChoice>(ANY_BARBER);
  const [now] = useState(() => new Date());
  const [hover, setHover] = useState<number | null>(null);

  const data = useMemo(
    () => freeSlotsByDay(barber, 10, { now, bookings: readBookings() }),
    [barber, now],
  );
  const capacity = barber === ANY_BARBER ? SLOTS_PER_DAY * BARBERS.length : SLOTS_PER_DAY;
  const total = data.reduce((sum, d) => sum + d.free, 0);
  const best = data.reduce((a, b) => (b.free > a.free ? b : a), data[0]);
  const todayKey = toDateKey(now);
  const focus = hover !== null ? data[hover] : best;

  return (
    <div class="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <div class="lg:col-span-4">
        <div
          class="inline-flex rounded-full bg-forest-950/60 p-1 ring-1 ring-white/10"
          role="tablist"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={barber === t.id}
              onClick={() => setBarber(t.id)}
              class={`rounded-full px-4 py-2 text-small font-medium transition-colors duration-300 ${
                barber === t.id ? "bg-cream-50 text-pine-ink" : "text-sage-300 hover:text-cream-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <dl class="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-1">
          <div>
            <dt class="text-small text-sage-300">Turnos libres · próximos 10 días hábiles</dt>
            <dd class="mt-1 font-body tabular-nums text-[3.5rem] leading-none tracking-[-0.04em] text-cream-50 tabular-nums">
              {total}
            </dd>
          </div>
          <div aria-live="polite">
            <dt class="text-small text-sage-300">
              {hover !== null ? "Día seleccionado" : "El día más libre"}
            </dt>
            <dd class="mt-1 font-display text-[1.5rem] tracking-[-0.02em] text-cream-50">
              <span class="capitalize">
                {focus &&
                  `${formatWeekdayShort(fromDateKey(focus.dateKey))} ${fromDateKey(focus.dateKey).getDate()}`}
              </span>
              <span class="ml-2 font-body text-[1rem] text-mint tabular-nums">
                {focus?.free} libres
              </span>
            </dd>
          </div>
        </dl>
        <a
          href={`/reservar?barbero=${barber}`}
          class="group mt-10 inline-flex h-12 items-center gap-3 rounded-full font-display font-semibold bg-cream-50 px-6 text-pine-ink transition-transform duration-300 motion-safe:hover:-translate-y-0.5"
        >
          Elegir horario
          <span
            aria-hidden="true"
            class="transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </a>
      </div>

      <div class="lg:col-span-8">
        <ul
          class="relative grid h-72 grid-cols-10 items-end gap-2 sm:gap-3"
          aria-label="Turnos libres por día"
          onMouseLeave={() => setHover(null)}
        >
          {[0.25, 0.5, 0.75].map((y) => (
            <li
              key={y}
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/10"
              style={{ bottom: `${y * 100}%` }}
            />
          ))}
          {data.map((d, i) => {
            const date = fromDateKey(d.dateKey);
            const pct = Math.max(4, Math.round((d.free / capacity) * 100));
            const active = hover === i || (hover === null && d === best);
            return (
              <li key={d.dateKey} class="flex h-full flex-col justify-end">
                <a
                  href={`/reservar?barbero=${barber}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  aria-label={`${formatWeekdayShort(date)} ${date.getDate()}: ${d.free} turnos libres`}
                  class="group relative flex h-full flex-col justify-end"
                >
                  <span
                    class={`absolute inset-x-0 -translate-y-7 text-center font-body tabular-nums text-[0.75rem] tabular-nums transition-opacity duration-200 ${active ? "text-cream-50 opacity-100" : "opacity-0"}`}
                    style={{ bottom: `${pct}%` }}
                  >
                    {d.free}
                  </span>
                  <span
                    class={`block w-full rounded-t-lg rounded-b-sm transition-[height,background-color] duration-700 ease-out ${
                      active ? "bg-mint" : "bg-sage-400/35 group-hover:bg-sage-300/60"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </a>
              </li>
            );
          })}
        </ul>
        <ul class="mt-3 grid grid-cols-10 gap-2 sm:gap-3" aria-hidden="true">
          {data.map((d) => {
            const date = fromDateKey(d.dateKey);
            return (
              <li
                key={d.dateKey}
                class={`text-center font-body tabular-nums text-[0.6875rem] uppercase ${d.dateKey === todayKey ? "text-cream-50" : "text-sage-300/80"}`}
              >
                {d.dateKey === todayKey ? "Hoy" : formatWeekdayShort(date)}
                <span class="block text-[0.8125rem] tabular-nums">{date.getDate()}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
