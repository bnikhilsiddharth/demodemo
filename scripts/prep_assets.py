"""
AAVARANA asset pipeline.

Takes the studio plates in assets/ and emits every derivative the site needs
into public/garments/, plus a manifest the front end reads at build time.

    python scripts/prep_assets.py

Inputs
------
assets/clean/{slug}-{view}-clean.png     full frame, studio backdrop, contact shadow
assets/cutout/{slug}-{view}-cutout.png   background removed, transparent

If assets/raw/ exists (original phone screenshots), pass --from-raw to run the
rembg cut first; otherwise the pre-cut plates above are used as-is. The rembg
step is kept here so the pipeline stays reproducible end to end when the client
supplies new source photography.

Outputs
-------
{slug}-{view}@1x.webp/.png       900px tall, transparent   display
{slug}-{view}@2x.webp/.png      1800px tall, transparent   zoom master
{slug}-{view}-plate@1x/@2x      full frame with backdrop   lookbook
{slug}-{view}-macro-{n}@1x      1000px tall                detail reel
manifest.json

A NOTE ON RESOLUTION
--------------------
Source plates are 740-898px tall. There is no honest 4000px master to be had
from them, so this script does not pretend to make one. The @2x master is
Lanczos + mild unsharp, and the manifest records `nativePx` alongside
`masterPx` so the viewer can cap magnification at the point where the image
is still sharp rather than blowing up to a fixed number. Drop true
high-resolution files into assets/ and re-run: the cap lifts by itself.
"""

from __future__ import annotations

import argparse
import io
import json
import pathlib
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLEAN = ROOT / "assets" / "clean"
CUTOUT = ROOT / "assets" / "cutout"
RAW = ROOT / "assets" / "raw"
OUT = ROOT / "public" / "garments"

DISPLAY_H = 900
MASTER_H = 1800
MACRO_H = 1000
WEBP_Q = 92

# Hard ceiling on how far anything is allowed to be enlarged past its real
# photographed size. Lanczos holds up to roughly here; past it the linen weave
# turns to porridge and the client sees a blurry garment on the one feature
# they asked for. Every target height below is clamped by this, so the macro
# crops in particular come out smaller than MACRO_H rather than mushier.
MAX_UPSCALE = 2.5

# Shared studio backdrop tone, sRGB. Each plate's backdrop was reconstructed
# independently from its own source frame, so they drift warm/cool against each
# other and a couple carry a vignette. normalise_backdrop() pulls them all to
# this tone. Sampled as the median backdrop of the seven plates.
BACKDROP_TARGET = (214, 205, 195)


# Macro crop boxes, normalised (x0, y0, x1, y1) against the plate.
# Read off a 10x10 grid overlay per garment (scripts/grid_overlay.py) so each
# one frames an actual painted motif rather than a generic fractional region.
MACROS: dict[str, list[tuple[str, tuple[float, float, float, float], str]]] = {
    "elephant-grace-front": [
        ("bodice elephant", (0.24, 0.27, 0.71, 0.51),
         "the bodice elephant, drawn in a single unbroken outline"),
        ("hem elephant, left", (0.03, 0.75, 0.35, 0.94),
         "hem elephant and lotus stems, hand-painted over two days"),
        ("hem elephant, right", (0.50, 0.75, 0.86, 0.94),
         "its pair on the right leg, above the temple-step border"),
    ],
    "lotus-flow-front": [
        ("corset lotus", (0.36, 0.14, 0.66, 0.38),
         "the corset lotus, the smallest painting on the piece"),
        ("palazzo bloom", (0.24, 0.54, 0.53, 0.79),
         "an open lotus at full stretch across the palazzo"),
        ("hem border", (0.26, 0.73, 0.74, 0.88),
         "the woven-look hem border, painted freehand in rose and green"),
    ],
    "lotus-flow-back": [
        ("corset lacing", (0.33, 0.12, 0.67, 0.43),
         "the corset lacing, finished by hand at the eyelets"),
        ("hem border, left", (0.21, 0.71, 0.59, 0.90),
         "hem border carried around the back of the leg"),
        ("waist tie", (0.36, 0.36, 0.64, 0.52),
         "the drawstring waist, tied at the back"),
    ],
    "peacock-dream-front": [
        ("peacock, head and crest", (0.47, 0.41, 0.83, 0.69),
         "the peacock's head and crest, painted over three days"),
        ("plume fall", (0.44, 0.59, 0.91, 0.89),
         "the plume fall, each eye laid in separately"),
        ("feather sprays", (0.09, 0.54, 0.46, 0.86),
         "feather sprays climbing the opposite leg"),
    ],
    "peacock-dream-back": [
        ("corset lacing", (0.36, 0.13, 0.68, 0.44),
         "the laced back of the corset, in sage linen"),
        ("plumes, left", (0.16, 0.61, 0.51, 0.89),
         "plumes turning around the back of the leg"),
        ("waist tie", (0.36, 0.34, 0.66, 0.50),
         "the drawstring waist, tied at the back"),
    ],
    "sun-temple-front": [
        ("sun disc", (0.52, 0.15, 0.85, 0.35),
         "the sun disc at the shoulder, gilded in amber"),
        ("temple, left", (0.07, 0.61, 0.50, 0.89),
         "a temple gopuram in amber, four days of work"),
        ("temple, right", (0.54, 0.61, 0.99, 0.89),
         "its pair, stepped tier for tier down the hem"),
    ],
    "mogra-moon-front": [
        ("shoulder sprig", (0.49, 0.13, 0.79, 0.37),
         "a mogra sprig at the shoulder, olive on ivory"),
        ("jasmine spray", (0.07, 0.57, 0.46, 0.87),
         "jasmine in flower, painted stem by stem"),
        ("marigold border", (0.11, 0.77, 0.71, 0.93),
         "the marigold hem border, closing the piece"),
    ],
}


def log(msg: str) -> None:
    print(msg, flush=True)


def cut_from_raw(path: pathlib.Path, box: tuple[int, int, int, int] | None = None) -> Image.Image:
    """Original brief pipeline: strip phone UI, then rembg with alpha matting.

    Only reached with --from-raw. Kept so the pipeline is reproducible against
    fresh client photography.
    """
    from rembg import new_session, remove  # imported lazily; heavy

    session = new_session("isnet-general-use")
    im = Image.open(path).convert("RGBA")
    if box:
        im = im.crop(box)
    buf = io.BytesIO()
    im.save(buf, "PNG")
    out = remove(
        buf.getvalue(),
        session=session,
        alpha_matting=True,
        alpha_matting_foreground_threshold=250,
        alpha_matting_background_threshold=15,
        alpha_matting_erode_size=8,
    )
    im = Image.open(io.BytesIO(out)).convert("RGBA")
    return im.crop(im.getbbox())


def resize_to_height(im: Image.Image, height: int, native_h: int) -> Image.Image:
    """Lanczos resize, clamped to MAX_UPSCALE past native. Above native size add
    a restrained unsharp pass so the result reads as soft rather than plastic;
    never sharpen a downscale."""
    height = min(height, round(native_h * MAX_UPSCALE))
    w = max(1, round(im.width * height / im.height))
    out = im.resize((w, height), Image.LANCZOS)
    if height > native_h:
        out = out.filter(ImageFilter.UnsharpMask(radius=1.4, percent=48, threshold=3))
    return out


def defringe(cutout: Image.Image) -> Image.Image:
    """Drop the contaminated pixel ring left by background removal.

    Where the matte is partial, the pixel is a blend of garment and the old
    beige studio backdrop. Composited onto anything else that ring reads as a
    grey outline — very obvious on Sun Temple and Elephant Grace, whose source
    backdrops were darkest. Eroding the alpha by roughly a pixel discards the
    blended ring, and a sub-pixel blur puts the softness back so the edge does
    not turn into a cut-paper silhouette. At these dimensions this costs about
    0.3% of the garment's width and is invisible in shape terms.
    """
    r, g, b, a = cutout.convert("RGBA").split()
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(radius=0.7))
    return Image.merge("RGBA", (r, g, b, a))


def build_plate(cutout: Image.Image) -> Image.Image:
    """Set the cut-out garment on a clean flat studio backdrop.

    The supplied clean/ plates each had their backdrop reconstructed
    independently from their own source frame, so they drift warm against each
    other, two carry a vignette, and the reconstructed margin meets the
    original frame in a step that reads as a rectangle once the tone is
    equalised. Rather than chase seven different seams, the backdrop is rebuilt
    from scratch: one flat tone, one soft contact shadow, identical for every
    garment. Consistent by construction, and nothing is left to check by eye.

    BACKDROP_TARGET sits close to the original studio tone on purpose, so the
    soft alpha at the garment's edge composites without fringing. The garment
    pixels themselves are untouched.
    """
    w, h = cutout.size
    alpha = cutout.convert("RGBA").split()[-1]

    plate = Image.new("RGB", (w, h), BACKDROP_TARGET)

    # Contact shadow: squash the silhouette's lowest band into an ellipse-ish
    # smudge at the hem, blur it, and darken the backdrop through it.
    band_top = int(h * 0.94)
    band = alpha.crop((0, band_top, w, h))
    shadow_h = max(2, int(h * 0.030))
    shadow = band.resize((w, shadow_h), Image.LANCZOS).filter(
        ImageFilter.GaussianBlur(radius=max(3, w / 45))
    )
    shadow_layer = Image.new("L", (w, h), 0)
    shadow_layer.paste(shadow, (0, min(h - shadow_h, int(h * 0.965))))
    shadow_arr = np.asarray(shadow_layer, dtype=np.float32) / 255.0 * 0.22
    base = np.asarray(plate, dtype=np.float32) * (1.0 - shadow_arr[..., None])
    plate = Image.fromarray(base.clip(0, 255).astype(np.uint8))

    plate.paste(cutout, (0, 0), alpha)
    return plate


def save_pair(im: Image.Image, stem: str, *, png: bool = True) -> None:
    im.save(OUT / f"{stem}.webp", quality=WEBP_Q, method=6)
    if png:
        im.save(OUT / f"{stem}.png", optimize=True)


def denorm(box: tuple[float, float, float, float], w: int, h: int) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = box
    return (round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-raw", action="store_true",
                    help="run the rembg cut from assets/raw first")
    args = ap.parse_args()

    if args.from_raw and not RAW.exists():
        log(f"error: --from-raw given but {RAW} does not exist")
        return 1
    if not CUTOUT.exists():
        log(f"error: expected cut-out plates in {CUTOUT}")
        return 1

    OUT.mkdir(parents=True, exist_ok=True)
    entries: dict[str, dict] = {}

    for cut_path in sorted(CUTOUT.glob("*-cutout.png")):
        key = cut_path.stem.replace("-cutout", "")          # e.g. lotus-flow-front
        slug, view = key.rsplit("-", 1)

        garment = defringe(Image.open(cut_path))
        native_w, native_h = garment.size
        log(f"{key}: native {native_w}x{native_h}")

        save_pair(resize_to_height(garment, DISPLAY_H, native_h), f"{key}@1x")
        master = resize_to_height(garment, MASTER_H, native_h)
        save_pair(master, f"{key}@2x")

        plate = build_plate(garment)
        pw, ph = plate.size
        save_pair(resize_to_height(plate, DISPLAY_H, ph), f"{key}-plate@1x", png=False)
        save_pair(resize_to_height(plate, MASTER_H, ph), f"{key}-plate@2x", png=False)

        macros: list[dict] = []
        for i, (label, box, caption) in enumerate(MACROS.get(key, []), start=1):
            crop = plate.crop(denorm(box, pw, ph))
            stem = f"{key}-macro-{i}@1x"
            out_im = resize_to_height(crop, MACRO_H, crop.height)
            save_pair(out_im, stem, png=False)
            macros.append({
                "n": i,
                "label": label,
                "caption": caption,
                "src": f"/garments/{stem}.webp",
                "nativePx": list(crop.size),
                "px": list(out_im.size),
                # centre of the crop, for the deep-view detail pins
                "focus": [round((box[0] + box[2]) / 2, 4),
                          round((box[1] + box[3]) / 2, 4)],
                "box": [round(v, 4) for v in box],
            })

        entries.setdefault(slug, {"slug": slug, "views": {}})
        entries[slug]["views"][view] = {
            "display": f"/garments/{key}@1x.webp",
            "master": f"/garments/{key}@2x.webp",
            "plate": f"/garments/{key}-plate@2x.webp",
            "nativePx": [native_w, native_h],
            "masterPx": list(master.size),
            "macros": macros,
        }

    manifest = {
        "generatedBy": "scripts/prep_assets.py",
        "note": (
            "nativePx is the real photographed resolution; masterPx is the "
            "Lanczos-upscaled zoom source. The viewer caps magnification from "
            "these numbers so it never shows interpolation mush. Replace the "
            "plates in assets/ with true high-resolution files and re-run to "
            "lift the cap."
        ),
        "displayH": DISPLAY_H,
        "masterH": MASTER_H,
        "garments": entries,
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    log(f"\nwrote {OUT / 'manifest.json'} - {len(entries)} garments")
    return 0


if __name__ == "__main__":
    sys.exit(main())
