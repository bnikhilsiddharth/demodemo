"use client";

import { getGarment } from "@/data/garments";
import { useHydrated } from "@/lib/useHydrated";
import { useShop } from "@/store/shop";
import { useToasts } from "@/store/toasts";

/**
 * Wishlist toggle.
 *
 * Rendered as pressed/unpressed rather than as two different icons, and the
 * label changes with the state so it is legible without colour. Gated on
 * hydration because the pressed state comes out of localStorage.
 */
export function WishButton({ slug, className }: { slug: string; className?: string }) {
  const wishlist = useShop((s) => s.wishlist);
  const toggleWish = useShop((s) => s.toggleWish);
  const push = useToasts((s) => s.push);
  const hydrated = useHydrated();

  const garment = getGarment(slug);
  const wished = hydrated && wishlist.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={wished}
      onClick={() => {
        const nowWished = toggleWish(slug);
        push(
          nowWished
            ? `${garment?.name ?? "Saved"} put aside for later.`
            : `${garment?.name ?? "Removed"} taken off your list.`,
          () => toggleWish(slug),
        );
      }}
      className={`t-label border px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
        wished
          ? "border-ink bg-ink text-paper"
          : "border-[var(--hairline-strong)] text-ink/70 hover:border-ink hover:text-ink"
      } ${className ?? ""}`}
    >
      {wished ? "Saved" : "Save for later"}
    </button>
  );
}
