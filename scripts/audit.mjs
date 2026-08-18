/**
 * Route audit: screenshots, console noise, and structural accessibility checks.
 *
 *     node scripts/audit.mjs                     # against http://localhost:3100
 *     node scripts/audit.mjs --base http://…     # somewhere else
 *     node scripts/audit.mjs --only /craft       # one route
 *
 * Exists because the brief's stage 8 asks for every route to be screenshotted
 * and checked, and the sandbox the site was built in cannot composite frames —
 * no requestAnimationFrame, no IntersectionObserver, no screenshots. This runs
 * a real headless Chromium instead, so the checks are against a browser that
 * actually paints.
 *
 * Three viewports per route: 360 (the narrow end of the brief), 768, and 1440.
 * Reduced motion is exercised as a separate pass over the routes that animate.
 */

import { chromium, devices } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};

const BASE = flag("base", "http://localhost:3100").replace(/\/$/, "");
const ONLY = flag("only", null);
const OUT = path.resolve("screenshots");

const ROUTES = [
  "/",
  "/collection",
  "/collection/elephant-grace",
  "/collection/lotus-flow",
  "/collection/peacock-dream",
  "/collection/sun-temple",
  "/collection/mogra-moon",
  "/craft",
  "/atelier",
  "/cart",
  "/wishlist",
  "/checkout",
  "/size-guide",
  "/faq",
  "/shipping",
  "/returns",
  "/care",
  "/contact",
  "/this-route-does-not-exist",
];

const VIEWPORTS = [
  { name: "360", width: 360, height: 780 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
];

/** Routes whose motion is worth re-checking with reduced motion forced on. */
const MOTION_ROUTES = ["/", "/craft", "/collection/peacock-dream"];

/**
 * Not site output.
 *
 * The GL driver messages come from the software rasteriser headless Chromium
 * falls back to when there is no GPU — it is the renderer reporting on itself,
 * and a machine with real hardware never emits them. Not evidence about the
 * page either way, so they are dropped rather than reported as upstream.
 */
const IGNORED = [
  /Download the React DevTools/,
  /GL Driver Message/,
  /GPU stall due to ReadPixels/,
];

/**
 * Warnings that come from inside a dependency and cannot be fixed from here.
 *
 * Reported separately rather than hidden: they are real console output and the
 * client may well open the console, but they are not defects in this codebase
 * and should not drown out a genuine regression.
 *
 * THREE.Clock — @react-three/fiber 9.7.0 (the current *stable* release)
 * constructs a THREE.Clock internally, which three 0.185 deprecates in favour
 * of THREE.Timer. Fixing it upstream needs fiber v10, which exists only as
 * canary builds; neither shipping a canary to a client demo nor downgrading
 * three to silence a deprecation notice is a good trade. Fires once per WebGL
 * context and changes nothing about behaviour.
 */
const KNOWN_UPSTREAM = [/THREE\.Clock: This module has been deprecated/];

/**
 * Structural accessibility checks, run in the page.
 *
 * Deliberately not a full axe run: these are the specific promises the brief
 * makes — real alt text, one h1, no heading level skipped, labelled controls,
 * a visible focus ring — and each maps to a line in it.
 */
function inspect() {
  const problems = [];
  const seen = new Set();
  const add = (msg) => {
    if (!seen.has(msg)) {
      seen.add(msg);
      problems.push(msg);
    }
  };

  // Alt text must describe the motif and garment, never "product image".
  for (const img of document.querySelectorAll("img")) {
    const alt = img.getAttribute("alt");
    if (alt === null) add(`img with no alt attribute: ${img.currentSrc || img.src}`);
    else if (/^(product )?image$|^photo$|^picture$/i.test(alt.trim()))
      add(`placeholder alt text: "${alt}"`);
  }

  // Exactly one h1, and no skipped heading levels.
  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")];
  const h1s = headings.filter((h) => h.tagName === "H1");
  if (h1s.length === 0) add("no h1 on the page");
  if (h1s.length > 1) add(`${h1s.length} h1 elements`);

  let previous = 0;
  for (const h of headings) {
    const level = Number(h.tagName[1]);
    if (previous && level > previous + 1)
      add(`heading jumps h${previous} to h${level}: "${h.textContent.trim().slice(0, 40)}"`);
    previous = level;
  }

  // Every control needs an accessible name.
  for (const el of document.querySelectorAll("button,a,input,select,textarea")) {
    if (el.type === "hidden") continue;
    const name = (
      el.getAttribute("aria-label") ||
      (el.getAttribute("aria-labelledby") &&
        document.getElementById(el.getAttribute("aria-labelledby"))?.textContent) ||
      (el.labels && el.labels.length ? el.labels[0].textContent : "") ||
      el.textContent ||
      el.getAttribute("title") ||
      ""
    ).trim();
    if (!name)
      add(`${el.tagName.toLowerCase()} with no accessible name: ${el.outerHTML.slice(0, 90)}`);
  }

  // Inputs must be associated with a label.
  for (const el of document.querySelectorAll("input,select,textarea")) {
    if (el.type === "hidden") continue;
    const labelled =
      (el.labels && el.labels.length > 0) ||
      el.getAttribute("aria-label") ||
      el.getAttribute("aria-labelledby");
    if (!labelled) add(`unlabelled field: ${el.outerHTML.slice(0, 90)}`);
  }

  // The page must not scroll sideways.
  if (document.documentElement.scrollWidth > window.innerWidth + 1)
    add(
      `horizontal overflow: content ${document.documentElement.scrollWidth}px in ${window.innerWidth}px`,
    );

  return problems;
}

async function run() {
  const routes = ONLY ? [ONLY] : ROUTES;
  await mkdir(OUT, { recursive: true });

  const browser = await chromium.launch();
  const report = [];
  const upstreamSeen = new Set();
  let consoleIssues = 0;
  let a11yIssues = 0;

  for (const { name, width, height } of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      userAgent: width < 768 ? devices["Pixel 7"].userAgent : undefined,
      hasTouch: width < 768,
    });

    for (const route of routes) {
      const page = await context.newPage();
      const noise = [];
      const upstream = new Set();

      const expected404 = route.includes("does-not-exist");

      page.on("console", (msg) => {
        if (!["error", "warning"].includes(msg.type())) return;
        const text = msg.text();
        if (IGNORED.some((re) => re.test(text))) return;
        if (KNOWN_UPSTREAM.some((re) => re.test(text))) {
          upstream.add(text);
          return;
        }
        // Requesting a 404 route is the point of that test; the browser
        // logging the failed document fetch is not a defect.
        if (expected404 && /status of 404/.test(text)) return;
        noise.push(`[${msg.type()}] ${text}`);
      });
      page.on("pageerror", (err) => noise.push(`[pageerror] ${err.message}`));
      page.on("requestfailed", (req) => {
        const failure = req.failure();
        noise.push(`[requestfailed] ${req.url()} — ${failure ? failure.errorText : "?"}`);
      });
      const response = await page.goto(BASE + route, {
        waitUntil: "networkidle",
        timeout: 45000,
      });
      const status = response ? response.status() : 0;

      // Let the cloth, the orbit and any scroll-driven work settle.
      await page.waitForTimeout(2200);
      // Walk the page so scroll-driven sections actually run.
      await page.evaluate(async () => {
        const step = Math.round(window.innerHeight * 0.75);
        for (let y = 0; y < document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 90));
        }
        window.scrollTo(0, 0);
        await new Promise((r) => setTimeout(r, 250));
      });

      const problems = await page.evaluate(inspect);

      const slug = route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "-");
      await page.screenshot({
        path: path.join(OUT, `${slug}@${name}.png`),
        fullPage: true,
      });

      const statusOk = expected404 ? status === 404 : status === 200;
      if (!statusOk) noise.push(`[status] expected ${expected404 ? 404 : 200}, got ${status}`);

      for (const u of upstream) upstreamSeen.add(u);
      consoleIssues += noise.length;
      a11yIssues += problems.length;
      report.push({ viewport: name, route, status, console: noise, a11y: problems });

      await page.close();
    }

    await context.close();
  }

  // Reduced motion: the site must be fully usable and nothing should animate.
  const reduced = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  for (const route of MOTION_ROUTES) {
    const page = await reduced.newPage();
    const noise = [];
    page.on("console", (m) => {
      if (!["error", "warning"].includes(m.type())) return;
      const text = m.text();
      if (IGNORED.some((re) => re.test(text))) return;
      if (KNOWN_UPSTREAM.some((re) => re.test(text))) {
        upstreamSeen.add(text);
        return;
      }
      noise.push(`[${m.type()}] ${text}`);
    });
    page.on("pageerror", (e) => noise.push(`[pageerror] ${e.message}`));

    await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(1800);

    // Nothing should be running a WebGL context under reduced motion.
    const canvases = await page.evaluate(() => document.querySelectorAll("canvas").length);
    if (canvases > 0) noise.push(`[reduced-motion] ${canvases} canvas element(s) still mounted`);

    const problems = await page.evaluate(inspect);
    const slug = route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "-");
    await page.screenshot({
      path: path.join(OUT, `${slug}@reduced.png`),
      fullPage: true,
    });

    consoleIssues += noise.length;
    a11yIssues += problems.length;
    report.push({ viewport: "reduced", route, status: 200, console: noise, a11y: problems });
    await page.close();
  }
  await reduced.close();

  await browser.close();

  const lines = [];
  for (const row of report) {
    if (row.console.length === 0 && row.a11y.length === 0) continue;
    lines.push(`\n${row.route}  @${row.viewport}  (${row.status})`);
    for (const c of row.console) lines.push(`   console  ${c}`);
    for (const a of row.a11y) lines.push(`   a11y     ${a}`);
  }

  if (upstreamSeen.size > 0) {
    lines.push("\nKnown upstream warnings (not defects in this codebase):");
    for (const u of upstreamSeen) lines.push(`   ${u}`);
  }

  const clean = consoleIssues + a11yIssues === 0;
  const summary =
    (clean ? "Clean: no console noise, no structural accessibility problems." : "") +
    lines.join("\n");

  await writeFile(path.join(OUT, "report.txt"), summary, "utf8");
  console.log(summary);
  console.log(
    `\n${report.length} page loads · ${consoleIssues} console · ${a11yIssues} a11y · ${upstreamSeen.size} upstream · screenshots in ${OUT}`,
  );

  process.exit(consoleIssues + a11yIssues > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
