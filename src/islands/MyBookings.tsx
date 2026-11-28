import { useState } from "preact/hooks";
import { BARBERS_BY_ID } from "@/data/barbers";
import { SERVICES_BY_ID } from "@/data/services";
import { formatLongDate, formatTime } from "@/lib/dates";
import { formatARS, formatDuration } from "@/lib/pricing";
import type { Booking } from "@/lib/schemas";
import { cancelBooking, readBookings } from "@/lib/storage";

const btn =
  "inline-flex h-11 items-center justify-center px-5 text-small font-medium transition-[transform,background-color,color] duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px";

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
      <div class="max-w-xl border-t border-line pt-8">
        <h2 class="text-name font-medium">Todavía no tenés turnos</h2>
        <p class="mt-2 text-muted">
          Los turnos que reserves desde este navegador van a aparecer acá.
        </p>
        <a
          href="/reservar"
          class={`${btn} mt-6 h-12 bg-accent px-7 text-body text-accent-ink hover:bg-accent-hover`}
        >
          Reservar turno
        </a>
      </div>
    );
  }

  const Row = ({ b, isPast }: { b: Booking; isPast: boolean }) => {
    const start = new Date(b.startISO);
    const time = formatTime(start.getHours() * 60 + start.getMinutes());
    return (
      <li
        class={`grid gap-4 border-b border-line py-6 md:grid-cols-12 md:gap-6 ${isPast ? "opacity-60" : ""}`}
      >
        <div class="md:col-span-4">
          <p class="text-name font-medium">{formatLongDate(start)}</p>
          <p class="text-muted tabular-nums">
            {time} h · {formatDuration(b.durationMin)}
          </p>
        </div>
        <div class="md:col-span-5">
          <p class="font-medium">{b.serviceIds.map((id) => SERVICES_BY_ID[id].name).join(", ")}</p>
          <p class="text-muted">
            Con {BARBERS_BY_ID[b.barberId].name} · {formatARS(b.totalARS)}
          </p>
        </div>
        <div class="flex items-start gap-2 md:col-span-3 md:justify-end">
          {!isPast &&
            (confirming === b.id ? (
              <>
                <button
                  type="button"
                  class={`${btn} bg-accent text-accent-ink hover:bg-accent-hover`}
                  onClick={() => cancel(b)}
                >
                  Sí, cancelar
                </button>
                <button
                  type="button"
                  class={`${btn} border border-line hover:border-ink`}
                  onClick={() => setConfirming(null)}
                >
                  No
                </button>
              </>
            ) : (
              <button
                type="button"
                class={`${btn} border border-ink hover:bg-ink hover:text-bg`}
                onClick={() => setConfirming(b.id)}
                aria-label={`Cancelar turno del ${formatLongDate(start)} a las ${time}`}
              >
                Cancelar turno
              </button>
            ))}
        </div>
      </li>
    );
  };

  return (
    <div>
      <p class="sr-only" aria-live="polite">
        {message}
      </p>
      {message && <p class="mb-6 border-l-2 border-accent pl-3 text-small">{message}</p>}

      <h2 class="text-label font-medium">Próximos</h2>
      {upcoming.length > 0 ? (
        <ul class="mt-2 border-t border-line">
          {upcoming.map((b) => (
            <Row key={b.id} b={b} isPast={false} />
          ))}
        </ul>
      ) : (
        <p class="mt-2 border-t border-line pt-6 text-muted">
          No tenés turnos próximos.{" "}
          <a href="/reservar" class="link-draw font-medium text-ink">
            Reservar turno
          </a>
        </p>
      )}

      {past.length > 0 && (
        <>
          <h2 class="mt-16 text-label font-medium">Anteriores</h2>
          <ul class="mt-2 border-t border-line">
            {past.map((b) => (
              <Row key={b.id} b={b} isPast />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
