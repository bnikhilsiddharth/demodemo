import type { Metadata } from "next";
import { Suspense } from "react";

import { Confirmed } from "@/components/shop/Confirmed";

export const metadata: Metadata = {
  title: "Order placed",
  description: "Your order is with the studio.",
};

export default function ConfirmedPage() {
  return (
    // useSearchParams needs a Suspense boundary to prerender this route.
    <Suspense
      fallback={
        <div className="grid12 py-24">
          <p className="t-label col-span-12 text-ink/70">Finding your order…</p>
        </div>
      }
    >
      <Confirmed />
    </Suspense>
  );
}
