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
 * Filled, figurative glyphs on a 64px grid (scissors, bearded face, beard, straight razor).
 * Holes (face, mouth) use even-odd sub-paths so they show the tile behind, no masks needed. */
const glyph = (props: P) => ({
  viewBox: "0 0 64 64",
  fill: "currentColor",
  "aria-hidden": true,
  ...props,
});

export const Scissors = (p: P) => (
  <svg {...glyph(p)}>
    {/* blades */}
    <path d="M36.6 36.2 20.4 7.9c-.5-.9.6-1.8 1.4-1.1L38.9 33.4c.4.7.1 1.6-.6 2.1l-1.7.7Z" />
    <path d="M27.4 36.2 43.6 7.9c.5-.9-.6-1.8-1.4-1.1L25.1 33.4c-.4.7-.1 1.6.6 2.1l1.7.7Z" />
    {/* shanks into the rings */}
    <path
      d="m36 35 3.6 7.2M28 35l-3.6 7.2"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
    />
    {/* finger rings */}
    <circle cx="22.5" cy="48.5" r="6.5" fill="none" stroke="currentColor" stroke-width="3" />
    <circle cx="41.5" cy="48.5" r="6.5" fill="none" stroke="currentColor" stroke-width="3" />
    {/* pivot screw */}
    <circle cx="32" cy="26.6" r="2.2" />
  </svg>
);

export const BeardedFace = (p: P) => (
  <svg {...glyph(p)}>
    {/* hair, ears and full beard as one silhouette; the face and mouth are holes */}
    <path
      fill-rule="evenodd"
      d="M32 5c-9.8 0-16.5 6.4-16.5 16.6v4.6c-1.9.2-3.1 1.8-2.9 4 .2 2.6 1.6 4.6 3.5 5 .9 9.8 7.3 22.8 15.9 22.8s15-13 15.9-22.8c1.9-.4 3.3-2.4 3.5-5 .2-2.2-1-3.8-2.9-4v-4.6C48.5 11.4 41.8 5 32 5Zm-12 22.4c0-4.4 1.6-7.6 4.6-8.9 2.6 1.2 5 1.6 7.4 1.6s4.8-.4 7.4-1.6c3 1.3 4.6 4.5 4.6 8.9v6.8c-1.6-1-3.4-1.6-5.4-1.6-2.6 0-4.6 1-6.6 1s-4-1-6.6-1c-2 0-3.8.6-5.4 1.6v-6.8Zm8.2 15.4c1.2.8 2.4 1.2 3.8 1.2s2.6-.4 3.8-1.2c-.6 1.8-2 2.8-3.8 2.8s-3.2-1-3.8-2.8Z"
    />
    {/* brows, eyes, nose */}
    <path d="M22.8 25.4c1.7-1.2 4.4-1.6 6.7-.9.6.2.5 1-.1 1.1-2.1.1-4.1.5-6 1.1-.8.3-1.3-.8-.6-1.3Zm18.4 0c-1.7-1.2-4.4-1.6-6.7-.9-.6.2-.5 1 .1 1.1 2.1.1 4.1.5 6 1.1.8.3 1.3-.8.6-1.3Z" />
    <ellipse cx="26.4" cy="29.4" rx="1.9" ry="1.5" />
    <ellipse cx="37.6" cy="29.4" rx="1.9" ry="1.5" />
    <path
      d="M32.4 28.6v5.6c0 .6-.4 1-1.2 1"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  </svg>
);

export const Beard = (p: P) => (
  <svg {...glyph(p)}>
    {/* beard with curled sideburns; the mouth is a hole */}
    <path
      fill-rule="evenodd"
      d="M11.6 5.4c-.7-.3-1.4.3-1.3 1 .3 2.6 1.3 5.2 2.4 7.6-2.6 4.6-3.4 10.6-2 16.6C13.2 42 21.4 59 32 59s18.8-17 21.3-28.4c1.4-6-.6-12-2-16.6 1.1-2.4 2.1-5 2.4-7.6.1-.7-.6-1.3-1.3-1-2.4 1-4.6 3.8-5.4 7.4-.4 1.8-.2 3.8.5 5.4l.6 5.6c-2.6-3-6.6-4.8-10.7-4.8-2.4 0-4.2.8-5.4 1.8-1.2-1-3-1.8-5.4-1.8-4.1 0-8.1 1.8-10.7 4.8l.6-5.6c.7-1.6.9-3.6.5-5.4-.8-3.6-3-6.4-5.4-7.4Zm14.8 34.4c1.4 1.4 3.4 2.2 5.6 2.2s4.2-.8 5.6-2.2c-.8 2.8-3 4.6-5.6 4.6s-4.8-1.8-5.6-4.6Z"
    />
    {/* moustache, outlined in the tile colour so it reads against the beard */}
    <path
      stroke="var(--tile, #f7f4ee)"
      stroke-width="1.8"
      paint-order="stroke"
      d="M32 31.8c2.6-2.4 6.4-3 9.8-1.4 1.8.8 3 2.4 3.6 4.2-2.6-1-5.8-.8-8.8.2-1.8.6-3.4.6-4.6 0-1.2.6-2.8.6-4.6 0-3-1-6.2-1.2-8.8-.2.6-1.8 1.8-3.4 3.6-4.2 3.4-1.6 7.2-1 9.8 1.4Z"
    />
  </svg>
);

export const Razor = (p: P) => (
  <svg {...glyph(p)}>
    {/* open straight razor: blade, tang, pivot and handle scale */}
    <path d="M8.6 27.2 33.4 13c3.6-2 7.8-1.4 10.4 1.4l1.6 1.8c.6.6.4 1.6-.4 2l-27.8 16c-2.6 1.4-5.8.8-7.6-1.6l-1.6-2.2c-.6-.8-.4-1.8.6-2.2Z" />
    <path
      d="m45.4 19.2 2.8 3.2"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
    />
    <circle cx="49.6" cy="24.4" r="3.4" />
    <path d="M47.6 27.4 25.4 52.6c-1.4 1.6-3.8 1.8-5.4.4-1.6-1.4-1.6-3.8-.2-5.4l23.6-24.2 4.2 4Z" />
    <circle cx="49.6" cy="24.4" r="1.2" fill="var(--tile, #f7f4ee)" />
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
