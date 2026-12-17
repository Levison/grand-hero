/**
 * Pull primary-skill, morale, luck, experience, and spell-point icons from
 * heroes.thelazy.net — the same art used on the Heroes III hero screen.
 *
 * Morale icons are value-specific: +3 shows three eagles, 0 is neutral, etc.
 *
 * Usage: node scripts/fetch-stat-icons.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "stats");

/** id on the sheet → wiki File: title */
const STATS = [
  { id: "attack", file: "Attack skill.png" },
  { id: "defense", file: "Defense skill.png" },
  { id: "power", file: "Power skill.png" },
  { id: "knowledge", file: "Knowledge skill.png" },
  { id: "morale_0", file: "MoraleN.gif" },
  { id: "morale_1", file: "Morale.gif" },
  { id: "morale_2", file: "Morale+2.gif" },
  { id: "morale_3", file: "Morale+3.gif" },
  { id: "morale_neg1", file: "Morale-1.gif" },
  { id: "morale_neg2", file: "Morale-2.gif" },
  { id: "morale_neg3", file: "Morale-3.gif" },
  { id: "luck", file: "LuckN.gif" },
  { id: "xp", file: "Exp.png" },
  { id: "mana", file: "Spell points.gif" },
];

const titles = STATS.map((item) => `File:${item.file}`);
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
const byFile = new Map(STATS.map((item) => [item.file, item.id]));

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

console.log(`Wrote ${STATS.length} stat icons to public/stats/.`);
