/**
 * The pigment well.
 *
 * Seven colours, which is the client's locked palette exactly — the well is
 * the one place on the site where the palette is the subject rather than the
 * frame, so it must not gain an eighth colour for the sake of a nicer ring.
 *
 * Each carries a short dye story (what the colour is actually made from) and
 * the piece it appears on, so dragging one to the centre teaches something
 * instead of just tinting the page.
 */

import type { ColourFamily } from "./garments";

export interface Pigment {
  key: string;
  name: string;
  hex: string;
  /** CSS variable this maps to, so the well can never drift from the tokens. */
  token: string;
  /** What it is made from. Two sentences at most. */
  story: string;
  /** Slug of the piece that carries it, if any. Paper and sand are grounds. */
  carriedBy?: string;
  /** The filter facet this colour corresponds to, where one exists. */
  colour?: ColourFamily;
}

export const PIGMENTS: Pigment[] = [
  {
    key: "terracotta",
    name: "Terracotta",
    hex: "#A8532F",
    token: "--color-terracotta",
    story:
      "Burnt earth, the same firing that makes roof tiles go from grey to red. It is the only colour in the well that changes permanently with heat rather than with grinding.",
    carriedBy: "elephant-grace",
    colour: "rust",
  },
  {
    key: "olive",
    name: "Olive",
    hex: "#5E6247",
    token: "--color-olive",
    story:
      "Indigo laid over a weak turmeric ground, which lands green rather than blue because the yellow underneath is never fully covered. Painted wet on dry so the two stay legible as two.",
    carriedBy: "mogra-moon",
    colour: "olive",
  },
  {
    key: "camel",
    name: "Camel",
    hex: "#CFA46B",
    token: "--color-camel",
    story:
      "Yellow ochre cut with a little chalk to take the acid out of it. This is the ground the gold sits on, and on the peacock it is left bare in places to stand in for metal.",
    carriedBy: "peacock-dream",
    colour: "gold",
  },
  {
    key: "clay",
    name: "Clay",
    hex: "#B46A5B",
    token: "--color-clay",
    story:
      "Red ochre softened with the same chalk, which is what makes it read as skin-warm rather than as brick. It is used for the half-open lotus, where a full terracotta would have closed the flower.",
    carriedBy: "lotus-flow",
    colour: "rose",
  },
  {
    key: "sage",
    name: "Sage",
    hex: "#8E9179",
    token: "--color-sage",
    story:
      "The olive again, thinned until the linen shows through it. Nothing separate is mixed for it — a wash and its own dilution count as two colours in this tradition.",
    carriedBy: "peacock-dream",
    colour: "teal",
  },
  {
    key: "sand",
    name: "Sand",
    hex: "#E8D9C3",
    token: "--color-sand",
    story:
      "Unbleached linen, sized but not dyed. Every painted colour on the site is judged against this, because it is what the cloth actually looks like before anyone touches it.",
  },
  {
    key: "paper",
    name: "Paper",
    hex: "#F6EFE4",
    token: "--color-paper",
    story:
      "The tone of the cotton rag the motifs are drawn on before they ever reach fabric. Each garment starts as a drawing at this value, which is why the finished pieces never go fully white.",
  },
];

/** Sun Temple's amber has no separate pigment: it is camel over terracotta. */
export const AMBER_NOTE =
  "Amber is not mixed separately. It is camel laid over terracotta while the first is still open, which is why Sun Temple reads warmer than anything else in the collection.";
