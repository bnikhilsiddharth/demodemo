"use client";

import { BagDrawer } from "@/components/shop/BagDrawer";
import { QuickView } from "@/components/shop/QuickView";
import { SearchOverlay } from "@/components/shop/SearchOverlay";
import { useUI } from "@/store/ui";

/**
 * Renders whichever overlay is open.
 *
 * Each is mounted only while open rather than rendered hidden: they all move
 * focus on mount and lock the page, and a hidden-but-mounted dialog that does
 * either of those is a focus trap with no way out.
 */
export function Surfaces() {
  const surface = useUI((s) => s.surface);

  switch (surface.kind) {
    case "bag":
      return <BagDrawer />;
    case "search":
      return <SearchOverlay />;
    case "quickview":
      return <QuickView slug={surface.slug} />;
    default:
      return null;
  }
}
