/**
 * The five sigils.
 *
 * Drawn by hand as SVG paths — no icon font, no traced clip art. Each is a
 * line drawing on a 100x100 canvas, built from a small number of open strokes
 * so that the hover animation can draw them on in sequence like someone
 * putting pen to paper.
 *
 * Every path carries pathLength="1", which lets the stroke-dashoffset draw-in
 * work off a normalised length instead of measuring geometry at runtime. The
 * order of the strokes matters: it is the order they are drawn in, so each
 * sigil starts with its defining line and adds detail after.
 */

export interface Sigil {
  slug: string;
  label: string;
  /** Drawn in order. */
  strokes: string[];
}

export const SIGILS: Sigil[] = [
  {
    slug: "elephant-grace",
    label: "Elephant",
    strokes: [
      // Trunk, brow, back, rump — one continuous contour.
      "M20 84 C15 76 17 67 21 61 C24 56 27 51 29 45 C32 36 39 30 48 29 C61 28 73 33 79 42 C84 50 85 61 83 71",
      // Belly.
      "M31 63 C35 67 41 69 49 69 C59 69 69 67 75 63",
      // Ear.
      "M41 41 C47 39 53 43 53 51 C53 58 48 62 42 60 C38 58 37 48 41 41",
      // Fore and hind legs.
      "M33 68 L32 85 M45 70 L44 85 M63 69 L64 85 M76 65 L78 84",
      // Tusk, and the tail.
      "M25 63 C28 65 32 66 35 65",
      "M83 71 C86 76 85 81 82 84",
      // Eye.
      "M35 44 C36 43 38 43 39 44",
    ],
  },
  {
    slug: "lotus-flow",
    label: "Lotus",
    strokes: [
      // Centre petal.
      "M50 26 C45 37 45 52 50 64 C55 52 55 37 50 26",
      // Inner pair.
      "M50 64 C42 59 35 50 33 39 C41 42 47 51 50 64",
      "M50 64 C58 59 65 50 67 39 C59 42 53 51 50 64",
      // Outer pair.
      "M50 64 C38 65 25 59 18 48 C29 47 42 53 50 64",
      "M50 64 C62 65 75 59 82 48 C71 47 58 53 50 64",
      // Waterline.
      "M12 70 C25 75 38 77 50 77 C62 77 75 75 88 70",
    ],
  },
  {
    slug: "peacock-dream",
    label: "Peacock",
    strokes: [
      // Neck and breast.
      "M53 46 C50 37 50 28 55 22",
      // Head and beak.
      "M55 22 C60 18 66 20 67 25 C68 30 64 33 60 32",
      "M55 26 L48 28",
      // Crest.
      "M57 19 L55 12 M60 18 L60 11 M63 19 L66 13",
      // Body.
      "M53 46 C48 53 49 62 55 67 C61 72 70 70 73 64 C76 58 73 50 67 47 C62 44 56 44 53 46",
      // Plume fall, three arcs.
      "M70 66 C74 76 72 86 64 92",
      "M73 62 C82 68 86 78 83 88",
      "M74 56 C84 57 92 64 93 74",
      // Legs.
      "M58 70 L57 82 M66 70 L67 82",
    ],
  },
  {
    slug: "sun-temple",
    label: "Temple",
    strokes: [
      // Ground and plinth.
      "M14 88 L86 88",
      "M22 88 L22 78 L78 78 L78 88",
      // Stepped tiers, widest first.
      "M26 78 L30 66 L70 66 L74 78",
      "M32 66 L35 55 L65 55 L68 66",
      "M37 55 L40 45 L60 45 L63 55",
      // Shikhara and finial.
      "M42 45 C44 36 47 30 50 25 C53 30 56 36 58 45",
      "M50 25 L50 16",
      "M46 18 C48 14 52 14 54 18",
      // Doorway.
      "M46 78 L46 69 C46 66 54 66 54 69 L54 78",
    ],
  },
  {
    slug: "mogra-moon",
    label: "Jasmine",
    strokes: [
      // Five petals, opening clockwise from the top.
      "M50 44 C46 34 48 25 54 21 C58 27 57 37 50 44",
      "M50 44 C58 40 67 41 71 47 C65 52 56 51 50 44",
      "M50 44 C55 52 55 61 50 66 C45 61 45 52 50 44",
      "M50 44 C44 51 35 52 29 47 C33 41 42 40 50 44",
      "M50 44 C43 38 40 29 43 22 C49 24 53 33 50 44",
      // Stem.
      "M50 66 C51 74 51 82 50 90",
      // Leaves.
      "M50 74 C44 72 38 74 35 79 C41 81 47 79 50 74",
      "M50 81 C56 79 62 81 65 86 C59 88 53 86 50 81",
    ],
  },
];

/**
 * One sigil, as line art.
 *
 * `drawn` runs the stroke-dashoffset animation. Strokes are staggered so the
 * drawing reads as a hand moving rather than everything appearing at once.
 */
export function SigilArt({
  sigil,
  drawn,
  progress,
  strokeWidth = 1.1,
  className,
}: {
  sigil: Sigil;
  drawn: boolean;
  /**
   * 0 to 1. When given, the drawing is scrubbed by this instead of animated
   * by `drawn` — the strokes lay in one after another as a scroll advances,
   * and reverse when it goes back. The CSS transition is dropped in that mode
   * because the value is already being driven frame by frame; leaving it on
   * would make the line lag the scroll by most of a second.
   */
  progress?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const scrubbed = progress !== undefined;
  const count = sigil.strokes.length;
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden
      className={className}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    >
      {sigil.strokes.map((d, i) => {
        // Each stroke owns a slice of the run, overlapping slightly so the
        // hand never appears to stop between them.
        const start = (i / count) * 0.75;
        const own = scrubbed
          ? Math.min(1, Math.max(0, ((progress ?? 0) - start) / 0.35))
          : 0;

        return (
          <path
            key={d}
            d={d}
            pathLength={1}
            strokeDasharray={1}
            style={{
              strokeDashoffset: scrubbed ? 1 - own : drawn ? 0 : 1,
              transition: scrubbed
                ? undefined
                : `stroke-dashoffset 900ms var(--ease-drape) ${i * 80}ms`,
            }}
          />
        );
      })}
    </svg>
  );
}
