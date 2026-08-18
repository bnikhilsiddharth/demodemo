"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  COLOURS_IN_USE,
  COLOUR_LABELS,
  GARMENTS,
  GROUNDS,
  MOTIF_LABELS,
  PRICE_LABELS,
  SORTS,
  TOP_LABELS,
  formatPrice,
  priceBandOf,
  topStyleOf,
  type ColourFamily,
  type Motif,
  type PriceBand,
  type SortKey,
  type TopStyle,
} from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";
import { useUI } from "@/store/ui";

import { Overlay } from "@/components/chrome/Overlay";

/**
 * The collection index.
 *
 * Filters live behind a Filters control rather than in a standing column. A
 * standing aside was tried first and put five facets and a sort control in
 * front of a reader before they had seen a single garment, on a five-piece
 * collection where most of that vocabulary narrows nothing. Behind a drawer
 * the grid is what greets you; the facets are one tap away and, once opened,
 * are the only thing on screen — no photograph competing with a checkbox.
 *
 * Within an axis the toggles are OR (two motifs shows two pieces); across axes
 * they are AND (peacock + rose shows nothing, and says so). Five facets is
 * more than five pieces strictly need — it is here because the client asked to
 * see the vocabulary, and because a real collection will not stay at five.
 *
 * State is local rather than in the URL. A shareable filtered link is a real
 * feature for the production build and is flagged rather than faked.
 */

type Facets = {
  motifs: Set<Motif>;
  colours: Set<ColourFamily>;
  tops: Set<TopStyle>;
  bands: Set<PriceBand>;
  grounds: Set<string>;
  backOnly: boolean;
};

const EMPTY: Facets = {
  motifs: new Set(),
  colours: new Set(),
  tops: new Set(),
  bands: new Set(),
  grounds: new Set(),
  backOnly: false,
};

export function CollectionGrid() {
  const [f, setF] = useState<Facets>(EMPTY);
  const [sort, setSort] = useState<SortKey>("catalogue");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const openQuickView = useUI((s) => s.openQuickView);

  const shown = useMemo(() => {
    const filtered = GARMENTS.filter((g) => {
      if (f.motifs.size && !f.motifs.has(g.motif)) return false;
      if (f.colours.size && !g.colours.some((c) => f.colours.has(c))) return false;
      if (f.tops.size && !f.tops.has(topStyleOf(g))) return false;
      if (f.bands.size && !f.bands.has(priceBandOf(g))) return false;
      if (f.grounds.size && !f.grounds.has(g.fabric)) return false;
      if (f.backOnly && !g.views.includes("back")) return false;
      return true;
    });
    return [...filtered].sort(SORTS[sort].compare);
  }, [f, sort]);

  const activeCount =
    f.motifs.size + f.colours.size + f.tops.size + f.bands.size + f.grounds.size +
    (f.backOnly ? 1 : 0);
  const active = activeCount > 0;

  function toggle<K extends "motifs" | "colours" | "tops" | "bands" | "grounds">(
    key: K,
    value: Facets[K] extends Set<infer T> ? T : never,
  ) {
    setF((prev) => {
      const next = new Set(prev[key] as Set<unknown>);
      if (!next.delete(value)) next.add(value);
      return { ...prev, [key]: next } as Facets;
    });
  }

  return (
    <>
      <div className="grid12 mt-14 md:mt-20">
      {/* ---- the bar: open the facets, clear them, sort, and a live count -- */}
      <div className="col-span-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-ink pb-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            aria-haspopup="dialog"
            className="t-label inline-flex items-center gap-2 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
          >
            <FilterMark />
            Filters
            {active && (
              <span className="inline-grid h-5 min-w-5 place-items-center bg-terracotta px-1 text-paper">
                {activeCount}
              </span>
            )}
          </button>
          {active && (
            <button
              type="button"
              onClick={() => setF(EMPTY)}
              className="t-label text-terracotta transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-5 sm:gap-6">
          <p className="t-label whitespace-nowrap text-ink/70" aria-live="polite">
            {shown.length} {shown.length === 1 ? "piece" : "pieces"}
            {active ? " of five" : ""}
          </p>
          {/*
            The sort control is a real <select> — it keeps the platform's own
            picker, which is the right control on a phone — but the browser's
            default chrome (a grey bevelled box) was the one piece of UI on
            the site that did not belong to it. appearance-none strips that,
            and the hairline underline and hand-drawn caret below match the
            search field in the header rather than the OS.
          */}
          <label className="t-label flex items-center gap-3 text-ink/70">
            <span className="hidden sm:inline">Order</span>
            <span className="relative inline-flex items-center">
              <select
                aria-label="Order the collection"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="t-label cursor-pointer appearance-none border-b border-[var(--hairline-strong)] bg-transparent py-1 pl-0 pr-6 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink focus-visible:border-terracotta"
              >
                {(Object.keys(SORTS) as SortKey[]).map((k) => (
                  <option key={k} value={k}>
                    {SORTS[k].label}
                  </option>
                ))}
              </select>
              <CaretMark />
            </span>
          </label>
        </div>
      </div>

      {/* ---- the grid ---------------------------------------------------- */}
      <div className="col-span-12 mt-12">
        {shown.length === 0 ? (
          <div className="max-w-[32rem]">
            <p className="t-body text-lg">
              Nothing in the collection carries that combination yet. Five
              pieces exist and each is painted with a single motif, so asking
              for a peacock in rose is asking for a piece that has not been
              made.
            </p>
            <p className="t-label mt-6 text-olive">
              Loosen one and the rest will come back.
            </p>
            <button
              type="button"
              onClick={() => setF(EMPTY)}
              className="t-label mt-8 border border-ink px-5 py-4 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              Show everything
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-14 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((garment) => {
              const assets = getViewAssets(garment.slug, "front");
              return (
                <li key={garment.slug}>
                  {/* The plate and the quick-view control are siblings: a
                      button inside a link is invalid markup. */}
                  <div className="group relative">
                    <Link href={`/collection/${garment.slug}`} className="block">
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-sand">
                        <Image
                          src={assets.display}
                          alt={garment.alt.front}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 26vw"
                          className="object-contain transition-transform duration-[1200ms] [transition-timing-function:var(--ease-drape)] group-hover:scale-[1.03]"
                        />
                      </div>
                      <span className="sr-only">{garment.name}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => openQuickView(garment.slug)}
                      className="t-label absolute bottom-0 right-0 border border-ink bg-paper px-4 py-3 opacity-0 transition-[opacity,background-color,color] duration-500 [transition-timing-function:var(--ease-settle)] focus-visible:opacity-100 group-hover:opacity-100 hover:bg-ink hover:text-paper"
                    >
                      Quick view
                      <span className="sr-only"> of {garment.name}</span>
                    </button>
                  </div>

                  <Link href={`/collection/${garment.slug}`} className="group block">
                    <p className="t-label mt-4 text-ink">
                      {String(garment.n).padStart(2, "0")} · {garment.name}
                    </p>
                    <p className="t-label mt-1 text-ink/70">
                      {garment.fabric} · {formatPrice(garment.price)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      </div>

      {/* ---- the facets, behind the Filters control ------------------------
          Mounted only while open — Overlay measures and traps focus on
          mount, so it must not sit rendered-but-hidden in the tree. */}
      {filtersOpen && (
        <Overlay onClose={() => setFiltersOpen(false)} labelledBy="filters-title" from="right">
          <div className="flex shrink-0 items-baseline justify-between border-b border-[var(--hairline)] px-5 py-4">
            <h2 id="filters-title" className="t-label">
              Filter
            </h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="t-label text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5">
            <Facet n="01" title="Motif">
              {(Object.keys(MOTIF_LABELS) as Motif[]).map((m) => (
                <Toggle key={m} pressed={f.motifs.has(m)} onClick={() => toggle("motifs", m)}>
                  {MOTIF_LABELS[m]}
                </Toggle>
              ))}
            </Facet>

            <Facet n="02" title="Colour">
              {COLOURS_IN_USE.map((c) => (
                <Toggle key={c} pressed={f.colours.has(c)} onClick={() => toggle("colours", c)}>
                  {COLOUR_LABELS[c]}
                </Toggle>
              ))}
            </Facet>

            <Facet n="03" title="Silhouette">
              {(Object.keys(TOP_LABELS) as TopStyle[]).map((t) => (
                <Toggle key={t} pressed={f.tops.has(t)} onClick={() => toggle("tops", t)}>
                  {TOP_LABELS[t]}
                </Toggle>
              ))}
            </Facet>

            <Facet n="04" title="Ground">
              {GROUNDS.map((g) => (
                <Toggle key={g} pressed={f.grounds.has(g)} onClick={() => toggle("grounds", g)}>
                  {g}
                </Toggle>
              ))}
            </Facet>

            <Facet n="05" title="Price">
              {(Object.keys(PRICE_LABELS) as PriceBand[]).map((b) => (
                <Toggle key={b} pressed={f.bands.has(b)} onClick={() => toggle("bands", b)}>
                  {PRICE_LABELS[b]}
                </Toggle>
              ))}
            </Facet>

            <Facet n="06" title="Views">
              <Toggle
                pressed={f.backOnly}
                onClick={() => setF((p) => ({ ...p, backOnly: !p.backOnly }))}
              >
                Photographed from behind
              </Toggle>
            </Facet>
          </div>

          {/* The way results actually change is live, one toggle at a time —
              this button is not a submit step. It exists because a drawer
              full of facets with no way out reads as unfinished, and because
              naming the count turns "close" into a small promise kept. */}
          <div className="shrink-0 border-t border-ink px-5 py-5">
            {active && (
              <button
                type="button"
                onClick={() => setF(EMPTY)}
                className="t-label mb-3 block w-full text-center text-terracotta transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="t-label block w-full border border-ink px-5 py-4 text-center transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              View {shown.length} {shown.length === 1 ? "piece" : "pieces"}
            </button>
          </div>
        </Overlay>
      )}
    </>
  );
}

function Facet({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-t border-[var(--hairline)] py-6 first:border-t-0 first:pt-0">
      <legend className="t-label text-ink">
        <span className="text-ink/50">{n}</span> · {title}
      </legend>
      <div className="mt-4 flex flex-wrap gap-px">{children}</div>
    </fieldset>
  );
}

function FilterMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path
        d="M3.5 5.5h17L14 13.2v6.1l-4-2.1v-4l-6.5-7.7z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Stands in for the select's stripped-out native arrow. Same 1.4px weight as
    the other marks, and pointer-events-none so the whole field stays clickable. */
function CaretMark() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      focusable="false"
      className="pointer-events-none absolute right-0 text-ink/70"
    >
      <path d="M5 9l7 7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Toggle({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`t-label border px-3 py-2 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
        pressed
          ? "border-terracotta bg-terracotta text-paper"
          : "border-[var(--hairline-strong)] text-ink hover:border-ink hover:bg-ink hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}
