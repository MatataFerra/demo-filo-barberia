# Filo Barbería — Plan de implementación

Referencia: [`specs.md`](./specs.md). Cada fase termina con `pnpm check && pnpm test && pnpm build` en verde y con un commit convencional.

## Estructura objetivo

```
src/
  assets/            fotos (Unsplash) y OG
  components/        .astro estáticos (Header, Footer, Seo, JsonLd, ServiceList…)
  islands/           .tsx Preact (BookingFlow, MyBookings y subcomponentes)
  data/              business.ts, services.ts, barbers.ts, credits.ts
  lib/
    schemas.ts       Zod: Service, Barber, Customer, Booking
    pricing.ts       totales, exclusiones, formato ARS
    availability.ts  PRNG con seed, franjas, horizonte
    storage.ts       lectura/escritura validada en localStorage
    ics.ts           generación de .ics
    dates.ts         helpers de fecha (es-AR)
  layouts/BaseLayout.astro
  pages/             index, servicios, reservar, mis-turnos, 404, robots.txt.ts
  styles/global.css  @import "tailwindcss" + @theme
tests/               *.test.ts (Vitest)
public/              favicon.svg, apple-touch-icon.png, manifest.webmanifest
```

## Fase 0 — Scaffold

1. `git init -b main`, `.gitignore`.
2. Crear el proyecto Astro (template minimal, TS strict) con pnpm.
3. Integraciones: `@astrojs/preact`, `@astrojs/sitemap`, `tailwindcss` + `@tailwindcss/vite`.
4. Dependencias: `zod`; dev: `vitest`, `@biomejs/biome`.
5. Scripts: `dev`, `build`, `preview`, `check` (astro check + biome), `test`, `format`.
6. `astro.config.mjs`: `site` desde `PUBLIC_SITE_URL` con fallback; sitemap con filtro de `/mis-turnos` y `/404`.
7. Commit `chore: scaffold astro + preact + tailwind v4`.

## Fase 1 — Dominio y lógica (TDD)

1. `schemas.ts` + `data/*` (negocio, servicios, barberos) validados por tests.
2. `pricing.ts`: total, duración, exclusiones, `formatARS`.
3. `availability.ts`: PRNG (mulberry32 + hash de la seed), franjas por día, ocupación, encaje de la duración, horizonte de 14 días, margen de 1 h, días cerrados, "Sin preferencia" y asignación, merge con las reservas guardadas.
4. `storage.ts`: CRUD sobre `localStorage` con `safeParse` y tolerante a fallos (try/catch, SSR-safe).
5. `ics.ts`: VEVENT válido (UTC, `UID`, `DTSTAMP`, escapado de texto).
6. Tests de Vitest para cada módulo; la fecha se inyecta (`now`) para tener determinismo.
7. Commit `feat: domain logic for services, availability and bookings`.

## Fase 2 — Dirección de diseño

1. Invocar la skill **design-taste-frontend**: tipografía, paleta, escala de espaciado, layout por sección y micro-interacciones.
2. Volcar los tokens en `@theme` (`global.css`).
3. Buscar y descargar las fotos de Unsplash a `src/assets/` y registrar los créditos.
4. Commit `feat: design tokens and assets`.

## Fase 3 — Layout, SEO base y páginas estáticas

1. `BaseLayout.astro` + `Seo.astro` (title, description, canonical, OG, Twitter, `noindex` opcional) + `JsonLd.astro`.
2. `Header` y `Footer` (horarios, dirección, WhatsApp, créditos).
3. `/`: hero, servicios destacados, equipo, ubicación/horarios, CTA. JSON-LD `BarberShop`.
4. `/servicios`: catálogo completo. JSON-LD `OfferCatalog` + `BreadcrumbList`.
5. `/404`, `robots.txt.ts`, favicon, manifest, imagen OG de 1200×630.
6. Commit `feat: layout, seo and static pages`.

## Fase 4 — Isla de reserva

1. `/reservar` con `<BookingFlow client:load />`. El estado es un `useReducer` con pasos tipados.
2. Paso 1: servicios con las exclusiones y la barra de resumen.
3. Paso 2: barberos + "Sin preferencia".
4. Paso 3: selector de días (14 días, cerrados deshabilitados) y grilla de horarios.
5. Paso 4: formulario validado con Zod y errores inline.
6. Paso 5: resumen → confirmar → guardar → estado de confirmación con descarga del `.ics` y link a mis turnos.
7. Accesibilidad: foco al cambiar de paso, `aria-live` para el total, teclado.
8. Commit `feat: booking flow island`.

## Fase 5 — Mis turnos

1. `/mis-turnos` (`noindex`) con `<MyBookings client:load />`: lista, cancelar con confirmación y estado vacío.
2. Commit `feat: my bookings page`.

## Fase 6 — Verificación y pulido

1. Playwright manual: recorrer el flujo completo en mobile (375 px) y desktop, reservar, verificar que el turno queda ocupado, cancelar y verificar que se libera.
2. Correr el checker de la skill de diseño y corregir lo que marque.
3. Lighthouse ≥ 95 en las 4 categorías; validar el JSON-LD; revisar `sitemap-index.xml` y `robots.txt` en `dist/`.
4. `README.md` (cómo correr, decisiones, créditos).
5. Commit `chore: polish, a11y and seo verification`.

## Fase 7 — Deploy (cuando se pida)

- Crear el repo remoto con `gh` y el proyecto en Vercel, y setear `PUBLIC_SITE_URL`.
