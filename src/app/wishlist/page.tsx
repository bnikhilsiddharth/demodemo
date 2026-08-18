import type { Metadata } from "next";

import { WishlistPage } from "@/components/shop/WishlistPage";

export const metadata: Metadata = {
  title: "Saved for later",
  description: "The pieces you have put aside.",
};

export default function Wishlist() {
  return <WishlistPage />;
}
