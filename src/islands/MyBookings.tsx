import { useState } from "preact/hooks";
import { Arrow, Calendar } from "@/components/home/icons";
import { BARBERS_BY_ID } from "@/data/barbers";
import { SERVICES_BY_ID } from "@/data/services";
import { formatLongDate, formatMonthShort, formatTime, formatWeekdayShort } from "@/lib/dates";
import { formatARS, formatDuration } from "@/lib/pricing";
import type { Booking } from "@/lib/schemas";
import { cancelBooking, readBookings } from "@/lib/storage";
import { btn, eyebrow, h3 } from "@/styles/ui";

const pill =
  "inline-flex h-10 items-center justify-center rounded-full px-4 font-display text-small font-semibold transition-[background-color,color,box-shadow] duration-200";

function sortByStart(list: Booking[]) {
  return [...list].sort((a, b) => a.startISO.localeCompare(b.startISO));
}

export default function MyBookings() {
  const [bookings, setBookings] = useState(() => sortByStart(readBookings()));
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const now = Date.now();

  const upcoming = bookings.filter((b) => new Date(b.startISO).getTime() >= now);
  const past = bookings.filter((b) => new Date(b.startISO).getTime() < now);

  function cancel(booking: Booking) {
    cancelBooking(booking.id);
    setBookings(sortByStart(readBookings()));
    setConfirming(null);
    setMessage("Turno cancelado. El horario quedó libre.");
  }

  if (bookings.length === 0) {
    return (
      <div class="mx-auto max-w-md py-8 text-center sm:py-12">
        <span class="mx-auto grid size-16 place-items-center rounded-full bg-cream-100 text-forest-700 ring-1 ring-cream-300">
          <Calendar class="size-7" />
        </span>
        <h2 class={`${h3} mt-6`}>Todavía no tenés turnos</h2>
        <p class="mt-2 text-pine-ink/60">
          Los turnos que reserves desde este navegador van a aparecer acá.
        </p>
        <a href="/reservar" class={`${btn.primary} mt-8`}>
          Reservar turno
          <Arrow class="size-5 transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      </div>
    );
  }

  const Row = ({ b, isPast }: { b: Booking; isPast: boolean }) => {
    const start = new Date(b.startISO);
    const time = formatTime(start.getHours() * 60 + start.getMinutes());
    return (
      <li
        class={`flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-cream-300 sm:flex-row sm:items-center sm:gap-6 sm:p-5 ${isPast ? "opacity-55" : ""}`}
      >
        <div
          class={`flex size-22 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl ${isPast ? "bg-cream-200 text-pine-ink" : "bg-forest-800 text-cream-50"}`}
          aria-hidden="true"
        >
          <span class="text-[0.6875rem] font-medium uppercase tracking-[0.08em] opacity-70">
            {formatWeekdayShort(start)}
          </span>
          <span class="font-display text-[1.625rem] leading-7 font-medium tabular-nums">
            {start.getDate()}
          </span>
          <span class="text-[0.6875rem] opacity-60">{formatMonthShort(start)}</span>
        </div>
        <div class="min-w-0 flex-1">
          <p class="font-display text-[1.125rem] font-medium tracking-[-0.01em]">
            {b.serviceIds.map((id) => SERVICES_BY_ID[id].name).join(", ")}
          </p>
          <p class="mt-0.5 text-small text-pine-ink/60">
            <span class="tabular-nums">{time} h</span> · {formatDuration(b.durationMin)} · con{" "}
            {BARBERS_BY_ID[b.barberId].name}
          </p>
          <p class="sr-only">{formatLongDate(start)}</p>
        </div>
        <p class="font-body text-[1.25rem] tracking-[-0.02em] tabular-nums sm:text-right">
          {formatARS(b.totalARS)}
        </p>
        {!isPast && (
          <div class="flex items-center gap-2 sm:justify-end">
            {confirming === b.id ? (
              <>
                <button
                  type="button"
                  class={`${pill} bg-danger text-cream-50 hover:bg-danger/90`}
                  onClick={() => cancel(b)}
                >
                  Sí, cancelar
                </button>
                <button
                  type="button"
                  class={`${pill} ring-1 ring-cream-300 hover:bg-cream-100`}
                  onClick={() => setConfirming(null)}
                >
                  No
                </button>
              </>
            ) : (
              <button
                type="button"
                class={`${pill} text-pine-ink/70 ring-1 ring-cream-300 hover:text-danger hover:ring-danger/40`}
                onClick={() => setConfirming(b.id)}
                aria-label={`Cancelar turno del ${formatLongDate(start)} a las ${time}`}
              >
                Cancelar
              </button>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <div>
      <p class="sr-only" aria-live="polite">
        {message}
      </p>
      {message && (
        <p class="mb-6 rounded-xl bg-forest-700/8 px-4 py-3 text-small text-forest-800">
          {message}
        </p>
      )}

      <div class="flex items-end justify-between gap-4">
        <h2 class={`${eyebrow} text-forest-700`}>Próximos</h2>
        <a href="/reservar" class="link-draw text-small font-medium text-forest-700">
          Reservar otro
        </a>
      </div>
      {upcoming.length > 0 ? (
        <ul class="mt-4 grid gap-3">
          {upcoming.map((b) => (
            <Row key={b.id} b={b} isPast={false} />
          ))}
        </ul>
      ) : (
        <p class="mt-4 rounded-2xl bg-cream-100 px-5 py-6 text-pine-ink/60">
          No tenés turnos próximos.
        </p>
      )}

      {past.length > 0 && (
        <>
          <h2 class={`${eyebrow} mt-12 text-pine-ink/50`}>Anteriores</h2>
          <ul class="mt-4 grid gap-3">
            {past.map((b) => (
              <Row key={b.id} b={b} isPast />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
