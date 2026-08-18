/**
 * Real-world scale, for the true-scale ruler in the deep view.
 *
 * HOW THIS NUMBER WAS ARRIVED AT, AND WHAT IT IS WORTH
 *
 * The point of the ruler is to let a buyer judge how large the painted motif
 * actually is. That is a claim about the physical garment, so it should not be
 * invented quietly.
 *
 * We have no garment measurements from the client. What we have is full-length
 * studio photography where each cut-out spans from the crown of the model's
 * head to the sole of her sandal, and the plates are trimmed to exactly that
 * bounding box. So the frame height is a standing model's height, which for
 * fashion studio work sits close to 172cm including hair and a flat sandal.
 *
 * That makes the ruler accurate to roughly ±5%, which is honest enough to
 * answer "is this lotus the size of my palm or the size of my hand span" and
 * not honest enough to answer "is it 84mm". The UI therefore labels it
 * "approx." and the caption says it is derived from model height. Replace this
 * with a real measured value the moment the client supplies one — a garment
 * length in cm and the matching view is all it takes.
 */

/** Standing model height, crown to sole. Estimate — see note above. */
export const FRAME_HEIGHT_CM = 172;

export const RULER_CM = 10;

/**
 * Screen pixels per real-world centimetre, at a given rendered image height
 * and zoom level.
 */
export function pxPerCm(renderedHeightPx: number, zoom: number): number {
  return (renderedHeightPx * zoom) / FRAME_HEIGHT_CM;
}
