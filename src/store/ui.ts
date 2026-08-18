"use client";

import { create } from "zustand";

/**
 * Which overlay is open, if any.
 *
 * One field rather than a boolean per surface: the drawer, search and quick
 * view are mutually exclusive by definition, and three independent booleans
 * would let two of them be true at once — a state that has no meaning but
 * would still have to be handled everywhere.
 *
 * Not persisted. See the note in store/shop.
 */
export type Surface =
  | { kind: "none" }
  | { kind: "bag" }
  | { kind: "search" }
  | { kind: "quickview"; slug: string };

interface UIState {
  surface: Surface;
  openBag: () => void;
  openSearch: () => void;
  openQuickView: (slug: string) => void;
  close: () => void;
}

export const useUI = create<UIState>()((set) => ({
  surface: { kind: "none" },
  openBag: () => set({ surface: { kind: "bag" } }),
  openSearch: () => set({ surface: { kind: "search" } }),
  openQuickView: (slug) => set({ surface: { kind: "quickview", slug } }),
  close: () => set({ surface: { kind: "none" } }),
}));
