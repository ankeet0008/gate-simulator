// ─────────────────────────────────────────────────────────────────────────────
//  selftest.ts  —  Exhaustive self-tests for every gate
//  Hand-verified truth tables are encoded here as the ground truth.
// ─────────────────────────────────────────────────────────────────────────────

import { evaluateGate } from "./gates.js";
import type { Bit } from "./gates.js";

// ── Ground-truth tables ────────────────────────────────────────────────────
// Each entry: [inputA, inputB | undefined, expectedOutput]
// These were derived by hand BEFORE the implementation was written.

const EXPECTED: Record<string, [Bit, Bit | undefined, Bit][]> = {
  AND: [
    [false, false, false],
    [false, true,  false],
    [true,  false, false],
    [true,  true,  true ],
  ],
  OR: [
    [false, false, false],
    [false, true,  true ],
    [true,  false, true ],
    [true,  true,  true ],
  ],
  XOR: [
    [false, false, false],  // same  → 0
    [false, true,  true ],  // diff  → 1
    [true,  false, true ],  // diff  → 1
    [true,  true,  false],  // same  → 0
  ],
  NAND: [
    [false, false, true ],
    [false, true,  true ],
    [true,  false, true ],
    [true,  true,  false],
  ],
  NOR: [
    [false, false, true ],
    [false, true,  false],
    [true,  false, false],
    [true,  true,  false],
  ],
  XNOR: [
    [false, false, true ],  // same  → 1
    [false, true,  false],  // diff  → 0
    [true,  false, false],  // diff  → 0
    [true,  true,  true ],  // same  → 1
  ],
  NOT: [
    [false, undefined, true ],
    [true,  undefined, false],
  ],
};

// ── Test runner ────────────────────────────────────────────────────────────

export interface TestResult {
  gate: string;
  a: Bit;
  b: Bit | undefined;
  expected: Bit;
  actual: Bit;
  pass: boolean;
}

export interface TestReport {
  passed: number;
  failed: number;
  results: TestResult[];
}

export function runSelfTests(): TestReport {
  const results: TestResult[] = [];

  for (const [gateName, rows] of Object.entries(EXPECTED)) {
    for (const [a, b, expected] of rows) {
      const actual = evaluateGate(gateName, a, b ?? false);
      results.push({ gate: gateName, a, b, expected, actual, pass: actual === expected });
    }
  }

  const passed = results.filter(r => r.pass).length;
  const failed = results.length - passed;
  return { passed, failed, results };
}

// ── Bit formatter for display ──────────────────────────────────────────────
export const bitStr = (b: Bit | undefined): string =>
  b === undefined ? "—" : b ? "1" : "0";
