// Renders design/icons/*.svg on a contact sheet (large + 56px) for review.
// Usage: node scripts/preview-icons.mjs <out.png>
import { readdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const dir = "design/icons";
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".svg"))
  .sort();
const body = (f) =>
  readFileSync(`${dir}/${f}`, "utf8")
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<title[\s\S]*?<\/title>/, "");
const cell = 220;
const groups = files
  .map((f, i) => {
    const b = body(f)
      .replaceAll('id="half"', `id="half${i}"`)
      .replaceAll('href="#half"', `href="#half${i}"`);
    return `<g transform="translate(${i * cell + 30} 20) scale(2.5)" color="#1f2a24" fill="#1f2a24">${b}</g>
      <g transform="translate(${i * cell + 82} 200) scale(0.875)" color="#1f2a24" fill="#1f2a24">${b.replaceAll(`half${i}`, `halfs${i}`)}</g>`;
  })
  .join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${files.length * cell}" height="270"><rect width="100%" height="100%" fill="#f7f4ee"/>${groups}</svg>`;
await sharp(Buffer.from(svg), { density: 200 }).png().toFile(process.argv[2]);
console.log(files.join(", "));
