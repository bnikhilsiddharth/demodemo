"use client";

import { useEffect } from "react";

import { useShop } from "@/store/shop";

/**
 * Records that this garment was looked at, then renders nothing.
 *
 * A component rather than a hook call in the page because the garment page is
 * a server component — this is the smallest possible client island, and it
 * keeps the page itself from having to become one.
 */
export function SeenGarment({ slug }: { slug: string }) {
  const sawGarment = useShop((s) => s.sawGarment);

  useEffect(() => {
    sawGarment(slug);
  }, [slug, sawGarment]);

  return null;
}
