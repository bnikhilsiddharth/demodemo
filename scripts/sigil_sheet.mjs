/**
 * Dev helper: render the hand-drawn sigils to a standalone HTML sheet so the
 * line art can be looked at on its own, away from the motif field's motion.
 *
 *     node scripts/sigil_sheet.mjs
 *
 * Reads the paths straight out of the component so the sheet cannot drift from
 * what actually ships.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src", "components", "motif", "sigils.tsx");
const OUT = path.join(ROOT, "scripts", "_check", "sigils.html");

const source = await readFile(SRC, "utf8");

const sigils = [...source.matchAll(/label:\s*"([^"]+)",\s*strokes:\s*\[([\s\S]*?)\n\s*\],/g)].map(
  ([, label, body]) => ({
    label,
    strokes: [...body.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]),
  }),
);

if (!sigils.length) throw new Error("no sigils parsed — did the shape of sigils.tsx change?");

const figures = sigils
  .map(
    (s) => `
  <figure>
    <svg viewBox="0 0 100 100" fill="none" stroke="#372C24" stroke-width="1.1"
         stroke-linecap="round" stroke-linejoin="round">
      ${s.strokes.map((d) => `<path d="${d}"/>`).join("\n      ")}
    </svg>
    <figcaption>${s.label} · ${s.strokes.length} strokes</figcaption>
  </figure>`,
  )
  .join("");

await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(
  OUT,
  `<!doctype html><meta charset="utf-8"><title>sigil sheet</title>
<style>
  body{background:#F6EFE4;color:#372C24;margin:0;padding:20px;
       font:10px/1.4 ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase}
  .row{display:flex;gap:14px;flex-wrap:wrap}
  figure{margin:0}
  svg{width:200px;height:200px;display:block;background:#fff}
  figcaption{padding-top:6px;color:#8E9179}
</style>
<div class="row">${figures}</div>
`,
  "utf8",
);

console.log(`wrote ${OUT} — ${sigils.length} sigils: ${sigils.map((s) => s.label).join(", ")}`);
