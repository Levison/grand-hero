/**
 * Pull primary-skill, morale, luck, experience, and spell-point icons from
 * heroes.thelazy.net.
 *
 * Primary skills, experience, morale, and luck use the 44×44 hero-screen
 * icons. The large framed files (Attack skill.png, Exp.png, Morale+3.gif,
 * Luck-1_HotA.gif, and the rest) are 82×93 popup art; their bottom-left is
 * the frame, so they cannot sit in the painted squares. Spell points has no
 * 44×44 file; the 32×32 small icon is the hero-screen art and scales into
 * the square.
 *
 * Morale and luck stay value-specific, from −3 through +3.
 *
 * Usage: node scripts/fetch-stat-icons.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "stats");

/** id on the sheet → wiki File: title */
const STATS = [
  { id: "attack", file: "Attack.png" },
  { id: "defense", file: "Defense.png" },
  { id: "power", file: "Power.png" },
  { id: "knowledge", file: "Knowledge.png" },
  { id: "morale_0", file: "Morale 0.png" },
  { id: "morale_1", file: "Morale +1.png" },
  { id: "morale_2", file: "Morale +2.png" },
  { id: "morale_3", file: "Morale +3.png" },
  { id: "morale_neg1", file: "Morale -1.png" },
  { id: "morale_neg2", file: "Morale -2.png" },
  { id: "morale_neg3", file: "Morale -3.png" },
  { id: "luck_0", file: "Luck 0.png" },
  { id: "luck_1", file: "Luck +1.png" },
  { id: "luck_2", file: "Luck +2.png" },
  { id: "luck_3", file: "Luck +3.png" },
  { id: "luck_neg1", file: "Luck -1.png" },
  { id: "luck_neg2", file: "Luck -2.png" },
  { id: "luck_neg3", file: "Luck -3.png" },
  { id: "xp", file: "Exp44.png" },
  { id: "mana", file: "Spell points small.png" },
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
