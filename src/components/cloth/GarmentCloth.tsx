"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { usePrefersReducedMotion } from "@/lib/useMedia";

/**
 * Client-only. React Three Fiber cannot be server-rendered, and "use client"
 * does not prevent a component from being rendered on the server for the
 * initial HTML — only this does. It also keeps three.js out of the server
 * bundle and off the initial download for anyone who never scrolls a garment
 * into view.
 */
const ClothCanvas = dynamic(
  () => import("./ClothCanvas").then((m) => m.ClothCanvas),
  { ssr: false },
);

interface Props {
  /** Current view's display image — the cut-out, transparent. */
  src: string;
  /** Whether this garment was photographed from behind. */
  hasBack: boolean;
  /** Called when the turn passes edge-on, to swap the view. */
  onTurn: (facingBack: boolean) => void;
  /** Settle the cloth flat, e.g. while the lens is up. */
  settled: boolean;
  /**
   * Reports whether the canvas is actually rendering. The hero needs this to
   * decide if the flat image underneath should be showing, and recomputing the
   * WebGL / reduced-motion / in-view conditions there would be two sources of
   * truth that could disagree.
   */
  onActiveChange?: (active: boolean) => void;
}

/** Fraction of the frame width a drag must cover to commit a turn. */
const FLIP_AT = 0.4;
/** How far a garment with no back view may be pushed. It sways; it never turns. */
const NO_BACK_LIMIT = 0.12;

/**
 * Probed once per page load and cached at module scope: creating a throwaway
 * context is not free, and useSyncExternalStore requires a snapshot that
 * returns a stable value or it will loop.
 */
let webglSupport: boolean | null = null;

function webglSnapshot(): boolean {
  if (webglSupport === null) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext("webgl2") || canvas.getContext("webgl")),
      );
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

/** Never changes within a page load, so there is nothing to subscribe to. */
const noopSubscribe = () => () => {};

/**
 * Hosts the cloth canvas over the flat image.
 *
 * Mounts only once scrolled into view and unmounts again when it leaves, so a
 * collection page never holds several WebGL contexts at once. Renders nothing
 * at all when WebGL is missing or reduced motion is set — the flat image it
 * sits over is the fallback, so there is no separate static path to maintain
 * and no way for the two to drift apart.
 */
export function GarmentCloth({ src, hasBack, onTurn, settled, onActiveChange }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const wind = useRef({ x: 0, y: 0 });
  const dragFrom = useRef<number | null>(null);

  const [visible, setVisible] = useState(false);
  const [turns, setTurns] = useState(0);
  const [drag, setDrag] = useState(0);
  const reduced = usePrefersReducedMotion();
  // Server renders the fallback; the client corrects on hydration.
  const supported = useSyncExternalStore(noopSubscribe, webglSnapshot, () => false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ClothPlane reports which half-turn it crossed onto; the parent owns which
  // view is shown. The turn count comes in as an argument rather than being
  // read out of a state updater — calling a parent callback from inside an
  // updater is a side effect in what must be a pure function, and React is
  // free to run it twice.
  const handleHalfTurn = useCallback(
    (turn: number) => onTurn(Math.abs(turn) % 2 === 1),
    [onTurn],
  );

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    (event.target as Element).setPointerCapture?.(event.pointerId);
    dragFrom.current = event.clientX;
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    // Cursor as wind, in -1..1 across the frame.
    wind.current = {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: -(((event.clientY - rect.top) / rect.height) * 2 - 1),
    };

    if (dragFrom.current === null) return;
    const fraction = (event.clientX - dragFrom.current) / rect.width;
    setDrag(
      hasBack
        ? Math.max(-1, Math.min(1, fraction))
        : Math.max(-NO_BACK_LIMIT, Math.min(NO_BACK_LIMIT, fraction * 0.4)),
    );
  }

  function endDrag() {
    if (dragFrom.current === null) return;
    dragFrom.current = null;
    if (hasBack && Math.abs(drag) > FLIP_AT) {
      setTurns((t) => t + Math.sign(drag));
    }
    // Either way the live drag returns to zero; ClothPlane eases the rest,
    // which is what gives the damped settle on release.
    setDrag(0);
  }

  function onPointerLeave() {
    wind.current = { x: 0, y: 0 };
    endDrag();
  }

  const active = supported && !reduced && visible;

  useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);

  return (
    <div
      ref={host}
      aria-hidden
      className="absolute inset-0"
      style={{ touchAction: "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={onPointerLeave}
    >
      {active && (
        <ClothCanvas
          src={src}
          turns={turns + drag}
          wind={wind}
          settled={settled}
          onHalfTurn={handleHalfTurn}
        />
      )}
    </div>
  );
}
