"use client";

import Link from "next/link";

import { formatPrice } from "@/data/garments";
import { FREE_SHIPPING_AT, bagSubtotal, shippingFor, useShop } from "@/store/shop";
import { useUI } from "@/store/ui";

import { Overlay } from "@/components/chrome/Overlay";

import { BagLines } from "./BagLines";

/**
 * The bag as a drawer.
 *
 * The brief asks for the cart to exist both as a page and as a drawer. This is
 * the same data and the same row controls as /cart — what it adds is that it
 * does not take you off the page you were shopping on.
 */
export function BagDrawer() {
  const close = useUI((s) => s.close);
  const bag = useShop((s) => s.bag);

  const subtotal = bagSubtotal(bag);
  const shipping = shippingFor(subtotal);
  const toFree = FREE_SHIPPING_AT - subtotal;

  return (
    <Overlay onClose={close} labelledBy="bag-drawer-title">
      <div className="flex shrink-0 items-baseline justify-between border-b border-[var(--hairline)] px-5 py-4">
        <h2 id="bag-drawer-title" className="t-label">
          Your bag
        </h2>
        <button
          type="button"
          onClick={close}
          className="t-label text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
        >
          Close
        </button>
      </div>

      {bag.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center px-5 py-10">
          <p className="t-body">
            Nothing in the bag yet. Five pieces exist, and each one is painted
            after you order it — so nothing here is waiting on a shelf.
          </p>
          <Link
            href="/collection"
            onClick={close}
            className="t-label mt-8 inline-block border border-ink px-5 py-4 text-center transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            See the collection
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-5">
            <BagLines lines={bag} compact onNavigate={close} />
          </div>

          <div className="shrink-0 border-t border-ink px-5 py-5">
            <p className="t-label flex justify-between text-ink/70">
              <span>Subtotal</span>
              <span className="text-ink">{formatPrice(subtotal)}</span>
            </p>
            <p className="t-label mt-2 flex justify-between text-ink/70">
              <span>Shipping</span>
              <span className="text-ink">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </span>
            </p>

            {toFree > 0 && (
              <p className="t-label mt-3 text-olive">
                {formatPrice(toFree)} more and shipping is on us
              </p>
            )}

            <Link
              href="/checkout"
              onClick={close}
              className="t-label mt-5 block border border-ink px-5 py-4 text-center transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              Checkout · {formatPrice(subtotal + shipping)}
            </Link>
            <Link
              href="/cart"
              onClick={close}
              className="t-label mt-3 block py-2 text-center text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
            >
              Open the full bag
            </Link>
          </div>
        </>
      )}
    </Overlay>
  );
}
