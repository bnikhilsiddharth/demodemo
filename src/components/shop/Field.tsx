"use client";

import { useId } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shown once the field has been submitted or blurred and is still wrong. */
  error?: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
  multiline?: boolean;
  required?: boolean;
}

/**
 * One labelled field.
 *
 * The error is tied to the input with aria-describedby and the input carries
 * aria-invalid, so the message is read out with the field rather than being a
 * red line someone using a screen reader never hears. Errors say what happened
 * and what to do — the strings are written at the call site for that reason.
 */
export function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  hint,
  multiline = false,
  required = true,
}: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const described =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") ||
    undefined;

  const shared = {
    id,
    value,
    required,
    "aria-invalid": Boolean(error),
    "aria-describedby": described,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => onChange(event.target.value),
    className: `mt-2 w-full border bg-paper px-4 py-3 text-ink outline-none transition-colors duration-500 [transition-timing-function:var(--ease-settle)] placeholder:text-ink/55 ${
      error
        ? "border-clay"
        : "border-[var(--hairline-strong)] focus-visible:border-terracotta"
    }`,
  };

  return (
    <div>
      <label htmlFor={id} className="t-label text-ink/70">
        {label}
        {!required && <span className="text-ink/55"> · optional</span>}
      </label>

      {multiline ? (
        <textarea {...shared} rows={4} />
      ) : (
        <input {...shared} type={type} autoComplete={autoComplete} />
      )}

      {hint && (
        <p id={hintId} className="t-label mt-2 text-ink/70">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="t-label mt-2 text-clay">
          {error}
        </p>
      )}
    </div>
  );
}
