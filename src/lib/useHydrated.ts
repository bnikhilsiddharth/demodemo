"use client";

import { useSyncExternalStore } from "react";

/**
 * True only once the client has taken over from the server HTML.
 *
 * Anything read out of the persisted shop store has to be gated on this. The
 * server renders with an empty bag because it cannot see localStorage, so
 * rendering the real count on the first client pass is a hydration mismatch —
 * React would discard the markup and, worse, the bag count would flicker from
 * empty to full on every single page load.
 *
 * Gating means one deliberate render of the empty state followed by the truth,
 * which is a fade rather than a flash.
 *
 * Written with useSyncExternalStore rather than an effect that sets state:
 * "am I on the server or the client" is exactly the question its two snapshot
 * arguments exist to answer, and it gets there without the extra render pass
 * an effect would cost. Nothing ever changes after hydration, so there is
 * nothing to subscribe to.
 */
const noopSubscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
