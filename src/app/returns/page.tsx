import type { Metadata } from "next";
import Link from "next/link";

import { RETURNS } from "@/data/policies";

export const metadata: Metadata = {
  title: "Returns & exchange",
  description:
    "Exchange within 14 days, free alteration within 30, and what happens if something is wrong.",
};

export default function ReturnsPage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Returns & exchange
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          Every piece is cut to measurements you gave us, so the usual rules do
          not quite apply. What follows is what we will actually do, written
          plainly rather than as terms.
        </p>
      </section>

      <section className="grid12 mt-16" aria-labelledby="policy-heading">
        <h2 id="policy-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          The position
        </h2>
        <dl className="col-span-12 mt-6 lg:col-span-8 lg:col-start-4 lg:mt-0">
          {RETURNS.map((p) => (
            <div key={p.term} className="border-t border-[var(--hairline)] py-7 last:border-b">
              <dt className="text-lg">{p.term}</dt>
              <dd className="mt-2 text-sm leading-[1.75] text-ink/85">{p.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid12 mt-24 md:mt-32" aria-labelledby="how-heading">
        <h2 id="how-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          How to start one
        </h2>
        <div className="col-span-12 mt-6 lg:col-span-7 lg:col-start-4 lg:mt-0">
          <p className="t-body">
            Write to the atelier with your order number and a photograph. There
            is no form and no ticket number — the person who reads it is the
            person who made the piece, and they will tell you what can be done
            before you send anything back.
          </p>
          <div className="mt-8 flex flex-wrap gap-px">
            <Link
              href="/contact"
              className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              Write to the atelier
            </Link>
            <Link
              href="/size-guide"
              className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
            >
              Check the measurements
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
