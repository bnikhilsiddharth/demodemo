/**
 * Flip to false before the client sees this. Checkout has no real payment
 * step — the atelier invoices directly once measurements are confirmed — and
 * the banner exists only so whoever is walking through the demo doesn't get
 * asked why there's no card form. It has no reason to exist once this stops
 * being a demo.
 */
export const SHOW_DEMO_BANNER = true;
