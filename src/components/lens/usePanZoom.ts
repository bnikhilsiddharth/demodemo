"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { EASE_TRAVEL } from "@/lib/easing";
import { usePrefersReducedMotion } from "@/lib/useMedia";

/**
 * Pan and zoom for the deep view.
 *
 * The transform lives in a ref and is written to the DOM inside a single rAF
 * loop. Nothing here round-trips through React state per frame — wheel, drag
 * and pinch all fire far faster than React should re-render, and that is the
 * difference between this feeling like glass and feeling like a web page.
 * Only the zoom readout is mirrored into state, and only when it changes
 * enough to be worth repainting a label.
 *
 * Behaviour worth knowing:
 * - zoom is anchored: the content point under the cursor stays under the cursor
 * - panning past an edge is resisted rather than blocked, and springs back
 * - a flick keeps travelling and decays
 * - focusOn() eases to a region, used by the detail pins
 */

export interface View {
  x: number;
  y: number;
  s: number;
}

interface Options {
  /** Honest ceiling, derived per image from what was actually photographed. */
  maxZoom: number;
  /** Intrinsic aspect of the image, width / height. */
  aspect: number;
}

const FRICTION = 0.94;
/** Rubber-band settle. Exponential, so it eases home without ever overshooting
 *  — the brief wants weight, never bounce. Low enough to read as heavy. */
const SPRING = 0.1;
const RUBBER = 0.35;
const MIN_VELOCITY = 0.02;
const FOCUS_MS = 760;

/**
 * The caller must only render the surface this drives while it is open. The
 * layout effect measures the container on mount; if it runs against a null ref
 * it attaches no ResizeObserver and the content stays 0x0 — an invisible image.
 */
export function usePanZoom({ maxZoom, aspect }: Options) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const view = useRef<View>({ x: 0, y: 0, s: 1 });
  const velocity = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; scale: number } | null>(null);
  const lastPoint = useRef({ x: 0, y: 0, t: 0 });
  const animation = useRef<{ from: View; to: View; start: number } | null>(null);
  const raf = useRef<number | null>(null);

  const reduced = usePrefersReducedMotion();
  const [zoom, setZoom] = useState(1);
  /** Fitted size of the image at scale 1, plus the container box. Drives the
   *  content element's dimensions, the ruler, and pin placement. */
  const [size, setSize] = useState({ w: 0, h: 0, cw: 0, ch: 0 });

  /**
   * Write the current view to the DOM.
   *
   * Called directly by the input handlers as well as by the animation loop.
   * Leaving it to the loop alone costs a frame of latency on every wheel tick
   * and drag move, which is exactly the lag that makes a zoom feel like it is
   * catching up with you rather than tracking you.
   */
  const apply = useCallback(() => {
    const el = contentRef.current;
    if (!el) return;
    const { x, y, s } = view.current;
    el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
  }, []);

  /** Rendered size of the image at scale 1, fitted inside the container. */
  const base = useCallback(() => {
    const el = containerRef.current;
    if (!el) return { w: 0, h: 0, cw: 0, ch: 0 };
    const { width: cw, height: ch } = el.getBoundingClientRect();
    const fit = Math.min(cw / aspect, ch);
    return { w: fit * aspect, h: fit, cw, ch };
  }, [aspect]);

  const bounds = useCallback(
    (s: number) => {
      const { w, h, cw, ch } = base();
      const sw = w * s;
      const sh = h * s;
      return {
        minX: sw <= cw ? (cw - sw) / 2 : cw - sw,
        maxX: sw <= cw ? (cw - sw) / 2 : 0,
        minY: sh <= ch ? (ch - sh) / 2 : ch - sh,
        maxY: sh <= ch ? (ch - sh) / 2 : 0,
      };
    },
    [base],
  );

  const clampView = useCallback(
    (v: View): View => {
      const b = bounds(v.s);
      return {
        s: v.s,
        x: Math.min(b.maxX, Math.max(b.minX, v.x)),
        y: Math.min(b.maxY, Math.max(b.minY, v.y)),
      };
    },
    [bounds],
  );

  /** Centre the image and reset zoom. Also the initial layout. */
  const reset = useCallback(() => {
    view.current = clampView({ x: 0, y: 0, s: 1 });
    velocity.current = { x: 0, y: 0 };
    animation.current = null;
    setZoom(1);
    apply();
  }, [apply, clampView]);

  /** Zoom about a point in container coordinates. */
  const zoomAt = useCallback(
    (nextScale: number, anchorX: number, anchorY: number) => {
      const v = view.current;
      const s2 = Math.min(maxZoom, Math.max(1, nextScale));
      if (s2 === v.s) return;
      const px = (anchorX - v.x) / v.s;
      const py = (anchorY - v.y) / v.s;
      view.current = clampView({ s: s2, x: anchorX - px * s2, y: anchorY - py * s2 });
      animation.current = null;
      setZoom(s2);
      apply();
    },
    [apply, clampView, maxZoom],
  );

  /** Zoom about the centre of the viewport, for keyboard and buttons. */
  const zoomBy = useCallback(
    (factor: number) => {
      const { cw, ch } = base();
      zoomAt(view.current.s * factor, cw / 2, ch / 2);
    },
    [base, zoomAt],
  );

  /**
   * Ease to a normalised region of the image, [x0, y0, x1, y1]. Used by the
   * detail pins so clicking one travels to the motif rather than cutting to it.
   *
   * Under prefers-reduced-motion the travel is skipped and the view arrives
   * immediately — the pin still works, it just does not fly there.
   */
  const focusOn = useCallback(
    (box: [number, number, number, number]) => {
      const { w, h, cw, ch } = base();
      const [x0, y0, x1, y1] = box;
      const boxW = Math.max(1e-3, x1 - x0) * w;
      const boxH = Math.max(1e-3, y1 - y0) * h;
      // Fill ~82% of the shorter container axis, never past the honest cap.
      const s = Math.min(maxZoom, Math.max(1, Math.min((cw * 0.82) / boxW, (ch * 0.82) / boxH)));
      const centreX = ((x0 + x1) / 2) * w;
      const centreY = ((y0 + y1) / 2) * h;
      const to = clampView({ s, x: cw / 2 - centreX * s, y: ch / 2 - centreY * s });

      velocity.current = { x: 0, y: 0 };
      if (reduced) {
        view.current = to;
        animation.current = null;
        setZoom(to.s);
        apply();
        return;
      }
      animation.current = { from: { ...view.current }, to, start: performance.now() };
    },
    [apply, base, clampView, maxZoom, reduced],
  );

  const toggleZoom = useCallback(
    (anchorX: number, anchorY: number) => {
      const mid = Math.min(maxZoom, Math.max(2, maxZoom * 0.6));
      zoomAt(view.current.s > 1.05 ? 1 : mid, anchorX, anchorY);
    },
    [maxZoom, zoomAt],
  );

  /* ---- the loop ---------------------------------------------------------- */

  useEffect(() => {
    let lastZoomPushed = 1;

    const frame = () => {
      const content = contentRef.current;
      if (content) {
        const anim = animation.current;

        if (anim) {
          const t = Math.min(1, (performance.now() - anim.start) / FOCUS_MS);
          const e = EASE_TRAVEL(t);
          view.current = {
            x: anim.from.x + (anim.to.x - anim.from.x) * e,
            y: anim.from.y + (anim.to.y - anim.from.y) * e,
            s: anim.from.s + (anim.to.s - anim.from.s) * e,
          };
          if (t >= 1) animation.current = null;
        } else if (!dragging.current) {
          // Coast, then settle back inside the edges.
          const v = view.current;
          if (Math.abs(velocity.current.x) > MIN_VELOCITY) {
            v.x += velocity.current.x;
            velocity.current.x *= FRICTION;
          } else velocity.current.x = 0;

          if (Math.abs(velocity.current.y) > MIN_VELOCITY) {
            v.y += velocity.current.y;
            velocity.current.y *= FRICTION;
          } else velocity.current.y = 0;

          const b = bounds(v.s);
          if (v.x < b.minX) {
            v.x += (b.minX - v.x) * SPRING;
            velocity.current.x = 0;
          } else if (v.x > b.maxX) {
            v.x += (b.maxX - v.x) * SPRING;
            velocity.current.x = 0;
          }
          if (v.y < b.minY) {
            v.y += (b.minY - v.y) * SPRING;
            velocity.current.y = 0;
          } else if (v.y > b.maxY) {
            v.y += (b.maxY - v.y) * SPRING;
            velocity.current.y = 0;
          }
        }

        const { x, y, s } = view.current;
        content.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;

        if (Math.abs(s - lastZoomPushed) > 0.02) {
          lastZoomPushed = s;
          setZoom(s);
        }
      }
      raf.current = requestAnimationFrame(frame);
    };

    raf.current = requestAnimationFrame(frame);
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [bounds]);

  /* ---- layout ------------------------------------------------------------ */

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      setSize(base());
      view.current = clampView(view.current);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    reset();
    measure();
    return () => ro.disconnect();
  }, [base, clampView, reset]);

  /* ---- input ------------------------------------------------------------- */

  const onWheel = useCallback(
    (event: React.WheelEvent) => {
      event.preventDefault();
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Exponential so the feel is even across the range, and trackpads and
      // notched wheels land in roughly the same place.
      const factor = Math.exp(-event.deltaY * 0.0022);
      zoomAt(view.current.s * factor, event.clientX - rect.left, event.clientY - rect.top);
    },
    [zoomAt],
  );

  const onPointerDown = useCallback((event: React.PointerEvent) => {
    (event.target as Element).setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: view.current.s };
      dragging.current = false;
      return;
    }

    dragging.current = true;
    animation.current = null;
    velocity.current = { x: 0, y: 0 };
    lastPoint.current = { x: event.clientX, y: event.clientY, t: performance.now() };
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent) => {
      if (!pointers.current.has(event.pointerId)) return;
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (pointers.current.size === 2 && pinch.current) {
        const [a, b] = [...pointers.current.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const ratio = distance / (pinch.current.distance || distance);
        zoomAt(
          pinch.current.scale * ratio,
          (a.x + b.x) / 2 - rect.left,
          (a.y + b.y) / 2 - rect.top,
        );
        return;
      }

      if (!dragging.current) return;

      const dx = event.clientX - lastPoint.current.x;
      const dy = event.clientY - lastPoint.current.y;
      const now = performance.now();
      const dt = Math.max(1, now - lastPoint.current.t);

      const v = view.current;
      const b = bounds(v.s);
      // Resist rather than block, so the edge has give.
      v.x += v.x < b.minX || v.x > b.maxX ? dx * RUBBER : dx;
      v.y += v.y < b.minY || v.y > b.maxY ? dy * RUBBER : dy;

      velocity.current = { x: (dx / dt) * 16, y: (dy / dt) * 16 };
      lastPoint.current = { x: event.clientX, y: event.clientY, t: now };
      apply();
    },
    [apply, bounds, zoomAt],
  );

  const onPointerUp = useCallback((event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) dragging.current = false;
  }, []);

  return {
    containerRef,
    contentRef,
    zoom,
    size,
    maxZoom,
    reset,
    zoomBy,
    focusOn,
    toggleZoom,
    panBy: (dx: number, dy: number) => {
      animation.current = null;
      view.current = clampView({
        s: view.current.s,
        x: view.current.x + dx,
        y: view.current.y + dy,
      });
      apply();
    },
    handlers: { onWheel, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
