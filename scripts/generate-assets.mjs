// Generates the PNG app icons from the SVG favicon.
// Usage: node scripts/generate-assets.mjs
//
// The OpenGraph card (public/og.jpg, 1200x630) is designed in design/og.html with the site's
// fonts and colours: open it in a browser at 1200x630, take a screenshot and save it as JPEG.
import { readFile } from "node:fs/promises";
import sharp from "sharp";

// Touch / PWA icons: same mark on a full-bleed square (the OS applies its own corner mask).
const favicon = (await readFile("public/favicon.svg", "utf8")).replace(' rx="7.5"', "");
const icon = Buffer.from(favicon);
await sharp(icon, { density: 600 }).resize(180, 180).png().toFile("public/apple-touch-icon.png");
await sharp(icon, { density: 1200 }).resize(512, 512).png().toFile("public/icon-512.png");

console.log("icons generated");
