import type { Metadata } from "next";
import Link from "next/link";

import { Newsletter } from "@/components/forms/Newsletter";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach the studio — WhatsApp, Instagram, or email.",
};

const WHATSAPP = "https://wa.me/919000000000";
const INSTAGRAM = "https://instagram.com/aavarana";

export default function ContactPage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Talk to the studio
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          There is no support desk — messages go to the people holding the
          brushes, which is why the answer usually comes with a photograph
          attached. WhatsApp is fastest.
        </p>
      </section>

      {/*
        Three equal boxes read as a form's submit row, not as an invitation —
        that treatment is right for the footer, where the marks are one of
        several things on the line, but wrong here, where reaching the studio
        is the entire point of the page. WhatsApp leads at a larger scale,
        since the copy above already says it is fastest; Instagram and email
        follow as a quieter pair beside it.
      */}
      <section className="grid12 mt-14" aria-labelledby="reach-heading">
        <h2 id="reach-heading" className="sr-only">
          Ways to reach us
        </h2>

        <div className="col-span-12 lg:col-span-8">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noreferrer"
            className="group flex items-baseline justify-between border-b border-ink py-6 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
          >
            <span className="text-2xl md:text-3xl">WhatsApp the studio</span>
            <span className="t-label shrink-0 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] group-hover:text-terracotta">
              Fastest →
            </span>
          </a>

          <div className="mt-6 flex flex-wrap gap-px">
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noreferrer"
              className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
            >
              Instagram DM
            </a>
            <a
              href="mailto:studio@aavarana.example"
              className="t-label border border-[var(--hairline-strong)] px-5 py-4 text-ink/70 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-ink hover:text-ink"
            >
              Email
            </a>
          </div>
        </div>
      </section>

      <section className="grid12 mt-20" aria-labelledby="detail-heading">
        <h2 id="detail-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          Details
        </h2>
        <dl className="col-span-12 mt-6 lg:col-span-5 lg:col-start-4 lg:mt-0">
          {[
            ["Studio", "By appointment"],
            ["Hours", "Monday to Saturday, 10am to 6pm IST"],
            ["Reply time", "Same day on WhatsApp, a day or two by email"],
            ["Email", "studio@aavarana.example"],
          ].map(([term, value]) => (
            <div key={term} className="flex gap-5 border-t border-[var(--hairline)] py-4">
              <dt className="t-label w-24 shrink-0 pt-1 text-ink/70">{term}</dt>
              <dd className="text-sm text-ink/85">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="col-span-12 mt-12 lg:col-span-3 lg:col-start-10 lg:mt-0">
          <h3 className="t-label text-ink/70">Before you write</h3>
          <ul className="mt-4 flex flex-col gap-3 text-sm">
            <li>
              <Link href="/size-guide" className="underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 hover:text-terracotta">
                Sizing and how to measure
              </Link>
            </li>
            <li>
              <Link href="/shipping" className="underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 hover:text-terracotta">
                Delivery times and costs
              </Link>
            </li>
            <li>
              <Link href="/care" className="underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 hover:text-terracotta">
                Washing and repairs
              </Link>
            </li>
            <li>
              <Link href="/faq" className="underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors duration-500 hover:text-terracotta">
                Everything else
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="grid12 mt-24 md:mt-32">
        <div className="col-span-12 border-t border-[var(--hairline)] pt-10 lg:col-span-6 lg:col-start-4">
          <Newsletter />
        </div>
      </section>
    </div>
  );
}
