/**
 * The collection.
 *
 * Numbered 1 to 5, continuously. An earlier revision preserved the atelier's
 * original 1, 2, 4, 5, 7 and rendered the gaps as empty slots; that was
 * changed on instruction — the collection now reads as five finished pieces
 * rather than as a set with holes in it.
 *
 * Prices are in INR and remain to be confirmed by the atelier.
 *
 * The Devanagari lines still want checking by a native reader.
 */

export type View = "front" | "back";

/** Filter facet: which motif is painted on the piece. */
export type Motif = "elephant" | "lotus" | "peacock" | "temple" | "jasmine";

/**
 * Filter facet: the paint colours, as families rather than as the free-text
 * `paint` line. "rust, olive" has to be filterable without the buyer guessing
 * the exact word the atelier used.
 */
export type ColourFamily = "rust" | "olive" | "rose" | "teal" | "gold" | "amber" | "marigold";

export const MOTIF_LABELS: Record<Motif, string> = {
  elephant: "Elephant",
  lotus: "Lotus",
  peacock: "Peacock",
  temple: "Temple",
  jasmine: "Jasmine",
};

export const COLOUR_LABELS: Record<ColourFamily, string> = {
  rust: "Rust",
  olive: "Olive",
  rose: "Rose",
  teal: "Teal",
  gold: "Gold",
  amber: "Amber",
  marigold: "Marigold",
};

/** What the piece is actually made of, stated the way a buyer would ask. */
export interface Cloth {
  /** e.g. "100% handloom linen" */
  composition: string;
  /** e.g. "185 gsm, mid-weight" */
  weight: string;
  weave: string;
  finish: string;
  /** How it behaves on the body. */
  hand: string;
  /** The short care line. Long-form care lives on /care. */
  care: string;
}

export interface Garment {
  slug: string;
  /** Catalogue number, 1 to 5. Not the array index. */
  n: number;
  name: string;
  virtues: string;
  devanagari: string;
  fabric: string;
  paint: string;
  silhouette: string;
  /** INR. */
  price: number;
  views: View[];
  motif: Motif;
  colours: ColourFamily[];
  /** Two sentences on what the motif means. */
  meaning: string;
  /** One line on the making. */
  making: string;
  /**
   * The register: when this piece was first painted, and how long it took.
   *
   * A made-to-order house has no stock numbers and no seasons, so the only
   * honest scarcity it can show is time — the month a drawing was first cut
   * and the number of days it takes at the table. Stated as a record rather
   * than as a marketing line.
   */
  register: {
    /** Month and year the first of these was finished. */
    painted: string;
    /** Days at the table, as a number so it can be set as a figure. */
    days: number;
  };
  /** The cloth itself, per piece. */
  cloth: Cloth;
  /**
   * What the person in the photograph is, and what they are wearing.
   *
   * Every luxury shop states this and it is the single most useful line on a
   * made-to-order page: without it a buyer has no way to read the drape in the
   * plate against their own body, and the size chart alone cannot tell them
   * whether the hem breaks at the ankle because of the cut or because of the
   * model's height.
   */
  fit: {
    /** e.g. "5'8\" / 173 cm" */
    modelHeight: string;
    modelWears: Size;
    /** One line on how this piece is meant to sit. */
    note: string;
  };
  /** Describes the motif and garment. Never "product image". */
  alt: Record<View, string>;
}

/**
 * Every piece is cut from the same base cloth, so the shared facts live here
 * once and each garment overrides only what actually differs — the colour of
 * the ground and how that particular weight falls.
 */
const BASE_CLOTH = {
  composition: "100% handloom linen",
  weave: "plain weave, hand-thrown shuttle",
  finish: "twice washed, unbleached, pre-shrunk",
  care: "Cold hand wash, dry flat in shade, iron from the reverse",
} as const;

export const GARMENTS: Garment[] = [
  {
    slug: "elephant-grace",
    n: 1,
    name: "Elephant Grace",
    virtues: "strength. wisdom. calm.",
    devanagari: "शक्ति · प्रज्ञा · शांति",
    fabric: "oat linen",
    paint: "rust, olive",
    silhouette: "halter top + wide-leg palazzo",
    price: 7400,
    views: ["front"],
    motif: "elephant",
    colours: ["rust", "olive"],
    meaning:
      "The elephant is painted walking, never standing — in the miniature tradition it carries rain behind it, and a household that receives one is meant to receive abundance with it. Here it is drawn in a single unbroken outline, the way temple muralists work, so the whole animal is one continuous decision.",
    making: "Four days at the table, most of it the border.",
    register: { painted: "March 2025", days: 4 },
    cloth: {
      ...BASE_CLOTH,
      weight: "195 gsm, mid-weight",
      hand: "Dry and slightly crisp at first, softening to the body within a few wears. Holds the wide leg without stiffening it.",
    },
    fit: {
      modelHeight: "5'8\" / 173 cm",
      modelWears: "S",
      note: "The halter is cut to sit at the collarbone; the palazzo is meant to break on the foot.",
    },
    alt: {
      front:
        "Oat linen halter top and wide-leg palazzo, hand-painted with a walking elephant in rust and olive at the bodice, a pair of elephants at the hem, and a temple-step border",
      back: "",
    },
  },
  {
    slug: "lotus-flow",
    n: 2,
    name: "Lotus Flow",
    virtues: "purity. flow. feminine.",
    devanagari: "शुद्धि · प्रवाह · कोमलता",
    fabric: "ivory linen",
    paint: "rose, green",
    silhouette: "corset + wide-leg palazzo",
    price: 8600,
    views: ["front", "back"],
    motif: "lotus",
    colours: ["rose", "olive"],
    meaning:
      "The lotus opens in the morning out of standing water and closes again at dusk, which is why it stands for a clarity that owes nothing to its surroundings. The blooms here are painted at three stages at once — bud, half, open — so the piece reads as a single flower across a day rather than three separate ones.",
    making: "Three days, and the corset bloom took a full one of them.",
    register: { painted: "May 2025", days: 3 },
    cloth: {
      ...BASE_CLOTH,
      weight: "185 gsm, mid-weight",
      hand: "Fluid for a linen of this weight. The corset is backed with a second layer of the same cloth so the lacing holds its line.",
    },
    fit: {
      modelHeight: "5'8\" / 173 cm",
      modelWears: "S",
      note: "The corset is fitted and laced at the back — order to your under-bust rather than your usual dress size.",
    },
    alt: {
      front:
        "Ivory linen corset and wide-leg palazzo, hand-painted with rose and green lotus blooms at the bodice and across both legs, above a woven-look hem border",
      back: "Back of the ivory linen lotus set, showing the laced corset and the painted hem border carried around the back of the leg",
    },
  },
  {
    slug: "peacock-dream",
    n: 3,
    name: "Peacock Dream",
    virtues: "beauty. pride. elegance.",
    devanagari: "सौंदर्य · गर्व · लालित्य",
    fabric: "sage linen",
    paint: "teal, gold",
    silhouette: "corset + wide-leg palazzo",
    price: 9400,
    views: ["front", "back"],
    motif: "peacock",
    colours: ["teal", "gold"],
    meaning:
      "A peacock is said to dance before the rain arrives, which makes it a bird associated with anticipation rather than vanity. Each eye in the plume fall is laid in separately and no two are the same width, so the tail moves when the wearer does.",
    making: "Three days for the bird, a fourth for the plumes alone.",
    register: { painted: "August 2025", days: 4 },
    cloth: {
      ...BASE_CLOTH,
      weight: "185 gsm, mid-weight",
      hand: "The sage ground is yarn-dyed before weaving rather than piece-dyed after, so the colour sits inside the fibre and the plume greens read against it rather than on it.",
    },
    fit: {
      modelHeight: "5'8\" / 173 cm",
      modelWears: "S",
      note: "Cut long on purpose so the plume fall reaches the hem — say if you would rather it stopped at the ankle.",
    },
    alt: {
      front:
        "Sage linen corset and wide-leg palazzo, hand-painted with a teal and gold peacock down the right leg, its plume fall spreading to the hem, and feather sprays climbing the left leg",
      back: "Back of the sage linen peacock set, showing the laced corset, drawstring waist, and painted plumes turning around the back of both legs",
    },
  },
  {
    slug: "sun-temple",
    n: 4,
    name: "Sun Temple",
    virtues: "energy. light. confidence.",
    devanagari: "ऊर्जा · प्रकाश · आत्मविश्वास",
    fabric: "sand linen",
    paint: "amber",
    silhouette: "flutter-sleeve top + palazzo",
    price: 7900,
    views: ["front"],
    motif: "temple",
    colours: ["amber", "gold"],
    meaning:
      "The gopuram is built as a stepped mountain so that it reads as a horizon from far off and as a crowd of figures up close, and both readings are kept here. The sun at the shoulder is the smaller painting but the harder one, because a disc shows every wobble in a line.",
    making: "Four days, stepped tier by tier down the hem.",
    register: { painted: "November 2025", days: 4 },
    cloth: {
      ...BASE_CLOTH,
      weight: "175 gsm, light-mid weight",
      hand: "The lightest cloth in the collection, chosen so the flutter sleeve moves. Sheer enough at the sleeve to read the light through it.",
    },
    fit: {
      modelHeight: "5'8\" / 173 cm",
      modelWears: "M",
      note: "The top is cut loose and sits away from the body; the waistband is the only fitted part of the piece.",
    },
    alt: {
      front:
        "Sand linen flutter-sleeve top and palazzo, hand-painted in amber with a sun disc at the shoulder and a pair of temple gopurams rising from the hem",
      back: "",
    },
  },
  {
    slug: "mogra-moon",
    n: 5,
    name: "Mogra Moon",
    virtues: "grace. purity. calm.",
    devanagari: "लालित्य · शुद्धि · शांति",
    fabric: "ivory linen",
    paint: "olive, marigold",
    silhouette: "flutter-sleeve top + palazzo",
    price: 6800,
    views: ["front"],
    motif: "jasmine",
    colours: ["olive", "marigold"],
    meaning:
      "Mogra is strung into garlands at dusk because it gives up its scent after dark, and the flower has stood for an attention that arrives quietly ever since. The sprays are painted stem-first and the flowers added last, which is why they sit slightly off their stems the way real jasmine does.",
    making: "Two days, painted stem by stem.",
    register: { painted: "February 2026", days: 2 },
    cloth: {
      ...BASE_CLOTH,
      weight: "175 gsm, light-mid weight",
      hand: "Soft from the first wear — this length was washed a third time before cutting. The ivory is undyed, so the ground is the colour of the flax itself.",
    },
    fit: {
      modelHeight: "5'8\" / 173 cm",
      modelWears: "M",
      note: "The most forgiving cut in the collection. Sits away from the waist and falls straight from the shoulder.",
    },
    alt: {
      front:
        "Ivory linen flutter-sleeve top and palazzo, hand-painted with olive jasmine sprays climbing both legs, a sprig at the shoulder, and a marigold border at the hem",
      back: "",
    },
  },
];

/** Five pieces, numbered continuously. */
export const CATALOGUE_SLOTS = [1, 2, 3, 4, 5] as const;

export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export type Size = (typeof SIZES)[number];

export const MADE_TO_ORDER_DAYS = "12 to 14 days";

export function getGarment(slug: string): Garment | undefined {
  return GARMENTS.find((g) => g.slug === slug);
}

export function formatPrice(inr: number): string {
  return `₹${inr.toLocaleString("en-IN")}`;
}

/* ---- extra facets --------------------------------------------------------
   Derived rather than stored. `silhouette` is written for a reader ("corset +
   wide-leg palazzo") and cannot be filtered on directly, but the shape of the
   top is the thing a buyer actually chooses between. Deriving it keeps one
   source of truth instead of a second field that can disagree with the first.
--------------------------------------------------------------------------- */

export type TopStyle = "halter" | "corset" | "flutter";

export const TOP_LABELS: Record<TopStyle, string> = {
  halter: "Halter",
  corset: "Corset",
  flutter: "Flutter sleeve",
};

export function topStyleOf(garment: Garment): TopStyle {
  if (garment.silhouette.startsWith("halter")) return "halter";
  if (garment.silhouette.startsWith("corset")) return "corset";
  return "flutter";
}

export type PriceBand = "under8" | "mid" | "over9";

export const PRICE_LABELS: Record<PriceBand, string> = {
  under8: "Under ₹8,000",
  mid: "₹8,000 — ₹9,000",
  over9: "Over ₹9,000",
};

export function priceBandOf(garment: Garment): PriceBand {
  if (garment.price < 8000) return "under8";
  if (garment.price <= 9000) return "mid";
  return "over9";
}

/** The undyed or dyed ground the piece is painted on. */
export const GROUNDS: string[] = Array.from(
  new Set(GARMENTS.map((g) => g.fabric)),
);

export const SORTS = {
  /** The atelier's own order, and the default. */
  catalogue: { label: "Catalogue", compare: (a: Garment, b: Garment) => a.n - b.n },
  priceAsc: { label: "Price, low first", compare: (a: Garment, b: Garment) => a.price - b.price },
  priceDesc: { label: "Price, high first", compare: (a: Garment, b: Garment) => b.price - a.price },
  name: {
    label: "A to Z",
    compare: (a: Garment, b: Garment) => a.name.localeCompare(b.name),
  },
} as const;

export type SortKey = keyof typeof SORTS;

/** Every colour actually painted on something, in catalogue order of first use. */
export const COLOURS_IN_USE: ColourFamily[] = Array.from(
  new Set(GARMENTS.flatMap((g) => g.colours)),
);

export const MOTIFS_IN_USE: Motif[] = GARMENTS.map((g) => g.motif);
