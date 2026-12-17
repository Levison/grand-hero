/**
 * Pull specialty icons from heroes.thelazy.net. Disguise has no Specialty_*.png
 * on the wiki (no official hero specializes in it), so this uses the spell icon.
 *
 * Usage: node scripts/fetch-specialty-icons.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "specialty");

/** id on the sheet → wiki File: title */
const SPECIALTIES = [{ id: "disguise", file: "Disguise.png" }];

const titles = SPECIALTIES.map((item) => `File:${item.file}`);
const api = new URL("https://heroes.thelazy.net/api.php");
api.searchParams.set("action", "query");
api.searchParams.set("titles", titles.join("|"));
api.searchParams.set("prop", "imageinfo");
api.searchParams.set("iiprop", "url|size");
api.searchParams.set("format", "json");

const response = await fetch(api);
if (!response.ok) {
  console.error(`Wiki API failed: ${response.status}`);
  process.exit(1);
}

const data = await response.json();
const byFile = new Map(SPECIALTIES.map((item) => [item.file, item.id]));

await mkdir(OUT, { recursive: true });

for (const page of Object.values(data.query.pages)) {
  const fileName = page.title.replace(/^File:/, "");
  const id = byFile.get(fileName);
  if (!id) {
    console.error(`Unexpected file: ${fileName}`);
    process.exit(1);
  }
  const info = page.imageinfo?.[0];
  if (!info?.url) {
    console.error(`No URL for ${fileName}`);
    process.exit(1);
  }
  const imageUrl = info.url.replace("://heroes.thelazy.net//", "://heroes.thelazy.net/");
  const image = await fetch(imageUrl);
  if (!image.ok) {
    console.error(`Download failed for ${fileName}: ${image.status}`);
    process.exit(1);
  }
  const buffer = Buffer.from(await image.arrayBuffer());
  const ext = path.extname(fileName).toLowerCase() || ".png";
  const dest = path.join(OUT, `${id}${ext}`);
  await writeFile(dest, buffer);
  console.log(`${id}${ext} ← ${fileName} (${buffer.length} bytes)`);
}

console.log(`Wrote ${SPECIALTIES.length} specialty icon(s) to public/specialty/.`);
