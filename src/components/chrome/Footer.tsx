import Link from "next/link";

import { Newsletter } from "@/components/forms/Newsletter";

/**
 * The footer.
 *
 * The one dark surface on the site, by request — everywhere else reads as
 * paper, so the footer needed to read as a different material rather than as
 * a paler copy of the same page. Ink is the obvious choice: it is already the
 * site's near-black, and the palette itself names camel for "rules on dark"
 * — a use it never actually got until now. Terracotta stays the accent
 * everywhere else; camel takes over as the one accent here, exactly as the
 * palette was written to allow.
 *
 * Three columns rather than the two an earlier pass cut down to: this still
 * ends on a quiet rule, not a directory, but a site with size, shipping,
 * care and FAQ pages split across two lines was hiding real pages behind a
 * "Client care" link nobody would click twice to find the second thing.
 * Every link here goes somewhere that exists.
 */

const WHATSAPP = "https://wa.me/919000000000";
const INSTAGRAM = "https://instagram.com/aavarana";
const EMAIL = "studio@aavarana.example";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "The collection",
    links: [
      { label: "All pieces", href: "/collection" },
      { label: "The craft", href: "/craft" },
      { label: "Made to measure", href: "/atelier" },
    ],
  },
  {
    heading: "Client care",
    links: [
      { label: "Size guide", href: "/size-guide" },
      { label: "Shipping", href: "/shipping" },
      { label: "Care", href: "/care" },
      { label: "Returns & exchange", href: "/returns" },
      { label: "Questions", href: "/faq" },
    ],
  },
];

const TALK_TO_US: { label: string; href: string; external?: boolean }[] = [
  { label: "WhatsApp the studio", href: WHATSAPP, external: true },
  { label: "Instagram DM", href: INSTAGRAM, external: true },
  { label: "Email", href: `mailto:${EMAIL}` },
  { label: "Everything else", href: "/contact" },
];

const LINK = "text-sm text-paper/80 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-camel";

export function Footer() {
  return (
    <footer className="mt-40 bg-ink pb-16 text-paper md:pb-8">
      <div className="grid12 pt-14 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <Newsletter dark />

          <ul className="mt-10 flex items-center gap-6">
            <li>
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noreferrer"
                aria-label="Aavarana on Instagram"
                className="block text-paper/60 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-camel"
              >
                <InstagramMark />
              </a>
            </li>
            <li>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noreferrer"
                aria-label="Message the atelier on WhatsApp"
                className="block text-paper/60 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-camel"
              >
                <WhatsappMark />
              </a>
            </li>
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.heading} className="col-span-6 lg:col-span-2">
            <h2 className="t-label text-paper/55">{col.heading}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <nav className="col-span-12 sm:col-span-6 lg:col-span-3">
          <h2 className="t-label text-paper/55">Talk to us</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {TALK_TO_US.map((link) =>
              link.external ? (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noreferrer" className={LINK}>
                    {link.label}
                  </a>
                </li>
              ) : (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
      </div>

      <div className="grid12 mt-16 border-t border-paper/15 pt-6">
        <p className="t-label col-span-12 text-paper/55 sm:col-span-6">
          © Aavarana {new Date().getFullYear()}
        </p>
        <p className="t-label col-span-12 mt-2 text-paper/55 sm:col-span-6 sm:mt-0 sm:text-right">
          Hand-painted in India · Prices in INR
        </p>
      </div>
    </footer>
  );
}

/* Drawn here rather than pulled from an icon set: the brief rules out icon
   fonts, and at 18px a hand-set mark keeps the same 1px weight as the
   hairlines it sits among. */

function InstagramMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="4.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

function WhatsappMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path
        d="M3.4 20.6l1.3-4.3A8.2 8.2 0 1 1 8 19.4l-4.6 1.2z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.5c.3 2.6 3.9 6.2 6.5 6.5.6.1 1.2-.4 1.3-1l.1-.7-2.1-1-.9 1c-1.2-.5-2.7-2-3.2-3.2l1-.9-1-2.1-.7.1c-.6.1-1.1.7-1 1.3z"
        fill="currentColor"
      />
    </svg>
  );
}
