// @ts-check
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const site = process.env.PUBLIC_SITE_URL ?? "https://filo-barberia.vercel.app";
const EXCLUDED = ["/mis-turnos", "/404", "/creditos"];

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [
    preact(),
    sitemap({
      filter: (page) =>
        !EXCLUDED.some((path) => new URL(page).pathname.replace(/\/$/, "") === path),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
