/**
 * Pull secondary-skill icons from heroes.thelazy.net where this sheet's
 * skill names match wiki pages. Canasta is custom and is left drawn in code.
 *
 * Usage: node scripts/fetch-skill-icons.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "skills");

/** id on the sheet → wiki file "{Rank} {Name}.png" */
const SKILLS = [
  { id: "earth", rank: "Advanced", name: "Earth Magic" },
  { id: "wisdom", rank: "Expert", name: "Wisdom" },
  { id: "learning", rank: "Advanced", name: "Learning" },
  { id: "tactics", rank: "Advanced", name: "Tactics" },
  { id: "diplomacy", rank: "Expert", name: "Diplomacy" },
  { id: "scholar", rank: "Advanced", name: "Scholar" },
  { id: "offense", rank: "Advanced", name: "Offense" },
];

const titles = SKILLS.map((skill) => `File:${skill.rank} ${skill.name}.png`);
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
const byFile = new Map(SKILLS.map((skill) => [`${skill.rank} ${skill.name}.png`, skill.id]));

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
  const dest = path.join(OUT, `${id}.png`);
  await writeFile(dest, buffer);
  console.log(`${id}.png ← ${fileName} (${buffer.length} bytes)`);
}

console.log(`Wrote ${SKILLS.length} skill icons to public/skills/.`);
