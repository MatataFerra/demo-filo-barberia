import { useEffect, useState } from "preact/hooks";
import { nextFreeSlot } from "@/lib/availability";
import { relativeSlotLabel } from "@/lib/relative";
import type { BarberId } from "@/lib/schemas";
import { readBookings } from "@/lib/storage";

/** "Próximo libre · hoy 15:30" chip for a barber card. */
export default function NextSlot({ barber }: { barber: BarberId }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    const next = nextFreeSlot(barber, 30, { now, bookings: readBookings() });
    setLabel(next ? relativeSlotLabel(next.dateKey, next.minutes, now) : "sin turnos");
  }, [barber]);

  return (
    <span class="inline-flex items-center gap-2 rounded-full bg-cream-50/95 px-3 py-1.5 text-[0.75rem] text-pine-ink shadow-sm backdrop-blur">
      <span class="size-1.5 animate-pulse-dot rounded-full bg-mint" aria-hidden="true" />
      Próximo libre
      <span class="font-body tabular-nums">{label ?? "…"}</span>
    </span>
  );
}
