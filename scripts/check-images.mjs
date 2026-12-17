import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const SKIP = new Set([
  "node_modules",
  ".next",
  ".git",
  "out",
  "build",
  "coverage",
  "dist",
]);
const RASTER = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif", ".bmp"]);
const LIMIT = 1024 * 1024;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...(await walk(full)));
    } else if (RASTER.has(path.extname(entry.name).toLowerCase())) {
      found.push(full);
    }
  }
  return found;
}

const files = await walk(ROOT);
const tooBig = [];

for (const file of files) {
  const info = await stat(file);
  if (info.size > LIMIT) {
    tooBig.push({ file: path.relative(ROOT, file), size: info.size });
  }
}

if (tooBig.length > 0) {
  for (const item of tooBig) {
    const mb = (item.size / LIMIT).toFixed(2);
    console.error(
      `${item.file} is ${mb}MB. Raster images must be under 1MB, or be produced by a script and left out of the repo.`,
    );
  }
  process.exit(1);
}

console.log(
  files.length === 0
    ? "No raster images in the repo. Icons are drawn in code."
    : `${files.length} raster image${files.length === 1 ? "" : "s"} within 1MB.`,
);
