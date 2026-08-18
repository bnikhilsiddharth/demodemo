import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { GarmentViewer } from "@/components/lens/GarmentViewer";
import { AddToBag } from "@/components/shop/AddToBag";
import { SeenGarment } from "@/components/shop/SeenGarment";
import { WishButton } from "@/components/shop/WishButton";
import { GARMENTS, MADE_TO_ORDER_DAYS, formatPrice, getGarment } from "@/data/garments";
import { AT_A_GLANCE } from "@/data/policies";
import { getViewAssets, hasView } from "@/lib/manifest";

export function generateStaticParams() {
  return GARMENTS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const garment = getGarment(slug);
  if (!garment) return {};
  return {
    title: garment.name,
    description: garment.meaning.split(". ")[0] + ".",
  };
}

export default async function GarmentPage({ params }: PageProps<"/collection/[slug]">) {
  const { slug } = await params;
  const garment = getGarment(slug);
  if (!garment) notFound();

  const front = getViewAssets(garment.slug, "front");
  const macros = front.macros;

  const spec: [string, string][] = [
    ["Fabric", garment.fabric],
    ["Paint", garment.paint],
    ["Silhouette", garment.silhouette],
    ["Made", `to order, ${MADE_TO_ORDER_DAYS}`],
  ];

  return (
    <article>
      {/* ---- hero -------------------------------------------------------- */}
      {/*
        Built around the lens rather than around the buy button.

        The garment runs wide and tall on the left with its three detail pins
        laid over it, so the first thing the page offers is somewhere to look.
        The buying column is bottom-aligned against it — the two columns start
        at different heights on purpose, because a shared top edge is what makes
        an image-left / details-right split read as a product card. The name
        breaks back across the gutter for the same reason.

        Fabric, paint and silhouette have moved down to sit with the motif
        writing, which is where someone reads them. What stays up here is only
        what a decided buyer needs: price, size, bag.
      */}
      {/*
        Eight columns of garment against four of detail, sharing a gutter
        rather than leaving a whole empty column between them.

        The previous split ran 7 and 4 with column 8 left blank, and hung the
        two on a shared bottom edge with the name pulled back across the
        gutter. On a wide screen that read as a stranded caption: a band of
        dead paper down the middle, and a title that lined up with nothing.
        Both columns now start at the same top edge and every line in the
        detail column shares one left margin.
      */}
      {/*
        Sticky plate, scrolling detail.

        The photograph is the thing worth looking at and it used to scroll out
        of view within one flick, after which every fact about the cloth was
        read against nothing. Pinning it and letting the writing travel past is
        how Dior and Saint Laurent hold a product image, and it is what closes
        the dead space this column used to leave — the detail is now long
        enough to justify the height the plate wants.

        Sticky only from lg. On a narrow screen a pinned image would eat the
        viewport the text needs.
      */}
      <div className="grid12 items-start pt-8 md:pt-14">
        <div className="col-span-12 lg:col-span-7 lg:sticky lg:top-[calc(var(--header)+1.25rem)]">
          <GarmentViewer
            garment={garment}
            views={{
              front,
              ...(hasView(garment.slug, "back")
                ? { back: getViewAssets(garment.slug, "back") }
                : {}),
            }}
          />
        </div>

        <div className="col-span-12 mt-10 lg:col-span-5 lg:col-start-8 lg:mt-0">
          <p className="t-label text-ink/70">
            Piece {String(garment.n).padStart(2, "0")}
          </p>

          {/* Display use 3 of 4. */}
          <h1 className="t-display-sm mt-4">{garment.name}</h1>

          <p className="t-deva mt-2">{garment.devanagari}</p>

          <p className="t-label mt-5 text-terracotta">{garment.virtues}</p>

          <hr className="rule my-8" />

          <p className="t-label text-ink/70">Price</p>
          <p className="mt-2 text-2xl">{formatPrice(garment.price)}</p>
          <p className="t-label mt-2 text-ink/70">Inclusive of all taxes</p>

          <hr className="rule my-8" />

          <AddToBag garment={garment} />
          <WishButton slug={garment.slug} className="mt-3 w-full" />

          {/*
            The fit reference, directly under the buying controls. A plate on
            its own says what the garment looks like on one particular body and
            nothing about yours.
          */}
          <dl className="mt-8 border-t border-[var(--hairline)] pt-5">
            <div className="flex gap-5">
              <dt className="t-label w-24 shrink-0 pt-0.5 text-ink/70">Fit</dt>
              <dd className="text-sm text-ink/85">
                Model is {garment.fit.modelHeight} and wears a{" "}
                {garment.fit.modelWears}.
                <span className="mt-2 block text-ink/70">{garment.fit.note}</span>
              </dd>
            </div>
          </dl>

          {/* ---- the motif ---- */}
          <h2 className="t-label mt-14 border-t border-ink pt-5 text-ink">
            The motif
          </h2>
          <p className="t-body mt-5 leading-[1.75]">{garment.meaning}</p>
          <p className="t-label mt-6 text-olive">{garment.making}</p>

          <dl className="mt-8">
            {spec.map(([term, value]) => (
              <div key={term} className="flex gap-5 border-t border-[var(--hairline)] py-3">
                <dt className="t-label w-24 shrink-0 pt-1 text-ink/70">{term}</dt>
                <dd className="text-sm text-ink/85">{value}</dd>
              </div>
            ))}
          </dl>

          {/* ---- the cloth ---- */}
          <h2 className="t-label mt-14 border-t border-ink pt-5 text-ink">
            The cloth
          </h2>
          <dl className="mt-5">
            {(
              [
                ["Composition", garment.cloth.composition],
                ["Weight", garment.cloth.weight],
                ["Weave", garment.cloth.weave],
                ["Finish", garment.cloth.finish],
              ] as [string, string][]
            ).map(([term, value]) => (
              <div key={term} className="flex gap-5 border-t border-[var(--hairline)] py-3">
                <dt className="t-label w-24 shrink-0 pt-1 text-ink/70">{term}</dt>
                <dd className="text-sm text-ink/85">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="t-body mt-6 text-sm leading-[1.75]">{garment.cloth.hand}</p>
          <p className="t-label mt-6 text-olive">{garment.cloth.care}</p>
          <Link
            href="/care"
            className="t-label mt-4 inline-block text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
          >
            Full care
          </Link>

          {/* ---- the register ---- */}
          {/*
            No stock numbers and no seasons, so the only honest scarcity a
            made-to-order house has is time: when the drawing was first cut,
            and how many days it takes at the table.
          */}
          <h2 className="t-label mt-14 border-t border-ink pt-5 text-ink">
            The register
          </h2>
          <dl className="mt-5">
            <div className="flex gap-5 border-t border-[var(--hairline)] py-3">
              <dt className="t-label w-24 shrink-0 pt-1 text-ink/70">First painted</dt>
              <dd className="text-sm text-ink/85">{garment.register.painted}</dd>
            </div>
            <div className="flex gap-5 border-t border-[var(--hairline)] py-3">
              <dt className="t-label w-24 shrink-0 pt-1 text-ink/70">At the table</dt>
              <dd className="text-sm text-ink/85">
                {garment.register.days} days per piece
              </dd>
            </div>
            <div className="flex gap-5 border-t border-[var(--hairline)] py-3">
              <dt className="t-label w-24 shrink-0 pt-1 text-ink/70">Yours in</dt>
              <dd className="text-sm text-ink/85">{MADE_TO_ORDER_DAYS}</dd>
            </div>
          </dl>

          {/* ---- ordering it ---- */}
          <h2 className="t-label mt-14 border-t border-ink pt-5 text-ink">
            Ordering it
          </h2>
          <dl className="mt-5">
            {AT_A_GLANCE.map((p) => (
              <div key={p.term} className="border-t border-[var(--hairline)] py-3">
                <dt className="t-label text-ink">{p.term}</dt>
                <dd className="mt-1 text-sm text-ink/70">{p.detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/shipping"
              className="t-label text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
            >
              Shipping
            </Link>
            <Link
              href="/returns"
              className="t-label text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
            >
              Returns & exchange
            </Link>
          </div>
        </div>
      </div>

      {/* Records the visit for the "recently viewed" rail. Renders nothing. */}
      <SeenGarment slug={garment.slug} />

      {/* ---- detail reel ------------------------------------------------- */}
      <section className="mt-24 md:mt-36" aria-labelledby="detail-heading">
        <div className="grid12">
          <h2 id="detail-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
            In detail
          </h2>
        </div>

        <ul className="grid12 mt-6 gap-y-10">
          {macros.map((macro) => (
            <li key={macro.n} className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="relative aspect-[4/5] w-full bg-sand">
                <Image
                  src={macro.src}
                  alt={`${macro.label} — ${garment.alt.front}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <p className="t-label mt-3 text-ink/70">
                {String(macro.n).padStart(2, "0")} · {macro.label}
              </p>
              <p className="mt-2 text-sm text-ink/75">{macro.caption}</p>
            </li>
          ))}
        </ul>
      </section>

      {/*
        One closing section, not two.

        This page used to end with "Also painted" as a text list and then
        "You were looking at" as a row of photographs — two lists of the same
        four garments, one under the other, differing only in whether you had
        happened to click them yet. The recently-viewed rail earns its place
        on the bag and wishlist pages, where there is nothing else to show;
        here the whole collection is four pieces long, so showing all of them
        as plates is both shorter and more useful.
      */}
      <section className="grid12 mt-28 md:mt-40" aria-labelledby="more-heading">
        <h2 id="more-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          Also painted
        </h2>
        <ul className="col-span-12 mt-6 grid grid-cols-2 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-10 lg:col-span-9 lg:col-start-4 lg:mt-0 lg:grid-cols-4">
          {GARMENTS.filter((g) => g.slug !== garment.slug).map((other) => (
            <li key={other.slug}>
              <Link href={`/collection/${other.slug}`} className="group block">
                <div className="relative aspect-[3/4] w-full bg-sand">
                  <Image
                    src={getViewAssets(other.slug, "front").display}
                    alt={other.alt.front}
                    fill
                    sizes="(max-width: 1024px) 50vw, 20vw"
                    className="object-contain transition-opacity duration-700 [transition-timing-function:var(--ease-settle)] group-hover:opacity-90"
                  />
                </div>
                <p className="t-label mt-3 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] group-hover:text-terracotta">
                  {String(other.n).padStart(2, "0")} · {other.name}
                </p>
                <p className="t-label mt-1 text-ink/60">{formatPrice(other.price)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
