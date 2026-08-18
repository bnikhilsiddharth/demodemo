"""Dev helper: contact sheets for eyeballing pipeline output.

    python scripts/contact_sheet.py macros   3 macro crops per view, one row each
    python scripts/contact_sheet.py plates   all clean plates side by side,
                                             for the backdrop tone check
Not part of the build.
"""

import json
import pathlib
import sys

from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "garments"
DEST = ROOT / "scripts" / "_check"
DEST.mkdir(parents=True, exist_ok=True)

manifest = json.loads((OUT / "manifest.json").read_text(encoding="utf-8"))


def label(d: ImageDraw.ImageDraw, xy, text, fill=(255, 255, 255)):
    x, y = xy
    d.rectangle([x, y, x + 7 * len(text) + 8, y + 16], fill=(30, 26, 22))
    d.text((x + 4, y + 3), text, fill=fill)


def macros() -> None:
    """One sheet per view. Kept separate rather than one tall strip so each
    sheet is actually legible when opened."""
    for slug, g in manifest["garments"].items():
        for view, v in g["views"].items():
            ms = v["macros"]
            if not ms:
                continue

            cell, pad = 380, 10
            sheet = Image.new("RGB", (pad + 3 * (cell + pad), cell + 32 + pad),
                              (246, 239, 228))
            d = ImageDraw.Draw(sheet)
            label(d, (pad, 4), f"{slug} / {view}", (207, 164, 107))

            for i, m in enumerate(ms):
                im = Image.open(ROOT / "public" / m["src"].lstrip("/")).convert("RGB")
                im.thumbnail((cell, cell), Image.LANCZOS)
                x = pad + i * (cell + pad)
                sheet.paste(im, (x, 28))
                label(d, (x + 2, 30), f'{m["n"]} {m["label"]}')

            p = DEST / f"macros-{slug}-{view}.png"
            sheet.save(p)
            print("wrote", p)


def plates() -> None:
    files = sorted(OUT.glob("*-plate@1x.webp"))
    cell = 320
    sheet = Image.new("RGB", (len(files) * cell, cell + 24), (246, 239, 228))
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGB")
        im.thumbnail((cell, cell), Image.LANCZOS)
        sheet.paste(im, (i * cell + (cell - im.width) // 2, 22))
        label(d, (i * cell + 2, 2), f.stem.replace("-plate@1x", ""))
    p = DEST / "plates.png"
    sheet.save(p)
    print("wrote", p)


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "macros"
    {"macros": macros, "plates": plates}[which]()
