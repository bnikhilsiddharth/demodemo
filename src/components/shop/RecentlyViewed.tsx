"use client";

import Image from "next/image";
import Link from "next/link";

import { getGarment } from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";
import { useHydrated } from "@/lib/useHydrated";
import { useShop } from "@/store/shop";

/**
 * Recently viewed.
 *
 * Renders nothing at all until there is a second piece to show: on a
 * five-piece site, a "recently viewed" rail containing only the page you are
 * standing on is noise pretending to be a feature.
 */
export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const recent = useShop((s) => s.recent);
  const hydrated = useHydrated();

  if (!hydrated) return null;

  const shown = recent.filter((slug) => slug !== exclude).slice(0, 4);
  if (shown.length === 0) return null;

  return (
    <section className="grid12 mt-28 md:mt-40" aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
        You were looking at
      </h2>
      <ul className="col-span-12 mt-6 grid grid-cols-2 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-8 lg:col-span-9 lg:col-start-4 lg:mt-0 lg:grid-cols-4">
        {shown.map((slug) => {
          const garment = getGarment(slug);
          if (!garment) return null;
          const assets = getViewAssets(slug, "front");

          return (
            <li key={slug}>
              <Link href={`/collection/${slug}`} className="group block">
                <div className="relative aspect-[3/4] w-full bg-sand">
                  <Image
                    src={assets.display}
                    alt={garment.alt.front}
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    className="object-contain"
                  />
                </div>
                <p className="t-label mt-3 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] group-hover:text-terracotta">
                  {String(garment.n).padStart(2, "0")} · {garment.name}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
