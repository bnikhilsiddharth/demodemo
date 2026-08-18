/**
 * Performance shape check.
 *
 *     node scripts/perf.mjs
 *
 * Answers the two questions the brief asks about loading: is three.js kept off
 * the routes that do not draw, and does the landing paint quickly. Sizes are
 * transferred bytes, so they reflect what actually crosses the wire.
 */

import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3100";

/** Routes with WebGL, and routes that must not pay for it. */
const THREE_D = ["/", "/craft", "/collection/peacock-dream"];
const FLAT = ["/faq", "/shipping", "/care", "/size-guide", "/cart", "/contact"];

const browser = await chromium.launch();
const rows = [];

for (const route of [...THREE_D, ...FLAT]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  let jsBytes = 0;
  let threeBytes = 0;
  const chunks = new Set();

  // LCP has to be observed, not read afterwards: the entry type is not kept
  // in the timeline the way paint entries are, so reading it later returns
  // nothing and every check against it passes vacuously.
  await page.addInitScript(() => {
    window.__lcp = 0;
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime);
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });

  page.on("response", async (res) => {
    const url = res.url();
    if (!/\.js(\?|$)/.test(url)) return;
    let body;
    try {
      body = await res.body();
    } catch {
      return;
    }
    jsBytes += body.length;
    chunks.add(url.split("/").pop());
    // Chunk filenames are content-hashed, so matching on "three" in the URL
    // never fired and the check silently passed. Sniff the payload instead.
    const text = body.toString("utf8", 0, Math.min(body.length, 400_000));
    if (/WebGLRenderer|THREE\.|isMesh|BufferGeometry/.test(text)) threeBytes += body.length;
  });

  await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(2500);

  const timing = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    return {
      fcp: fcp ? Math.round(fcp.startTime) : null,
      lcp: window.__lcp ? Math.round(window.__lcp) : null,
      domContentLoaded: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      cls: Number((window.__cls ?? 0).toFixed(4)),
    };
  });

  rows.push({
    route,
    js: Math.round(jsBytes / 1024),
    three: Math.round(threeBytes / 1024),
    ...timing,
    webgl: await page.evaluate(() => document.querySelectorAll("canvas").length),
  });

  await page.close();
}

await browser.close();

const pad = (s, n) => String(s).padEnd(n);
console.log(
  pad("route", 30) + pad("js KB", 8) + pad("three KB", 10) + pad("canvas", 8) +
    pad("FCP", 7) + pad("LCP", 7) + "CLS",
);
console.log("-".repeat(78));
for (const r of rows) {
  console.log(
    pad(r.route, 30) + pad(r.js, 8) + pad(r.three, 10) + pad(r.webgl, 8) +
      pad(r.fcp ?? "-", 7) + pad(r.lcp ?? "-", 7) + r.cls,
  );
}

const leaked = rows.filter((r) => FLAT.includes(r.route) && r.three > 0);
const shifted = rows.filter((r) => r.cls > 0.1);
const slow = rows.filter((r) => r.lcp !== null && r.lcp > 2500);

console.log("");
if (leaked.length) console.log(`FAIL three.js reached flat routes: ${leaked.map((r) => r.route).join(", ")}`);
else console.log("OK   three.js is absent from every non-3D route");
if (shifted.length) console.log(`FAIL layout shift over 0.1: ${shifted.map((r) => `${r.route} ${r.cls}`).join(", ")}`);
else console.log("OK   no route shifts more than 0.1");
const noLcp = rows.filter((r) => r.lcp === null);
if (noLcp.length)
  console.log(`?    no LCP recorded for: ${noLcp.map((r) => r.route).join(", ")} — treat as unmeasured, not as a pass`);
if (slow.length) console.log(`WARN LCP over 2.5s: ${slow.map((r) => `${r.route} ${r.lcp}ms`).join(", ")}`);
else if (!noLcp.length) console.log("OK   every LCP under 2.5s");
