export interface Shift {
  /** Minutes from midnight. */
  start: number;
  end: number;
}

export const BUSINESS = {
  name: "Filo Barbería",
  shortName: "Filo",
  tagline: "Barbería en San Clemente del Tuyú",
  description:
    "Barbería en San Clemente del Tuyú. Cortes, barba y afeitado con navaja. Reservá tu turno online en menos de un minuto.",
  address: {
    street: "Avenida San Martín",
    locality: "San Clemente del Tuyú",
    region: "Buenos Aires",
    country: "AR",
  },
  mapUrl:
    "https://www.openstreetmap.org/search?query=Avenida%20San%20Mart%C3%ADn%20San%20Clemente%20del%20Tuy%C3%BA",
  email: "hola@filo-barberia.example",
  timeZone: "America/Argentina/Buenos_Aires",
  /** JS getDay(): 0 = domingo … 6 = sábado. */
  openDays: [2, 3, 4, 5, 6] as readonly number[],
  shifts: [
    { start: 10 * 60, end: 13 * 60 },
    { start: 14 * 60, end: 20 * 60 },
  ] as readonly Shift[],
  hoursLabel: "Martes a sábado de 10 a 13 y de 14 a 20 h",
  seasonNote: "En temporada de verano ampliamos horarios.",
  priceRange: "$$",
} as const;

export const BOOKING_RULES = {
  slotStepMin: 30,
  horizonDays: 14,
  minLeadMin: 60,
  /** Share of 30-min blocks simulated as already taken. */
  occupancyRate: 0.4,
} as const;
