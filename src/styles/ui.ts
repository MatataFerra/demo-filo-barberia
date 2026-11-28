/** Shared class recipes for the v2 ("fintech") direction. Used from Astro and Preact. */

export const eyebrow = "font-body text-[0.75rem] font-medium tracking-[0.14em] uppercase";

export const h2 =
  "font-display text-[2.25rem] leading-[1.02] font-normal tracking-[-0.045em] text-balance sm:text-[3.25rem] lg:text-[4rem]";

/** Step / card titles inside a surface. */
export const h3 =
  "font-display text-[1.75rem] leading-8 font-normal tracking-[-0.03em] text-pine-ink sm:text-[2.125rem] sm:leading-10";

/** Floating cream surface (QuickBook, booking flow, lists). */
export const card =
  "rounded-[1.75rem] bg-cream-50 p-5 shadow-float ring-1 ring-cream-300/60 sm:rounded-[2.25rem] sm:p-8 lg:p-10";

const btnBase =
  "group inline-flex items-center justify-center gap-3 rounded-full font-display font-semibold whitespace-nowrap transition-[transform,background-color,color,box-shadow] duration-300 ease-out motion-safe:active:scale-[0.98] disabled:pointer-events-none disabled:bg-cream-300 disabled:text-pine-ink/50";

export const btn = {
  primary: `${btnBase} h-14 px-8 bg-forest-800 text-cream-50 hover:bg-forest-700 motion-safe:hover:-translate-y-0.5`,
  secondary: `${btnBase} h-14 px-7 text-pine-ink ring-1 ring-cream-300 hover:bg-cream-100 hover:ring-forest-600/50`,
  /** Cream pill for dark surfaces. */
  light: `${btnBase} h-14 px-8 bg-cream-50 text-pine-ink hover:bg-white motion-safe:hover:-translate-y-0.5`,
  small: `${btnBase} h-11 px-5 text-small`,
};

/** Selectable tile (services, barbers). */
export const choice = (on: boolean) =>
  `group relative flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-[border-color,background-color,transform,box-shadow] duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${
    on
      ? "border-forest-700 bg-white shadow-[0_0_0_1px_var(--color-forest-700)]"
      : "border-cream-300 bg-cream-50 hover:border-forest-600/60 hover:bg-white"
  }`;

export const input =
  "block h-13 w-full rounded-xl border bg-white px-4 text-body text-pine-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-pine-ink/35 focus:border-forest-700 focus:shadow-[0_0_0_3px_rgb(28_70_48/0.15)]";
