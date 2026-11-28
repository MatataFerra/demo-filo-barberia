import { z } from "zod";

export const serviceIdSchema = z.enum([
  "corte",
  "corte-lavado",
  "barba",
  "afeitado",
  "combo",
  "infantil",
  "cejas",
]);
export type ServiceId = z.infer<typeof serviceIdSchema>;

export const serviceSchema = z.object({
  id: serviceIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  durationMin: z.number().int().positive().multipleOf(15),
  priceARS: z.number().int().positive(),
  featured: z.boolean(),
});
export type Service = z.infer<typeof serviceSchema>;

export const barberIdSchema = z.enum(["tomas", "joaquin", "martina"]);
export type BarberId = z.infer<typeof barberIdSchema>;
export const ANY_BARBER = "any" as const;
export type BarberChoice = BarberId | typeof ANY_BARBER;

export const barberSchema = z.object({
  id: barberIdSchema,
  name: z.string().min(1),
  role: z.string().min(1),
  bio: z.string().min(1),
});
export type Barber = z.infer<typeof barberSchema>;

const PHONE_SHAPE = /^\+?[\d\s\-().]{8,24}$/;

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresá tu nombre (mínimo 2 letras).")
    .max(60, "El nombre puede tener hasta 60 caracteres."),
  phone: z
    .string()
    .trim()
    .regex(PHONE_SHAPE, "Ingresá un teléfono válido, por ejemplo 2252 123456.")
    .transform((value) => value.replace(/\D/g, ""))
    .refine(
      (digits) => digits.length >= 10 && digits.length <= 13,
      "El teléfono debe tener entre 10 y 13 dígitos, con característica.",
    ),
  email: z
    .union([z.literal(""), z.email("Ingresá un email válido.")])
    .optional()
    .transform((value) => (value ? value : undefined)),
  note: z
    .string()
    .trim()
    .max(200, "La nota puede tener hasta 200 caracteres.")
    .optional()
    .transform((value) => (value ? value : undefined)),
});
export type CustomerInput = z.input<typeof customerSchema>;
export type Customer = z.output<typeof customerSchema>;

/** Shape persisted in localStorage (already-normalized customer). */
export const storedCustomerSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z.string().regex(/^\d{10,13}$/),
  email: z.email().optional(),
  note: z.string().max(200).optional(),
});

export const bookingSchema = z.object({
  id: z.string().min(1),
  serviceIds: z.array(serviceIdSchema).min(1),
  barberId: barberIdSchema,
  startISO: z.iso.datetime(),
  durationMin: z.number().int().positive(),
  totalARS: z.number().int().nonnegative(),
  customer: storedCustomerSchema,
  createdAt: z.iso.datetime(),
});
export type Booking = z.infer<typeof bookingSchema>;
