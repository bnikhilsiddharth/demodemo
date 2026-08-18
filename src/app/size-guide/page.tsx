import type { Metadata } from "next";
import Link from "next/link";

import { SizeTable } from "@/components/shop/SizeTable";

export const metadata: Metadata = {
  title: "Size guide",
  description:
    "Measurements in centimetres and inches, and how to take them yourself.",
};

const HOW: [string, string][] = [
  [
    "Bust",
    "Around the fullest part, with the tape level under the arms and not pulled tight. Wear the bra you would wear with the piece — it changes this measurement more than anything else here.",
  ],
  [
    "Waist",
    "The narrowest part, usually just above the navel. Bend to one side; the crease is your natural waist, which is often higher than where trousers sit.",
  ],
  [
    "Hip",
    "Around the fullest part, roughly 20 cm below the waist, feet together.",
  ],
  [
    "Height",
    "Without shoes, against a wall. This sets the palazzo length, so it matters more here than in ready-to-wear.",
  ],
];

export default function SizeGuidePage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Size guide
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          These are body measurements, not garment measurements — the piece is
          cut with its own ease on top. If you are between two sizes, send both
          and the studio will cut to you rather than to the chart.
        </p>
      </section>

      <section className="grid12 mt-16" aria-labelledby="table-heading">
        <h2 id="table-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          The chart
        </h2>
        <div className="col-span-12 mt-6 lg:col-span-9 lg:col-start-4 lg:mt-0">
          <SizeTable />
        </div>
      </section>

      <section className="grid12 mt-24 md:mt-32" aria-labelledby="how-heading">
        <h2 id="how-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          How to measure
        </h2>
        <dl className="col-span-12 mt-6 lg:col-span-7 lg:col-start-4 lg:mt-0">
          {HOW.map(([term, body]) => (
            <div key={term} className="border-t border-[var(--hairline)] py-6 last:border-b">
              <dt className="text-lg">{term}</dt>
              <dd className="mt-2 text-sm leading-[1.75] text-ink/85">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid12 mt-24 md:mt-32">
        <div className="col-span-12 border-t border-[var(--hairline)] pt-10 lg:col-span-6 lg:col-start-4">
          <p className="t-body text-lg">
            Still unsure? Send your measurements and the studio will tell you
            which size it would cut, before you order anything.
          </p>
          <Link
            href="/atelier"
            className="t-label mt-8 inline-block border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            Ask the studio
          </Link>
        </div>
      </section>
    </div>
  );
}
