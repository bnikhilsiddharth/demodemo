"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useHydrated } from "@/lib/useHydrated";
import { bagCount, useShop } from "@/store/shop";
import { useUI } from "@/store/ui";

/**
 * The header.
 *
 * Three bands on one line: navigation left, the name centred, the shop right.
 *
 * The wordmark sits in the true centre of the viewport rather than the centre
 * of the middle grid column, so it stays centred no matter how uneven the two
 * side groups become — the usual failure of a three-part header is that the
 * name drifts left as the right-hand side grows.
 *
 * Search reads as a field, not a button. It is a real control that opens the
 * search overlay, but it carries a rule and a prompt so it looks like
 * somewhere to type; a boxed word marked SEARCH looked like a third equal
 * action next to Saved and Bag, which is not what it is.
 *
 * Saved and Bag stay plain type rather than boxed buttons, matched to the
 * numbered index in the rail, each with a small hairline mark ahead of the
 * word so the two are findable at a glance and not just by reading.
 */
export function Header() {
  const pathname = usePathname();
  const bag = useShop((s) => s.bag);
  const wishlist = useShop((s) => s.wishlist);
  const openBag = useUI((s) => s.openBag);
  const openSearch = useUI((s) => s.openSearch);
  const hydrated = useHydrated();

  // Both counts come out of localStorage. See lib/useHydrated.
  const count = hydrated ? bagCount(bag) : 0;
  const saved = hydrated ? wishlist.length : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--hairline)] bg-paper/95 backdrop-blur-[2px]">
      <div className="relative flex items-center justify-between gap-6 px-[clamp(1.25rem,4vw,3.5rem)] py-4 md:py-5">
        {/* left — where to go. Margin makes up the difference between the
            header's own fluid padding and the index rail's fixed width, so
            "Collection" starts exactly where the rail's right hairline does
            rather than a few pixels short of it. --rail is 0 below the md
            breakpoint, where there is no rail, so this settles to 0 on its
            own without a separate mobile case. */}
        <nav
          aria-label="Main"
          style={{ marginLeft: "max(0px, calc(var(--rail) - clamp(1.25rem, 4vw, 3.5rem)))" }}
          className="flex items-center gap-3.5 sm:gap-5 md:gap-7"
        >
          <HeaderLink href="/collection" current={pathname.startsWith("/collection")}>
            Collection
          </HeaderLink>
          {/* display:contents rather than an inline wrapper — an inline span
              around a flex child gets its own line box and threw off
              items-center by 4px against "Collection" sitting directly in
              the flex row. contents removes that box while keeping the
              hidden/shown responsive toggle. */}
          <span className="hidden md:contents">
            <HeaderLink href="/craft" current={pathname === "/craft"}>
              The craft
            </HeaderLink>
          </span>
        </nav>

        {/* centre — the name, centred on the viewport, not on the column */}
        <Link
          href="/"
          className="t-wordmark absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
        >
          aavarana
        </Link>

        {/* right — the shop. Tighter on the narrowest screens: the centred
            wordmark is absolutely positioned, so it does not push the side
            groups apart and at 360px the search mark was touching the "a". */}
        <div className="flex items-center gap-3.5 sm:gap-5 md:gap-7">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search"
            className="group hidden cursor-text items-center gap-2 border-b border-ink pb-1 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:border-terracotta hover:text-terracotta sm:flex"
          >
            <SearchMark />
            <span className="t-label">Type something</span>
          </button>

          {/* Narrow screens get the mark alone — the prompt would not fit. */}
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search"
            className="cursor-text text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta sm:hidden"
          >
            <SearchMark />
          </button>

          {/* Below sm both of these drop to their mark alone. The wordmark is
              absolutely centred so it cannot push the side groups apart, and
              with both words set the right-hand group ran under it — the
              search mark sat on the final "a" at 375px. The words are removed
              with `hidden`, which also takes them out of the accessibility
              tree, so each control carries an explicit aria-label that states
              the count in full at every width. */}
          <HeaderLink
            href="/wishlist"
            current={pathname === "/wishlist"}
            icon={<HeartMark />}
            label={saved === 0 ? "Saved, empty" : `Saved, ${saved} ${saved === 1 ? "piece" : "pieces"}`}
          >
            <span className="hidden sm:inline">Saved{saved > 0 ? ` ${saved}` : ""}</span>
          </HeaderLink>

          <button
            type="button"
            onClick={openBag}
            aria-label={count === 0 ? "Bag, empty" : `Bag, ${count} ${count === 1 ? "piece" : "pieces"}`}
            /* A filled count, not a coloured word: the bag is the one control
               that has to be findable without reading it. */
            className="t-label inline-flex items-center gap-2 text-ink transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:text-terracotta"
          >
            <BagMark />
            <span className="hidden sm:inline">Bag</span>
            {count > 0 && (
              <span className="inline-grid h-5 min-w-5 place-items-center bg-terracotta px-1 text-paper">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

function HeaderLink({
  href,
  current,
  icon,
  label,
  children,
}: {
  href: string;
  current: boolean;
  icon?: React.ReactNode;
  /** Set where the visible word is hidden at some widths, so the control keeps
      a complete accessible name at every size. */
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? "page" : undefined}
      /*
        Full ink, with the current page marked by a rule beneath it rather
        than by colour alone. Navigation set at 70% ink read as disabled next
        to the wordmark; the houses this sits beside set their nav small,
        tracked and black.
      */
      className={`t-label group relative inline-flex items-center gap-2 whitespace-nowrap pb-1 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
        current ? "text-terracotta" : "text-ink hover:text-terracotta"
      }`}
    >
      {icon}
      {children}
      <span
        aria-hidden
        className={`absolute inset-x-0 bottom-0 h-px transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
          current ? "bg-terracotta" : "bg-transparent group-hover:bg-terracotta"
        }`}
      />
    </Link>
  );
}

/** Matched to SearchMark's 1px weight at 14px. */
function HeartMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path
        d="M12 20.2C7.6 16.9 4 13.9 4 9.9 4 7.2 6.1 5 8.7 5c1.4 0 2.7.7 3.3 1.8C12.6 5.7 13.9 5 15.3 5 17.9 5 20 7.2 20 9.9c0 4-3.6 7-8 10.3z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BagMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path d="M6.5 8.5h11l.9 12.5h-12.8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** 1px at 14px, to sit with the hairlines rather than on top of them. */
function SearchMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
