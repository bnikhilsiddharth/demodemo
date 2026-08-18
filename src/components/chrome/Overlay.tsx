"use client";

import { useEffect, useRef } from "react";

interface Props {
  onClose: () => void;
  labelledBy: string;
  /** Which edge it comes from. The drawer slides, the search drops. */
  from?: "right" | "top";
  children: React.ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * A modal surface: the bag drawer, quick view, and search all sit in one.
 *
 * Everything the deep view learned about dialogs is repeated here rather than
 * imported from it, because that component is a full-screen image viewer with
 * pan and zoom state and pulling a shared shell out of it would couple two
 * things that only look alike. What is shared is the behaviour contract:
 * labelled dialog, focus moved in and trapped, Escape closes, body locked
 * without the layout shifting, focus returned to whatever opened it.
 */
export function Overlay({ onClose, labelledBy, from = "right", children }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const restoreTo = document.activeElement as HTMLElement | null;

    const { body } = document;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = body.style.overflow;
    const prevPad = body.style.paddingRight;
    body.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;

    // Prefer the first control inside; fall back to the panel itself so focus
    // never stays behind on the page underneath.
    const first = panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel.current)?.focus();

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPad;
      restoreTo?.focus?.();
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const items = panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50">
      {/* Ink at 35%, no blur. The palette is locked and a frosted scrim would
          introduce a tone that is not in it. */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/35"
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={
          from === "right"
            ? "absolute inset-y-0 right-0 flex w-full max-w-[30rem] flex-col border-l border-ink bg-paper outline-none"
            : "absolute inset-x-0 top-0 flex max-h-[85vh] flex-col border-b border-ink bg-paper outline-none"
        }
      >
        {children}
      </div>
    </div>
  );
}
