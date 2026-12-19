/**
 * Hero-screen chrome from heroes.thelazy.net, the same button sheets as the
 * game: biography scroll, dismiss, and the backpack's left and right arrows.
 * Each arrow sheet's third frame is the greyed-out arrow, saved as *-off.png.
 *
 * The chest under the backpack is not in those sheets. It is copied from the
 * reference screenshot (public/reference/homm3-hero-screen.jpg), which is the
 * screen this layout follows.
 *
 * Usage: node scripts/fetch-ui-icons.mjs
 */
import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { deflateSync, inflateSync, crc32 } from "node:zlib";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "ui");

/** Wiki file, output id, and the normal frame inside the sheet. */
const BUTTONS = [
  { id: "scroll", file: "Hsbtns4.png", frame: 0, frameW: 52, frameH: 36 },
  { id: "dismiss", file: "Hsbtns2.png", frame: 0, frameW: 52, frameH: 36 },
  { id: "scroll-left", file: "Hsbtns3.png", frame: 0, frameW: 22, frameH: 46, also: [{ id: "scroll-left-off", frame: 2 }] },
  { id: "scroll-right", file: "Hsbtns5.png", frame: 0, frameW: 22, frameH: 46, also: [{ id: "scroll-right-off", frame: 2 }] },
];

const titles = BUTTONS.map((item) => `File:${item.file}`);
const api = new URL("https://heroes.thelazy.net/api.php");
api.searchParams.set("action", "query");
api.searchParams.set("titles", titles.join("|"));
api.searchParams.set("prop", "imageinfo");
api.searchParams.set("iiprop", "url");
api.searchParams.set("format", "json");

const response = await fetch(api);
if (!response.ok) {
  console.error(`Wiki API failed: ${response.status}`);
  process.exit(1);
}

const data = await response.json();
const byFile = new Map(BUTTONS.map((item) => [item.file, item]));

await mkdir(OUT, { recursive: true });

for (const page of Object.values(data.query.pages)) {
  const fileName = page.title.replace(/^File:/, "");
  const spec = byFile.get(fileName);
  if (!spec) {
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
  const sheet = decodePng(Buffer.from(await image.arrayBuffer()));
  const lastFrame = Math.max(spec.frame, ...(spec.also ?? []).map((crop) => crop.frame));
  if (sheet.width < (lastFrame + 1) * spec.frameW || sheet.height < spec.frameH) {
    console.error(`${fileName} is ${sheet.width}x${sheet.height}, expected frame ${lastFrame} at ${spec.frameW}px`);
    process.exit(1);
  }
  const crops = [{ id: spec.id, frame: spec.frame }, ...(spec.also ?? [])];
  for (const crop of crops) {
    const frame = cropFrame(sheet, crop.frame, spec.frameW, spec.frameH);
    const dest = path.join(OUT, `${crop.id}.png`);
    await writeFile(dest, encodePng(frame));
    console.log(`${crop.id}.png ← ${fileName} frame ${crop.frame} (${spec.frameW}x${spec.frameH})`);
  }
}

copyChest();
console.log(`Wrote ${BUTTONS.length + 1} hero-screen buttons to public/ui/.`);

/** Chest button box on the reference screenshot, then scaled to the 52×36 button. */
function copyChest() {
  const script = `
from PIL import Image
ref = Image.open("public/reference/homm3-hero-screen.jpg").convert("RGBA")
crop = ref.crop((637, 645, 637 + 78, 645 + 53)).resize((52, 36), Image.Resampling.BOX)
crop.save("public/ui/chest.png")
`;
  const result = spawnSync("python3", ["-c", script], { cwd: ROOT, encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stderr || result.stdout);
    console.error("Could not copy the chest from the reference screenshot. Pillow is required.");
    process.exit(1);
  }
  console.log("chest.png ← reference screenshot (637,645) 78×53 → 52×36");
}

function cropFrame(sheet, frame, frameW, frameH) {
  const out = Buffer.alloc(frameW * frameH * 4);
  const x0 = frame * frameW;
  for (let y = 0; y < frameH; y++) {
    for (let x = 0; x < frameW; x++) {
      const src = (y * sheet.width + x0 + x) * 4;
      const dst = (y * frameW + x) * 4;
      sheet.rgba.copy(out, dst, src, src + 4);
    }
  }
  return { width: frameW, height: frameH, rgba: out };
}

function decodePng(buffer) {
  if (buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error("Not a PNG");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let palette = null;
  let transparency = null;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString("ascii");
    const chunk = buffer.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (type === "IHDR") {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      bitDepth = chunk[8];
      colorType = chunk[9];
      if (chunk[12] !== 0) throw new Error("Interlaced PNG is not supported");
    } else if (type === "PLTE") {
      palette = chunk;
    } else if (type === "tRNS") {
      transparency = chunk;
    } else if (type === "IDAT") {
      idat.push(chunk);
    } else if (type === "IEND") {
      break;
    }
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 3 && colorType !== 6)) {
    throw new Error(`Unsupported PNG type ${colorType} depth ${bitDepth}`);
  }
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 1;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const rgba = Buffer.alloc(width * height * 4);
  let src = 0;
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[src++];
    const row = Buffer.from(raw.subarray(src, src + stride));
    src += stride;
    unfilter(filter, row, prev, channels);
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (colorType === 3) {
        const index = row[x];
        const p = index * 3;
        rgba[i] = palette[p];
        rgba[i + 1] = palette[p + 1];
        rgba[i + 2] = palette[p + 2];
        rgba[i + 3] = transparency && index < transparency.length ? transparency[index] : 255;
      } else if (colorType === 2) {
        const p = x * 3;
        rgba[i] = row[p];
        rgba[i + 1] = row[p + 1];
        rgba[i + 2] = row[p + 2];
        rgba[i + 3] = 255;
      } else {
        row.copy(rgba, i, x * 4, x * 4 + 4);
      }
    }
    prev = row;
  }
  return { width, height, rgba };
}

function unfilter(filter, row, prev, channels) {
  const stride = row.length;
  for (let i = 0; i < stride; i++) {
    const left = i >= channels ? row[i - channels] : 0;
    const up = prev[i];
    const ul = i >= channels ? prev[i - channels] : 0;
    if (filter === 1) row[i] = (row[i] + left) & 255;
    else if (filter === 2) row[i] = (row[i] + up) & 255;
    else if (filter === 3) row[i] = (row[i] + ((left + up) >> 1)) & 255;
    else if (filter === 4) row[i] = (row[i] + paeth(left, up, ul)) & 255;
    else if (filter !== 0) throw new Error(`Bad PNG filter ${filter}`);
  }
}

function paeth(left, up, ul) {
  const estimate = left + up - ul;
  const dl = Math.abs(estimate - left);
  const du = Math.abs(estimate - up);
  const dul = Math.abs(estimate - ul);
  if (dl <= du && dl <= dul) return left;
  if (du <= dul) return up;
  return ul;
}

function encodePng({ width, height, rgba }) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    raw[start] = 0;
    rgba.copy(raw, start + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const chunks = [
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ];
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), ...chunks]);
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  const crc = crc32(Buffer.concat([Buffer.from(type), data]));
  out.writeUInt32BE(crc >>> 0, 8 + data.length);
  return out;
}
