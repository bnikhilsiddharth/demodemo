"use client";

import { useState } from "react";

/**
 * Measurements in cm and inches.
 *
 * One table, one unit switch. The inch figures are derived rather than typed
 * out as a second set of numbers — two hand-maintained columns is how a size
 * guide ends up contradicting itself.
 */

type Unit = "cm" | "in";

/** Body measurements in cm, the size the garment is cut to fit. */
const ROWS: { size: string; bust: number; waist: number; hip: number }[] = [
  { size: "XS", bust: 81, waist: 64, hip: 89 },
  { size: "S", bust: 86, waist: 69, hip: 94 },
  { size: "M", bust: 91, waist: 74, hip: 99 },
  { size: "L", bust: 97, waist: 79, hip: 104 },
  { size: "XL", bust: 102, waist: 84, hip: 109 },
];

/** Finished garment lengths in cm. These do not change with the body size. */
const LENGTHS: [string, number][] = [
  ["Palazzo inseam", 104],
  ["Palazzo rise", 28],
  ["Corset length", 38],
  ["Halter length", 41],
  ["Flutter sleeve", 22],
];

function show(cm: number, unit: Unit): string {
  if (unit === "cm") return `${cm}`;
  // One decimal: half an inch is a real difference on a waist, a hundredth is
  // false precision on a hand-cut garment.
  return (cm / 2.54).toFixed(1);
}

export function SizeTable() {
  const [unit, setUnit] = useState<Unit>("cm");

  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="t-label text-ink/70">Units</span>
        <div className="flex gap-px">
          {(["cm", "in"] as Unit[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={unit === option}
              onClick={() => setUnit(option)}
              className={`t-label border px-4 py-3 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] ${
                unit === option
                  ? "border-terracotta bg-terracotta text-paper"
                  : "border-[var(--hairline-strong)] text-ink/70 hover:border-ink hover:text-ink"
              }`}
            >
              {option === "cm" ? "Centimetres" : "Inches"}
            </button>
          ))}
        </div>
      </div>

      {/* Wide content scrolls inside its own container rather than pushing the
          page sideways on a narrow screen. */}
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left">
          <caption className="sr-only">
            Body measurements by size, in {unit === "cm" ? "centimetres" : "inches"}
          </caption>
          <thead>
            <tr className="border-b border-ink">
              <th scope="col" className="t-label py-3 pr-4 text-ink/70">Size</th>
              <th scope="col" className="t-label py-3 pr-4 text-ink/70">Bust</th>
              <th scope="col" className="t-label py-3 pr-4 text-ink/70">Waist</th>
              <th scope="col" className="t-label py-3 text-ink/70">Hip</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.size} className="border-b border-[var(--hairline)]">
                <th scope="row" className="t-label py-4 pr-4 text-ink">{row.size}</th>
                <td className="py-4 pr-4 text-sm text-ink/85">{show(row.bust, unit)}</td>
                <td className="py-4 pr-4 text-sm text-ink/85">{show(row.waist, unit)}</td>
                <td className="py-4 text-sm text-ink/85">{show(row.hip, unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="t-label mt-14 text-ink/70">Finished garment</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[24rem] border-collapse text-left">
          <caption className="sr-only">
            Finished garment lengths, in {unit === "cm" ? "centimetres" : "inches"}
          </caption>
          <tbody>
            {LENGTHS.map(([label, cm]) => (
              <tr key={label} className="border-b border-[var(--hairline)]">
                <th scope="row" className="py-3 pr-4 text-sm font-normal text-ink/85">
                  {label}
                </th>
                <td className="t-label py-3 text-ink">
                  {show(cm, unit)} {unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
