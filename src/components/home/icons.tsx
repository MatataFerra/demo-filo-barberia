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
    {[false, true].map((mirror) => (
      <g key={String(mirror)} transform={mirror ? "matrix(-1 0 0 1 64 0)" : undefined}>
        {/* straight blade tapering to a fine point */}
        <path d="M19.6 4.3 33.8 28.9l-3.9 2.1L18.8 5c-.2-.6.5-1 .8-.7Z" />
        {/* shank into the finger ring */}
        <path
          d="m31.6 30.4 6.4 13.4"
          fill="none"
          stroke="currentColor"
          stroke-width="2.6"
          stroke-linecap="round"
        />
        <circle cx="40.6" cy="50.2" r="6.2" fill="none" stroke="currentColor" stroke-width="2.6" />
      </g>
    ))}
    {/* pivot screw */}
    <path
      fill-rule="evenodd"
      d="M32 27.6a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2Zm0 1.6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"
    />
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
    {/* beard: sideburns flaring out at the top, open mouth */}
    <path
      fill-rule="evenodd"
      d="M10.4 6.6c-1.2 3.9-1.8 8.6-1.4 13.4C9.8 36 19.6 56.6 32 60c12.4-3.4 22.2-24 23-40 .4-4.8-.2-9.5-1.4-13.4-1 3-3 5.4-4 9-1.2 4.4-2 8.8-4.6 12.8-3.4 3.6-8 5.2-13 5.2s-9.6-1.6-13-5.2c-2.6-4-3.4-8.4-4.6-12.8-1-3.6-3-6-4-9Zm15.8 31c3.6 1.2 8 1.2 11.6 0-1.2 3.6-3.2 5.2-5.8 5.2s-4.6-1.6-5.8-5.2Z"
    />
    {/* handlebar moustache, outlined in the tile colour so it separates from the beard */}
    <path
      transform="matrix(.84 0 0 1 5.12 .4)"
      stroke="var(--tile, #f7f4ee)"
      stroke-width="2.2"
      paint-order="stroke"
      d="M32 28.2c2.6-2 6.6-2.2 9.6-.4 1.8 1.1 3 2.6 3.6 4.4-2.8-1.2-6-1-8.8-.2-1.8.5-3.2.4-4.4-.2-1.2.6-2.6.7-4.4.2-2.8-.8-6-1-8.8.2.6-1.8 1.8-3.3 3.6-4.4 3-1.8 7-1.6 9.6.4Z"
    />
  </svg>
);

export const Razor = (p: P) => (
  <svg {...glyph(p)}>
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
