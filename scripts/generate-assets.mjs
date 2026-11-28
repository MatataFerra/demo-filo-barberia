// Generates static brand assets: PNG icons from the SVG favicon and the 1200x630 OpenGraph image.
// Usage: node scripts/generate-assets.mjs
import { readFile } from "node:fs/promises";
import sharp from "sharp";

// Touch / PWA icons: same mark on a full-bleed square (the OS applies its own corner mask).
const favicon = (await readFile("public/favicon.svg", "utf8")).replace(' rx="7.5"', "");
const icon = Buffer.from(favicon);
await sharp(icon, { density: 600 }).resize(180, 180).png().toFile("public/apple-touch-icon.png");
await sharp(icon, { density: 1200 }).resize(512, 512).png().toFile("public/icon-512.png");
if (!process.argv.includes("--og")) {
  console.log("icons generated (pass --og to also rebuild og.jpg)");
  process.exit(0);
}

const band = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect x="0" y="430" width="1200" height="200" fill="#f7f3ec"/>
  <rect x="64" y="482" width="40" height="40" fill="#8e2b1f"/>
  <path d="M73 514a11 11 0 0 1 22 0M84 503v11" fill="none" stroke="#f7f3ec" stroke-width="3.5"/>
  <text x="124" y="516" font-family="Helvetica Neue, Arial, sans-serif" font-size="40" fill="#2a2622">Filo Barbería</text>
  <text x="64" y="578" font-family="Helvetica Neue, Arial, sans-serif" font-size="28" fill="#665e55">Barbería en San Clemente del Tuyú · Turnos online</text>
</svg>`);

await sharp("src/assets/photos/hero-salon.jpg")
  .resize(1200, 630, { fit: "cover", position: "top" })
  .composite([{ input: band }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile("public/og.jpg");

console.log("assets generated");
