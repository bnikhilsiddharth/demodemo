"use client";

import { useId, useState } from "react";

import { useToasts } from "@/store/toasts";

interface Props {
  /**
   * The footer sits on the one dark surface on the site. Rather than fork the
   * component, the handful of classes that actually differ are picked from
   * this flag — the copy, validation and behaviour are identical either way.
   */
  dark?: boolean;
}

/**
 * Newsletter capture.
 *
 * Stores nothing anywhere — there is no list to add to — so the confirmation
 * says what actually happened rather than claiming a subscription exists.
 */
export function Newsletter({ dark = false }: Props) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const push = useToasts((s) => s.push);

  // /contact renders this once in the page and once again in the footer. With
  // a hard-coded id both inputs claimed "newsletter", so the label bound to
  // the first and the second was left with no accessible name at all.
  const id = useId();
  const errorId = `${id}-error`;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setError("Add an email address and we will write when a piece is finished.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("That does not look like an email address. Check for a missing @ or dot.");
      return;
    }

    setError(null);
    setDone(true);
    push("Noted — you will hear when the next piece is finished.");
  }

  if (done) {
    return (
      <div aria-live="polite">
        <p className={`t-label ${dark ? "text-camel" : "text-terracotta"}`}>Noted</p>
        <p className={`t-body mt-3 text-sm ${dark ? "text-paper/85" : ""}`}>
          You will hear from the atelier when the next piece comes off the
          table. A few times a year, never more.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={id} className={`t-label ${dark ? "text-paper/70" : "text-ink/70"}`}>
        Hear when a piece is finished
      </label>
      <div className="mt-3 flex flex-col gap-px sm:flex-row">
        <input
          id={id}
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          placeholder="you@example.com"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={
            dark
              ? `flex-1 border-b bg-transparent px-1 py-3 text-paper outline-none transition-colors duration-500 [transition-timing-function:var(--ease-settle)] placeholder:text-paper/45 ${
                  error ? "border-clay" : "border-paper/35 focus-visible:border-camel"
                }`
              : `flex-1 border bg-paper px-4 py-3 text-ink outline-none transition-colors duration-500 [transition-timing-function:var(--ease-settle)] placeholder:text-ink/55 ${
                  error ? "border-clay" : "border-[var(--hairline-strong)] focus-visible:border-terracotta"
                }`
          }
        />
        {/*
          sm:self-center rather than the flex default of stretch. Beside a
          52px input the button was being pulled to 52px too, so a 15px line
          of label sat in a box two and a half times its own height and read
          as the loudest thing on the footer. Centred, it takes only the
          height its text needs and sits against the input's midline.

          Left stretched on the stacked mobile layout, where full width is
          the right tap target.
        */}
        <button
          type="submit"
          className={
            dark
              ? "t-label border border-paper px-4 py-2.5 text-paper transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-paper hover:text-ink sm:self-center"
              : "t-label border border-ink px-4 py-2.5 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper sm:self-center"
          }
        >
          Keep me posted
        </button>
      </div>

      {error && (
        <p id={errorId} className="t-label mt-3 text-clay">
          {error}
        </p>
      )}
      <p className={`t-label mt-3 ${dark ? "text-paper/60" : "text-ink/70"}`}>
        A few times a year, only when something is finished.
      </p>
    </form>
  );
}
