"use client";

import { create } from "zustand";

/**
 * Toasts.
 *
 * Separate from the shop store and deliberately not persisted: a toast is a
 * statement about something that just happened, and one restored from
 * localStorage a day later would be a lie.
 *
 * Messages are written as sentences in the brand voice at the call site rather
 * than assembled from a type enum here, because "Added" and "Elephant Grace,
 * size M, is in your bag" are not the same message and only the caller knows
 * which it is.
 */

export interface Toast {
  id: number;
  message: string;
  /** Optional undo. Shown as a button inside the toast. */
  undo?: () => void;
}

const LIFETIME_MS = 4200;

interface ToastState {
  toasts: Toast[];
  push: (message: string, undo?: () => void) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToasts = create<ToastState>()((set, get) => ({
  toasts: [],

  push: (message, undo) => {
    const id = nextId++;
    set((state) => ({
      // Three at once is already a lot of movement in the corner of the eye.
      toasts: [...state.toasts, { id, message, undo }].slice(-3),
    }));
    window.setTimeout(() => get().dismiss(id), LIFETIME_MS);
  },

  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
