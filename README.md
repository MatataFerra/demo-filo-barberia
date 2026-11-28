# Filo Barbería · demo

Sitio demo de una barbería ficticia en San Clemente del Tuyú con turnos online. No tiene backend: la disponibilidad se simula y las reservas se guardan en `localStorage`.

**Stack:** Astro (estático) · Preact (islas) · Tailwind CSS v4 · TypeScript · Zod · Vitest · Biome · pnpm.

## Scripts

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # genera dist/
pnpm preview
pnpm test       # Vitest (lógica de dominio)
pnpm check      # astro check + biome
pnpm format     # biome --write
node scripts/generate-assets.mjs   # regenera og.jpg e iconos PNG
```

Variable de entorno: `PUBLIC_SITE_URL` (ver `.env.example`). Es la URL absoluta que usan el canonical, OpenGraph y el sitemap.

## Páginas

| Ruta                | Qué es                                                                            |
| ------------------- | --------------------------------------------------------------------------------- |
| `/`                 | Inicio: hero, dirección y horarios, servicios, equipo, cierre                     |
| `/servicios`        | Catálogo con precios (JSON-LD `OfferCatalog`)                                     |
| `/reservar`         | Isla `BookingFlow`, reserva en 5 pasos. Acepta `?servicio=<id>` y `?barbero=<id>` |
| `/mis-turnos`       | Isla `MyBookings`: lista y cancelación (`noindex`)                                |
| `/creditos`, `/404` | `noindex`                                                                         |

## Cómo funciona la simulación

- `src/lib/availability.ts` genera las franjas de 30 min según el horario y el horizonte de 14 días, con 1 h de anticipación mínima. Los turnos ocupados salen de un PRNG con seed (`barbero|fecha`), así son estables entre recargas. A eso suma las reservas guardadas.
- `src/lib/storage.ts` lee y escribe en `localStorage` y valida con Zod. Las entradas corruptas se descartan.
- `src/lib/ics.ts` genera el `.ics` de "Agregar al calendario".

## SEO

Metadatos por página: title, description, canonical, OpenGraph `es_AR` y Twitter card. Además:

- `sitemap-index.xml` vía `@astrojs/sitemap`, sin las páginas `noindex`;
- `robots.txt` generado;
- JSON-LD `BarberShop`, `OfferCatalog` y `BreadcrumbList`;
- manifest, favicon SVG e imagen OG de 1200×630.

## Créditos

Las fotografías son de Unsplash (licencia Unsplash) y funcionan como placeholders hasta tener fotos reales del local. El listado está en `/creditos`.
