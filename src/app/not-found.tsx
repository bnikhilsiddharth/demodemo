import Link from "next/link";

import { GARMENTS } from "@/data/garments";

/**
 * Errors say what happened and what to do. Not "404 — page not found".
 */
export default function NotFound() {
  return (
    <div className="grid12 min-h-[70vh] items-center py-24">
      <div className="col-span-12 lg:col-span-5 lg:col-start-2">
        {/* A real h1: every page needs one, and on an error page it is the
            thing a screen reader should land on first. */}
        <h1 className="t-label text-ink/70">Nothing at this address</h1>
        <p className="t-body mt-6 text-lg">
          This page has either moved or was never painted. The collection is
          small enough that everything we make is one click away.
        </p>
        <Link
          href="/collection"
          className="t-label mt-8 inline-block border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
        >
          See all five pieces
        </Link>
      </div>

      <ul className="col-span-12 mt-14 lg:col-span-4 lg:col-start-8 lg:mt-0">
        {GARMENTS.map((g) => (
          <li key={g.slug} className="border-t border-[var(--hairline)] last:border-b">
            <Link
              href={`/collection/${g.slug}`}
              className="flex items-baseline gap-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
            >
              <span className="t-label text-ink/70">
                {String(g.n).padStart(2, "0")}
              </span>
              <span>{g.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
