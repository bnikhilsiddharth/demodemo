import * as THREE from "three";

/**
 * Bakes a motif's SVG strokes into textures the making shader can read.
 *
 * Two of them, both fully opaque:
 *
 *   line   R the core line, G position along the whole drawing, B a soft halo
 *   dots   R the pounce marks, G the same position encoding
 *
 * G is the interesting channel. Every segment is drawn in its own shade, so a
 * fragment can ask "how far into the drawing am I?" and the shader reveals the
 * contour in the order a hand would draw it — one comparison, no per-frame
 * geometry work, no dash-offset animation per stroke.
 *
 * B is built by stroking the path repeatedly at falling width. It is not a
 * true distance field and does not need to be; it only has to fall off
 * smoothly so pigment can bleed outward into the weave.
 *
 * The dots are a second texture rather than a fourth channel on the first,
 * which is where an earlier version put them. A canvas stores its pixels
 * premultiplied, so writing alpha 0 anywhere there was no dot took the R, G
 * and B of that pixel to zero with it on upload — the line and the halo
 * survived only underneath the dots, and the contour and pigment stages
 * rendered as nothing at all. Every pixel here stays opaque.
 */

export interface MotifTexture {
  line: THREE.CanvasTexture;
  dots: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * getTotalLength only reports on a path the browser has laid out, so the
 * measuring SVG is briefly attached, read, and taken away again. It is
 * off-screen and aria-hidden for the moment it exists.
 */
function withMeasuredPaths<T>(
  strokes: string[],
  read: (paths: SVGPathElement[]) => T,
): T {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText =
    "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px";

  const paths = strokes.map((d) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    return path;
  });

  document.body.appendChild(svg);
  try {
    return read(paths);
  } finally {
    svg.remove();
  }
}

/** A point on the motif, with how far through the whole drawing it falls. */
interface Sample {
  x: number;
  y: number;
  t: number;
  /** True at the first sample of a stroke, where the brush is set down. */
  penDown: boolean;
}

function sampleStrokes(strokes: string[], step = 0.6): Sample[] {
  return withMeasuredPaths(strokes, (paths) => {
    const lengths = paths.map((p) => p.getTotalLength());
    const total = lengths.reduce((a, b) => a + b, 0) || 1;

    const out: Sample[] = [];
    let walked = 0;

    paths.forEach((path, i) => {
      const length = lengths[i];
      const steps = Math.max(2, Math.ceil(length / step));
      for (let s = 0; s <= steps; s++) {
        const along = (s / steps) * length;
        const point = path.getPointAtLength(along);
        out.push({
          x: point.x,
          y: point.y,
          t: (walked + along) / total,
          penDown: s === 0,
        });
      }
      walked += length;
    });

    return out;
  });
}

/** A canvas with an opaque black ground, so no channel is ever premultiplied away. */
function opaqueCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  return { canvas, ctx };
}

function asDataTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace; // this is data, not colour
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function buildMotifTexture(strokes: string[], size = 1024): MotifTexture {
  const { canvas, ctx } = opaqueCanvas(size);

  const samples = sampleStrokes(strokes);
  const k = size / 100; // the sigils are drawn on a 100x100 field
  const px = (v: number) => v * k;

  /* ---- B: the halo ------------------------------------------------------ */
  // Drawn first and widest, so the later, narrower passes sit on top of it.
  ctx.globalCompositeOperation = "lighter";
  const HALO_PASSES = 7;
  for (let pass = HALO_PASSES; pass >= 1; pass--) {
    const width = px(1.2) * pass * 2.1;
    const value = Math.round((1 - (pass - 1) / HALO_PASSES) * 40);
    ctx.strokeStyle = `rgb(0,0,${value})`;
    ctx.lineWidth = width;
    strokePolyline(ctx, samples, px);
  }

  /* ---- R and G: the line, and how far along it we are -------------------- */
  // Segment by segment, because G has to vary continuously along the path.
  ctx.globalCompositeOperation = "source-over";
  ctx.lineWidth = px(1.35);
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1];
    const b = samples[i];
    if (b.penDown) continue; // do not join the end of one stroke to the next
    const g = Math.round(b.t * 255);
    ctx.strokeStyle = `rgb(255,${g},0)`;
    ctx.beginPath();
    ctx.moveTo(px(a.x), px(a.y));
    ctx.lineTo(px(b.x), px(b.y));
    ctx.stroke();
  }

  /* ---- the pounce dots, on their own ground ------------------------------ */
  // Every nth sample, pricked through the drawing the way charcoal is pounced
  // through a paper cartoon. G carries the same position encoding, so the dots
  // arrive in drawing order too.
  const dot = opaqueCanvas(size);
  const EVERY = 14;
  for (let i = 0; i < samples.length; i += EVERY) {
    const s = samples[i];
    dot.ctx.fillStyle = `rgb(255,${Math.round(s.t * 255)},0)`;
    dot.ctx.beginPath();
    dot.ctx.arc(px(s.x), px(s.y), px(0.8), 0, Math.PI * 2);
    dot.ctx.fill();
  }

  const line = asDataTexture(canvas);
  const dots = asDataTexture(dot.canvas);

  return {
    line,
    dots,
    dispose: () => {
      line.dispose();
      dots.dispose();
    },
  };
}

function strokePolyline(
  ctx: CanvasRenderingContext2D,
  samples: Sample[],
  px: (v: number) => number,
) {
  ctx.beginPath();
  samples.forEach((s, i) => {
    if (s.penDown || i === 0) ctx.moveTo(px(s.x), px(s.y));
    else ctx.lineTo(px(s.x), px(s.y));
  });
  ctx.stroke();
}
