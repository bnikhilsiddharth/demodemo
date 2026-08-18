import type { Metadata } from "next";
import Link from "next/link";

import { formatPrice } from "@/data/garments";
import { FREE_SHIPPING_AT, SHIPPING, SHIPPING_FLAT } from "@/data/policies";

export const metadata: Metadata = {
  title: "Shipping",
  description: "How long a piece takes, what delivery costs, and how it travels.",
};

export default function ShippingPage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Shipping
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          Almost all of the wait is painting, not posting. A piece leaves the
          atelier the day after it is finished, and the courier is the quick
          part.
        </p>
      </section>

      <section className="grid12 mt-16" aria-labelledby="times-heading">
        <h2 id="times-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          Times
        </h2>
        <dl className="col-span-12 mt-6 lg:col-span-8 lg:col-start-4 lg:mt-0">
          {SHIPPING.map((p) => (
            <div key={p.term} className="border-t border-[var(--hairline)] py-7 last:border-b">
              <dt className="text-lg">{p.term}</dt>
              <dd className="mt-2 text-sm leading-[1.75] text-ink/85">{p.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid12 mt-24 md:mt-32" aria-labelledby="cost-heading">
        <h2 id="cost-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          What it costs
        </h2>
        <div className="col-span-12 mt-6 lg:col-span-6 lg:col-start-4 lg:mt-0">
          <dl>
            <div className="flex items-baseline justify-between border-t border-[var(--hairline)] py-4">
              <dt className="text-sm">Within India</dt>
              <dd className="t-label text-ink">{formatPrice(SHIPPING_FLAT)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[var(--hairline)] py-4">
              <dt className="text-sm">Orders over {formatPrice(FREE_SHIPPING_AT)}</dt>
              <dd className="t-label text-ink">Free</dd>
            </div>
            <div className="flex items-baseline justify-between border-y border-[var(--hairline)] py-4">
              <dt className="text-sm">Rest of the world</dt>
              <dd className="t-label text-ink">Quoted at checkout</dd>
            </div>
          </dl>

          <p className="t-body mt-8 text-sm">
            Duties and import charges outside India are the buyer&rsquo;s. The
            atelier will tell you the likely figure before you commit rather
            than leaving it to arrive with the parcel.
          </p>

          <Link
            href="/returns"
            className="t-label mt-8 inline-block border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            Returns & exchange
          </Link>
        </div>
      </section>
    </div>
  );
}
