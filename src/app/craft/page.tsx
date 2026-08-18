import type { Metadata } from "next";
import Link from "next/link";

import { GARMENTS, MADE_TO_ORDER_DAYS } from "@/data/garments";
import { PIGMENTS } from "@/data/pigments";

export const metadata: Metadata = {
  title: "The craft",
  description:
    "How the colours are mixed, how the motifs are drawn, and where the linen comes from.",
};

/** The making, in the order it happens. */
const PROCESS: [string, string, string][] = [
  [
    "01",
    "The drawing",
    "Every motif is drawn at full size on cotton rag first, and corrected there rather than on the cloth. A linen mistake cannot be lifted, so the paper takes all the indecision.",
  ],
  [
    "02",
    "The transfer",
    "The drawing is pricked along its outline and pounced through with charcoal — the same method used for wall paintings, and the reason the finished contour has no pencil under it.",
  ],
  [
    "03",
    "The ground",
    "Colours are mixed the morning they are used, in the quantity the day needs. Nothing is stored, which is why no two pieces carry exactly the same rust.",
  ],
  [
    "04",
    "The painting",
    "Contour first and in one pass, then the fill, then the detail. A single garment is two to four days at the table depending on how much border it carries.",
  ],
  [
    "05",
    "The setting",
    "Painted panels are cured flat for a full day, then pressed from the reverse. After that the piece is washable by hand, cold, and will outlast the fashion for it.",
  ],
];

export default function CraftPage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Nothing here is printed.
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          Every mark on every piece was made by a person holding a brush. That
          is the whole proposition, so this page shows the parts of it a
          photograph cannot: what the colours are, how the drawing gets onto
          the cloth, and where the cloth is from.
        </p>
      </section>

      {/* ---- the colours -------------------------------------------------- */}
      {/*
        This was a set of draggable spheres in a WebGL well: you pulled a
        colour into a ring and it revealed the dye story. It demonstrated well
        and sold nothing — it was the one interaction on the site that felt
        like a toy rather than like an atelier, and it hid seven pieces of
        genuinely good writing behind a drag most readers never performed.

        The stories are the point, so they are simply on the page. The swatch
        is a filled square at the size of a paint chip, which is how a studio
        actually shows a colour.
      */}
      <section className="grid12 mt-20 md:mt-28" aria-labelledby="colours-heading">
        <h2 id="colours-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          The colours
        </h2>

        <div className="col-span-12 mt-6 lg:col-span-9 lg:col-start-4 lg:mt-0">
          <p className="t-body text-lg">
            Everything in the collection is mixed from these seven. There is no
            eighth colour, and nothing is bought ready-made.
          </p>

          <dl className="mt-10">
            {PIGMENTS.map((pigment) => {
              const piece = pigment.carriedBy
                ? GARMENTS.find((g) => g.slug === pigment.carriedBy)
                : undefined;

              return (
                <div
                  key={pigment.key}
                  className="grid grid-cols-12 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] border-t border-[var(--hairline)] py-6 last:border-b"
                >
                  <dt className="col-span-12 flex items-center gap-4 md:col-span-3">
                    <span
                      aria-hidden
                      className="h-8 w-8 shrink-0 border border-[var(--hairline-strong)]"
                      style={{ background: `var(${pigment.token})` }}
                    />
                    <span className="text-lg">{pigment.name}</span>
                  </dt>

                  <dd className="col-span-12 mt-3 text-sm leading-[1.75] text-ink/85 md:col-span-7 md:mt-0">
                    {pigment.story}
                  </dd>

                  <dd className="col-span-12 mt-3 md:col-span-2 md:mt-0 md:text-right">
                    {piece ? (
                      <Link
                        href={`/collection/${piece.slug}`}
                        className="t-label text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
                      >
                        {piece.name}
                      </Link>
                    ) : (
                      <span className="t-label text-ink/55">Ground</span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* ---- process ------------------------------------------------------ */}
      <section className="grid12 mt-28 md:mt-40" aria-labelledby="process-heading">
        <h2 id="process-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          The process
        </h2>
        <ol className="col-span-12 mt-6 lg:col-span-9 lg:col-start-4 lg:mt-0">
          {PROCESS.map(([n, title, body]) => (
            <li
              key={n}
              className="grid grid-cols-12 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] border-t border-[var(--hairline)] py-7 last:border-b"
            >
              <span className="t-label col-span-12 text-ink/70 md:col-span-2">{n}</span>
              <h3 className="col-span-12 mt-2 text-lg md:col-span-3 md:mt-0">{title}</h3>
              <p className="col-span-12 mt-3 text-sm leading-[1.75] text-ink/85 md:col-span-7 md:mt-0">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- fabric sourcing ---------------------------------------------- */}
      <section className="grid12 mt-28 md:mt-40" aria-labelledby="fabric-heading">
        <h2 id="fabric-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          The linen
        </h2>

        <div className="col-span-12 mt-6 lg:col-span-6 lg:col-start-4 lg:mt-0">
          <p className="t-body text-lg leading-[1.75]">
            The cloth is a mid-weight handloom linen, bought
            greige and washed twice before anything is drawn on it. It is
            chosen for how it takes paint rather than for how it looks on the
            bolt — a tighter mill linen holds a crisper line, but the colour
            sits on top of it and never quite belongs to the cloth.
          </p>
          <p className="t-body mt-6">
            Two washes take out roughly four percent, which is why every piece
            is cut after the fabric has already shrunk rather than before. It
            is also why a made-to-order piece takes {MADE_TO_ORDER_DAYS} rather
            than a weekend.
          </p>
        </div>

        <dl className="col-span-12 mt-12 flex flex-col gap-3 lg:col-span-3 lg:col-start-10 lg:mt-0">
          {[
            ["Weave", "handloom, mid-weight"],
            ["Origin", "Handloom, south India"],
            ["Finish", "twice washed, unbleached"],
            ["Care", "cold hand wash, dry flat"],
          ].map(([term, value]) => (
            <div key={term} className="flex gap-5 border-t border-[var(--hairline)] pt-3">
              <dt className="t-label w-20 shrink-0 pt-1 text-ink/70">{term}</dt>
              <dd className="text-sm text-ink/85">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid12 mt-28 md:mt-40">
        <div className="col-span-12 border-t border-[var(--hairline)] pt-10 lg:col-span-6 lg:col-start-4">
          <p className="t-body text-lg">
            If you want a motif that is not in the collection, it can be drawn.
            That conversation starts in the atelier.
          </p>
        </div>
      </section>
    </div>
  );
}
