import type { Metadata } from "next";
import {
  Bodoni_Moda,
  Geist_Mono,
  Instrument_Sans,
  Noto_Serif_Devanagari,
} from "next/font/google";

import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { Index } from "@/components/chrome/Index";
import { Surfaces } from "@/components/chrome/Surfaces";
import { Toasts } from "@/components/chrome/Toasts";
import "./globals.css";

/*
  Only the two faces that appear on every page are preloaded.

  next/font preloads every declared family by default, which put five <link
  rel="preload"> tags on every route and drew five "preloaded but not used"
  warnings from the browser on most of them — because the display face is
  rationed to four appearances sitewide and the Devanagari to one small line
  per garment, so on a page like /shipping neither is ever drawn.

  preload: false keeps the @font-face and the swap behaviour; it drops only
  the preload hint, so those two load when something actually needs them.
*/

/** Display. Rationed to four uses across the whole site, so: not preloaded. */
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

/** Body. On every page, so it is worth the preload. */
const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

/** Utility: every label, price, size, number and caption. Also everywhere. */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

/** One line under each garment name. Absent from most routes. */
const deva = Noto_Serif_Devanagari({
  variable: "--font-deva",
  subsets: ["devanagari"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Aavarana — hand-painted linen",
    template: "%s — Aavarana",
  },
  description:
    "A small atelier painting Indian motifs onto linen co-ord sets by hand. Made to order.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${instrument.variable} ${geistMono.variable} ${deva.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-paper text-ink">
        <a
          href="#main"
          className="t-label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-ink focus:bg-paper focus:px-4 focus:py-3"
        >
          Skip to content
        </a>

        <Header />
        <Index />

        {/* Offset past the rail and clear of the fixed header. Mobile keeps
            room at the bottom for the numbered strip. */}
        <div className="pt-[var(--header)] md:pl-[var(--rail)]">
          <main id="main">{children}</main>
          <Footer />
        </div>

        <Surfaces />
        <Toasts />
      </body>
    </html>
  );
}
