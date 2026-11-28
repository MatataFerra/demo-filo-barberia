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
    street: "Calle 3 Nº 2150",
    locality: "San Clemente del Tuyú",
    region: "Buenos Aires",
    postalCode: "B7105",
    country: "AR",
  },
  geo: { latitude: -36.3574, longitude: -56.7226 },
  phone: "+54 9 2252 55-0123",
  phoneHref: "+5492252550123",
  whatsappHref: "https://wa.me/5492252550123",
  instagram: "https://instagram.com/filo.barberia",
  timeZone: "America/Argentina/Buenos_Aires",
  /** JS getDay(): 0 = domingo … 6 = sábado. */
  openDays: [2, 3, 4, 5, 6] as readonly number[],
  shifts: [
    { start: 10 * 60, end: 13 * 60 },
    { start: 14 * 60, end: 20 * 60 },
  ] as readonly Shift[],
  hoursLabel: "Martes a sábado · 10 a 13 y 14 a 20 h",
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
