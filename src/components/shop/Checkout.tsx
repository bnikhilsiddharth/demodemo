"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { formatPrice, getGarment } from "@/data/garments";
import { useHydrated } from "@/lib/useHydrated";
import { bagSubtotal, shippingFor, useShop } from "@/store/shop";
import { useToasts } from "@/store/toasts";

import { DemoBanner } from "./DemoBanner";
import { Field } from "./Field";

/**
 * Checkout.
 *
 * Three steps — who you are, where it goes, and a confirmation of what will be
 * made. There is no payment step: the atelier invoices directly once it has
 * confirmed the measurements, which is how it actually sells, so a card form
 * here would be inventing a stage that does not exist.
 *
 * The order is written to localStorage and the flow hands off to
 * /checkout/confirmed.
 */

type StepKey = "you" | "where" | "review";

const STEPS: { key: StepKey; n: string; title: string }[] = [
  { key: "you", n: "01", title: "You" },
  { key: "where", n: "02", title: "Where it goes" },
  { key: "review", n: "03", title: "What we will make" },
];

interface Details {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pin: string;
  notes: string;
}

const EMPTY: Details = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  pin: "",
  notes: "",
};

export function Checkout() {
  const router = useRouter();
  const bag = useShop((s) => s.bag);
  const placeOrder = useShop((s) => s.placeOrder);
  const push = useToasts((s) => s.push);
  const hydrated = useHydrated();

  const [step, setStep] = useState<StepKey>("you");
  const [details, setDetails] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Details, string>>>({});
  const [placing, setPlacing] = useState(false);

  const subtotal = bagSubtotal(bag);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  function set<K extends keyof Details>(key: K, value: Details[K]) {
    setDetails((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  /** Validation messages say what is wrong and what to do about it. */
  function validate(which: StepKey): boolean {
    const next: Partial<Record<keyof Details, string>> = {};

    if (which === "you") {
      if (!details.name.trim())
        next.name = "We need a name to put on the parcel.";
      if (!details.email.trim())
        next.email = "We send the making updates by email — add one here.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))
        next.email = "That does not look like an email address. Check for a missing @ or dot.";
      if (details.phone.trim() && !/^[\d+\s()-]{7,}$/.test(details.phone.trim()))
        next.phone = "Digits, spaces and + only, please.";
    }

    if (which === "where") {
      if (!details.address.trim())
        next.address = "Add the street address the courier should come to.";
      if (!details.city.trim()) next.city = "Which city are we sending it to?";
      if (!details.pin.trim()) next.pin = "A six-digit PIN code, so we can quote delivery.";
      else if (!/^\d{6}$/.test(details.pin.trim()))
        next.pin = "Indian PIN codes are six digits. Check the number.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function advance() {
    if (!validate(step)) return;
    setStep(step === "you" ? "where" : "review");
  }

  function submit() {
    if (!validate("you") || !validate("where")) {
      // Send them back to the step that actually has the problem.
      setStep(!details.name.trim() || !details.email.trim() ? "you" : "where");
      return;
    }
    setPlacing(true);
    const order = placeOrder({
      name: details.name.trim(),
      email: details.email.trim(),
      city: details.city.trim(),
    });
    push(`Order ${order.id} is with the studio.`);
    router.push(`/checkout/confirmed?order=${encodeURIComponent(order.id)}`);
  }

  if (!hydrated) {
    return (
      <div className="grid12 py-24">
        <p className="t-label col-span-12 text-ink/70">Opening checkout…</p>
      </div>
    );
  }

  if (bag.length === 0) {
    return (
      <div className="pb-24">
        <section className="grid12 pt-10 md:pt-16">
          <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
            There is nothing to check out.
          </h1>
          <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
            Your bag is empty, so there is nothing for the studio to start on.
            Choose a piece and a size and this page will have something to do.
          </p>
        </section>
        <div className="grid12 mt-10">
          <Link
            href="/collection"
            className="t-label col-span-12 w-fit border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper lg:col-span-6"
          >
            See the collection
          </Link>
        </div>
      </div>
    );
  }

  const index = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="pb-24">
      <DemoBanner />

      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Checkout
        </h1>
      </section>

      {/* Step rail. Completed steps are links back; the rest are plain text,
          because letting someone jump to step three before naming themselves
          only creates an error to apologise for. */}
      <ol className="grid12 mt-10">
        <li className="col-span-12 flex flex-wrap gap-x-8 gap-y-2 border-y border-[var(--hairline)] py-4">
          {STEPS.map((s, i) => {
            const done = i < index;
            const current = s.key === step;
            return (
              <span key={s.key} className="t-label flex items-baseline gap-2">
                <span className={current ? "text-terracotta" : "text-ink/70"}>{s.n}</span>
                {done ? (
                  <button
                    type="button"
                    onClick={() => setStep(s.key)}
                    className="text-ink underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
                  >
                    {s.title}
                  </button>
                ) : (
                  <span
                    aria-current={current ? "step" : undefined}
                    className={current ? "text-ink" : "text-ink/70"}
                  >
                    {s.title}
                  </span>
                )}
              </span>
            );
          })}
        </li>
      </ol>

      <div className="grid12 mt-10">
        <form
          className="col-span-12 lg:col-span-7"
          onSubmit={(event) => {
            event.preventDefault();
            if (step === "review") submit();
            else advance();
          }}
          noValidate
        >
          {step === "you" && (
            <div className="flex flex-col gap-6">
              <Field
                label="Name"
                value={details.name}
                onChange={(v) => set("name", v)}
                error={errors.name}
                autoComplete="name"
              />
              <Field
                label="Email"
                type="email"
                value={details.email}
                onChange={(v) => set("email", v)}
                error={errors.email}
                autoComplete="email"
                hint="We send a photograph when the painting is finished."
              />
              <Field
                label="Phone"
                type="tel"
                value={details.phone}
                onChange={(v) => set("phone", v)}
                error={errors.phone}
                autoComplete="tel"
                required={false}
                hint="Only used if the courier cannot find the address."
              />
            </div>
          )}

          {step === "where" && (
            <div className="flex flex-col gap-6">
              <Field
                label="Address"
                value={details.address}
                onChange={(v) => set("address", v)}
                error={errors.address}
                autoComplete="street-address"
                multiline
              />
              <Field
                label="City"
                value={details.city}
                onChange={(v) => set("city", v)}
                error={errors.city}
                autoComplete="address-level2"
              />
              <Field
                label="PIN code"
                value={details.pin}
                onChange={(v) => set("pin", v)}
                error={errors.pin}
                autoComplete="postal-code"
              />
              <Field
                label="Anything we should know"
                value={details.notes}
                onChange={(v) => set("notes", v)}
                required={false}
                multiline
                hint="A date you need it by, or a measurement you are unsure of."
              />
            </div>
          )}

          {step === "review" && (
            <div>
              <h2 className="t-label text-ink/70">What we will make</h2>
              <ul className="mt-4">
                {bag.map((line) => {
                  const garment = getGarment(line.slug);
                  if (!garment) return null;
                  return (
                    <li
                      key={`${line.slug}-${line.size}`}
                      className="flex items-baseline gap-4 border-t border-[var(--hairline)] py-4 last:border-b"
                    >
                      <span>{garment.name}</span>
                      <span className="t-label text-ink/70">
                        size {line.size} · ×{line.qty}
                      </span>
                      <span className="t-label ml-auto text-ink">
                        {formatPrice(garment.price * line.qty)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <h2 className="t-label mt-10 text-ink/70">Going to</h2>
              <p className="t-body mt-3 text-sm whitespace-pre-line">
                {details.name}
                {"\n"}
                {details.address}
                {"\n"}
                {details.city} {details.pin}
                {"\n"}
                {details.email}
              </p>

              <p className="t-label mt-10 border-t border-[var(--hairline)] pt-6 text-ink/70">
                Placing the order sends it to the atelier. Painting begins the
                same day and we will write to you before anything is cut.
              </p>
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-px">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setStep(STEPS[index - 1].key)}
                className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              disabled={placing}
              className="t-label border border-ink px-5 py-4 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper disabled:opacity-50"
            >
              {step === "review"
                ? placing
                  ? "Sending to the studio…"
                  : `Place the order · ${formatPrice(total)}`
                : "Continue"}
            </button>
          </div>
        </form>

        <aside className="col-span-12 mt-12 lg:col-span-4 lg:col-start-9 lg:mt-0">
          <h2 className="t-label text-ink/70">Summary</h2>
          <dl className="mt-5">
            <div className="flex justify-between border-t border-[var(--hairline)] py-3">
              <dt className="t-label text-ink/70">Subtotal</dt>
              <dd className="t-label text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between border-t border-[var(--hairline)] py-3">
              <dt className="t-label text-ink/70">Shipping</dt>
              <dd className="t-label text-ink">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-y border-ink py-4">
              <dt className="t-label text-ink">Total</dt>
              <dd className="t-label text-ink">{formatPrice(total)}</dd>
            </div>
          </dl>
          <p className="t-label mt-5 text-ink/70">
            Painting begins the day the order is placed and takes 12 to 14 days.
          </p>
          <Link
            href="/cart"
            className="t-label mt-5 block text-ink/70 underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-ink"
          >
            Change what is in the bag
          </Link>
        </aside>
      </div>
    </div>
  );
}
