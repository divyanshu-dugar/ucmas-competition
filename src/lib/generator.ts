import type { Formula } from "../data/competition";

export interface Question {
  numbers: number[];
  answer: number;
  digits: number;
  rows: number;
  formula: Formula;
}

const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

function columnsOk(running: number[], addend: number, maxPerColumn: number): boolean {
  // For "Without Formula": each column digit of running cumulative must stay in [0, maxPerColumn]
  // We compute new running and check.
  const next = running.slice();
  // simple: just compute next sum and inspect each column
  const sum = parseInt(running.join(""), 10) + addend;
  if (sum < 0) return false;
  const sumDigits = sum.toString().padStart(running.length, "0");
  if (sumDigits.length > running.length) return false;
  for (const d of sumDigits) {
    if (parseInt(d, 10) > maxPerColumn) return false;
  }
  // mutate
  for (let i = 0; i < next.length; i++) next[i] = parseInt(sumDigits[i], 10);
  running.splice(0, running.length, ...next);
  return true;
}

function maxForDigits(d: number) {
  return Math.pow(10, d) - 1;
}

function minPositiveForDigits(d: number) {
  return d === 1 ? 1 : Math.pow(10, d - 1);
}

function randomMagnitude(d: number) {
  return rand(minPositiveForDigits(d), maxForDigits(d));
}

export function generate(
  digits: number,
  rows: number,
  formula: Formula
): Question {
  for (let attempt = 0; attempt < 200; attempt++) {
    const q = tryGenerate(digits, rows, formula);
    if (q) return q;
  }
  // Fallback simple
  return tryGenerate(digits, rows, "Free")!;
}

function tryGenerate(digits: number, rows: number, formula: Formula): Question | null {
  const numbers: number[] = [];
  let runningSum = 0;

  // For "Without Formula" we keep column-wise digit cap of 4 (no friend needed)
  if (formula === "Without Formula") {
    const cols = new Array(digits).fill(0);
    for (let i = 0; i < rows; i++) {
      let placed = false;
      for (let t = 0; t < 80; t++) {
        const sign = i === 0 ? 1 : Math.random() < 0.5 ? 1 : -1;
        const mag = randomMagnitude(digits);
        const candidate = sign * mag;
        const colsCopy = cols.slice();
        if (columnsOk(colsCopy, candidate, 4)) {
          numbers.push(candidate);
          for (let k = 0; k < cols.length; k++) cols[k] = colsCopy[k];
          runningSum += candidate;
          placed = true;
          break;
        }
      }
      if (!placed) return null;
    }
    return { numbers, answer: runningSum, digits, rows, formula };
  }

  // Other formulas: keep running sum >= 0, within digit budget; additions-only for + variants
  const allowSubtract =
    formula === "+/- SF" || formula === "Mixed Family" || formula === "Free";

  const maxAnswer = Math.pow(10, digits + 2) - 1; // allow growth

  for (let i = 0; i < rows; i++) {
    let placed = false;
    for (let t = 0; t < 80; t++) {
      const sign =
        i === 0 ? 1 : allowSubtract && Math.random() < 0.45 ? -1 : 1;
      const mag = randomMagnitude(digits);
      const candidate = sign * mag;
      const next = runningSum + candidate;
      if (next < 0) continue;
      if (next > maxAnswer) continue;
      numbers.push(candidate);
      runningSum = next;
      placed = true;
      break;
    }
    if (!placed) return null;
  }
  return { numbers, answer: runningSum, digits, rows, formula };
}
