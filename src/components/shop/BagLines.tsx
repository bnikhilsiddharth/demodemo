"use client";

import Image from "next/image";
import Link from "next/link";

import { SIZES, formatPrice, getGarment, type Size } from "@/data/garments";
import { getViewAssets } from "@/lib/manifest";
import { useShop, type BagLine } from "@/store/shop";
import { useToasts } from "@/store/toasts";

interface Props {
  lines: BagLine[];
  /** The drawer is narrow; the cart page can afford a larger row. */
  compact?: boolean;
  onNavigate?: () => void;
}

/**
 * The bag rows, shared by the drawer and the cart page.
 *
 * Both surfaces show exactly the same controls — quantity, size, remove — so
 * they are one component rather than two that drift. Only the density differs.
 */
export function BagLines({ lines, compact = false, onNavigate }: Props) {
  const setQty = useShop((s) => s.setQty);
  const setSize = useShop((s) => s.setSize);
  const remove = useShop((s) => s.remove);
  const add = useShop((s) => s.add);
  const push = useToasts((s) => s.push);

  return (
    <ul>
      {lines.map((line) => {
        const garment = getGarment(line.slug);
        if (!garment) return null;
        const assets = getViewAssets(garment.slug, "front");

        return (
          <li
            key={`${line.slug}-${line.size}`}
            className="flex gap-4 border-t border-[var(--hairline)] py-5 last:border-b"
          >
            <Link
              href={`/collection/${garment.slug}`}
              onClick={onNavigate}
              className={`relative shrink-0 bg-sand ${compact ? "h-24 w-20" : "h-32 w-28"}`}
            >
              <Image
                src={assets.display}
                alt={garment.alt.front}
                fill
                sizes="112px"
                className="object-contain"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-3">
                <Link
                  href={`/collection/${garment.slug}`}
                  onClick={onNavigate}
                  className="truncate transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
                >
                  {garment.name}
                </Link>
                <span className="t-label ml-auto shrink-0 text-ink/70">
                  {formatPrice(garment.price * line.qty)}
                </span>
              </div>

              <p className="t-label mt-1 text-ink/70">{garment.fabric}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                {/* Size stays changeable in the bag. Made-to-order means a size
                    change is a different garment, not a swap at the warehouse,
                    so getting it wrong is expensive and it must be easy to fix
                    at the last moment. */}
                <label className="t-label flex items-center gap-2 text-ink/70">
                  <span className="sr-only">Size for {garment.name}</span>
                  <span aria-hidden>Size</span>
                  {/* Keeps the platform picker but not the platform's chrome —
                      the default bevelled box was the one control on the site
                      that did not match it. Same treatment as the collection's
                      sort control. */}
                  <span className="relative inline-flex items-center">
                    <select
                      value={line.size}
                      onChange={(event) => {
                        const to = event.target.value as Size;
                        setSize(line.slug, line.size, to);
                        push(`${garment.name} is now a ${to}.`);
                      }}
                      className="t-label cursor-pointer appearance-none border-b border-[var(--hairline-strong)] bg-transparent py-1 pl-0 pr-5 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink focus-visible:border-terracotta"
                    >
                      {SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                      focusable="false"
                      className="pointer-events-none absolute right-0 text-ink/70"
                    >
                      <path
                        d="M5 9l7 7 7-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </label>

                <div className="flex items-center gap-px">
                  <Stepper
                    label={`Fewer ${garment.name}`}
                    onClick={() => setQty(line.slug, line.size, line.qty - 1)}
                  >
                    −
                  </Stepper>
                  <span className="t-label min-w-8 border-y border-[var(--hairline-strong)] px-2 py-2 text-center text-ink">
                    {line.qty}
                  </span>
                  <Stepper
                    label={`More ${garment.name}`}
                    onClick={() => setQty(line.slug, line.size, line.qty + 1)}
                  >
                    +
                  </Stepper>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    remove(line.slug, line.size);
                    push(`${garment.name} taken out of your bag.`, () =>
                      add(line.slug, line.size, line.qty),
                    );
                  }}
                  className="t-label ml-auto text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Stepper({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="t-label border border-[var(--hairline-strong)] px-3 py-2 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:bg-ink hover:text-paper"
    >
      <span aria-hidden>{children}</span>
      <span className="sr-only">{label}</span>
    </button>
  );
}
