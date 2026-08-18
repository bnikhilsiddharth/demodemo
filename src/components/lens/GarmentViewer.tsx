"use client";

import { useEffect, useMemo, useState } from "react";

import type { Garment } from "@/data/garments";
import { TOLERATED_UPSCALE, type MacroShot, type ViewAssets } from "@/lib/manifest";
import { useCoarsePointer, useLensUnavailable, usePrefersReducedMotion } from "@/lib/useMedia";

import { GarmentCloth } from "@/components/cloth/GarmentCloth";

import { AtelierLens } from "./AtelierLens";
import { DeepView, type Slide } from "./DeepView";

interface Props {
  garment: Garment;
  views: Partial<Record<"front" | "back", ViewAssets>>;
}

/**
 * The garment viewer: hovering lens on the desktop, tap-to-open on touch, a
 * filmstrip of every view, and the deep view over the top of both.
 *
 * Magnification is not a constant anywhere in here. It is worked out from the
 * pixels that were actually photographed against the size the image is being
 * drawn at, so the lens shows detail rather than a bigger blur. With the
 * current 740-898px plates that lands around 2-3x; supply real masters and it
 * rises on its own.
 */
export function GarmentViewer({ garment, views }: Props) {
  const [activeKey, setActiveKey] = useState("front");
  const [deepOpen, setDeepOpen] = useState(false);
  /** Set when the deep view is opened from a pin, so it arrives at that crop. */
  const [pendingPin, setPendingPin] = useState<MacroShot | null>(null);
  const [clothActive, setClothActive] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [viewportH, setViewportH] = useState(900);
  const coarse = useCoarsePointer();
  const noLens = useLensUnavailable();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const measure = () => setViewportH(window.innerHeight);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const slides = useMemo<Slide[]>(() => {
    const out: Slide[] = [];

    for (const view of garment.views) {
      const assets = views[view];
      if (!assets) continue;
      out.push({
        key: view,
        label: view === "front" ? "Front" : "Back",
        src: assets.master,
        thumb: assets.display,
        alt: garment.alt[view],
        aspect: assets.masterPx[0] / assets.masterPx[1],
        pins: assets.macros,
      });
    }

    // Macros follow the full views, and belong to the front plate.
    for (const macro of views.front?.macros ?? []) {
      out.push({
        key: `macro-${macro.n}`,
        label: macro.label,
        src: macro.src,
        thumb: macro.src,
        alt: `${macro.label} — ${garment.alt.front}`,
        aspect: macro.px[0] / macro.px[1],
      });
    }

    return out;
  }, [garment, views]);

  const active = slides.find((s) => s.key === activeKey) ?? slides[0];
  const front = views.front;

  /**
   * The honest ceiling. The deep view draws the image at roughly 78% of the
   * viewport height, so this asks how many times that divides into the real
   * photographed pixels, allowing the same Lanczos tolerance the asset
   * pipeline uses.
   */
  const maxZoom = useMemo(() => {
    if (!front) return 2;
    const rendered = viewportH * 0.78;
    const honest = (front.nativePx[1] * TOLERATED_UPSCALE) / rendered;
    return Math.min(4, Math.max(2, Number(honest.toFixed(2))));
  }, [front, viewportH]);

  if (!active || !front) return null;

  const lensMagnification = Math.min(maxZoom, 2.5);

  const openDeep = (pin: MacroShot | null) => {
    setPendingPin(pin);
    setDeepOpen(true);
  };

  const hasBack = Boolean(views.back);
  /** Macro crops are photographs of a detail, not a hanging garment — they get
   *  no cloth simulation. */
  const isFullView = !active.key.startsWith("macro");

  const cloth = isFullView ? (
    <GarmentCloth
      src={views[active.key as "front" | "back"]?.display ?? active.src}
      hasBack={hasBack}
      settled={hovering}
      onActiveChange={setClothActive}
      onTurn={(facingBack) => setActiveKey(facingBack && hasBack ? "back" : "front")}
    />
  ) : null;

  /**
   * The three pins, laid over the hero itself rather than kept inside the deep
   * view. This is what makes the hero an invitation to look rather than a
   * product shot: the numbers are on the garment, and clicking one opens the
   * lens already travelling to that motif.
   */
  const pins = active.pins?.length ? (
    <>
      {active.pins.map((pin) => (
        <button
          key={pin.n}
          type="button"
          onClick={() => openDeep(pin)}
          style={{ left: `${pin.focus[0] * 100}%`, top: `${pin.focus[1] * 100}%` }}
          data-round
          className="t-label absolute z-20 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center border border-camel bg-paper/85 !tracking-normal text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:bg-paper"
        >
          {pin.n}
          <span className="sr-only"> — look closer at {pin.label}</span>
        </button>
      ))}
    </>
  ) : null;

  return (
    <div>
      {/* Touch, narrow viewports and reduced motion all get a plain image that
          opens the deep view. The lens is a pointer-trailing effect at a fixed
          size; none of the three can use it honestly. */}
      {noLens || reduced ? (
        <div
          className="plate-frame relative"
          style={{ "--plate-aspect": String(active.aspect) } as React.CSSProperties}
        >
          <button
            type="button"
            onClick={() => openDeep(null)}
            className="block h-full w-full cursor-zoom-in"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.src}
              alt={active.alt}
              className="h-full w-full bg-sand object-cover"
            />
            <span className="sr-only">Open {active.label} full screen to zoom</span>
          </button>
          {pins}
        </div>
      ) : (
        <AtelierLens
          displaySrc={
            active.key.startsWith("macro")
              ? active.src
              : (views[active.key as "front" | "back"]?.display ?? active.src)
          }
          masterSrc={active.src}
          alt={active.alt}
          aspect={active.aspect}
          magnification={lensMagnification}
          onEnterDeep={() => openDeep(null)}
          overlay={pins}
          beneath={cloth}
          revealOnHover={clothActive && isFullView}
          onHoverChange={setHovering}
        />
      )}

      {/* Filmstrip / macro reel. Horizontal and swipeable on touch by virtue of
          being an overflow-x scroller, vertical thumbnails live in the deep
          view's left gutter. */}
      <ul className="mt-3 flex gap-px overflow-x-auto pb-1 [scrollbar-width:thin]">
        {slides.map((slide) => (
          <li key={slide.key} className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveKey(slide.key)}
              aria-pressed={slide.key === activeKey}
              // `relative` is load-bearing. The sr-only label inside is
              // position:absolute, and an absolutely positioned box is only
              // clipped by an ancestor's overflow if that ancestor is also its
              // containing block. With every ancestor static it escaped this
              // overflow-x-auto strip entirely and sat at x=383, widening the
              // document past the viewport on a 360px screen.
              className={`relative block h-24 w-20 border transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
                slide.key === activeKey
                  ? "border-terracotta"
                  : "border-[var(--hairline)] hover:border-[var(--hairline-strong)]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.thumb}
                alt=""
                className="h-full w-full bg-sand object-cover"
              />
              <span className="sr-only">{slide.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="t-label mt-3 text-ink/70">
        {coarse
          ? "Tap to open · pinch and double tap to magnify"
          : noLens || reduced
            ? "Click to open full screen · scroll to magnify"
            : "Hover to magnify · click Look closer for full screen"}
      </p>

      {/* Mounted only while open — it measures on mount and traps focus. */}
      {deepOpen && (
        <DeepView
          onClose={() => setDeepOpen(false)}
          garmentName={garment.name}
          slides={slides}
          initialKey={activeKey}
          initialPin={pendingPin}
          maxZoom={maxZoom}
        />
      )}
    </div>
  );
}
