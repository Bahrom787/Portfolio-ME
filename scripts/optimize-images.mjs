// Turns the original screenshots in assets/screenshots/<project-slug>/ into
// AVIF and WebP files in public/projects/<project-slug>/ and records their
// sizes in data/images.json. Run it after adding or replacing a screenshot:
//   npm run images
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve("assets/screenshots");
const OUT = path.resolve("public/projects");
const MANIFEST = path.resolve("data/images.json");
const WIDTHS = [800, 1600];

const manifest = {};
const slugs = (await fs.readdir(SRC, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();

for (const slug of slugs) {
  const files = (await fs.readdir(path.join(SRC, slug))).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
  await fs.mkdir(path.join(OUT, slug), { recursive: true });
  for (const file of files) {
    const name = file.replace(/\.[^.]+$/, "");
    const input = path.join(SRC, slug, file);
    const meta = await sharp(input).metadata();
    const widths = [...new Set(WIDTHS.map((w) => Math.min(w, meta.width)))];
    for (const w of widths) {
      const base = path.join(OUT, slug, `${name}-${w}`);
      await sharp(input).resize({ width: w }).avif({ quality: 55, effort: 5 }).toFile(`${base}.avif`);
      await sharp(input).resize({ width: w }).webp({ quality: 80 }).toFile(`${base}.webp`);
    }
    manifest[`${slug}/${name}`] = { width: meta.width, height: meta.height, widths };
    console.log(`${slug}/${file}: ${meta.width}×${meta.height} → ${widths.join(", ")}`);
  }
}

await fs.writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Wrote ${path.relative(process.cwd(), MANIFEST)}`);
