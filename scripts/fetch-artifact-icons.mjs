/**
 * Pull inventory icons from heroes.thelazy.net for the sheet items that
 * match real Heroes III artifacts / war machines / the spell book.
 * Custom gear (shirt, rake, brush, band, marshmallow pendant, deck, pot, boat shoes, geode, relic finder) stays drawn
 * in code or uses committed PNGs (rake, boat shoes, geode, relic finder).
 * War machines fetched here: Catapult, First Aid Tent.
 *
 * Usage: node scripts/fetch-artifact-icons.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "artifacts");

/** id on the sheet → wiki File: title */
const ARTIFACTS = [
  { id: "hat", file: "Artifact Sea Captain's Hat.gif" },
  { id: "sash", file: "Artifact Ambassador's Sash.gif" },
  { id: "spellbook", file: "Artifact Spell book.gif" },
  { id: "catapult", file: "Artifact Catapult.gif" },
  { id: "tent", file: "Artifact First Aid Tent.gif" },
];

const titles = ARTIFACTS.map((item) => `File:${item.file}`);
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
const byFile = new Map(ARTIFACTS.map((item) => [item.file, item.id]));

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
  const ext = path.extname(fileName).toLowerCase() || ".gif";
  const dest = path.join(OUT, `${id}${ext}`);
  await writeFile(dest, buffer);
  console.log(`${id}${ext} ← ${fileName} (${buffer.length} bytes)`);
}

console.log(`Wrote ${ARTIFACTS.length} artifact icons to public/artifacts/.`);
