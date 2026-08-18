"""
Generate a tileable linen normal map for the cloth shader.

    python scripts/make_linen_normal.py

Written rather than sourced so the texture is reproducible, seamless by
construction, and carries no licence questions. Linen is a plain weave: warp
and weft alternate over and under in a checkerboard, the threads are slightly
irregular in width, and the yarn is slubby — occasional thick spots. All three
are modelled below, because a perfectly regular weave reads as woven plastic.

Output: public/textures/linen-normal.png (tangent-space, OpenGL +Y convention)
"""

import pathlib

import numpy as np
from PIL import Image

SIZE = 512
#: Threads per tile. SIZE must divide evenly by this for the tile to be seamless.
THREADS = 32
STRENGTH = 2.4

OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "textures"


def thread_profile(t: np.ndarray) -> np.ndarray:
    """Rounded cross-section of a single thread, t in [0, 1) across its width."""
    return np.sin(np.pi * t) ** 0.8


def main() -> None:
    period = SIZE // THREADS
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float64)

    # Position within the current thread, and which thread we are on.
    fx, ix = np.modf(x / period)
    fy, iy = np.modf(y / period)

    warp = thread_profile(fx)
    weft = thread_profile(fy)

    # Plain weave: on alternating cells the warp passes over the weft.
    over = ((ix + iy) % 2) == 0
    height = np.where(over, warp * 1.0 + weft * 0.35, weft * 1.0 + warp * 0.35)

    # Slub: low-frequency thickness variation along each thread. Uses integer
    # thread indices so it stays continuous across the tile seam.
    rng = np.random.default_rng(7)
    warp_slub = rng.normal(0, 1, THREADS)[ix.astype(int) % THREADS]
    weft_slub = rng.normal(0, 1, THREADS)[iy.astype(int) % THREADS]
    height += 0.10 * warp_slub + 0.10 * weft_slub

    # Fine tooth on the fibres themselves.
    height += 0.03 * rng.normal(0, 1, (SIZE, SIZE))

    height -= height.min()
    height /= height.max()

    # Normals from the height field. np.roll keeps the derivative wrapping, so
    # the tile matches itself on all four edges.
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * STRENGTH
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * STRENGTH

    nx, ny, nz = -dx, -dy, np.ones_like(height)
    length = np.sqrt(nx**2 + ny**2 + nz**2)
    nx, ny, nz = nx / length, ny / length, nz / length

    rgb = np.stack(
        [(nx * 0.5 + 0.5), (ny * 0.5 + 0.5), (nz * 0.5 + 0.5)], axis=-1
    )
    image = Image.fromarray((rgb * 255).clip(0, 255).astype(np.uint8), "RGB")

    OUT.mkdir(parents=True, exist_ok=True)
    image.save(OUT / "linen-normal.png", optimize=True)
    print(f"wrote {OUT / 'linen-normal.png'} ({SIZE}x{SIZE}, {THREADS} threads)")


if __name__ == "__main__":
    main()
