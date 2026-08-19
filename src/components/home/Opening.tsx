import Image from "next/image";

import { SIGILS } from "@/components/motif/sigils";

/**
 * The opening.
 *
 * Big words, one small animation, and — at rest, on wide screens only — the
 * client's own poster art down the right side. The poster was supplied as
 * one flattened JPEG rather than layered assets, so the pieces used here
 * (lotus, temple, elephant, the two flourish marks) are cropped from it and
 * background-keyed to PNG; see public/motifs. Everything decorative is
 * aria-hidden and sits at z-0 behind the type, which stays at z-10
 * throughout.
 *
 * This replaces, in order, a WebGL veil, a full-bleed photographic hero, a
 * flip-through turntable and a 3D carousel. Each was more inventive than the
 * last and each made the reader work before the shop would say what it sold.
 * The name is the largest thing on the page, one line explains it, and beneath
 * that the five motifs draw themselves over and over at the size of a
 * thumbprint — the mark of the house doodling to itself.
 *
 * No scroll hijack, no sticky stage, no canvas. One screen, then the shop.
 */
export function Opening() {
  return (
    <section
      aria-labelledby="opening-heading"
      className="bleed-r relative flex min-h-[84vh] flex-col pt-8"
    >
      {/* Everything above the closing rule. The cluster below is pinned to
          THIS box rather than to the section, so its floor is the rule's
          line: that is what puts the elephant standing on the rule instead
          of being cut across the legs by it. */}
      <div className="relative flex flex-1 flex-col justify-center">
      {/*
        The poster's illustration cluster.

        One column on the right holding all four pieces, rather than each
        being hung off the section's own edges: at that scale they read as
        four unrelated stickers pushed into the margin, and the two lower
        ones ran past the viewport and were clipped by .bleed-r. Every
        position and width below is a percentage OF THIS BOX, so the group
        keeps its internal composition — lotus above, temple centre, branch
        behind, elephant standing on the floor — and scales as one thing
        with the viewport.

        Sizes are set so the pieces sit BESIDE each other rather than on top
        of each other: the elephant's back meets the temple's base, it does
        not cover it.

        Hidden below lg: there is no 40% of spare width to give it there.
      */}
      <div
        aria-hidden
        className="art-settle hero-cluster pointer-events-none absolute right-0 z-0"
        /* width and the hidden/lg:block toggle live in .hero-cluster
           (globals.css) rather than as Tailwind utilities here — see the
           comment there. Bottom-anchored, and its height now comes from the
           elephant inside rather than from the hero. Floor pushed past this
           block's own bottom to land exactly on the rule's line: 4rem for
           the rule row's top margin plus 1.5rem for half its height. */
        style={{ bottom: "-5.5rem" }}
      >
        {/*
          The elephant is the only piece in normal flow, and everything else
          is positioned against it.

          That is deliberate. When each piece was placed as a percentage of
          this box — whose height followed the hero's 84vh — the sizes scaled
          with WIDTH while the offsets scaled with HEIGHT, so the composition
          came apart whenever the viewport's proportions changed: at 1024x1366
          a 532px hole opened between the temple and the elephant. Letting the
          elephant set the height means every offset below resolves against a
          box that is itself width-driven, so the group holds its shape at any
          viewport and only ever scales.

          unoptimized on all of these: they are already cropped to the exact
          size they render at, and Next's image cache keys on the URL alone —
          so re-exporting a motif kept serving the previous version.

          Explicit z-index because source order no longer matches paint order:
          branch behind, then temple, lotus, and the elephant in front.
        */}
        <Image
          unoptimized
          alt=""
          src="/motifs/elephant.webp"
          width={656}
          height={814}
          className="relative z-[4] block"
          /* The feet sit at 87% of this image's height — the last 13% is the
             vines below them. Pushing the image down by that 13% (a transform
             percentage resolves against the element's OWN height, so it holds
             at every viewport) lands the feet on the rule and lets the vines
             spill past it, as they do on the poster. */
          style={{
            marginLeft: "31%",
            width: "50%",
            transform: "translateY(13%)",
          }}
        />
        {/* The tall leafy stem. Sat high and hard left in an earlier pass,
            where the gap between it and the temple made it read as a stray
            sticker rather than part of the group; brought down and in so its
            lower leaves overlap the temple's own foliage. */}
        <Image
          unoptimized
          alt=""
          src="/motifs/branch-left.webp"
          width={400}
          height={960}
          className="absolute z-[1]"
          /* All three of branch/temple/lotus dropped 25 percentage points
             (of the cluster's own height, which is fixed by the elephant's
             WIDTH and so does not shrink with a shorter viewport the way
             the wordmark above it does): at a 1440x680 window lotus's top
             was landing 34px above the header's bottom edge, i.e. under
             it. Every element moves by the same amount, so nothing here
             changes relative to anything else in the cluster — only its
             clearance from the fixed-height header above it. */
          style={{ left: "2%", bottom: "43%", width: "25%" }}
        />
        <Image
          unoptimized
          alt=""
          src="/motifs/temple.webp"
          width={840}
          height={800}
          className="absolute z-[2]"
          style={{ left: "17%", bottom: "52%", width: "60%" }}
        />
        <Image
          unoptimized
          alt=""
          src="/motifs/lotus-right.webp"
          width={432}
          height={920}
          className="absolute z-[3]"
          style={{ left: "69%", bottom: "62%", width: "28%" }}
        />
      </div>

      <div className="relative z-10 grid12 items-center gap-y-2">
        <Image
          unoptimized
          aria-hidden
          alt=""
          src="/motifs/flourish-large.webp"
          width={340}
          height={280}
          className="col-span-12 h-8 w-auto opacity-90"
        />
        <p className="t-label col-span-12 text-terracotta">
          आवरण · the covering
        </p>
      </div>

      {/* Display use 1 of 4. Sized to sit inside the viewport rather than
          bleed past it, with a woven fill standing in for the cloth veil the
          brief originally asked for — see .t-weave in globals.css. */}
      <h1
        id="opening-heading"
        className="t-display t-weave relative z-10 mt-5 -ml-[0.055em] whitespace-nowrap pl-[clamp(1.25rem,4vw,3.5rem)]"
      >
        aavarana
      </h1>

      <div className="relative">
        <div className="grid12 relative z-10 mt-10">
          <p className="t-body col-span-12 text-xl leading-[1.6] md:col-span-7 lg:col-span-5">
            Indian motifs painted by hand onto linen, one set at a time. Five
            pieces exist, and nothing here is printed.
          </p>
        </div>

        {/* The small animation: the five marks, drawing and redrawing. */}
        <div className="grid12 relative z-10 mt-14">
          <ul aria-hidden className="col-span-12 flex items-end gap-7 md:gap-9">
            {SIGILS.map((sigil, i) => (
              <li
                key={sigil.slug}
                className="sigil-bob"
                style={{ animationDelay: `${i * 0.45}s` }}
              >
                <svg
                  viewBox="0 0 100 100"
                  fill="none"
                  className="h-12 w-12 text-ink md:h-14 md:w-14"
                  stroke="currentColor"
                  /* 2, not 1.4. These carry non-scaling-stroke, so the width
                     is in screen pixels however large the mark is drawn — at
                     1.4 a 48px sigil read as a grey hairline against the
                     paper rather than as ink. */
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                >
                  {sigil.strokes.map((d, s) => (
                    <path
                      key={d}
                      d={d}
                      pathLength={1}
                      strokeDasharray={1}
                      className="sigil-draw"
                      /* A short stagger: enough that the redraw travels along
                         the row like a hand working left to right, small
                         enough that the five never fall badly out of phase
                         with one another. */
                      style={{ animationDelay: `${i * 0.4 + s * 0.06}s` }}
                    />
                  ))}
                </svg>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>

      {/* Closing rule, taken from the poster's own divider above its colour
          key: a four-petal mark at each end and the lotus ornament in the
          middle. Padding and the large-screen right margin live in
          .hero-rule-row (globals.css) rather than as arbitrary Tailwind
          values — see the comment by .hero-cluster. Sits OUTSIDE the block
          above so the elephant stands on its line. */}
      <div className="hero-rule-row relative z-10 mt-16 flex items-center gap-5">
          <Image
            unoptimized
            aria-hidden
            alt=""
            src="/motifs/flourish-small.webp"
            width={140}
            height={140}
            className="h-3.5 w-auto shrink-0"
          />
          {/* Uneven on purpose: on the poster the lotus sits right of the
              bar's centre, roughly 1.9 : 1 between the two rules. */}
          <span className="rule" style={{ flex: "1.9 1 0%" }} />
          <Image
            unoptimized
            aria-hidden
            alt=""
            src="/motifs/flourish-lotus.webp"
            width={156}
            height={144}
            className="h-12 w-auto shrink-0"
          />
          <span className="rule" style={{ flex: "1 1 0%" }} />
          <Image
            unoptimized
            aria-hidden
            alt=""
            src="/motifs/flourish-small.webp"
            width={140}
            height={140}
            className="h-3.5 w-auto shrink-0"
          />
      </div>
    </section>
  );
}
