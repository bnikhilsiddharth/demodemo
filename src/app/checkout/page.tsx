import type { Metadata } from "next";

import { Checkout } from "@/components/shop/Checkout";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Three steps. Your measurements, where it goes, and what we will make.",
};

export default function CheckoutPage() {
  return <Checkout />;
}
