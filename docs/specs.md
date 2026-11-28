# Filo Barbería — Especificación (demo)

Demo web de una barbería ficticia con sistema de turnos y precios. Sin backend: todo se simula en el cliente.

## 1. Identidad

- **Nombre:** Filo Barbería
- **Ubicación:** San Clemente del Tuyú, Buenos Aires, Argentina (dirección ficticia)
- **Horario:** martes a sábado, 10:00–13:00 y 14:00–20:00. Domingo y lunes cerrado.
  - Nota de temporada (solo texto, sin lógica): "En temporada de verano ampliamos horarios".
- **Dirección:** Avenida San Martín, San Clemente del Tuyú (solo calle y localidad, sin número ni coordenadas; regla de la skill de diseño).
- **Contacto:** sin teléfono (la skill de diseño no permite números con formato real); solo un `mailto:` a `hola@filo-barberia.example`.
- **Idioma:** solo español. `lang="es"`, OpenGraph `og:locale="es_AR"`.
- **Moneda:** ARS, formateo con `Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })`.

## 2. Stack

| Área               | Elección                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------- |
| Framework          | Astro, `output: 'static'`                                                                     |
| Islas interactivas | Preact (`@astrojs/preact`)                                                                    |
| Estilos            | Tailwind CSS v4 vía `@tailwindcss/vite`, tema con `@theme`, solo utilidades del framework     |
| Lenguaje           | TypeScript (strict)                                                                           |
| Validación         | Zod                                                                                           |
| SEO                | `@astrojs/sitemap`, `robots.txt`, meta/OG/Twitter, JSON-LD                                    |
| Imágenes           | `astro:assets` (AVIF/WebP), fotos de Unsplash guardadas localmente                            |
| Tests              | Vitest (solo lógica pura)                                                                     |
| Lint/format        | Biome                                                                                         |
| Paquetes           | pnpm                                                                                          |
| VCS                | git, rama `main`, Conventional Commits; repo solo local por ahora                             |
| Deploy             | Vercel (estático). `site` = `PUBLIC_SITE_URL` con fallback `https://filo-barberia.vercel.app` |

## 3. Páginas

| Ruta          | Contenido                                                              | Indexable                         |
| ------------- | ---------------------------------------------------------------------- | --------------------------------- |
| `/`           | Hero, servicios destacados, equipo, ubicación/horarios, CTA a reservar | Sí                                |
| `/servicios`  | Catálogo completo con precio y duración                                | Sí                                |
| `/reservar`   | Isla Preact con el flujo de reserva (incluye estado de confirmación)   | Sí                                |
| `/mis-turnos` | Isla Preact: reservas guardadas en este navegador, con cancelación     | No (`noindex`, fuera del sitemap) |
| `/404`        | Página no encontrada                                                   | No                                |

## 4. Catálogo

| id             | Servicio              | Duración | Precio  |
| -------------- | --------------------- | -------- | ------- |
| `corte`        | Corte clásico         | 30 min   | $12.000 |
| `corte-lavado` | Corte + lavado        | 45 min   | $15.000 |
| `barba`        | Arreglo de barba      | 30 min   | $8.000  |
| `afeitado`     | Afeitado con navaja   | 30 min   | $10.000 |
| `combo`        | Corte + barba (combo) | 60 min   | $18.000 |
| `infantil`     | Corte infantil (−12)  | 30 min   | $9.000  |
| `cejas`        | Perfilado de cejas    | 15 min   | $4.000  |

**Reglas:**

- Se pueden elegir varios servicios; precio y duración se suman.
- Exclusiones mutuas (no se duplica el corte ni la barba):
  - `combo` excluye `corte`, `corte-lavado`, `barba`, `infantil`.
  - `corte`, `corte-lavado` e `infantil` se excluyen entre sí.
- Los datos viven en `src/data/` como módulos TS tipados (validados con Zod en tests).

## 5. Equipo

- 3 barberos ficticios: Tomás Ibarra, Joaquín Ledesma y Bruno Sosa (nombre, especialidad corta, foto), más la opción **"Sin preferencia"**.
- Mismo precio con cualquier barbero.
- Con "Sin preferencia", un horario está disponible si **algún** barbero lo tiene libre; al confirmar se asigna el primero libre (orden estable).

## 6. Flujo de reserva (`/reservar`)

Stepper de 5 pasos, con navegación atrás/adelante y el estado conservado:

1. **Servicios:** selección múltiple con las exclusiones; resumen fijo con el total y la duración.
2. **Barbero:** 3 barberos o "Sin preferencia".
3. **Fecha y hora:** días hábiles de hoy a +14 días; franjas que cubren la duración total.
4. **Datos:** nombre, teléfono, email (opcional), nota (opcional).
5. **Resumen y confirmar:** servicios, barbero, fecha/hora, total, "Pagás en el local".

**Tras confirmar:** se guarda en `localStorage` y se muestra un estado de confirmación con:

- **Agregar al calendario**: descarga un `.ics` generado en el cliente.
- **Ver mis turnos**: link a `/mis-turnos`.

Sin pagos ni señas.

## 7. Disponibilidad simulada

- Franjas de inicio cada **30 min** dentro del horario de atención; el turno completo (duración total) debe caber antes del corte de 13:00 o del cierre de 20:00.
- **Ocupación determinística:** un PRNG con seed (`barberId + fecha ISO`) marca ~35–45% de las franjas de 30 min como ocupadas. El resultado es estable entre recargas.
- Además se marcan ocupadas las franjas de las reservas guardadas en `localStorage`.
- Un turno está libre si todas las franjas de 30 min que cubre están libres para ese barbero.
- **Horizonte:** desde hoy hasta hoy + 14 días. Se excluyen domingos y lunes, los horarios pasados y los que empiezan en menos de **1 hora**.
- Zona horaria: se usa la hora local del navegador (es una demo; se asume America/Argentina/Buenos_Aires).

## 8. Validación (Zod)

- **Cliente:**
  - `nombre`: 2–60 caracteres, con trim.
  - `telefono`: regex flexible AR; acepta `+54 9 2252 123456`, `2252123456`, `11 1234-5678`, etc. Se normaliza a solo dígitos y debe quedar entre 10 y 13 dígitos.
  - `email`: opcional, válido si viene.
  - `nota`: opcional, máx. 200 caracteres.
- **Reserva** guardada: `{ id, serviceIds[], barberId, startISO, durationMin, totalARS, cliente, createdAt }`.
- Lo que se lee de `localStorage` se valida con `safeParse`; las entradas inválidas se descartan sin romper la UI.
- Los mensajes de error van en español y se muestran inline junto a cada campo.

## 9. Mis turnos (`/mis-turnos`)

- Lista de reservas futuras del navegador, ordenadas por fecha; las pasadas se muestran atenuadas o se ocultan.
- **Cancelar** (con confirmación) quita la reserva de `localStorage` y libera la franja.
- Estado vacío con CTA a `/reservar`.

## 10. SEO

- Por página: `<title>` y `meta description` únicos y `link rel="canonical"` absoluto.
- **OpenGraph:** `og:title`, `og:description`, `og:url`, `og:type=website`, `og:locale=es_AR`, `og:site_name`, `og:image` (1200×630, estática y única para todo el sitio) con `og:image:alt`.
- **Twitter:** `summary_large_image`.
- **Sitemap** con `@astrojs/sitemap`, filtrando `/mis-turnos` y `/404`.
- **`robots.txt`** generado (endpoint `robots.txt.ts`) que referencia el sitemap.
- **JSON-LD:** `BarberShop` (nombre, dirección, geo, teléfono, `openingHoursSpecification`, `priceRange`) en `/`. `OfferCatalog`/`Service` con precios en `/servicios`. `BreadcrumbList` en páginas internas.
- Favicon SVG + `apple-touch-icon`, `theme-color` y `manifest.webmanifest`.
- HTML semántico, un solo `h1` por página, `alt` en todas las imágenes, `width`/`height` explícitos.
- **Objetivo:** Lighthouse ≥ 95 en Performance, Accessibility, Best Practices y SEO.

## 11. Diseño

- Minimalista, sencillo y directo. La dirección visual concreta (tipografía, paleta, layout, micro-interacciones) se define en la implementación con la skill **design-taste-frontend**.
- Tokens en `@theme` de Tailwind v4, solo utilidades del framework (nada de CSS ad hoc salvo lo que exige `@theme`/`@layer`).
- Fotos de Unsplash: hero, interior y 3 retratos. Se registran los créditos en `src/data/credits.ts` y en el footer o en un comentario.
- Accesibilidad: contraste AA, foco visible, stepper navegable por teclado, `prefers-reduced-motion` respetado.
- Mobile-first.

## 12. Fuera de alcance

- Backend y base de datos, autenticación, panel de administración.
- Pagos o señas, notificaciones (email/WhatsApp), i18n.
- Horario de temporada con lógica propia, precios por barbero, imágenes OG generadas por página.
- Tests E2E: la verificación visual se hace manualmente con Playwright.
