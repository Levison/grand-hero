/**
 * Fit the painted bust into the hero frame.
 *
 * The source is a painted portrait made from the photograph. This step
 * covers the stray mark the painting put on the cap, crops to the frame,
 * and reduces the color count so the face sits at game-portrait size.
 *
 *   node scripts/render-portrait.mjs <source.jpg>
 *
 * Writes public/portrait.png. The photograph itself is not stored here.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = process.argv[2];
if (!source) {
  console.error("Usage: node scripts/render-portrait.mjs <source.jpg>");
  process.exit(1);
}

const FRAME_W = 168;
const FRAME_H = 190;

const { data, info } = await sharp(source)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const width = info.width;
const height = info.height;
const pixels = Buffer.from(data);
const mask = new Uint8Array(width * height);

// The painting invented a dark scribble on the front of the cap.
// Only gray pixels in that patch are covered; the seams of the cap stay.
const x0 = 280;
const x1 = 560;
const y0 = 235;
const y1 = 355;
for (let y = y0; y < y1; y++) {
  for (let x = x0; x < x1; x++) {
    const offset = (y * width + x) * 3;
    const r = pixels[offset];
    const g = pixels[offset + 1];
    const b = pixels[offset + 2];
    const lum = (r + g + b) / 3;
    if (lum < 150 && Math.abs(r - b) < 48 && Math.abs(r - g) < 42) {
      mask[y * width + x] = 1;
    }
  }
}

const bandY = 226;
for (let y = y0; y < y1; y++) {
  for (let x = x0; x < x1; x++) {
    if (!mask[y * width + x]) continue;
    const sy = bandY + ((y - y0) % 10);
    const src = (sy * width + x) * 3;
    const dest = (y * width + x) * 3;
    pixels[dest] = pixels[src];
    pixels[dest + 1] = pixels[src + 1];
    pixels[dest + 2] = pixels[src + 2];
  }
}

const cropH = Math.round(width / (FRAME_W / FRAME_H));
const top = 64;
const outPath = path.join(process.cwd(), "public", "portrait.png");
await mkdir(path.dirname(outPath), { recursive: true });

await sharp(pixels, { raw: { width, height, channels: 3 } })
  .extract({
    left: 0,
    top,
    width,
    height: Math.min(cropH, height - top),
  })
  .resize(FRAME_W * 2, FRAME_H * 2, { fit: "cover", kernel: "lanczos3" })
  .modulate({ saturation: 1.06 })
  .png({ palette: true, colours: 48, dither: 0.4, effort: 8 })
  .toFile(outPath);

const stat = await sharp(outPath).metadata();
console.log(`${outPath} ${stat.width}x${stat.height}`);
