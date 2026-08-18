"use client";

import { useToasts } from "@/store/toasts";

/**
 * The toast rail.
 *
 * Sits above the mobile index strip rather than over it, because the index is
 * the only navigation on the site and covering it to say "added to bag" would
 * trade the nav for an acknowledgement.
 *
 * The region is aria-live="polite" and always present in the DOM. Mounting the
 * live region at the same time as the message is the classic mistake — screen
 * readers announce changes *within* a live region, so a region that appears
 * already containing its text often says nothing at all.
 */
export function Toasts() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-14 z-50 flex flex-col items-center gap-px px-5 md:bottom-6 md:left-[var(--rail)] md:right-auto md:items-start md:pl-6"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-[26rem] items-baseline gap-4 border border-ink bg-paper px-4 py-3"
        >
          <p className="t-label flex-1 !tracking-[0.12em] text-ink">{toast.message}</p>

          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                dismiss(toast.id);
              }}
              className="t-label text-terracotta underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
            >
              Undo
            </button>
          )}

          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            className="t-label text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
          >
            <span aria-hidden>×</span>
            <span className="sr-only">Dismiss</span>
          </button>
        </div>
      ))}
    </div>
  );
}
