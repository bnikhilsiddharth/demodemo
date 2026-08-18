"use client";

import { useState } from "react";

import { Field } from "@/components/shop/Field";
import { GARMENTS, MOTIF_LABELS, SIZES } from "@/data/garments";
import { useToasts } from "@/store/toasts";

/**
 * Made-to-measure enquiry.
 *
 * Submits nowhere — there is no back end — so rather than pretend, the success
 * state says plainly that the studio is reached over WhatsApp or email and
 * hands over a pre-written message. That is genuinely how the client sells,
 * and it means the form is useful rather than decorative.
 */

const WHATSAPP = "https://wa.me/919000000000";

interface Values {
  name: string;
  email: string;
  piece: string;
  size: string;
  bust: string;
  waist: string;
  hip: string;
  height: string;
  notes: string;
}

const EMPTY: Values = {
  name: "",
  email: "",
  piece: "",
  size: "",
  bust: "",
  waist: "",
  hip: "",
  height: "",
  notes: "",
};

export function EnquiryForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [sent, setSent] = useState(false);
  const push = useToasts((s) => s.push);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: Partial<Record<keyof Values, string>> = {};

    if (!values.name.trim()) next.name = "We need something to call you.";
    if (!values.email.trim())
      next.email = "Add an email so the studio can write back.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = "That does not look like an email address. Check for a missing @ or dot.";
    if (!values.notes.trim())
      next.notes = "Tell us what you have in mind, even in one line.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSent(true);
    push("Enquiry ready to send.");
  }

  const message = encodeURIComponent(
    [
      `Hello Aavarana — I would like to enquire about a made-to-measure piece.`,
      ``,
      `Name: ${values.name}`,
      values.piece ? `Piece or motif: ${values.piece}` : null,
      values.size ? `Closest size: ${values.size}` : null,
      values.bust || values.waist || values.hip || values.height
        ? `Measurements (cm) — bust ${values.bust || "—"}, waist ${values.waist || "—"}, hip ${values.hip || "—"}, height ${values.height || "—"}`
        : null,
      ``,
      values.notes,
    ]
      .filter((line) => line !== null)
      .join("\n"),
  );

  if (sent) {
    return (
      <div className="border border-ink p-6" aria-live="polite">
        <p className="t-label text-terracotta">Ready to send</p>
        <h2 className="mt-3 text-2xl">Thank you, {values.name.split(" ")[0]}.</h2>
        <p className="t-body mt-4">
          Your enquiry is written out and ready to send. The atelier answers
          within a day, usually sooner, and will send a drawing before anything
          is cut.
        </p>

        <div className="mt-6 flex flex-wrap gap-px">
          <a
            href={`${WHATSAPP}?text=${message}`}
            target="_blank"
            rel="noreferrer"
            className="t-label border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            Send it on WhatsApp
          </a>
          <a
            href={`mailto:studio@aavarana.example?subject=${encodeURIComponent("Made-to-measure enquiry")}&body=${message}`}
            className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
          >
            Send it by email
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            setValues(EMPTY);
            setSent(false);
          }}
          className="t-label mt-6 text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
        >
          Write another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Field
        label="Name"
        value={values.name}
        onChange={(v) => set("name", v)}
        error={errors.name}
        autoComplete="name"
      />
      <Field
        label="Email"
        type="email"
        value={values.email}
        onChange={(v) => set("email", v)}
        error={errors.email}
        autoComplete="email"
      />

      <div>
        <label htmlFor="piece" className="t-label text-ink/70">
          Piece or motif <span className="text-ink/55">· optional</span>
        </label>
        <select
          id="piece"
          value={values.piece}
          onChange={(event) => set("piece", event.target.value)}
          className="mt-2 w-full border border-[var(--hairline-strong)] bg-paper px-4 py-3 text-ink outline-none transition-colors duration-500 [transition-timing-function:var(--ease-settle)] focus-visible:border-terracotta"
        >
          <option value="">Not sure yet</option>
          {GARMENTS.map((g) => (
            <option key={g.slug} value={g.name}>
              {g.name}
            </option>
          ))}
          {Object.values(MOTIF_LABELS).map((label) => (
            <option key={label} value={`${label} — something new`}>
              {label} — something new
            </option>
          ))}
          <option value="A motif not in the collection">
            A motif not in the collection
          </option>
        </select>
      </div>

      <div>
        <label htmlFor="size" className="t-label text-ink/70">
          Closest size <span className="text-ink/55">· optional</span>
        </label>
        <select
          id="size"
          value={values.size}
          onChange={(event) => set("size", event.target.value)}
          className="mt-2 w-full border border-[var(--hairline-strong)] bg-paper px-4 py-3 text-ink outline-none transition-colors duration-500 [transition-timing-function:var(--ease-settle)] focus-visible:border-terracotta"
        >
          <option value="">Not sure</option>
          {SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="t-label text-ink/70">
          Measurements in cm <span className="text-ink/55">· optional</span>
        </legend>
        <p className="t-label mt-2 text-ink/70">
          Send what you have. The studio will ask for the rest if it needs them.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Field label="Bust" value={values.bust} onChange={(v) => set("bust", v)} required={false} />
          <Field label="Waist" value={values.waist} onChange={(v) => set("waist", v)} required={false} />
          <Field label="Hip" value={values.hip} onChange={(v) => set("hip", v)} required={false} />
          <Field label="Height" value={values.height} onChange={(v) => set("height", v)} required={false} />
        </div>
      </fieldset>

      <Field
        label="What do you have in mind"
        value={values.notes}
        onChange={(v) => set("notes", v)}
        error={errors.notes}
        multiline
        hint="A motif, an occasion, a date you need it by — anything is a start."
      />

      <button
        type="submit"
        className="t-label w-fit border border-ink px-5 py-4 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
      >
        Prepare the enquiry
      </button>
    </form>
  );
}
