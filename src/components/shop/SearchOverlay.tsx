"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Overlay } from "@/components/chrome/Overlay";
import { COLOUR_LABELS, GARMENTS, MOTIF_LABELS, formatPrice } from "@/data/garments";
import { search, type SearchTarget } from "@/lib/search";
import { useUI } from "@/store/ui";

/** The site's own pages, so search reaches more than the catalogue. */
const PAGES: { href: string; title: string; detail: string; terms: string }[] = [
  { href: "/collection", title: "The collection", detail: "All five pieces", terms: "collection all pieces shop browse" },
  { href: "/craft", title: "The craft", detail: "Pigments, drawing, linen", terms: "craft process pigment dye miniature linen fabric sourcing how it is made" },
  { href: "/atelier", title: "Made to measure", detail: "Enquire about a custom piece", terms: "atelier made to measure custom bespoke enquiry commission" },
  { href: "/size-guide", title: "Size guide", detail: "Measurements in cm and inches", terms: "size guide sizing measurements fit cm inches how to measure" },
  { href: "/shipping", title: "Shipping", detail: "Times, costs, and where we send", terms: "shipping delivery post courier times cost international duties" },
  { href: "/returns", title: "Returns & exchange", detail: "Exchange, alteration, and faults", terms: "returns return exchange refund alteration swap size wrong fault" },
  { href: "/care", title: "Care", detail: "Washing hand-painted linen", terms: "care washing wash cleaning iron press storage" },
  { href: "/faq", title: "Questions", detail: "The ones we are actually asked", terms: "faq questions help returns exchange payment" },
  { href: "/contact", title: "Contact", detail: "How to reach the studio", terms: "contact email whatsapp instagram reach studio" },
];

/**
 * Search.
 *
 * Opens on the query being empty, which is deliberate: with a five-piece
 * collection the most useful thing an empty search box can do is show the
 * whole collection rather than an empty panel asking you to type.
 */
export function SearchOverlay() {
  const close = useUI((s) => s.close);
  const [query, setQuery] = useState("");

  const targets = useMemo<SearchTarget[]>(
    () => [
      ...GARMENTS.map((g) => ({
        href: `/collection/${g.slug}`,
        title: g.name,
        detail: `${g.fabric} · ${formatPrice(g.price)}`,
        haystack: [
          g.name,
          MOTIF_LABELS[g.motif],
          g.colours.map((c) => COLOUR_LABELS[c]).join(" "),
          g.fabric,
          g.paint,
          g.silhouette,
          g.virtues,
        ]
          .join(" ")
          .toLowerCase(),
      })),
      ...PAGES.map((p) => ({
        href: p.href,
        title: p.title,
        detail: p.detail,
        haystack: `${p.title} ${p.terms}`.toLowerCase(),
      })),
    ],
    [],
  );

  const hits = search(targets, query);
  const showing = query.trim()
    ? hits
    : GARMENTS.map((g) => ({
        href: `/collection/${g.slug}`,
        title: g.name,
        detail: `${g.fabric} · ${formatPrice(g.price)}`,
        haystack: "",
        score: 0,
      }));

  return (
    <Overlay onClose={close} labelledBy="search-title" from="top">
      <div className="grid12 shrink-0 border-b border-[var(--hairline)] py-4">
        <div className="col-span-12 lg:col-span-8 lg:col-start-3">
          <label htmlFor="search-title" className="t-label text-ink/70">
            Search
          </label>
          <input
            id="search-title"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="A motif, a colour, a page"
            autoComplete="off"
            className="mt-2 w-full border-b border-[var(--hairline-strong)] bg-transparent pb-3 text-2xl text-ink outline-none placeholder:text-ink/55 focus-visible:border-terracotta"
          />
        </div>
      </div>

      <div className="grid12 flex-1 overflow-y-auto py-5">
        <div className="col-span-12 lg:col-span-8 lg:col-start-3">
          <p className="t-label mb-2 text-ink/70" aria-live="polite">
            {query.trim()
              ? `${hits.length} ${hits.length === 1 ? "result" : "results"}`
              : "The collection"}
          </p>

          {showing.length === 0 ? (
            <div className="py-8">
              <p className="t-body">
                Nothing here matches “{query.trim()}”. The collection is five
                pieces, so it is a short list to look through by hand — and the
                motif you want may simply not have been painted yet.
              </p>
              <div className="mt-6 flex flex-wrap gap-px">
                <Link
                  href="/collection"
                  onClick={close}
                  className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
                >
                  See all five
                </Link>
                <Link
                  href="/atelier"
                  onClick={close}
                  className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
                >
                  Ask for it to be painted
                </Link>
              </div>
            </div>
          ) : (
            <ul>
              {showing.map((hit) => (
                <li
                  key={hit.href}
                  className="border-t border-[var(--hairline)] last:border-b"
                >
                  <Link
                    href={hit.href}
                    onClick={close}
                    className="flex items-baseline gap-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
                  >
                    <span>{hit.title}</span>
                    <span className="t-label ml-auto shrink-0 text-ink/70">
                      {hit.detail}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Overlay>
  );
}
