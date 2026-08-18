"use client";

import Link from "next/link";

import { formatPrice } from "@/data/garments";
import { useHydrated } from "@/lib/useHydrated";
import { FREE_SHIPPING_AT, bagSubtotal, shippingFor, useShop } from "@/store/shop";

import { BagLines } from "./BagLines";
import { RecentlyViewed } from "./RecentlyViewed";

export function CartPage() {
  const bag = useShop((s) => s.bag);
  const hydrated = useHydrated();

  const subtotal = bagSubtotal(bag);
  const shipping = shippingFor(subtotal);
  const toFree = FREE_SHIPPING_AT - subtotal;

  // Until localStorage has been read the bag is unknown, not empty. Showing
  // the empty state first and then filling it in would tell the buyer their
  // bag was emptied every time they opened this page.
  if (!hydrated) {
    return (
      <div className="grid12 py-24">
        <p className="t-label col-span-12 text-ink/70">Opening your bag…</p>
      </div>
    );
  }

  if (bag.length === 0) {
    return (
      <div className="pb-24">
        <section className="grid12 pt-10 md:pt-16">
          <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
            Your bag is empty.
          </h1>
          <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
            Nothing is waiting on a shelf — every piece is painted after it is
            ordered, so the bag stays empty until you choose one and a size.
          </p>
        </section>

        <div className="grid12 mt-10">
          <div className="col-span-12 flex flex-wrap gap-px lg:col-span-6">
            <Link
              href="/collection"
              className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              See the collection
            </Link>
            <Link
              href="/craft"
              className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
            >
              How it is made
            </Link>
          </div>
        </div>

        <RecentlyViewed />
      </div>
    );
  }

  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Your bag
        </h1>
      </section>

      <div className="grid12 mt-10">
        <div className="col-span-12 lg:col-span-7">
          <BagLines lines={bag} />
        </div>

        <aside className="col-span-12 mt-10 lg:col-span-4 lg:col-start-9 lg:mt-0">
          <h2 className="t-label text-ink/70">Summary</h2>

          <dl className="mt-5">
            <div className="flex justify-between border-t border-[var(--hairline)] py-3">
              <dt className="t-label text-ink/70">Subtotal</dt>
              <dd className="t-label text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between border-t border-[var(--hairline)] py-3">
              <dt className="t-label text-ink/70">Shipping</dt>
              <dd className="t-label text-ink">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-y border-ink py-4">
              <dt className="t-label text-ink">Total</dt>
              <dd className="t-label text-ink">{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>

          {toFree > 0 && (
            <p className="t-label mt-4 text-olive">
              {formatPrice(toFree)} more and shipping is on us
            </p>
          )}

          <Link
            href="/checkout"
            className="t-label mt-6 block border border-ink px-5 py-4 text-center transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            Checkout
          </Link>

          <p className="t-label mt-5 text-ink/70">
            Each piece is painted to order and takes 12 to 14 days. Nothing
            ships before it is finished.
          </p>
        </aside>
      </div>

      <RecentlyViewed />
    </div>
  );
}
