"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/useMedia";

const LENS_PX = 180;
const RADIUS = LENS_PX / 2;
/** Cursor follow. Low enough that the lens visibly trails the pointer. */
const LERP = 0.12;

interface Props {
  displaySrc: string;
  masterSrc: string;
  alt: string;
  /** Aspect ratio so the container matches the image exactly and there is no
   *  letterboxing to account for in the sampling maths. */
  aspect: number;
  magnification: number;
  onEnterDeep: () => void;
  /** Rendered over the image, above the glass. The lens is pointer-events-none
   *  so anything here stays clickable while the lens is up. */
  overlay?: React.ReactNode;
  /** Rendered behind the image, filling the same frame — the cloth canvas. */
  beneath?: React.ReactNode;
  /**
   * True when `beneath` is actually drawing. The flat image then hides at rest
   * and fades in on hover, so the lens magnifies real pixels rather than a
   * displaced, differently-lit rendering of them.
   */
  revealOnHover?: boolean;
  onHoverChange?: (hovering: boolean) => void;
  className?: string;
}

/** Where the glass sits, and which part of the master it samples. */
function lensStyle(w: number, h: number, x: number, y: number, magnification: number) {
  // Keep the glass wholly inside the image. If the image is somehow narrower
  // than the lens, pin to its centre rather than inverting the clamp.
  const cx = w >= LENS_PX ? clamp(x, RADIUS, w - RADIUS) : w / 2;
  const cy = h >= LENS_PX ? clamp(y, RADIUS, h - RADIUS) : h / 2;
  return {
    transform: `translate3d(${cx - RADIUS}px, ${cy - RADIUS}px, 0)`,
    backgroundSize: `${w * magnification}px ${h * magnification}px`,
    backgroundPosition: `${RADIUS - cx * magnification}px ${RADIUS - cy * magnification}px`,
  };
}

/**
 * The hovering lens.
 *
 * A 180px circle that trails the cursor and samples the @2x master. It is
 * clamped so the glass never leaves the image, and the native cursor is hidden
 * while inside so the lens reads as the pointer rather than as something
 * chasing it.
 *
 * The magnification is passed in rather than fixed at 4x: it is derived per
 * image from what was actually photographed, so the lens shows real detail
 * instead of interpolation. See lib/manifest.
 *
 * Only the first frame goes through React. The entry point is held in state so
 * the lens is correctly placed on its very first paint, and every move after
 * that is written straight to the DOM inside a rAF loop — this fires on every
 * mouse move, and re-rendering at that rate is what makes lenses feel cheap.
 */
export function AtelierLens({
  displaySrc,
  masterSrc,
  alt,
  aspect,
  magnification,
  onEnterDeep,
  overlay,
  beneath,
  revealOnHover = false,
  onHoverChange,
  className,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  /** The point the lens appeared at, and the frame size then. Null = idle. */
  const [entry, setEntry] = useState<{ x: number; y: number; w: number; h: number } | null>(
    null,
  );
  const reduced = usePrefersReducedMotion();
  const active = entry !== null && !reduced;

  useEffect(() => {
    onHoverChange?.(active);
  }, [active, onHoverChange]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;

    const tick = () => {
      const frame = frameRef.current;
      const lens = lensRef.current;
      if (frame && lens) {
        const { width: w, height: h } = frame.getBoundingClientRect();
        current.current.x += (target.current.x - current.current.x) * LERP;
        current.current.y += (target.current.y - current.current.y) * LERP;
        Object.assign(
          lens.style,
          lensStyle(w, h, current.current.x, current.current.y, magnification),
        );
      }
      // Reschedule unconditionally: a frame arriving before the refs attach
      // must not kill the loop.
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, magnification]);

  const handleMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      // Coarse pointers get the deep view on tap instead; a lens that trails a
      // finger is worse than no lens.
      if (event.pointerType !== "mouse") return;

      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      target.current = { x, y };

      // Only the first move of a hover re-renders. The rest are DOM writes.
      setEntry((previous) => {
        if (previous) return previous;
        current.current = { x, y };
        return { x, y, w: rect.width, h: rect.height };
      });
    },
    [],
  );

  return (
    <div className={className}>
      <div
        ref={frameRef}
        style={{ "--plate-aspect": String(aspect) } as React.CSSProperties}
        className={`plate-frame relative bg-sand ${active ? "cursor-none" : "cursor-zoom-in"}`}
        onPointerMove={handleMove}
        onPointerLeave={() => setEntry(null)}
      >
        {beneath}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={displaySrc}
          alt={alt}
          // pointer-events-none is load-bearing, not tidiness. This image
          // covers the cloth canvas beneath it, and an opacity-0 element is
          // still hit-tested — so while it accepted pointer events it swallowed
          // every drag before the cloth could see one, killing drag-to-sway,
          // the front/back turn, and cursor-as-wind. Events now fall through to
          // the cloth host and still bubble up to the frame, so the lens keeps
          // its own tracking.
          className={`pointer-events-none absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-300 [transition-timing-function:var(--ease-settle)] ${
            revealOnHover && !active ? "opacity-0" : "opacity-100"
          }`}
          draggable={false}
        />

        {active && entry && (
          <div
            ref={lensRef}
            aria-hidden
            data-round
            style={{
              width: LENS_PX,
              height: LENS_PX,
              backgroundImage: `url(${masterSrc})`,
              backgroundRepeat: "no-repeat",
              // Correct from the very first paint; the loop smooths from here.
              ...lensStyle(entry.w, entry.h, entry.x, entry.y, magnification),
              // The only box-shadows on the site: inner shading that makes the
              // glass read as glass, and a 1px split fringe standing in for
              // chromatic aberration — in brand colours rather than literal
              // red/cyan, so it reads as a warm optic and not a filter.
              boxShadow: [
                "inset 0 0 0 1px var(--color-camel)",
                "inset 1px 0 0 0 rgb(168 83 47 / 0.30)",
                "inset -1px 0 0 0 rgb(94 98 71 / 0.30)",
                "inset 0 0 26px rgb(55 44 36 / 0.22)",
              ].join(","),
            }}
            className="pointer-events-none absolute left-0 top-0 will-change-transform"
          />
        )}

        {overlay}

        {/* A real button, so the deep view is reachable by keyboard and
            announced, rather than a click handler bolted onto the image. */}
        <button
          type="button"
          onClick={onEnterDeep}
          className="t-label absolute bottom-0 right-0 z-10 border border-ink bg-paper px-4 py-3 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
        >
          Look closer
        </button>
      </div>
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
