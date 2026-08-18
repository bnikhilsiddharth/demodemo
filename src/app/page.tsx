import Image from "next/image";
import Link from "next/link";

import { Opening } from "@/components/home/Opening";
import { TheMaking } from "@/components/making/TheMaking";
import { SIGILS } from "@/components/motif/sigils";
import { GARMENTS, MADE_TO_ORDER_DAYS, formatPrice, getGarment } from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";

/**
 * The landing.
 *
 *   the opening    the name, big, with the five marks drawing themselves
 *   the making     three pieces painted as you scroll, the peacock slowest
 *   the collection all five at one size
 *   the atelier    the way in to a commission
 *
 * Earlier versions of this page carried a WebGL veil, two scroll-driven
 * sequences, three editorial spreads and a carousel — around fourteen screens
 * before a reader reached anything they could buy. What survives is the part
 * that only this house could show: a piece being painted.
 */
export default function Home() {
  const peacock = getGarment("peacock-dream");
  const peacockSigil = SIGILS.find((s) => s.slug === "peacock-dream");
  const elephant = getGarment("elephant-grace");
  const elephantSigil = SIGILS.find((s) => s.slug === "elephant-grace");
  const lotus = getGarment("lotus-flow");
  const lotusSigil = SIGILS.find((s) => s.slug === "lotus-flow");

  return (
    <div>
      <Opening />

      {/* The moving things on the page. The peacock runs at the brief's
          original pace — it is the longest piece the atelier makes, so the
          longest sequence suits it. The other two run at two thirds the
          scroll distance: the same five stages, a brisker cut. */}
      {peacock && peacockSigil && (
        <TheMaking
          garment={peacock}
          strokes={peacockSigil.strokes}
          id="peacock-making-heading"
          eyebrow="The hardest one"
          ground="#D9DCCB"
          paint="#2F6E6A"
          acts={[
            { n: "01", title: "Sage ground", line: "Yarn-dyed before weaving, so the colour is inside the thread and the greens have something to argue with." },
            { n: "02", title: "Where the eyes go", line: "The plume is pounced first and spaced by eye. No two eyes are the same width, which is what makes the tail move." },
            { n: "03", title: "The bird, in one pass", line: "Head, neck, body, then the fall. Stop halfway and the line thickens where the brush waited." },
            { n: "04", title: "Teal over gold", line: "The gold goes down first and is left bare in places. Teal is floated over it wet, so the metal reads through." },
            { n: "05", title: "Four days", line: "Three for the bird and a fourth for the plumes alone. It is the longest piece the atelier makes." },
          ]}
        />
      )}

      {elephant && elephantSigil && (
        <TheMaking
          garment={elephant}
          strokes={elephantSigil.strokes}
          id="elephant-making-heading"
          eyebrow="The oldest motif"
          vh={200}
          acts={[
            { n: "01", title: "One unbroken line", line: "The whole animal is a single outline, start to finish. Stop partway for even a minute and the line thickens where the brush waited." },
            { n: "02", title: "Rust, wet into wet", line: "The body fills in while the outline is still open, so colour and edge blur into each other by a hair rather than sitting as two separate marks." },
            { n: "03", title: "Olive for the walk", line: "Olive goes over dry rust for the ear, the tusk, the bend at the knee — the details that turn a standing shape into a walking one." },
            { n: "04", title: "The hem pair", line: "Two smaller elephants close the hem, facing in, with the temple-step border running the whole way round beneath them." },
            { n: "05", title: "Four days", line: "Most of it is the border, not the animal. The longest single element on the piece is the one nobody notices first." },
          ]}
        />
      )}

      {lotus && lotusSigil && (
        <TheMaking
          garment={lotus}
          strokes={lotusSigil.strokes}
          id="lotus-making-heading"
          eyebrow="Three stages, one flower"
          ground="#F1E9D6"
          paint="#C97C82"
          vh={200}
          acts={[
            { n: "01", title: "Bud, half, open", line: "All three sit on the same stem, so the eye reads one lotus across a day rather than three separate flowers." },
            { n: "02", title: "Rose before green", line: "The petals go down first, thinnest at the tip and heaviest at the base, so the colour looks like it is opening rather than filled in." },
            { n: "03", title: "The corset bloom", line: "The largest flower sits at the bodice, painted last so the rose is still fresh enough to take a second, darker pass into the centre." },
            { n: "04", title: "Green last", line: "Stem and leaf close every bloom, laid over dry rose and never under it — under, the green would grey the petal." },
            { n: "05", title: "Three days", line: "A full day is the corset bloom alone. The rest of the piece, legs and hem border included, takes the other two." },
          ]}
        />
      )}

      {/* All five, one size, under a single rule. */}
      <section className="grid12 mt-28 md:mt-40" aria-labelledby="collection-heading">
        <div className="col-span-12 flex items-baseline justify-between border-b border-ink pb-4">
          <h2 id="collection-heading" className="t-label text-ink">
            The collection
          </h2>
          <Link
            href="/collection"
            className="t-label text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
          >
            All five —
          </Link>
        </div>

        <ul className="col-span-12 mt-10 grid grid-cols-2 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-14 md:grid-cols-3 lg:grid-cols-5">
          {GARMENTS.map((g) => (
            <li key={g.slug}>
              <Link href={`/collection/${g.slug}`} className="group block">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-sand">
                  <Image
                    src={getViewAssets(g.slug, "front").display}
                    alt={g.alt.front}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 18vw"
                    className="object-contain transition-transform duration-[1200ms] [transition-timing-function:var(--ease-drape)] group-hover:scale-[1.03]"
                  />
                </div>
                <p className="t-label mt-4 text-ink">
                  {String(g.n).padStart(2, "0")} · {g.name}
                </p>
                <p className="t-label mt-1 text-ink/70">{formatPrice(g.price)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid12 mt-28 md:mt-40" aria-labelledby="atelier-heading">
        <div className="col-span-12 border-t border-ink pt-10 lg:col-span-7">
          <h2 id="atelier-heading" className="text-3xl leading-tight md:text-4xl">
            Everything is cut to the person who ordered it.
          </h2>
          <p className="t-body mt-6 max-w-[32rem] text-lg">
            There is no stock room. A piece takes {MADE_TO_ORDER_DAYS} from the
            day it is confirmed, and a motif that is not in the collection can
            be drawn.
          </p>
          <div className="mt-8 flex flex-wrap gap-px">
            <Link
              href="/contact"
              className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              Talk to the studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
