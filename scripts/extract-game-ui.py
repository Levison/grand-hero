"""
Extract Heroes III spell icons, spell book chrome, button bitmaps, and
bitmap fonts from the local Complete install.

Game files:
  C:\\GOG Games\\HoMM 3 Complete\\Data\\H3sprite.lod
  C:\\GOG Games\\HoMM 3 Complete\\Data\\H3bitmap.lod

Usage: py -3 scripts/extract-game-ui.py
"""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(r"C:\GOG Games\HoMM 3 Complete\Data")
SPRITE_LOD = DATA / "H3sprite.lod"
BITMAP_LOD = DATA / "H3bitmap.lod"
PREVIEW = ROOT / "local-assets" / "preview"
PUBLIC_SPELLS = ROOT / "public" / "spells"
PUBLIC_UI = ROOT / "public" / "ui"
FONT_DIR = ROOT / "app" / "fonts"

# Spell id in spells.def (Heroes III spell order) → file id used by the sheet.
SPELL_FRAMES = {
    27: "shield",
    54: "slow",
    46: "stone-skin",
    41: "bless",
    42: "curse",
    53: "haste",
    15: "magic-arrow",
    35: "dispel",
    3: "view-earth",
    62: "blind",
    10: "quicksand",
    21: "fireball",
    63: "teleport",
    34: "antimagic",
    9: "town-portal",
    18: "implosion",
}


def lod_table(path: Path) -> dict[str, tuple[int, int, int, int]]:
    data = path.read_bytes()
    if data[:4] != b"LOD\x00":
        raise SystemExit(f"{path} is not a Heroes III LOD")
    count = struct.unpack_from("<I", data, 8)[0]
    table: dict[str, tuple[int, int, int, int]] = {}
    for index in range(count):
        entry = data[92 + index * 32 : 92 + (index + 1) * 32]
        name = entry[:16].split(b"\x00", 1)[0].decode("latin1")
        offset, size, _kind, compressed = struct.unpack_from("<IIII", entry, 16)
        table[name.lower()] = (offset, size, compressed, len(data))
    return table


def lod_file(path: Path, table: dict[str, tuple[int, int, int, int]], name: str) -> bytes:
    offset, size, compressed, _ = table[name.lower()]
    with path.open("rb") as handle:
        handle.seek(offset)
        blob = handle.read(compressed if compressed else size)
    if compressed:
        blob = zlib.decompress(blob)
    if len(blob) != size:
        raise SystemExit(f"{name} decompressed to {len(blob)} bytes, LOD says {size}")
    return blob


def decode_def(data: bytes) -> tuple[int, list[tuple[str, Image.Image]]]:
    kind, full_w, full_h, groups = struct.unpack_from("<IIII", data, 0)
    palette: list[tuple[int, int, int, int]] = []
    pos = 16
    for index in range(256):
        red, green, blue = data[pos : pos + 3]
        pos += 3
        # Interface sprites (type 71) use index 0 as the transparent key.
        if index == 0:
            palette.append((0, 0, 0, 0))
        else:
            palette.append((red, green, blue, 255))

    frames: list[tuple[str, Image.Image]] = []
    for _group in range(groups):
        _gid, count = struct.unpack_from("<II", data, pos)
        pos += 8
        # Two pointer-sized fields sit between the count and the 13-byte names.
        pos += 8
        names: list[str] = []
        for _frame in range(count):
            raw = data[pos : pos + 13].split(b"\x00", 1)[0].decode("latin1", "replace")
            pos += 13
            names.append(raw)
        offsets = struct.unpack_from("<" + "I" * count, data, pos)
        pos += 4 * count
        for name, offset in zip(names, offsets):
            frames.append((name, decode_def_frame(data, offset, full_w, full_h, palette)))
    return kind, frames


def decode_def_frame(
    data: bytes,
    offset: int,
    fallback_w: int,
    fallback_h: int,
    palette: list[tuple[int, int, int, int]],
) -> Image.Image:
    _size, fmt, fw, fh, width, height, left, top = struct.unpack_from("<8I", data, offset)
    canvas_w = fw or fallback_w
    canvas_h = fh or fallback_h
    indexes = bytearray(canvas_w * canvas_h)
    base = offset + 32

    def put(x: int, y: int, value: int) -> None:
        px = left + x
        py = top + y
        if 0 <= px < canvas_w and 0 <= py < canvas_h:
            indexes[py * canvas_w + px] = value

    if fmt in (0, 3):
        raw = data[base : base + width * height]
        for y in range(height):
            row = raw[y * width : (y + 1) * width]
            for x, value in enumerate(row):
                put(x, y, value)
    elif fmt in (1, 2):
        if height:
            pack = "<" + ("I" if fmt == 1 else "H") * height
            line_offsets = struct.unpack_from(pack, data, base)
            for y, line_offset in enumerate(line_offsets):
                cursor = base + line_offset
                x = 0
                while x < width:
                    code = data[cursor]
                    cursor += 1
                    # The count byte stores length - 1.
                    length = data[cursor] + 1
                    cursor += 1
                    if code == 0xFF:
                        for _ in range(length):
                            put(x, y, data[cursor])
                            cursor += 1
                            x += 1
                    else:
                        x += length
    else:
        raise SystemExit(f"Unsupported DEF frame format {fmt}")

    image = Image.new("RGBA", (canvas_w, canvas_h))
    image.putdata([palette[value] for value in indexes])
    return image


def decode_h3_pcx(data: bytes, transparent_key: bool = False) -> Image.Image:
    size, width, height = struct.unpack_from("<III", data, 0)
    pixels = data[12 : 12 + width * height]
    if size != width * height or len(pixels) != width * height:
        raise SystemExit(f"Not an 8-bit H3 PCX ({size} {width}x{height}, file {len(data)})")
    palette = data[12 + width * height : 12 + width * height + 768]
    if len(palette) < 768:
        raise SystemExit("H3 PCX is missing its palette")
    image = Image.new("RGBA", (width, height))
    colors = []
    for index in pixels:
        red, green, blue = palette[index * 3 : index * 3 + 3]
        alpha = 0 if transparent_key and index == 0 else 255
        colors.append((red, green, blue, alpha))
    image.putdata(colors)
    return image


def parse_font(data: bytes) -> tuple[int, list[tuple[int, int, int, bytes]]]:
    """Heroes III .fnt, as read by VCMI CBitmapFont::loadFont.

    Height is byte 5. At offset 32, 256 records of left/width/right (uint32),
    then 256 pixel-data offsets, then the bitmaps. Index 255 is the ink.
    """
    height = data[5]
    symbols = 256
    base = 32
    offset_index = base + symbols * 12
    data_index = offset_index + symbols * 4
    glyphs: list[tuple[int, int, int, bytes]] = []
    for index in range(symbols):
        left, width, right = struct.unpack_from("<iii", data, base + index * 12)
        pixel_offset = struct.unpack_from("<I", data, offset_index + index * 4)[0]
        count = height * width
        start = data_index + pixel_offset
        blob = data[start : start + count]
        if width and len(blob) != count:
            raise SystemExit(f"Glyph {index} wanted {count} pixels, got {len(blob)}")
        glyphs.append((left, width, right, blob))
    return height, glyphs


def font_palette(data: bytes) -> list[tuple[int, int, int]]:
    # RIFF PAL: version/count at the start of the data chunk, then 256 BGRA entries.
    if data[:4] != b"RIFF":
        raise SystemExit("font.pal is not a RIFF palette")
    colors = []
    entries = data[24 : 24 + 256 * 4]
    for index in range(256):
        red, green, blue, _flags = entries[index * 4 : index * 4 + 4]
        colors.append((red, green, blue))
    return colors


def render_font_sheet(
    height: int,
    glyphs: list[tuple[int, int, int, bytes]],
    palette: list[tuple[int, int, int]],
) -> Image.Image:
    sample = list(range(32, 127))
    gap = 2
    width = sum(sum(glyphs[code][:3]) + gap for code in sample) + 8
    image = Image.new("RGBA", (max(width, 8), height + 8), (40, 24, 16, 255))
    x = 4
    for code in sample:
        left, glyph_w, right, blob = glyphs[code]
        x += max(left, 0)
        if glyph_w and blob:
            for y in range(height):
                for gx in range(glyph_w):
                    index = blob[y * glyph_w + gx]
                    if index == 0:
                        continue
                    image.putpixel((x + gx, 4 + y), (*palette[index], 255))
        x += glyph_w + right + gap
    return image


def ink_ascent(height: int, glyphs: list[tuple[int, int, int, bytes]]) -> int:
    _left, width, _right, blob = glyphs[ord("L")]
    last = 0
    if width and blob:
        for y in range(height):
            if any(blob[y * width + x] == 255 for x in range(width)):
                last = y
    return last + 1


def blank_button(image: Image.Image) -> Image.Image:
    """iOKAY bezel and wood, with the check mark filled from nearby wood."""
    image = image.convert("RGBA").copy()
    pixels = image.load()
    width, height = image.size
    sample = [pixels[x, y] for y in range(4, 7) for x in range(6, 18)]
    inset = 3
    for y in range(inset, height - inset):
        for x in range(inset, width - inset):
            pixels[x, y] = sample[(y + x) % len(sample)]
    return image


def build_webfont(height: int, glyphs: list[tuple[int, int, int, bytes]], dest: Path) -> None:
    """Vectorise ink pixels (palette index 255) into a TTF and WOFF.

    Other indexes are the baked shadow. CSS text-shadow draws it, so the
    face can take the UI color.
    """
    codes = list(range(32, 127))
    aliases = {
        0x2013: ord("-"),
        0x2014: ord("-"),
        0x2212: ord("-"),
        0x2018: ord("'"),
        0x2019: ord("'"),
        0x201C: ord('"'),
        0x201D: ord('"'),
    }
    glyph_order = [".notdef"] + [f"g{code}" for code in codes]
    cmap = {code: f"g{code}" for code in codes}
    for alias, source in aliases.items():
        cmap[alias] = f"g{source}"
    ascent = ink_ascent(height, glyphs)
    descent = max(0, height - ascent)
    builder = FontBuilder(height, isTTF=True)
    builder.setupGlyphOrder(glyph_order)
    builder.setupCharacterMap(cmap)

    glyphs_out = {}
    metrics = {}
    pen = TTGlyphPen(None)
    glyphs_out[".notdef"] = pen.glyph()
    metrics[".notdef"] = (height // 2, height // 2)

    for code in codes:
        left, width, right, blob = glyphs[code]
        advance = max(left + width + right, 1)
        pen = TTGlyphPen(None)
        if width and blob:
            for y in range(height):
                for x in range(width):
                    if blob[y * width + x] != 255:
                        continue
                    bottom = ascent - 1 - y
                    gx = left + x
                    pen.moveTo((gx, bottom))
                    pen.lineTo((gx + 1, bottom))
                    pen.lineTo((gx + 1, bottom + 1))
                    pen.lineTo((gx, bottom + 1))
                    pen.closePath()
        glyphs_out[f"g{code}"] = pen.glyph()
        metrics[f"g{code}"] = (advance, 0)

    builder.setupGlyf(glyphs_out)
    builder.setupHorizontalMetrics(metrics)
    builder.setupHorizontalHeader(ascent=ascent, descent=-descent)
    builder.setupOS2(
        sTypoAscender=ascent,
        sTypoDescender=-descent,
        usWinAscent=ascent,
        usWinDescent=descent,
        sxHeight=ascent,
    )
    builder.setupNameTable(
        {
            "familyName": dest.stem,
            "styleName": "Regular",
            "uniqueFontIdentifier": f"homm3:{dest.stem}",
            "fullName": dest.stem,
            "psName": dest.stem,
            "version": "1.0",
        }
    )
    builder.setupPost()
    font = builder.font
    font["head"].unitsPerEm = height
    dest.parent.mkdir(parents=True, exist_ok=True)
    font.save(dest.with_suffix(".ttf"))
    font.flavor = "woff"
    font.save(dest.with_suffix(".woff"))


def contact_sheet(frames: list[Image.Image], columns: int, cell: tuple[int, int]) -> Image.Image:
    rows = (len(frames) + columns - 1) // columns
    cell_w, cell_h = cell
    sheet = Image.new("RGBA", (columns * cell_w, rows * (cell_h + 12)), (20, 16, 12, 255))
    for index, frame in enumerate(frames):
        x = (index % columns) * cell_w
        y = (index // columns) * (cell_h + 12)
        fitted = frame.copy()
        fitted.thumbnail((cell_w, cell_h))
        sheet.alpha_composite(fitted, (x, y + 12))
    return sheet


def main() -> None:
    PREVIEW.mkdir(parents=True, exist_ok=True)
    PUBLIC_SPELLS.mkdir(parents=True, exist_ok=True)
    PUBLIC_UI.mkdir(parents=True, exist_ok=True)
    sprite = lod_table(SPRITE_LOD)
    bitmap = lod_table(BITMAP_LOD)

    kind, spell_frames = decode_def(lod_file(SPRITE_LOD, sprite, "spells.def"))
    print(f"spells.def type {kind} frames {len(spell_frames)}")
    for index, (name, image) in enumerate(spell_frames):
        print(f"  {index:3} {name!r} {image.size}")
    contact_sheet([image for _name, image in spell_frames], 10, (78, 65)).save(PREVIEW / "spells-sheet.png")
    for index, file_id in SPELL_FRAMES.items():
        _name, image = spell_frames[index]
        image.save(PUBLIC_SPELLS / f"{file_id}.png")
        print(f"public/spells/{file_id}.png ← spells.def frame {index} ({_name})")

    _kind, tab_frames = decode_def(lod_file(SPRITE_LOD, sprite, "SPELTAB.def"))
    tab_ids = ["air", "fire", "water", "earth", "any"]
    print(f"SPELTAB.def frames {len(tab_frames)}")
    for index, (name, image) in enumerate(tab_frames):
        file_id = tab_ids[index]
        image.save(PUBLIC_UI / f"speltab-{file_id}.png")
        print(f"  public/ui/speltab-{file_id}.png ← SPELTAB.def {name!r} {image.size}")

    _kind, okay_frames = decode_def(lod_file(SPRITE_LOD, sprite, "iOKAY.def"))
    for index, label in ((0, "n"), (1, "s")):
        face = blank_button(okay_frames[index][1])
        face.save(PUBLIC_UI / f"button-{label}.png")
        print(f"public/ui/button-{label}.png ← iOKAY.def {okay_frames[index][0]!r} bezel")

    book = decode_h3_pcx(lod_file(BITMAP_LOD, bitmap, "SpelBack.pcx"))
    book.save(PUBLIC_UI / "spelback.png")
    book.save(PREVIEW / "spelback.png")
    print(f"public/ui/spelback.png ← SpelBack.pcx {book.size}")

    for name, transparent in (
        ("SpelTrnL.pcx", True),
        ("SpelTrnR.pcx", True),
    ):
        image = decode_h3_pcx(lod_file(BITMAP_LOD, bitmap, name), transparent_key=transparent)
        out = PUBLIC_UI / f"{Path(name).stem.lower()}.png"
        image.save(out)
        image.save(PREVIEW / out.name)
        print(f"{out.relative_to(ROOT)} ← {name} {image.size}")

    # Bitmap fonts are built by scripts/extract-homm-fonts.py into public/fonts/homm/.


if __name__ == "__main__":
    main()
