"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { formatPrice, type Garment } from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";
import { usePrefersReducedMotion } from "@/lib/useMedia";

const MakingCanvas = dynamic(
  () => import("./MakingCanvas").then((m) => m.MakingCanvas),
  { ssr: false },
);

/**
 * THE MAKING.
 *
 * The scroll is the brush. Rather than spin a garment on a turntable — which
 * would say nothing about this business — the sequence puts the viewer at the
 * table and runs the five stages the atelier actually works in, in order, at
 * whatever pace they scroll:
 *
 *   01  the cloth     a thread's width away, before anything is on it
 *   02  the pounce    charcoal pricked through the drawing
 *   03  the contour   one unbroken line, never gone back over
 *   04  the pigment   colour bleeding into the weave
 *   05  the piece     the camera pulls back and the photograph takes over
 *
 * That is the whole argument of the brand — "nothing here is printed" — made
 * as something you do with your hand rather than something you read.
 *
 * The section is five viewports tall and the visual is sticky inside it, so
 * scroll position maps directly to progress. Nothing is hijacked: the page
 * scrolls at exactly the rate the reader asked for, and stopping halfway
 * leaves the piece half-painted, which is the point.
 */

export interface Act {
  n: string;
  title: string;
  line: string;
}

interface Props {
  garment: Garment;
  /** The motif's strokes, from the sigil set. */
  strokes: string[];
  /** Small label above the caption. */
  eyebrow?: string;
  /** Five captions, one per stage. Defaults to the landing's wording. */
  acts?: Act[];
  /** The ground and the paint, so a second run can be a different palette. */
  ground?: string;
  paint?: string;
  /**
   * Anchors the heading and the scroll maths. Every instance on one page
   * needs its own id, or the later ones duplicate the first's.
   */
  id?: string;
  /**
   * Scroll travel, in viewport heights. The acts are ramps over normalised
   * progress regardless of this number, so a shorter section runs the same
   * five stages at a brisker cut rather than dropping any of them.
   */
  vh?: number;
}

const DEFAULT_ACTS: Act[] = [
  { n: "01", title: "The cloth", line: "Handloom linen, washed twice. Nothing on it yet." },
  { n: "02", title: "The pounce", line: "The drawing is pricked and charcoal pushed through the holes." },
  { n: "03", title: "The contour", line: "One line, in one pass. It is never gone back over." },
  { n: "04", title: "The pigment", line: "Colour mixed that morning, laid in and left to travel." },
  { n: "05", title: "The piece", line: "Cured flat for a day, then cut and made up." },
];

/** Probed once per page load; the same pattern as the other WebGL surfaces. */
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
const noopSubscribe = () => () => {};

export function TheMaking({
  garment,
  strokes,
  eyebrow = "The making",
  acts = DEFAULT_ACTS,
  ground = "#E8D9C3",
  paint = "#A8532F",
  id = "making-heading",
  vh = 300,
}: Props) {
  const section = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [act, setAct] = useState(0);

  /*
    three.js is not fetched until this section is close to the viewport.

    The landing opens on the turn, which is CSS and images, but this component
    sits below it in the tree and its dynamic import fired immediately — so
    875 KB of WebGL was competing with the hero for bandwidth and main thread
    four screens before anyone could see it. A generous rootMargin means the
    canvas is still ready well ahead of the scroll reaching it.
  */
  const [near, setNear] = useState(false);

  const reduced = usePrefersReducedMotion();
  const supported = useSyncExternalStore(noopSubscribe, webglSnapshot, () => false);
  const active = supported && !reduced;

  const assets = getViewAssets(garment.slug, "front");

  // The loop needs the stage count but must not be torn down and rebuilt when
  // a caller passes a new array literal on every render. Depending on the
  // number rather than the array keeps the rAF loop stable across renders and
  // still correct if the count ever genuinely changes.
  const stageCount = acts.length;

  useEffect(() => {
    const el = section.current;
    if (!el || !active) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;

    const tick = () => {
      const box = section.current?.getBoundingClientRect();
      if (box) {
        // 0 when the section's top reaches the top of the viewport, 1 when its
        // bottom does. The sticky child is one viewport tall, so the travel is
        // the section height minus that.
        const travel = Math.max(1, box.height - window.innerHeight);
        const p = Math.min(1, Math.max(0, -box.top / travel));
        progress.current = p;

        const next = Math.min(stageCount - 1, Math.floor(p * stageCount));
        setAct((current) => (current === next ? current : next));
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, stageCount]);

  /*
    Reduced motion, or no WebGL: the five stages become a plain sequence with
    the finished piece beside them. The argument survives — it just stops
    being something you operate.
  */
  if (!active) {
    return (
      <section className="grid12 mt-32 md:mt-44" aria-labelledby={id}>
        <div className="col-span-12 lg:col-span-4">
          <p className="t-label text-terracotta">{eyebrow}</p>
          <h2 id={id} className="mt-5 text-3xl leading-tight md:text-4xl">
            Five stages, by hand.
          </h2>
          <div className="relative mt-8 aspect-[3/4] w-full bg-sand">
            <Image
              src={assets.display}
              alt={garment.alt.front}
              fill
              sizes="(max-width: 1024px) 100vw, 32vw"
              className="object-contain"
            />
          </div>
        </div>

        <ol className="col-span-12 mt-10 lg:col-span-7 lg:col-start-6 lg:mt-0">
          {acts.map((a) => (
            <li key={a.n} className="border-t border-[var(--hairline)] py-7 last:border-b">
              <div className="flex gap-6">
                <span className="t-label pt-1.5 text-ink/70">{a.n}</span>
                <div>
                  <h3 className="text-lg">{a.title}</h3>
                  <p className="mt-2 text-sm leading-[1.75] text-ink/85">{a.line}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section
      ref={section}
      aria-labelledby={id}
      /*
        Three viewports by default, not five.

        The acts are ramps over normalised progress, so shortening the section
        runs the same five stages at a brisker cut rather than dropping any of
        them. At five viewports each, two of these on one page accounted for
        ten screens of a fourteen-screen landing — the sequence stopped being a
        held shot and became a corridor. `vh` lets a second or third instance
        run quicker still without touching the maths above.
      */
      style={{ height: `${vh}vh` }}
      className="relative mt-32 md:mt-44"
    >
      {/* Pinned below the fixed header rather than beneath it, so the first
          act is not hidden behind the wordmark. */}
      <div className="sticky top-[var(--header)] flex h-[calc(100vh-var(--header))] items-center overflow-hidden">
        {/* The panel being painted. */}
        <div className="absolute inset-0">
          {near && (
            <MakingCanvas
              strokes={strokes}
              progress={progress}
              ground={ground}
              paint={paint}
            />
          )}
        </div>

        {/* The photograph the sequence hands off to in the last act. */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center transition-opacity duration-700 [transition-timing-function:var(--ease-drape)]"
          style={{ opacity: act >= acts.length - 1 ? 1 : 0 }}
        >
          <div className="relative h-[74vh] w-full max-w-[34rem]">
            <Image
              src={assets.display}
              alt=""
              fill
              sizes="(max-width: 1024px) 90vw, 34rem"
              className="object-contain"
            />
          </div>
        </div>

        {/* The caption. Reads as a plate under a drawing, not as a headline. */}
        <div className="relative z-10 w-full px-[clamp(1.25rem,4vw,3.5rem)]">
          <div className="max-w-[30rem]">
            <h2 id={id} className="t-label text-terracotta">
              {eyebrow}
            </h2>

            {/* The five captions are stacked in one grid cell rather than
                offset with negative margins — they all occupy row 1, so the
                block is as tall as the longest of them and nothing shifts or
                overlaps as they cross-fade. */}
            <div className="mt-6 grid min-h-[9rem] grid-cols-1 grid-rows-1">
              {acts.map((a, i) => (
                <div
                  key={a.n}
                  aria-hidden={i !== act}
                  className="col-start-1 row-start-1 transition-opacity duration-500 [transition-timing-function:var(--ease-settle)]"
                  style={{ opacity: i === act ? 1 : 0 }}
                >
                  <p className="text-2xl leading-tight md:text-3xl">{a.title}</p>
                  <p className="t-body mt-3 max-w-[24rem] text-sm">{a.line}</p>
                </div>
              ))}
            </div>

            {/* The way out. Present from the first frame so the sequence never
                traps anyone who does not want to scroll it. */}
            <div className="mt-10">
              <Link
                href={`/collection/${garment.slug}`}
                className="t-label inline-block border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
              >
                {garment.name} · {formatPrice(garment.price)}
              </Link>
            </div>
          </div>
        </div>

        {/* Stage ticks: the only progress indicator, and it doubles as the
            reason the section is this long. */}
        <ol
          aria-hidden
          className="absolute bottom-16 right-[clamp(1.25rem,4vw,3.5rem)] flex gap-2 md:bottom-10"
        >
          {acts.map((a, i) => (
            <li
              key={a.n}
              className={`h-px w-8 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
                i <= act ? "bg-terracotta" : "bg-[var(--hairline-strong)]"
              }`}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
