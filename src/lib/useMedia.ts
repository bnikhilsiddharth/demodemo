"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes to a media query.
 *
 * useSyncExternalStore rather than useState + useEffect: matchMedia is an
 * external store, and this is what it is for. It also gives a defined server
 * snapshot instead of a render pass that reports the wrong answer and then
 * corrects itself.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    // On the server, assume the permissive default and let the client correct.
    () => false,
  );
}

/** Honoured live, not just at mount — users toggle this to check a site. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Touch-first devices, where the hover lens is replaced by pinch and tap. */
export function useCoarsePointer(): boolean {
  return useMediaQuery("(pointer: coarse)");
}

/**
 * Where the hovering lens does not belong.
 *
 * Touch is the obvious case. Narrow viewports are the less obvious one: the
 * lens is a fixed 180px circle, and against a 340px-wide image that is over
 * half the picture covered by its own magnifier. Width matters here
 * independently of input device, so both are checked.
 */
export function useLensUnavailable(): boolean {
  return useMediaQuery("(pointer: coarse), (max-width: 47.999rem)");
}
