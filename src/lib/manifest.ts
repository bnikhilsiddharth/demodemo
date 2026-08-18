/**
 * Typed access to public/garments/manifest.json, written by
 * scripts/prep_assets.py.
 *
 * The manifest is imported rather than fetched so a missing or renamed asset
 * is a build error, not a broken image in front of the client.
 */

import manifestJson from "../../public/garments/manifest.json";
import type { View } from "@/data/garments";

export interface MacroShot {
  n: number;
  label: string;
  caption: string;
  src: string;
  /** Real photographed pixels of the crop, before any enlargement. */
  nativePx: [number, number];
  px: [number, number];
  /** Centre of the crop in normalised image space, for deep-view pins. */
  focus: [number, number];
  box: [number, number, number, number];
}

export interface ViewAssets {
  display: string;
  master: string;
  plate: string;
  /** What the camera actually captured. The zoom cap is derived from this. */
  nativePx: [number, number];
  masterPx: [number, number];
  macros: MacroShot[];
}

interface Manifest {
  generatedBy: string;
  note: string;
  displayH: number;
  masterH: number;
  garments: Record<string, { slug: string; views: Partial<Record<View, ViewAssets>> }>;
}

export const MANIFEST = manifestJson as unknown as Manifest;

export function getViewAssets(slug: string, view: View): ViewAssets {
  const assets = MANIFEST.garments[slug]?.views?.[view];
  if (!assets) {
    throw new Error(
      `No ${view} assets for "${slug}". Run: python scripts/prep_assets.py`,
    );
  }
  return assets;
}

export function hasView(slug: string, view: View): boolean {
  return Boolean(MANIFEST.garments[slug]?.views?.[view]);
}

/**
 * How far this image can be enlarged before it stops being photography.
 *
 * Source plates are 740-898px tall, so a fixed 4x or 8x would hand the client
 * interpolation mush on the one feature they asked for. Instead the ceiling is
 * derived: how many times the rendered size fits into the real photographed
 * pixels, with a floor so the control still feels like a zoom, and a ceiling so
 * it never runs away. Supply true high-resolution masters and re-run the
 * pipeline and this lifts on its own.
 */
export function maxZoomFor(
  assets: ViewAssets,
  renderedHeightPx: number,
  { floor = 2, ceiling = 4 } = {},
): number {
  if (renderedHeightPx <= 0) return floor;
  const honest = (assets.nativePx[1] * TOLERATED_UPSCALE) / renderedHeightPx;
  return Math.min(ceiling, Math.max(floor, Number(honest.toFixed(2))));
}

/**
 * Lanczos holds up to roughly 2.5x past native before linen turns to porridge.
 * Matches MAX_UPSCALE in scripts/prep_assets.py — keep the two in step.
 */
export const TOLERATED_UPSCALE = 2.5;
