import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Care",
  description: "How to wash, dry and store hand-painted linen so the paint stays put.",
};

const STEPS: [string, string][] = [
  [
    "Wash cold, by hand",
    "Under 30°C, with a mild detergent and no bleach or enzyme powder. Turn the piece inside out first. Do not soak it for more than ten minutes — linen releases dye slowly and a long soak is what moves colour onto the undyed ground.",
  ],
  [
    "Do not wring it",
    "Press the water out between your palms, or roll the piece in a towel and press. Wringing twists the painted panel against itself, which is the one motion that will craze paint that has otherwise cured properly.",
  ],
  [
    "Dry flat, out of the sun",
    "Direct sun fades the olive and the rose first — they are the thinnest washes in the palette. Flat and in the shade, it dries in a few hours.",
  ],
  [
    "Iron from the reverse",
    "Medium heat, on the back of the fabric, never directly on the painting. If the piece needs steam, hold the iron above it rather than resting it on the motif.",
  ],
  [
    "Store on a hanger, not folded",
    "A fold across a painted area will eventually mark it. If it must be folded for travel, fold along an unpainted seam and unpack it the same day.",
  ],
];

export default function CarePage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Care
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          Hand-painted linen is more robust than it sounds and less forgiving
          than a print. Washed cold and dried flat, a piece will outlast the
          fashion for it. Put it through a machine once and you will see the
          difference.
        </p>
      </section>

      <section className="grid12 mt-16" aria-labelledby="how-heading">
        <h2 id="how-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          Five rules
        </h2>
        <ol className="col-span-12 mt-6 lg:col-span-8 lg:col-start-4 lg:mt-0">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="border-t border-[var(--hairline)] py-7 last:border-b">
              <div className="flex gap-5">
                <span className="t-label pt-1.5 text-ink/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg leading-snug">{title}</h3>
                  <p className="mt-2 text-sm leading-[1.75] text-ink/85">{body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid12 mt-24 md:mt-32" aria-labelledby="wrong-heading">
        <h2 id="wrong-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          If something goes wrong
        </h2>
        <div className="col-span-12 mt-6 lg:col-span-7 lg:col-start-4 lg:mt-0">
          <p className="t-body">
            Paint lifting at an edge, or a mark you cannot shift, is usually
            repairable — the studio painted it and can repaint it. Send a
            photograph before you try anything stronger on it, because the
            common household fixes are the ones that turn a small repair into a
            remake.
          </p>
          <Link
            href="/contact"
            className="t-label mt-8 inline-block border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            Send a photograph
          </Link>
        </div>
      </section>
    </div>
  );
}
