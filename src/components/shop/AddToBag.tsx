"use client";

import Link from "next/link";
import { useState } from "react";

import { SIZES, type Garment, type Size } from "@/data/garments";
import { useShop } from "@/store/shop";
import { useToasts } from "@/store/toasts";
import { useUI } from "@/store/ui";

interface Props {
  garment: Garment;
  /** Quick view has less room and skips the size-guide link. */
  compact?: boolean;
  onAdded?: () => void;
}

/**
 * Size picker and the add button.
 *
 * Nothing is preselected. Made-to-order means the size is cut for the buyer,
 * so a default here would be a guess the atelier then has to honour — the
 * control asks rather than assumes, and says so if you try to skip it.
 */
export function AddToBag({ garment, compact = false, onAdded }: Props) {
  const [size, setSize] = useState<Size | null>(null);
  const [missing, setMissing] = useState(false);
  const add = useShop((s) => s.add);
  const remove = useShop((s) => s.remove);
  const push = useToasts((s) => s.push);
  const openBag = useUI((s) => s.openBag);

  function onAdd() {
    if (!size) {
      // Errors say what happened and what to do.
      setMissing(true);
      return;
    }
    add(garment.slug, size, 1);
    push(`${garment.name}, size ${size}, is in your bag.`, () =>
      remove(garment.slug, size),
    );
    onAdded?.();
    openBag();
  }

  return (
    <div>
      <fieldset>
        <legend className="t-label text-ink/70">Size</legend>
        <div className="mt-4 flex flex-wrap gap-px">
          {SIZES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={size === option}
              onClick={() => {
                setSize(option);
                setMissing(false);
              }}
              className={`t-label border px-4 py-3 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
                size === option
                  ? "border-terracotta bg-terracotta text-paper"
                  : "border-[var(--hairline-strong)] text-ink/70 hover:border-ink hover:text-ink"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        {!compact && (
          <p className="t-label mt-3 text-ink/70">
            <Link
              href="/size-guide"
              className="underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
            >
              Size guide
            </Link>
            <span> · every piece is cut to order</span>
          </p>
        )}
      </fieldset>

      {/* Assertive: this is a correction to an action the buyer just tried to
          take, not an ambient status update. */}
      <p aria-live="assertive" className="t-label mt-4 text-clay">
        {missing ? "Choose a size first — each piece is cut to it." : ""}
      </p>

      <button
        type="button"
        onClick={onAdd}
        className="t-label mt-2 w-full border border-ink px-5 py-4 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
      >
        Add to bag
      </button>
    </div>
  );
}
