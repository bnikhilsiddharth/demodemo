"use client";

import Image from "next/image";
import Link from "next/link";

import { Overlay } from "@/components/chrome/Overlay";
import { formatPrice, getGarment } from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";
import { useUI } from "@/store/ui";

import { AddToBag } from "./AddToBag";
import { WishButton } from "./WishButton";

/**
 * Quick view from the grid.
 *
 * Enough to decide with — the plate, the motif line, the price, size and bag —
 * and a way through to the full page for the lens, which is the thing quick
 * view deliberately does not try to reproduce at this size.
 */
export function QuickView({ slug }: { slug: string }) {
  const close = useUI((s) => s.close);
  const garment = getGarment(slug);
  if (!garment) return null;

  const assets = getViewAssets(garment.slug, "front");

  return (
    <Overlay onClose={close} labelledBy="quickview-title">
      <div className="flex shrink-0 items-baseline justify-between border-b border-[var(--hairline)] px-5 py-4">
        <p className="t-label text-ink/70">
          Piece {String(garment.n).padStart(2, "0")}
        </p>
        <button
          type="button"
          onClick={close}
          className="t-label text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
        >
          Close
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        <div className="relative aspect-[3/4] w-full bg-sand">
          <Image
            src={assets.display}
            alt={garment.alt.front}
            fill
            sizes="(max-width: 480px) 100vw, 30rem"
            className="object-contain"
          />
        </div>

        <h2 id="quickview-title" className="mt-6 text-2xl">
          {garment.name}
        </h2>
        <p className="t-deva mt-1">{garment.devanagari}</p>
        <p className="t-label mt-4 text-terracotta">{garment.virtues}</p>
        <p className="t-label mt-4 text-ink">{formatPrice(garment.price)}</p>

        <p className="t-body mt-5 text-sm">{garment.meaning}</p>
        <p className="t-label mt-4 text-olive">{garment.making}</p>

        {/* Same fit reference as the full page — a size is chosen here too. */}
        <p className="t-label mt-5 text-ink/70">
          Model is {garment.fit.modelHeight} and wears a {garment.fit.modelWears}
        </p>

        <hr className="rule my-6" />

        <AddToBag garment={garment} compact onAdded={close} />
        <WishButton slug={garment.slug} className="mt-3 w-full" />

        <Link
          href={`/collection/${garment.slug}`}
          onClick={close}
          className="t-label mt-4 block py-2 text-center text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
        >
          Open the full piece to zoom in
        </Link>
      </div>
    </Overlay>
  );
}
