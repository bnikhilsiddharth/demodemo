"""Dev helper: python scripts/_zoom.py <file> <x0> <y0> <x1> <y1>  (normalised)"""
import sys, pathlib
from PIL import Image

f = pathlib.Path(sys.argv[1])
x0, y0, x1, y1 = (float(v) for v in sys.argv[2:6])
im = Image.open(f).convert("RGBA")
w, h = im.size
c = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
c = c.resize((c.width * 3, c.height * 3), Image.NEAREST)
bg = Image.new("RGBA", c.size, (255, 0, 255, 255))   # magenta = transparent
out = pathlib.Path("scripts/_check/zoom.png")
Image.alpha_composite(bg, c).save(out)
print("wrote", out, c.size)
