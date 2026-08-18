/**
 * Shipping, returns and exchange.
 *
 * Held in one module because the same facts appear in three places — the
 * garment page's folded panels, the dedicated policy pages, and the FAQ — and
 * three hand-written copies of a returns window is how a shop ends up
 * promising two different things on two different screens.
 */

export interface PolicyPoint {
  term: string;
  detail: string;
}

export const MAKING_WINDOW = "12 to 14 days";
export const EXCHANGE_WINDOW = "14 days";
export const ALTERATION_WINDOW = "30 days";

/**
 * Free shipping threshold and flat domestic rate, in INR.
 *
 * Lives here rather than in store/shop.ts: that module is "use client" (it's
 * the zustand store), and a Server Component that imports a plain number
 * export from a client module still resolves through the client-reference
 * proxy, which throws at render — that was the bug on the /shipping page.
 * These two are just numbers with no client-only behaviour, so they belong
 * in a plain shared module instead.
 */
export const FREE_SHIPPING_AT = 15000;
export const SHIPPING_FLAT = 450;

export const SHIPPING: PolicyPoint[] = [
  {
    term: "Making",
    detail: `${MAKING_WINDOW} from the day the order is confirmed. The piece is cut to your measurements, painted, then cured flat for a day before it is packed.`,
  },
  {
    term: "Within India",
    detail: "2 to 4 working days once it leaves the atelier. Tracked and signed for. Included on every order.",
  },
  {
    term: "Rest of the world",
    detail: "7 to 12 working days, tracked. Calculated at checkout by weight and destination.",
  },
  {
    term: "How it travels",
    detail: "Flat in a rigid box, never folded into a bag. A painted panel that is creased in transit keeps the crease, and pressing it out risks the paint.",
  },
];

export const RETURNS: PolicyPoint[] = [
  {
    term: "Exchange",
    detail: `Within ${EXCHANGE_WINDOW} of delivery, on any piece that is unworn, unwashed and still carries its thread tag. Tell us the size or the piece you would rather have and we will begin it.`,
  },
  {
    term: "Alteration",
    detail: `Free within ${ALTERATION_WINDOW} of delivery. Because every piece is cut to measurements you gave us, a fit that is not right is ours to correct — send it back and we will re-cut the seam.`,
  },
  {
    term: "Returns",
    detail: "A made-to-order piece is not returned for a refund unless something is wrong with it. Nothing is painted before you order it, so there is no rail for a returned piece to go back onto.",
  },
  {
    term: "If something is wrong",
    detail: "A fault in the cloth, the painting or the making is put right or the piece remade, at any point. Send a photograph and we will tell you which it will be.",
  },
];

/** The short version, folded into every garment page. */
export const AT_A_GLANCE: PolicyPoint[] = [
  { term: "Made to order", detail: `${MAKING_WINDOW}, cut to your measurements` },
  { term: "Shipping", detail: "Free within India · calculated worldwide" },
  { term: "Exchange", detail: `${EXCHANGE_WINDOW} from delivery` },
  { term: "Alteration", detail: `Free within ${ALTERATION_WINDOW}` },
];
