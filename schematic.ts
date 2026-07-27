// ─────────────────────────────────────────────────────────────────────────────
//  schematic.ts  —  SVG gate symbol renderer with live wire colouring
// ─────────────────────────────────────────────────────────────────────────────

import type { Bit } from "./gates.js";

// Wire colours
const HOT   = "#00e5ff"; // lit wire (1)
const COLD  = "#2a3555"; // off wire (0)
const FILL  = "#0d1630"; // gate body fill
const STROKE = "#4a6fa5"; // gate body outline
const BUBBLE = "#f1457fff"; // inversion bubble fill

function wire(hot: boolean) { return hot ? HOT : COLD; }

// ── Utility SVG builders ────────────────────────────────────────────────────

function el(tag: string, attrs: Record<string, string | number>): SVGElement {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e as unknown as SVGElement;
}

function line(x1: number, y1: number, x2: number, y2: number, color: string, w = 3): SVGElement {
  return el("line", { x1, y1, x2, y2, stroke: color, "stroke-width": w, "stroke-linecap": "round" });
}

function circle(cx: number, cy: number, r: number, fill: string, stroke: string): SVGElement {
  return el("circle", { cx, cy, r, fill, stroke, "stroke-width": 2 });
}

// ── Helper to append glow filter ──────────────────────────────────────────

function addDefs(svg: SVGSVGElement): void {
  const defs = el("defs", {});

  // Glow filter for hot wires
  const filter = el("filter", { id: "glow", x: "-30%", y: "-30%", width: "160%", height: "160%" });
  const blur = el("feGaussianBlur", { stdDeviation: "2.5", result: "coloredBlur" });
  const merge = el("feMerge", {});
  const m1 = el("feMergeNode", { in: "coloredBlur" });
  const m2 = el("feMergeNode", { in: "SourceGraphic" });
  merge.appendChild(m1);
  merge.appendChild(m2);
  filter.appendChild(blur);
  filter.appendChild(merge);
  defs.appendChild(filter);

  svg.appendChild(defs);
}

// ── Gate drawing functions ─────────────────────────────────────────────────
// Coordinate system: 200×120 viewBox, gate body centred around x=100, y=60

function applyGlow(elem: SVGElement, hot: boolean) {
  if (hot) elem.setAttribute("filter", "url(#glow)");
}

function drawLine(svg: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, hot: boolean, w = 3) {
  const l = line(x1, y1, x2, y2, wire(hot), w);
  applyGlow(l, hot);
  svg.appendChild(l);
}

// AND gate  ─────────────────────────────────────────────────────────────────
function drawAND(svg: SVGSVGElement, a: Bit, b: Bit, out: Bit) {
  // Body: rectangle left half + semicircle right half
  const path = el("path", {
    d: "M 70 30 L 110 30 A 30 30 0 0 1 110 90 L 70 90 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  // Input wires
  drawLine(svg, 30, 45, 70, 45, a);
  drawLine(svg, 30, 75, 70, 75, b);

  // Output wire (after the semicircle tip at x=140,y=60)
  drawLine(svg, 140, 60, 180, 60, out);

  // Input labels
  appendText(svg, "A", 18, 42);
  appendText(svg, "B", 18, 78);
}

// OR gate  ──────────────────────────────────────────────────────────────────
function drawOR(svg: SVGSVGElement, a: Bit, b: Bit, out: Bit) {
  // Curved body: shield / bullet shape
  const path = el("path", {
    d: "M 65 30 Q 75 60 65 90 Q 100 90 125 60 Q 100 30 65 30 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  // Input wires (meet the curved left edge)
  drawLine(svg, 30, 45, 73, 45, a);
  drawLine(svg, 30, 75, 73, 75, b);

  // Output wire
  drawLine(svg, 125, 60, 180, 60, out);

  appendText(svg, "A", 18, 42);
  appendText(svg, "B", 18, 78);
}

// XOR gate  ─────────────────────────────────────────────────────────────────
function drawXOR(svg: SVGSVGElement, a: Bit, b: Bit, out: Bit) {
  // Same body as OR
  const path = el("path", {
    d: "M 72 30 Q 82 60 72 90 Q 107 90 132 60 Q 107 30 72 30 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  // Extra curved stroke before the body (XOR double-line)
  const extra = el("path", {
    d: "M 62 30 Q 72 60 62 90",
    fill: "none", stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(extra);

  drawLine(svg, 30, 45, 74, 45, a);
  drawLine(svg, 30, 75, 74, 75, b);
  drawLine(svg, 132, 60, 180, 60, out);

  appendText(svg, "A", 18, 42);
  appendText(svg, "B", 18, 78);
}

// NOT gate  ─────────────────────────────────────────────────────────────────
function drawNOT(svg: SVGSVGElement, a: Bit, out: Bit) {
  // Triangle
  const path = el("path", {
    d: "M 60 25 L 130 60 L 60 95 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  // Bubble
  const bub = circle(138, 60, 8, BUBBLE, STROKE);
  svg.appendChild(bub);

  // Input wire (centred vertically at 60)
  drawLine(svg, 30, 60, 60, 60, a);

  // Output wire (after bubble at x=146)
  drawLine(svg, 146, 60, 180, 60, out);

  appendText(svg, "A", 18, 57);
}

// NAND gate  ────────────────────────────────────────────────────────────────
function drawNAND(svg: SVGSVGElement, a: Bit, b: Bit, out: Bit) {
  const path = el("path", {
    d: "M 60 30 L 100 30 A 30 30 0 0 1 100 90 L 60 90 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  // Bubble at tip (AND tip is at x=130)
  const bub = circle(138, 60, 8, BUBBLE, STROKE);
  svg.appendChild(bub);

  drawLine(svg, 30, 45, 60, 45, a);
  drawLine(svg, 30, 75, 60, 75, b);
  drawLine(svg, 146, 60, 180, 60, out);

  appendText(svg, "A", 18, 42);
  appendText(svg, "B", 18, 78);
}

// NOR gate  ─────────────────────────────────────────────────────────────────
function drawNOR(svg: SVGSVGElement, a: Bit, b: Bit, out: Bit) {
  const path = el("path", {
    d: "M 55 30 Q 65 60 55 90 Q 90 90 115 60 Q 90 30 55 30 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  // Bubble
  const bub = circle(123, 60, 8, BUBBLE, STROKE);
  svg.appendChild(bub);

  drawLine(svg, 30, 45, 63, 45, a);
  drawLine(svg, 30, 75, 63, 75, b);
  drawLine(svg, 131, 60, 180, 60, out);

  appendText(svg, "A", 18, 42);
  appendText(svg, "B", 18, 78);
}

// XNOR gate  ────────────────────────────────────────────────────────────────
function drawXNOR(svg: SVGSVGElement, a: Bit, b: Bit, out: Bit) {
  const path = el("path", {
    d: "M 58 30 Q 68 60 58 90 Q 93 90 118 60 Q 93 30 58 30 Z",
    fill: FILL, stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(path);

  const extra = el("path", {
    d: "M 48 30 Q 58 60 48 90",
    fill: "none", stroke: STROKE, "stroke-width": 2,
  });
  svg.appendChild(extra);

  // Bubble
  const bub = circle(126, 60, 8, BUBBLE, STROKE);
  svg.appendChild(bub);

  drawLine(svg, 30, 45, 60, 45, a);
  drawLine(svg, 30, 75, 60, 75, b);
  drawLine(svg, 134, 60, 180, 60, out);

  appendText(svg, "A", 18, 42);
  appendText(svg, "B", 18, 78);
}

// ── Text label helper ──────────────────────────────────────────────────────

function appendText(svg: SVGSVGElement, text: string, x: number, y: number) {
  const t = el("text", {
    x, y,
    fill: "#8899bb",
    "font-size": "12",
    "font-family": "JetBrains Mono, monospace",
    "dominant-baseline": "middle",
    "text-anchor": "middle",
  });
  (t as unknown as SVGTextElement).textContent = text;
  svg.appendChild(t);
}

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Clear the SVG and draw the appropriate gate symbol with live wire colours.
 */
export function drawGate(
  svg: SVGSVGElement,
  gateName: string,
  a: Bit,
  b: Bit,
  out: Bit,
): void {
  // Clear previous content (preserve defs)
  while (svg.lastChild) svg.removeChild(svg.lastChild);
  addDefs(svg);

  switch (gateName) {
    case "AND":  drawAND(svg, a, b, out);  break;
    case "OR":   drawOR(svg, a, b, out);   break;
    case "XOR":  drawXOR(svg, a, b, out);  break;
    case "NOT":  drawNOT(svg, a, out);     break;
    case "NAND": drawNAND(svg, a, b, out); break;
    case "NOR":  drawNOR(svg, a, b, out);  break;
    case "XNOR": drawXNOR(svg, a, b, out); break;
    default: throw new Error(`No schematic for gate: ${gateName}`);
  }
}
