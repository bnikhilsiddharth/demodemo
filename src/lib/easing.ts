/**
 * Cubic-bezier easing, evaluated in JS with the same control points the CSS
 * tokens use.
 *
 * The site's differentiation is meant to be motion, so DOM transitions and
 * canvas-driven movement must not drift onto different curves. Anything eased
 * in JS should import a curve from here whose control points match a token in
 * globals.css, rather than reaching for a hand-rolled polynomial that looks
 * about right.
 */

/**
 * Solve a CSS-style cubic-bezier(x1, y1, x2, y2).
 *
 * The curve is parametric, so getting y for a given x means first solving x(t)
 * for t. Newton-Raphson converges in a couple of iterations across this range;
 * the bisection fallback covers the flat regions where the derivative goes
 * near zero and Newton would wander.
 *
 * Control points must have x1 and x2 within [0, 1], as CSS requires — that
 * keeps x(t) monotonic and the solve well defined.
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) => {
    const c = 3 * a;
    const bb = 3 * (b - a) - c;
    const aa = 1 - c - bb;
    return ((aa * t + bb) * t + c) * t;
  };
  const slope = (a: number, b: number, t: number) => {
    const c = 3 * a;
    const bb = 3 * (b - a) - c;
    const aa = 1 - c - bb;
    return (3 * aa * t + 2 * bb) * t + c;
  };

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    let t = x;
    for (let i = 0; i < 6; i++) {
      const error = curve(x1, x2, t) - x;
      if (Math.abs(error) < 1e-5) return curve(y1, y2, t);
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t -= error / d;
    }

    let lo = 0;
    let hi = 1;
    t = x;
    while (lo < hi) {
      const value = curve(x1, x2, t);
      if (Math.abs(value - x) < 1e-5) break;
      if (value < x) lo = t;
      else hi = t;
      t = (hi + lo) / 2;
      if (hi - lo < 1e-6) break;
    }
    return curve(y1, y2, t);
  };
}

/**
 * Viewport travel — the deep view easing to a detail pin.
 *
 * Slow at both ends. A pure ease-out leaves at full speed, which reads as a
 * lurch rather than as weight. Mirrors --ease-travel in globals.css.
 */
export const EASE_TRAVEL = cubicBezier(0.65, 0, 0.35, 1);
