// ─────────────────────────────────────────────────────────────────────────────
//  gates.ts  —  Core gate logic
// ─────────────────────────────────────────────────────────────────────────────

/** A single binary digit: true = 1, false = 0 */
export type Bit = boolean;

// ── Pure gate functions ────────────────────────────────────────────────────

export const AND  = (a: Bit, b: Bit): Bit => a && b;
export const OR   = (a: Bit, b: Bit): Bit => a || b;
export const XOR  = (a: Bit, b: Bit): Bit => a !== b;
export const NAND = (a: Bit, b: Bit): Bit => !(a && b);
export const NOR  = (a: Bit, b: Bit): Bit => !(a || b);
export const XNOR = (a: Bit, b: Bit): Bit => a === b;
export const NOT  = (a: Bit)         : Bit => !a;

// ── Gate registry ──────────────────────────────────────────────────────────

export interface GateDefinition {
  /** Display name */
  name: string;
  /** 1 for NOT, 2 for all others */
  inputs: 1 | 2;
  /** Gate function — b is undefined for single-input gates */
  fn: (a: Bit, b?: Bit) => Bit;
  /** Short description shown in the UI */
  description: string;
  /** Boolean expression */
  expression: string;
}

export const GATE_REGISTRY: Record<string, GateDefinition> = {
  AND: {
    name: "AND",
    inputs: 2,
    fn: (a, b = false) => AND(a, b),
    description: "Output is 1 only when BOTH inputs are 1",
    expression: "A · B",
  },
  OR: {
    name: "OR",
    inputs: 2,
    fn: (a, b = false) => OR(a, b),
    description: "Output is 1 when AT LEAST ONE input is 1",
    expression: "A + B",
  },
  XOR: {
    name: "XOR",
    inputs: 2,
    fn: (a, b = false) => XOR(a, b),
    description: "Output is 1 when inputs are DIFFERENT",
    expression: "A ⊕ B",
  },
  NAND: {
    name: "NAND",
    inputs: 2,
    fn: (a, b = false) => NAND(a, b),
    description: "NOT AND — output is 0 only when BOTH inputs are 1",
    expression: "¬(A · B)",
  },
  NOR: {
    name: "NOR",
    inputs: 2,
    fn: (a, b = false) => NOR(a, b),
    description: "NOT OR — output is 1 only when BOTH inputs are 0",
    expression: "¬(A + B)",
  },
  XNOR: {
    name: "XNOR",
    inputs: 2,
    fn: (a, b = false) => XNOR(a, b),
    description: "NOT XOR — output is 1 when inputs are EQUAL",
    expression: "¬(A ⊕ B)",
  },
  NOT: {
    name: "NOT",
    inputs: 1,
    fn: (a) => NOT(a),
    description: "Inverts the single input",
    expression: "¬A",
  },
};

// ── evaluateGate helper ────────────────────────────────────────────────────

/**
 * Look up a gate by name and evaluate it.
 * @param name  Key in GATE_REGISTRY (case-sensitive: "AND", "OR", …)
 * @param a     First input bit
 * @param b     Second input bit (ignored / defaults false for NOT)
 */
export function evaluateGate(name: string, a: Bit, b: Bit = false): Bit {
  const gate = GATE_REGISTRY[name];
  if (!gate) throw new Error(`Unknown gate: "${name}"`);
  return gate.inputs === 1 ? gate.fn(a) : gate.fn(a, b);
}

// ── Truth-table generator ─────────────────────────────────────────────────

export interface TruthRow {
  a: Bit;
  b: Bit | undefined;
  out: Bit;
}

/**
 * Generate every input combination and its output for a named gate.
 * Returns rows in canonical order: 00, 01, 10, 11 (or just 0, 1 for NOT).
 */
export function truthTable(gateName: string): TruthRow[] {
  const gate = GATE_REGISTRY[gateName];
  if (!gate) throw new Error(`Unknown gate: "${gateName}"`);

  if (gate.inputs === 1) {
    return [
      { a: false, b: undefined, out: gate.fn(false) },
      { a: true,  b: undefined, out: gate.fn(true)  },
    ];
  }

  const pairs: [Bit, Bit][] = [
    [false, false],
    [false, true],
    [true,  false],
    [true,  true],
  ];

  return pairs.map(([a, b]) => ({ a, b, out: gate.fn(a, b) }));
}
