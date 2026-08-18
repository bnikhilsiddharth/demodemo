import type { Metadata } from "next";

import { CartPage } from "@/components/shop/CartPage";

export const metadata: Metadata = {
  title: "Your bag",
  description: "The pieces you have chosen, and what they will cost to make.",
};

export default function Cart() {
  return <CartPage />;
}
