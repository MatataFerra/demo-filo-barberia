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

export const Scissors = (p: P) => (
  <svg {...base(p)}>
    <circle cx="6" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
  </svg>
);
export const Beard = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 7c0 0 0 6 1.5 9S10 21 12 21s4.5-2 5.5-5S19 7 19 7" />
    <path d="M8.5 13.5c1-1 2.2-1.2 3.5-.4 1.3-.8 2.5-.6 3.5.4" />
    <path d="M10.5 17h3" />
  </svg>
);
export const Combo = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20 14 10M14 10l3-6 3 3-6 3" />
    <path d="M8 4c-2 1-3 3-3 5M16 20c2-1 3-3 3-5" />
  </svg>
);
export const Razor = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 17 14 6l4 4L7 21H3v-4Z" />
    <path d="M14 6l2.5-2.5a2.1 2.1 0 0 1 3 3L18 10" />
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
