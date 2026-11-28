import { BUSINESS } from "@/data/business";
import { SERVICES } from "@/data/services";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hhmm = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function absoluteUrl(path: string, site: URL | undefined): string {
  return new URL(path, site ?? "https://filo-barberia.vercel.app").toString();
}

export function barberShopJsonLd(site: URL | undefined) {
  return {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    "@id": absoluteUrl("/#barberia", site),
    name: BUSINESS.name,
    description: BUSINESS.description,
    url: absoluteUrl("/", site),
    image: absoluteUrl("/og.jpg", site),
    email: BUSINESS.email,
    priceRange: BUSINESS.priceRange,
    currenciesAccepted: "ARS",
    paymentAccepted: "Efectivo, tarjeta de débito, transferencia",
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS.address.street,
      addressLocality: BUSINESS.address.locality,
      addressRegion: BUSINESS.address.region,
      addressCountry: BUSINESS.address.country,
    },
    openingHoursSpecification: BUSINESS.shifts.map((shift) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: BUSINESS.openDays.map((d) => `https://schema.org/${DAY_NAMES[d]}`),
      opens: hhmm(shift.start),
      closes: hhmm(shift.end),
    })),
    potentialAction: {
      "@type": "ReserveAction",
      target: absoluteUrl("/reservar", site),
      name: "Reservar turno",
    },
  };
}

export function offerCatalogJsonLd(site: URL | undefined) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Servicios y precios",
    url: absoluteUrl("/servicios", site),
    itemListElement: SERVICES.map((service) => ({
      "@type": "Offer",
      price: service.priceARS,
      priceCurrency: "ARS",
      itemOffered: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        provider: { "@id": absoluteUrl("/#barberia", site) },
      },
    })),
  };
}

export function breadcrumbJsonLd(site: URL | undefined, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Inicio", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path, site),
    })),
  };
}
