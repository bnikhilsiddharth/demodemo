"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { GARMENTS, getGarment, type Size } from "@/data/garments";
import { FREE_SHIPPING_AT, SHIPPING_FLAT } from "@/data/policies";

export { FREE_SHIPPING_AT, SHIPPING_FLAT };

/**
 * The shop: bag, wishlist, and what you have already looked at.
 *
 * Everything is local. There is no back end behind this build and the brief is
 * explicit that there should not be one, so localStorage is the whole
 * persistence story and the checkout writes its order there too.
 *
 * Only the data is persisted, never the UI — whether the drawer is open is
 * deliberately outside the persisted partial, because a site that reopens its
 * own cart drawer on every visit is a site that feels broken.
 */

export interface BagLine {
  slug: string;
  size: Size;
  qty: number;
}

export interface Order {
  id: string;
  placedAt: string;
  lines: BagLine[];
  subtotal: number;
  shipping: number;
  total: number;
  name: string;
  email: string;
  city: string;
}

/** Bag lines are identified by piece *and* size — two sizes are two lines. */
function sameLine(a: BagLine, slug: string, size: Size) {
  return a.slug === slug && a.size === size;
}

interface ShopState {
  bag: BagLine[];
  wishlist: string[];
  recent: string[];
  orders: Order[];

  add: (slug: string, size: Size, qty?: number) => void;
  setQty: (slug: string, size: Size, qty: number) => void;
  setSize: (slug: string, from: Size, to: Size) => void;
  remove: (slug: string, size: Size) => void;
  clearBag: () => void;

  toggleWish: (slug: string) => boolean;
  sawGarment: (slug: string) => void;
  placeOrder: (details: { name: string; email: string; city: string }) => Order;
}

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      bag: [],
      wishlist: [],
      recent: [],
      orders: [],

      add: (slug, size, qty = 1) =>
        set((state) => {
          const existing = state.bag.find((l) => sameLine(l, slug, size));
          if (existing) {
            return {
              bag: state.bag.map((l) =>
                sameLine(l, slug, size) ? { ...l, qty: l.qty + qty } : l,
              ),
            };
          }
          return { bag: [...state.bag, { slug, size, qty }] };
        }),

      setQty: (slug, size, qty) =>
        set((state) => ({
          // Zero removes the line. A stepper that bottoms out at 1 and needs a
          // separate remove button is two controls doing one job.
          bag:
            qty <= 0
              ? state.bag.filter((l) => !sameLine(l, slug, size))
              : state.bag.map((l) => (sameLine(l, slug, size) ? { ...l, qty } : l)),
        })),

      setSize: (slug, from, to) =>
        set((state) => {
          if (from === to) return state;
          const moving = state.bag.find((l) => sameLine(l, slug, from));
          if (!moving) return state;
          const collides = state.bag.find((l) => sameLine(l, slug, to));
          // Changing a line's size onto a size already in the bag merges the
          // two rather than leaving a duplicate the buyer has to reconcile.
          const without = state.bag.filter((l) => !sameLine(l, slug, from));
          return {
            bag: collides
              ? without.map((l) =>
                  sameLine(l, slug, to) ? { ...l, qty: l.qty + moving.qty } : l,
                )
              : [...without, { slug, size: to, qty: moving.qty }],
          };
        }),

      remove: (slug, size) =>
        set((state) => ({ bag: state.bag.filter((l) => !sameLine(l, slug, size)) })),

      clearBag: () => set({ bag: [] }),

      toggleWish: (slug) => {
        const has = get().wishlist.includes(slug);
        set((state) => ({
          wishlist: has
            ? state.wishlist.filter((s) => s !== slug)
            : [...state.wishlist, slug],
        }));
        return !has;
      },

      sawGarment: (slug) =>
        set((state) => ({
          // Most recent first, no duplicates, and never longer than the
          // collection itself.
          recent: [slug, ...state.recent.filter((s) => s !== slug)].slice(
            0,
            GARMENTS.length,
          ),
        })),

      placeOrder: ({ name, email, city }) => {
        const lines = get().bag;
        const subtotal = bagSubtotal(lines);
        const shipping = subtotal >= FREE_SHIPPING_AT || subtotal === 0 ? 0 : SHIPPING_FLAT;
        const order: Order = {
          id: newOrderId(),
          placedAt: new Date().toISOString(),
          lines,
          subtotal,
          shipping,
          total: subtotal + shipping,
          name,
          email,
          city,
        };
        set((state) => ({ orders: [order, ...state.orders], bag: [] }));
        return order;
      },
    }),
    {
      name: "aavarana-shop",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bag: state.bag,
        wishlist: state.wishlist,
        recent: state.recent,
        orders: state.orders,
      }),
    },
  ),
);

/* ---- derivations ---------------------------------------------------------
   Kept as plain functions rather than as store selectors returning new
   objects: a selector that builds an array or object on every call gives
   useSyncExternalStore a new reference each time and re-renders forever.
--------------------------------------------------------------------------- */

export function bagSubtotal(lines: BagLine[]): number {
  return lines.reduce((sum, line) => {
    const garment = getGarment(line.slug);
    return sum + (garment ? garment.price * line.qty : 0);
  }, 0);
}

export function bagCount(lines: BagLine[]): number {
  return lines.reduce((n, line) => n + line.qty, 0);
}

export function shippingFor(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FLAT;
}

/**
 * Order numbers are dated and sequential-looking rather than random, because
 * the client will read one out loud on the confirmation screen.
 */
function newOrderId(): string {
  const now = new Date();
  const stamp =
    String(now.getFullYear()).slice(2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const tail = String(Math.floor(Math.random() * 900) + 100);
  return `AV-${stamp}-${tail}`;
}
