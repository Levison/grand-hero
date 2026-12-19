"""Build web fonts from this machine's Heroes III bitmap faces.

Reads bigfont.fnt, MedFont.fnt, smalfont.fnt, and verd10b.fnt out of
H3bitmap.lod and writes COLR TrueType fonts to public/fonts/homm/.
Those .ttf files are local extracts; .gitignore keeps them out of git.

    uv run --with fonttools python scripts/extract-homm-fonts.py

Glyph bytes, matching the VCMI bitmap-font loader: 0 transparent,
1 the black shadow, 255 the text color (painted with the CSS color).
"""

from __future__ import annotations

import struct
import sys
import zlib
from pathlib import Path

from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_LOD = Path(r"C:\GOG Games\HoMM 3 Complete\Data\H3bitmap.lod")
OUT_DIR = ROOT / "public" / "fonts" / "homm"

# One font unit per bitmap pixel would blur. 64 units per pixel keeps
# the CSS font-size (the bitmap height) on an integer pixel grid.
SCALE = 64

FONTS = (
    ("bigfont.fnt", "bigfont.ttf", "HoMM Big", "HoMMBig", 25),
    ("MedFont.fnt", "medfont.ttf", "HoMM Med", "HoMMMed", 20),
    ("smalfont.fnt", "smalfont.ttf", "HoMM Small", "HoMMSmall", 16),
    ("verd10b.fnt", "verd10b.ttf", "HoMM Verd", "HoMMVerd", 18),
)

SAMPLES = (
    "Bupah",
    "Knowledge",
    "Attack",
    "Earth Magic",
    "Disguise",
    "29,200",
    "80/80",
    "Level 14 Knight",
    "20",
)


def load_lod(path: Path) -> dict[str, bytes]:
    data = path.read_bytes()
    magic, _version, count = struct.unpack_from("<4sII", data, 0)
    if magic != b"LOD\x00":
        raise SystemExit(f"{path} is not a Heroes III LOD archive")
    entries: dict[str, bytes] = {}
    cursor = 92
    for _ in range(count):
        name_raw, offset, size, _typ, csize = struct.unpack_from("<16sIIII", data, cursor)
        cursor += 32
        name = name_raw.split(b"\x00", 1)[0].decode("latin1")
        if csize:
            raw = zlib.decompress(data[offset : offset + csize])
        else:
            raw = data[offset : offset + size]
        if len(raw) != size:
            raise SystemExit(f"{name}: decompressed {len(raw)} bytes, archive says {size}")
        entries[name] = raw
    return entries


def parse_fnt(raw: bytes) -> tuple[int, list[tuple[int, int, int, bytes]]]:
    """Return height and 256 glyphs of (left, advance, right, pixels)."""
    height = raw[5]
    count = 256
    base = 32
    offset_index = base + count * 12
    data_index = offset_index + count * 4
    glyphs: list[tuple[int, int, int, bytes]] = []
    for index in range(count):
        # Bearings are signed. 'f' and 'j' store a negative right or left as uint32.
        left, width, right = struct.unpack_from("<iii", raw, base + index * 12)
        pixel_offset = struct.unpack_from("<I", raw, offset_index + index * 4)[0]
        advance = left + width + right
        if width < 0:
            width = 0
        needed = height * width
        start = data_index + pixel_offset
        pixels = raw[start : start + needed]
        if len(pixels) != needed:
            raise SystemExit(f"glyph {index} asked for {needed} pixels, got {len(pixels)}")
        glyphs.append((left, advance, right, pixels if width else b""))
    return height, glyphs


def rects_for(pixels: bytes, width: int, height: int, left: int, ink: int) -> list[tuple[int, int, int, int]]:
    """Horizontal runs of one ink value, in y-up font units."""
    rects: list[tuple[int, int, int, int]] = []
    if width == 0:
        return rects
    for row in range(height):
        column = 0
        line = row * width
        while column < width:
            if pixels[line + column] != ink:
                column += 1
                continue
            start = column
            column += 1
            while column < width and pixels[line + column] == ink:
                column += 1
            x = (left + start) * SCALE
            y = (height - row - 1) * SCALE
            # One unit of overlap hides antialiased cracks between pixel squares.
            rects.append((x, y, (column - start) * SCALE + 1, SCALE + 1))
    return rects


def draw(rects: list[tuple[int, int, int, int]]):
    pen = TTGlyphPen(None)
    for x, y, w, h in rects:
        pen.moveTo((x, y))
        pen.lineTo((x, y + h))
        pen.lineTo((x + w, y + h))
        pen.lineTo((x + w, y))
        pen.closePath()
    glyph = pen.glyph()
    xmin = min((rect[0] for rect in rects), default=0)
    return glyph, xmin


def build_font(raw: bytes, family: str, ps_name: str, expected_height: int, dest: Path) -> None:
    height, glyphs = parse_fnt(raw)
    if height != expected_height:
        raise SystemExit(f"{family}: height {height}, expected {expected_height}")
    upem = height * SCALE
    order = [".notdef"]
    glyf = {}
    metrics: dict[str, tuple[int, int]] = {}
    cmap: dict[int, str] = {}
    layers: dict[str, list[tuple[str, int]]] = {}
    seen: dict[str, int] = {}

    empty, _ = draw([])
    glyf[".notdef"] = empty
    metrics[".notdef"] = (upem // 2, 0)

    for index in range(0x20, 0x100):
        try:
            character = bytes([index]).decode("cp1252")
        except UnicodeDecodeError:
            character = chr(index)
        codepoint = ord(character)
        if codepoint in seen:
            continue
        left, advance, _right, pixels = glyphs[index]
        width = len(pixels) // height if height else 0
        fill = rects_for(pixels, width, height, left, 255)
        shadow = rects_for(pixels, width, height, left, 1)
        if advance == 0 and not fill and not shadow:
            continue
        name = f"uni{codepoint:04X}"
        seen[character] = advance
        order.append(name)
        fill_glyph, fill_xmin = draw(fill)
        glyf[name] = fill_glyph
        metrics[name] = (advance * SCALE, fill_xmin)
        cmap[codepoint] = name
        if fill or shadow:
            paint: list[tuple[str, int]] = []
            if shadow:
                shadow_name = f"{name}.shadow"
                shadow_glyph, shadow_xmin = draw(shadow)
                order.append(shadow_name)
                glyf[shadow_name] = shadow_glyph
                metrics[shadow_name] = (advance * SCALE, shadow_xmin)
                paint.append((shadow_name, 0))
            if fill:
                fill_name = f"{name}.fill"
                order.append(fill_name)
                glyf[fill_name] = fill_glyph
                metrics[fill_name] = (advance * SCALE, fill_xmin)
                # 0xFFFF paints with the CSS color. The base glyph carries the
                # same fill so the letters still show if a browser skips COLR.
                paint.append((fill_name, 0xFFFF))
            layers[name] = paint

    fb = FontBuilder(upem, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyf)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=upem, descent=0, lineGap=0)
    fb.setupOS2(
        sTypoAscender=upem,
        sTypoDescender=0,
        sTypoLineGap=0,
        usWinAscent=upem,
        usWinDescent=0,
        sxHeight=upem // 2,
        sCapHeight=upem * 2 // 3,
        usWeightClass=400,
        fsSelection=0x40 | 0x80,
        version=4,
    )
    fb.setupPost()
    fb.setupNameTable(
        {
            "familyName": family,
            "styleName": "Regular",
            "uniqueFontIdentifier": f"{family} Regular",
            "fullName": f"{family} Regular",
            "psName": f"{ps_name}-Regular",
            "version": "Version 1.000",
        }
    )
    font = fb.font
    glyph_map = {glyph_name: glyph_id for glyph_id, glyph_name in enumerate(font.getGlyphOrder())}
    font["COLR"] = buildCOLR(layers, glyphMap=glyph_map)
    font["CPAL"] = buildCPAL([[(0, 0, 0, 1)]])
    dest.parent.mkdir(parents=True, exist_ok=True)
    font.save(dest)

    def text_width(sample: str) -> int:
        return sum(seen.get(char, 0) for char in sample)

    printable = ", ".join(f"{sample}={text_width(sample)}px" for sample in SAMPLES)
    print(f"{dest.name}: {height}px em, {len(cmap)} glyphs, {dest.stat().st_size} bytes")
    print(f"  {printable}")


def main() -> None:
    lod_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_LOD
    if not lod_path.is_file():
        raise SystemExit(f"LOD not found: {lod_path}")
    entries = load_lod(lod_path)
    for entry_name, filename, family, ps_name, height in FONTS:
        if entry_name not in entries:
            raise SystemExit(f"{lod_path} has no {entry_name}")
        build_font(entries[entry_name], family, ps_name, height, OUT_DIR / filename)


if __name__ == "__main__":
    main()
