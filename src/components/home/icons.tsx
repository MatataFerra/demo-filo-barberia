/** Line icons used by the home (1.5px stroke, 24px grid). Shared by Astro and Preact. */
import type { SVGAttributes } from "preact";

type P = SVGAttributes<SVGSVGElement>;
const base = (props: P) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 1.5,
  "stroke-linecap": "round" as const,
  "stroke-linejoin": "round" as const,
  "aria-hidden": true,
  ...props,
});

/* ---------------------------------------------------------------- service pictograms
 * Scissors, bearded face and beard are raster artwork (public/icons/*.webp, 3x) used as an
 * alpha mask over `currentColor`, so they tint exactly like the SVG razor below. */
type IconProps = { class?: string };
const maskIcon =
  (src: string) =>
  ({ class: cls = "" }: IconProps) => (
    <span
      aria-hidden="true"
      class={`block bg-current mask-contain mask-center mask-no-repeat ${cls}`}
      style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }}
    />
  );

export const Scissors = maskIcon("/icons/tijeras.webp");
export const BeardedFace = maskIcon("/icons/rostro-barba.webp");
export const Beard = maskIcon("/icons/barba.webp");

/* The straight razor stays a filled glyph on a 64px grid. */
const glyph = (props: P) => ({
  viewBox: "0 0 64 64",
  fill: "currentColor",
  "aria-hidden": true,
  ...props,
});

export const Razor = (p: P) => (
  /* viewBox cropped to the artwork so it fills the tile like the raster icons */
  <svg {...glyph({ viewBox: "8 9.6 50 50", ...p })}>
    {/* blade: straight spine, rounded point, hollow-grind line, tang into the pivot */}
    <path
      fill-rule="evenodd"
      d="M15.8 16h22.8l5.4 2.4v4.2l-5.4 1.8H17.2c-4.6 0-7.6-1.8-7.6-4.2s2.6-4.2 6.2-4.2Zm.6 2.4h20.4v.9H16.4Z"
    />
    {/* pivot pin */}
    <path
      fill-rule="evenodd"
      d="M46.6 16.4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm0 2.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"
    />
    {/* tang tail */}
    <path d="M49.6 17.4c2.8-2 5.8-1.6 6.8 1-2-.6-4.2-.4-5.8.8Z" />
    {/* handle scale, open below the blade */}
    <path d="M44.4 23.4 49 26.6 25.8 52.6c-1.8 2-5 2.2-6.9.4-1.8-1.8-1.9-4.6-.1-6.4Z" />
  </svg>
);
export const Clock = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const Wallet = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18v4" />
    <rect x="3" y="7" width="18" height="13" rx="2.5" />
    <path d="M16.5 13.5h.01" />
  </svg>
);
export const Pin = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const Arrow = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Check = (p: P) => (
  <svg {...base({ "stroke-width": 2.5, ...p })}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const Mail = (p: P) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
export const Calendar = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
