"use client";

import Image from "next/image";
import Link from "next/link";

import { formatPrice, getGarment } from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";
import { useHydrated } from "@/lib/useHydrated";
import { useShop } from "@/store/shop";
import { useUI } from "@/store/ui";

import { WishButton } from "./WishButton";

export function WishlistPage() {
  const wishlist = useShop((s) => s.wishlist);
  const openQuickView = useUI((s) => s.openQuickView);
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <div className="grid12 py-24">
        <p className="t-label col-span-12 text-ink/70">Finding what you saved…</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="pb-24">
        <section className="grid12 pt-10 md:pt-16">
          <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
            Nothing saved yet.
          </h1>
          <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
            Save a piece and it waits here — useful when you are deciding
            between two motifs, which is the decision most people end up
            making.
          </p>
        </section>
        <div className="grid12 mt-10">
          <Link
            href="/collection"
            className="t-label col-span-12 inline-block w-fit border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper lg:col-span-6"
          >
            See the collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Saved for later
        </h1>
        <p className="t-label col-span-12 mt-6 text-ink/70 lg:col-span-3 lg:col-start-10 lg:mt-2">
          {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"}
        </p>
      </section>

      <ul className="grid12 mt-10 gap-y-14">
        {wishlist.map((slug) => {
          const garment = getGarment(slug);
          if (!garment) return null;
          const assets = getViewAssets(slug, "front");

          return (
            <li key={slug} className="col-span-12 sm:col-span-6 lg:col-span-4">
              <Link href={`/collection/${slug}`} className="group block">
                <div className="relative aspect-[3/4] w-full bg-sand">
                  <Image
                    src={assets.display}
                    alt={garment.alt.front}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 flex items-baseline gap-4">
                  <span className="t-label text-ink/70">
                    {String(garment.n).padStart(2, "0")}
                  </span>
                  <span className="text-lg transition-colors duration-500 [transition-timing-function:var(--ease-settle)] group-hover:text-terracotta">
                    {garment.name}
                  </span>
                  <span className="t-label ml-auto text-ink/70">
                    {formatPrice(garment.price)}
                  </span>
                </div>
              </Link>

              <div className="mt-4 flex flex-wrap gap-px">
                <button
                  type="button"
                  onClick={() => openQuickView(slug)}
                  className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
                >
                  Choose a size
                </button>
                <WishButton slug={slug} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
