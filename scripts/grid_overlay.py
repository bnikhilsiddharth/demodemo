"""Dev helper: render a labelled 10x10 grid over each clean plate so macro crop
boxes can be read off by eye instead of guessed. Not part of the build."""

import pathlib
from PIL import Image, ImageDraw

SRC = pathlib.Path("assets/clean")
OUT = pathlib.Path("scripts/_grid")
OUT.mkdir(parents=True, exist_ok=True)

for path in sorted(SRC.glob("*.png")):
    im = Image.open(path).convert("RGB")
    scale = 900 / im.height
    im = im.resize((round(im.width * scale), 900), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    w, h = im.size

    for i in range(1, 10):
        x, y = w * i / 10, h * i / 10
        d.line([(x, 0), (x, h)], fill=(255, 0, 0), width=1)
        d.line([(0, y), (w, y)], fill=(255, 0, 0), width=1)
        d.text((x + 2, 2), f".{i}", fill=(255, 0, 0))
        d.text((2, y + 2), f".{i}", fill=(0, 0, 255))

    im.save(OUT / f"{path.stem}-grid.png")
    print("wrote", path.stem)
