"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SIGILS, SigilArt } from "@/components/motif/sigils";
import { CATALOGUE_SLOTS, GARMENTS } from "@/data/garments";

/**
 * The catalogue index.
 *
 * Each piece is its sigil above its number. The drawings used to hang in a
 * large field of their own on the landing, where they took most of a viewport
 * to say something the collection grid says better with photographs. Here they
 * do real work: five marks you learn to recognise, and the only ornament in
 * the chrome.
 *
 * The sigil is aria-hidden and the number carries the name, so a screen reader
 * gets "01 Elephant Grace" rather than an unlabelled graphic.
 */
export function Index() {
  const pathname = usePathname();
  const bySlot = new Map(GARMENTS.map((g) => [g.n, g]));
  const sigilBySlug = new Map(SIGILS.map((s) => [s.slug, s]));

  return (
    <nav
      aria-label="Collection index"
      className={[
        // Sand rather than paper: on the mobile strip it sits flush against
        // the page, and without its own tone against paper it read as a
        // seam rather than as a rail — a lane distinct from the page.
        "fixed z-30 flex bg-sand",
        // mobile: bottom strip
        "inset-x-0 bottom-0 h-14 flex-row items-center justify-center gap-7",
        "border-t border-[var(--hairline)]",
        // desktop: left gutter rail, below the header.
        // md:h-auto is load-bearing — without it the mobile height still
        // applies, over-constrains inset-y-0 and clips most of the list.
        "md:inset-y-0 md:left-0 md:h-auto md:w-[var(--rail)]",
        "md:flex-col md:items-center md:justify-center md:gap-0",
        "md:border-r md:border-t-0 md:border-[var(--hairline)] md:pt-[var(--header)]",
      ].join(" ")}
    >
      <ol className="flex flex-row items-center gap-7 md:flex-col md:gap-6">
        {CATALOGUE_SLOTS.map((slot) => {
          const garment = bySlot.get(slot);
          if (!garment) return null;

          const sigil = sigilBySlug.get(garment.slug);
          const href = `/collection/${garment.slug}`;
          const here = pathname === href;

          return (
            <li key={slot}>
              <Link
                href={href}
                aria-current={here ? "page" : undefined}
                /*
                  The rail is the site's spine, so it is drawn at full ink
                  rather than as a grey hint. The current piece takes a
                  terracotta rule under its number — a mark, not just a colour
                  change, so which piece you are on is legible at a glance and
                  without relying on hue.
                */
                className={`group flex flex-col items-center gap-1.5 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
                  here ? "text-terracotta" : "text-ink hover:text-terracotta"
                }`}
              >
                {sigil && (
                  <SigilArt
                    sigil={sigil}
                    drawn
                    className={`h-7 w-7 transition-opacity duration-500 md:h-8 md:w-8 ${
                      here ? "opacity-100" : "opacity-75 group-hover:opacity-100"
                    }`}
                  />
                )}
                <span className="t-label leading-none">
                  {String(slot).padStart(2, "0")}
                </span>
                <span
                  aria-hidden
                  className={`block h-px w-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
                    here ? "bg-terracotta" : "bg-transparent"
                  }`}
                />
                <span className="sr-only">{garment.name}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
