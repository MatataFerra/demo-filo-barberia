import type { Barber, BarberId } from "@/lib/schemas";

export const BARBERS: readonly Barber[] = [
  {
    id: "tomas",
    name: "Tomás Ibarra",
    role: "Cortes clásicos y fades",
    bio: "Doce años detrás de la silla. Degradés prolijos y cortes de siempre.",
  },
  {
    id: "joaquin",
    name: "Joaquín Ledesma",
    role: "Barba y navaja",
    bio: "Afeitado con toalla caliente y perfilado de barba a navaja.",
  },
  {
    id: "bruno",
    name: "Bruno Sosa",
    role: "Texturas y cortes modernos",
    bio: "Tijera, texturizado y cortes que crecen bien entre visita y visita.",
  },
];

export const BARBERS_BY_ID = Object.fromEntries(BARBERS.map((b) => [b.id, b])) as Record<
  BarberId,
  Barber
>;
