import type { Barber, BarberId } from "@/lib/schemas";

export const BARBERS: readonly Barber[] = [
  {
    id: "tomas",
    name: "Tomás Ibarra",
    role: "Cortes clásicos y fades",
    bio: "Doce años detrás de la silla. Si lo querés prolijo, es con él.",
  },
  {
    id: "joaquin",
    name: "Joaquín Ledesma",
    role: "Barba y navaja",
    bio: "Toalla caliente, pulso firme y la mejor charla de la costa.",
  },
  {
    id: "martina",
    name: "Martina Sosa",
    role: "Texturas y cortes modernos",
    bio: "Tijera, texturizado y estilos que crecen bien.",
  },
];

export const BARBERS_BY_ID = Object.fromEntries(BARBERS.map((b) => [b.id, b])) as Record<
  BarberId,
  Barber
>;
