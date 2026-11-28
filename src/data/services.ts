import type { Service, ServiceId } from "@/lib/schemas";

export const SERVICES: readonly Service[] = [
  {
    id: "corte",
    name: "Corte clásico",
    description: "Tijera y máquina, terminación a navaja en nuca y patillas.",
    durationMin: 30,
    priceARS: 12000,
    featured: true,
  },
  {
    id: "corte-lavado",
    name: "Corte + lavado",
    description: "El corte clásico con lavado y masaje capilar antes y después.",
    durationMin: 45,
    priceARS: 15000,
    featured: false,
  },
  {
    id: "barba",
    name: "Arreglo de barba",
    description: "Perfilado, rebaje y toalla caliente. Termina con aceite.",
    durationMin: 30,
    priceARS: 8000,
    featured: true,
  },
  {
    id: "afeitado",
    name: "Afeitado con navaja",
    description: "Afeitado tradicional: espuma, toalla caliente y navaja.",
    durationMin: 30,
    priceARS: 10000,
    featured: false,
  },
  {
    id: "combo",
    name: "Corte + barba",
    description: "El combo completo. Una hora para salir listo.",
    durationMin: 60,
    priceARS: 18000,
    featured: true,
  },
  {
    id: "infantil",
    name: "Corte infantil",
    description: "Para menores de 12 años, con paciencia incluida.",
    durationMin: 30,
    priceARS: 9000,
    featured: false,
  },
  {
    id: "cejas",
    name: "Perfilado de cejas",
    description: "Prolijidad rápida con navaja o pinza.",
    durationMin: 15,
    priceARS: 4000,
    featured: false,
  },
];

export const SERVICES_BY_ID = Object.fromEntries(SERVICES.map((s) => [s.id, s])) as Record<
  ServiceId,
  Service
>;

/** Pairs of services that cannot be booked together (they would duplicate the cut or the beard). */
export const EXCLUSIONS: Readonly<Record<ServiceId, readonly ServiceId[]>> = {
  corte: ["corte-lavado", "infantil", "combo"],
  "corte-lavado": ["corte", "infantil", "combo"],
  infantil: ["corte", "corte-lavado", "combo"],
  barba: ["combo"],
  combo: ["corte", "corte-lavado", "infantil", "barba"],
  afeitado: [],
  cejas: [],
};
