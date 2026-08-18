"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { MADE_TO_ORDER_DAYS, formatPrice, getGarment } from "@/data/garments";
import { useHydrated } from "@/lib/useHydrated";
import { useShop } from "@/store/shop";

/**
 * The confirmation.
 *
 * Reads the order back out of localStorage by id rather than being handed it
 * through router state, so a refresh — or the client pasting the URL to
 * someone — still shows the order rather than an empty screen.
 */
export function Confirmed() {
  const params = useSearchParams();
  const orders = useShop((s) => s.orders);
  const hydrated = useHydrated();

  const id = params.get("order");
  const order = orders.find((o) => o.id === id) ?? orders[0];

  if (!hydrated) {
    return (
      <div className="grid12 py-24">
        <p className="t-label col-span-12 text-ink/70">Finding your order…</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="pb-24">
        <section className="grid12 pt-10 md:pt-16">
          <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
            We cannot find that order.
          </h1>
          <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
            An order is held in the browser it was placed from, so a different
            browser — or a cleared history — will not have it. If you placed
            one just now, write to the atelier with your name and it will be
            found.
          </p>
        </section>
        <div className="grid12 mt-10">
          <Link
            href="/collection"
            className="t-label col-span-12 w-fit border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper lg:col-span-6"
          >
            Back to the collection
          </Link>
        </div>
      </div>
    );
  }

  const placed = new Date(order.placedAt);
  const ready = new Date(placed);
  ready.setDate(ready.getDate() + 14);

  const dateFmt = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <p className="t-label col-span-12 text-terracotta">Order placed</p>
        <h1 className="col-span-12 mt-4 text-4xl leading-tight lg:col-span-7">
          The studio has it, {order.name.split(" ")[0]}.
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-4">
          Painting begins today. It takes {MADE_TO_ORDER_DAYS}, and we will
          send a photograph to {order.email} before it is packed.
        </p>
      </section>

      <div className="grid12 mt-12">
        <dl className="col-span-12 lg:col-span-4">
          <div className="border-t border-ink pt-4">
            <dt className="t-label text-ink/70">Order number</dt>
            <dd className="mt-2 text-2xl">{order.id}</dd>
          </div>
          <div className="mt-8 border-t border-[var(--hairline)] pt-4">
            <dt className="t-label text-ink/70">Placed</dt>
            <dd className="mt-2 text-sm">{dateFmt.format(placed)}</dd>
          </div>
          <div className="mt-8 border-t border-[var(--hairline)] pt-4">
            <dt className="t-label text-ink/70">Expected to be finished by</dt>
            <dd className="mt-2 text-sm">{dateFmt.format(ready)}</dd>
          </div>
          <div className="mt-8 border-t border-[var(--hairline)] pt-4">
            <dt className="t-label text-ink/70">Going to</dt>
            <dd className="mt-2 text-sm">{order.city}</dd>
          </div>
        </dl>

        <div className="col-span-12 mt-12 lg:col-span-7 lg:col-start-6 lg:mt-0">
          <h2 className="t-label text-ink/70">Being painted</h2>
          <ul className="mt-4">
            {order.lines.map((line) => {
              const garment = getGarment(line.slug);
              if (!garment) return null;
              return (
                <li
                  key={`${line.slug}-${line.size}`}
                  className="flex items-baseline gap-4 border-t border-[var(--hairline)] py-4"
                >
                  <Link
                    href={`/collection/${line.slug}`}
                    className="transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
                  >
                    {garment.name}
                  </Link>
                  <span className="t-label text-ink/70">
                    size {line.size} · ×{line.qty}
                  </span>
                  <span className="t-label ml-auto text-ink">
                    {formatPrice(garment.price * line.qty)}
                  </span>
                </li>
              );
            })}
          </ul>

          <dl className="mt-2">
            <div className="flex justify-between border-t border-[var(--hairline)] py-3">
              <dt className="t-label text-ink/70">Shipping</dt>
              <dd className="t-label text-ink">
                {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-y border-ink py-4">
              <dt className="t-label text-ink">Total</dt>
              <dd className="t-label text-ink">{formatPrice(order.total)}</dd>
            </div>
          </dl>

          <p className="t-label mt-6 border-t border-[var(--hairline)] pt-6 text-ink/70">
            An invoice follows by email once the atelier has confirmed your
            measurements. Nothing is charged before that.
          </p>

          <div className="mt-8 flex flex-wrap gap-px">
            <Link
              href="/collection"
              className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
            >
              Back to the collection
            </Link>
            <Link
              href="/contact"
              className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
            >
              Change something on this order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
