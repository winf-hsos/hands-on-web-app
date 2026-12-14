/* Drawings and tables of the deck "what does a computer actually do?", taken
 * over from the LiFi deck 12 (logic and arithmetic). Every function writes
 * into its element; colors come from theme.css through draw.js.
 * Rules: drawing area 1680 x 800 (1680 x 700 with a punchline), only the four
 * sizes of the theme (20, 32, 48, 80), wires always BEFORE the gates
 * (d.layers(wires, gates, labels)), everything countable in the code font,
 * labels in drawings at 32, values at 48, punchlines as <div class="punch">
 * on the slide, never in the drawing. */
"use strict";

const d = window.draw;
const bits = (v, w = 8) => v.toString(2).padStart(w, "0");
const spaced = (s) => s.split("").join(" ");
const PIXEL = 178, PLUS = 40;
const $ = (id) => document.getElementById(id);
// labels of the drawings the lesson shows as figures, German when scripts/deck-figures.mjs renders them
const T = (en, de) => (window.deckLang === "de" ? de : en);
const G = (type, x, y, on, k = 2.6) => `<g transform="translate(${x},${y}) scale(${k})">${d.gate(type, 0, 0, on)}</g>`;
// a gate at scale k: width 56k, height 40k, inputs at y+10k / y+30k, output at x+56k, y+20k

const FN = { and: (a, b) => a & b, or: (a, b) => a | b, xor: (a, b) => a ^ b, not: (a) => 1 - a,
             nand: (a, b) => 1 - (a & b), nor: (a, b) => 1 - (a | b), xnor: (a, b) => 1 - (a ^ b) };

// --- truth tables as a grid: a down the side, b across the top, the output in the
// cells (Nicolas, 2026-12-07); every column the same width (CSS table.grid)
function grid(corner, cell, opts = {}) {
  const v = (a, b) => cell(a, b);
  const td = (x) => `<td${opts.hl && String(x).endsWith("1") ? ' class="on"' : ""}>${x}</td>`;
  return `<table class="grid"><tr><th class="corner">${corner}</th><th>0</th><th>1</th></tr>` +
    [0, 1].map((a) => `<tr><th>${a}</th>${td(v(a, 0))}${td(v(a, 1))}</tr>`).join("") + "</table>";
}
function gateGrid(type) {
  if (type === "not") return `<table class="grid"><tr><th class="corner">not</th><th>0</th><th>1</th></tr><tr><th></th><td class="on">1</td><td>0</td></tr></table>`;
  return grid(type, (a, b) => FN[type](a, b), { hl: true });
}

// --- gate cards: symbol, name, truth table --------------------------------------
function gateCard(type) {
  const k = 2.6, gw = 56 * k, gh = 40 * k, gx = 100, gy = 18;
  const one = type === "not";
  const wires = one ? [d.wire([[gx - 70, gy + gh / 2], [gx, gy + gh / 2]], false)]
    : [d.wire([[gx - 70, gy + 10 * k], [gx, gy + 10 * k]], false), d.wire([[gx - 70, gy + 30 * k], [gx, gy + 30 * k]], false)];
  wires.push(d.wire([[gx + gw, gy + gh / 2], [gx + gw + 70, gy + gh / 2]], false));
  const sym = d.svg(360, 140, ...d.layers(wires, [G(type, gx, gy, false, k)]));
  return `<div class="gatecard"><div class="gsym">${sym}</div>${gateGrid(type)}</div>`;
}
function fillCards() {
  // one gate per step, so the room reads one table at a time (Nicolas, 2026-12-07)
  $("cards-basic").innerHTML = ["and", "or", "xor"].map((t, i) => (i ? gateCard(t).replace('<div class="gatecard">', `<div class="gatecard" data-step="${i}">`) : gateCard(t))).join("");
  $("cards-not").innerHTML = `<div></div>${gateCard("not")}<div></div>`;
  $("cards-inverted").innerHTML = ["nand", "nor", "xnor"].map(gateCard).join("");
}

// --- nand: one gate builds them all; one construction per step, so the room can
// guess each before it appears
window.drawNand = function (slide, step = 3) {
  const c = d.colors();
  const wires = [], gates = [], labels = [];
  const k = 2.0, gw = 56 * k, gh = 40 * k, mid = gh / 2;
  const lab = (x, y, t, anchor = "end") => d.label(x, y + 7, t, { size: 20, color: c.light, anchor, mono: true });
  const X = 330, TX = 240, CX = 1100;
  let n = 0;
  const row = (y, title, body, caption) => {
    labels.push(d.label(TX, y + mid + 14, title, { size: 48, color: c.white, anchor: "end", mono: true }));
    if (step < ++n) return;
    body(X, y);
    caption.split("\n").forEach((t, i, all) => labels.push(d.label(CX, y + mid + 11 + (i - (all.length - 1) / 2) * 44, t, { size: 32, color: c.gray })));
  };
  labels.push(d.line(60, 150, 1620, 150, { color: c.dark, width: 2 }), d.line(60, 320, 1620, 320, { color: c.dark, width: 2 }));
  row(30, "not", (x, y) => { const gx = x + 110;
    wires.push(d.wire([[x + 30, y + mid], [x + 65, y + mid], [x + 65, y + 10 * k], [gx, y + 10 * k]], false), d.wire([[x + 65, y + mid], [x + 65, y + 30 * k], [gx, y + 30 * k]], false), d.dot(x + 65, y + mid, false), d.wire([[gx + gw, y + mid], [gx + gw + 50, y + mid]], false));
    gates.push(G("nand", gx, y, false, k));
    labels.push(lab(x + 15, y + mid, "a"), lab(gx + gw + 65, y + mid, "not a", "start")); }, "the same bit into both inputs");
  row(195, "and", (x, y) => { const gx = x + 110, g2 = gx + gw + 80;
    wires.push(d.wire([[x + 30, y + 10 * k], [gx, y + 10 * k]], false), d.wire([[x + 30, y + 30 * k], [gx, y + 30 * k]], false),
      d.wire([[gx + gw, y + mid], [g2 - 40, y + mid], [g2 - 40, y + 10 * k], [g2, y + 10 * k]], false), d.wire([[g2 - 40, y + mid], [g2 - 40, y + 30 * k], [g2, y + 30 * k]], false), d.dot(g2 - 40, y + mid, false), d.wire([[g2 + gw, y + mid], [g2 + gw + 50, y + mid]], false));
    gates.push(G("nand", gx, y, false, k), G("nand", g2, y, false, k));
    labels.push(lab(x + 15, y + 10 * k, "a"), lab(x + 15, y + 30 * k, "b"), lab(g2 + gw + 65, y + mid, "a and b", "start")); }, "nand, then flipped again");
  row(465, "or", (x, y) => { const gx = x + 110, g1y = y - 75, g2y = y + 75, g3x = gx + gw + 80;
    wires.push(d.wire([[x + 30, g1y + mid], [x + 65, g1y + mid], [x + 65, g1y + 10 * k], [gx, g1y + 10 * k]], false), d.wire([[x + 65, g1y + mid], [x + 65, g1y + 30 * k], [gx, g1y + 30 * k]], false), d.dot(x + 65, g1y + mid, false),
      d.wire([[gx + gw, g1y + mid], [g3x - 40, g1y + mid], [g3x - 40, y + 10 * k], [g3x, y + 10 * k]], false),
      d.wire([[x + 30, g2y + mid], [x + 65, g2y + mid], [x + 65, g2y + 10 * k], [gx, g2y + 10 * k]], false), d.wire([[x + 65, g2y + mid], [x + 65, g2y + 30 * k], [gx, g2y + 30 * k]], false), d.dot(x + 65, g2y + mid, false),
      d.wire([[gx + gw, g2y + mid], [g3x - 40, g2y + mid], [g3x - 40, y + 30 * k], [g3x, y + 30 * k]], false), d.wire([[g3x + gw, y + mid], [g3x + gw + 50, y + mid]], false));
    gates.push(G("nand", gx, g1y, false, k), G("nand", gx, g2y, false, k), G("nand", g3x, y, false, k));
    labels.push(lab(x + 15, g1y + mid, "a"), lab(x + 15, g2y + mid, "b"), lab(g3x + gw + 65, y + mid, "a or b", "start")); }, "both flipped first, then nand:\nit gives 0 only if a and b are both 0,\nand that is exactly or");
  const svg = d.svg(1680, 640, ...d.layers(wires, gates, labels));
  if ($("fig-nand")) $("fig-nand").innerHTML = svg;
  return svg;
};

// --- flip-flop in four steps ---------------------------------------------------
function latchNets(s, r, prev) {
  let q = prev.q, qn = prev.qn;
  for (let i = 0; i < 20; i++) { const nq = 1 - ((r | qn) & 1); const nqn = 1 - ((q | s) & 1); if (nq === q && nqn === qn) break; q = nq; qn = nqn; }
  return { q, qn };
}
/* The circuit alone, nothing switched on and neutral names: the room first
 * guesses in the gate lab what it is for (Nicolas, 2026-12-07). */
function drawLatchPlain() {
  const c = d.colors();
  const k = 3, gw = 56 * k, gh = 40 * k, gx = 640, y1 = 60, y2 = 420;
  const wires = [
    d.wire([[300, y1 + 10 * k], [gx, y1 + 10 * k]], false), d.wire([[300, y2 + 30 * k], [gx, y2 + 30 * k]], false),
    d.wire([[gx + gw, y1 + gh / 2], [1250, y1 + gh / 2]], false),
    d.wire([[gx + gw + 120, y1 + gh / 2], [gx + gw + 120, y1 + gh + 40], [gx - 120, y2 - 40], [gx - 120, y2 + 10 * k], [gx, y2 + 10 * k]], false), d.dot(gx + gw + 120, y1 + gh / 2, false),
    d.wire([[gx + gw, y2 + gh / 2], [1250, y2 + gh / 2]], false),
    d.wire([[gx + gw + 120, y2 + gh / 2], [gx + gw + 120, y2 - 40], [gx - 120, y1 + gh + 40], [gx - 120, y1 + 30 * k], [gx, y1 + 30 * k]], false), d.dot(gx + gw + 120, y2 + gh / 2, false),
  ];
  const gates = [
    `<g transform="translate(260,${y1 + 10 * k}) scale(2)">${d.toggle(0, 0, false, "a", { size: 16 })}</g>`,
    `<g transform="translate(260,${y2 + 30 * k}) scale(2)">${d.toggle(0, 0, false, "b", { size: 16 })}</g>`,
    G("nor", gx, y1, false, k), G("nor", gx, y2, false, k),
    `<g transform="translate(1290,${y1 + gh / 2}) scale(1.8)">${d.lamp(0, 0, false, "")}</g>`,
    `<g transform="translate(1290,${y2 + gh / 2}) scale(1.8)">${d.lamp(0, 0, false, "")}</g>`,
  ];
  const labels = [d.label(1345, y1 + gh / 2 + 12, "x", { size: 32, color: c.white, mono: true }), d.label(1345, y2 + gh / 2 + 12, "y", { size: 32, color: c.white, mono: true })];
  $("fig-latch-plain").innerHTML = d.svg(1680, 620, ...d.layers(wires, gates, labels));
}

/* From the circuit to a box: a frame goes around the two gates, then the box
 * with its name replaces them; only set, reset and q stay outside. */
function drawFlipFlopBox() {
  const c = d.colors();
  const k = 3, gw = 56 * k, gh = 40 * k, gx = 640, y1 = 60, y2 = 420;
  const fx = 470, fy = 20, fw = 520, fh = 560;
  const outer = [
    d.wire([[300, y1 + 10 * k], [gx, y1 + 10 * k]], false), d.wire([[300, y2 + 30 * k], [gx, y2 + 30 * k]], false),
    d.wire([[gx + gw, y1 + gh / 2], [1250, y1 + gh / 2]], false), d.wire([[gx + gw, y2 + gh / 2], [1250, y2 + gh / 2]], false),
  ];
  const inner = [
    d.wire([[gx + gw + 120, y1 + gh / 2], [gx + gw + 120, y1 + gh + 40], [gx - 120, y2 - 40], [gx - 120, y2 + 10 * k], [gx, y2 + 10 * k]], false), d.dot(gx + gw + 120, y1 + gh / 2, false),
    d.wire([[gx + gw + 120, y2 + gh / 2], [gx + gw + 120, y2 - 40], [gx - 120, y1 + gh + 40], [gx - 120, y1 + 30 * k], [gx, y1 + 30 * k]], false), d.dot(gx + gw + 120, y2 + gh / 2, false),
    G("nor", gx, y1, false, k), G("nor", gx, y2, false, k),
  ];
  const ends = [
    `<g transform="translate(260,${y1 + 10 * k}) scale(2)">${d.toggle(0, 0, false, "reset", { size: 16 })}</g>`,
    `<g transform="translate(260,${y2 + 30 * k}) scale(2)">${d.toggle(0, 0, false, "set", { size: 16 })}</g>`,
    `<g transform="translate(1290,${y1 + gh / 2}) scale(1.8)">${d.lamp(0, 0, false, "")}</g>`,
    `<g transform="translate(1290,${y2 + gh / 2}) scale(1.8)">${d.lamp(0, 0, false, "")}</g>`,
    d.label(1345, y1 + gh / 2 + 12, "q (the bit)", { size: 32, color: c.white, mono: true }), d.label(1345, y2 + gh / 2 + 12, "not q", { size: 32, color: c.gray, mono: true }),
  ];
  const frame = `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="10" fill="none" stroke="${c.gray}" stroke-width="3" stroke-dasharray="14 10"/>`;
  const box = d.box(fx, fy, fw, fh, "", { border: c.light, width: 3 }) +
    d.label(fx + fw / 2, fy + fh / 2 - 4, "flip-flop", { size: 48, color: c.white, anchor: "middle" }) +
    d.label(fx + fw / 2, fy + fh / 2 + 56, "f/f", { size: 32, color: c.gray, anchor: "middle", mono: true });
  $("fig-ffbox").innerHTML = d.svg(1680, 620, ...outer, d.g("inner", ...inner), d.g("frame", frame), d.g("box", box), ...ends);
  if (d.anim) {
    const a = d.anim("fig-ffbox", { back: "play" });
    a.step(a.show("frame"));
    a.step(a.par(a.hide("inner"), a.show("box")));
  }
}

/* Eight boxes side by side, each holding one bit of the letter A; then the
 * value, then the name register (one idea per step). */
window.drawRegister = function (slide, step) {
  const c = d.colors();
  const byte = 65, parts = [];
  const bw = 150, gap = 36, x0 = (1680 - (8 * bw + 7 * gap)) / 2, y0 = 60, bh = 150;
  for (let i = 7; i >= 0; i--) {
    const j = 7 - i, x = x0 + j * (bw + gap), v = (byte >> i) & 1;
    parts.push(d.wire([[x + bw / 2, y0 + bh], [x + bw / 2, y0 + bh + 60]], !!v));
    parts.push(d.box(x, y0, bw, bh, "f/f", { border: v ? c.yellow : c.light, color: c.gray, size: 32, mono: true, width: 3 }));
    parts.push(d.label(x + bw / 2, y0 + bh + 120, String(v), { size: 48, color: v ? c.yellow : c.light, anchor: "middle", mono: true }));
  }
  if (step >= 1) parts.push(d.label(840, 470, "0100 0001 = 65 = the letter 'A'", { size: 48, color: c.white, anchor: "middle", mono: true, keepCase: true }));
  if (step >= 2) {
    const xl = x0, xr = x0 + 8 * bw + 7 * gap;
    parts.push(d.line(xl, 30, xr, 30, { color: c.blue, width: 3 }), d.line(xl, 30, xl, 50, { color: c.blue, width: 3 }), d.line(xr, 30, xr, 50, { color: c.blue, width: 3 }));
    parts.push(d.label(840, 570, "eight flip-flops side by side: a register", { size: 48, color: c.blue, anchor: "middle" }));
  }
  $("fig-register").innerHTML = d.svg(1680, 620, ...parts);
};

/* Memory: many rows of eight flip-flops, each with an address; then the address
 * lines with the pattern that chooses row 0, then the eight data lines that read
 * or write it (the review asked to see the lines, not just hear of them). */
window.drawRam = function (slide, step) {
  const c = d.colors();
  const parts = [];
  const rows = [["0", "01000001"], ["1", "01101001"], ["2", "00100000"], ["…", null], ["65,535", "10110010"]];
  const X0 = 280, CW = 80, Y0 = 110, RH = 90;
  rows.forEach((r, j) => {
    const y = Y0 + j * RH, chosen = j === 0 && step >= 1;
    parts.push(d.label(240, y + 46, r[0], { size: 32, color: step >= 1 && j === 0 ? c.blue : c.gray, mono: true, anchor: "end" }));
    parts.push(d.box(X0, y, 8 * CW, 66, "", { border: chosen ? c.yellow : c.dark, rx: 6 }));
    for (let b = 0; b < 8; b++) {
      const v = r[1] ? r[1][b] : "·", on = v === "1";
      parts.push(d.label(X0 + CW * (b + 0.5), y + 45, v, { size: 32, color: r[1] ? (on && j === 0 && step >= 2 ? c.yellow : c.light) : c.dark, mono: true, anchor: "middle" }));
    }
  });
  parts.push(d.label(X0 + 8 * CW + 30, Y0 + 2 * RH + 45, "each row: eight f/f, a register", { size: 32, color: c.gray }));
  parts.push(d.label(240, Y0 + 5 * RH + 20, "address", { size: 32, color: c.gray, anchor: "end" }), d.label(X0 + 4 * CW, Y0 + 5 * RH + 20, "one byte per row", { size: 32, color: c.gray, anchor: "middle" }));
  if (step >= 1) {
    parts.push(d.arrow(1060, Y0 + 33, X0 + 8 * CW + 20, Y0 + 33, { color: c.blue, width: 3 }));
    parts.push(d.label(1080, Y0 + 22, "the address lines choose a row:", { size: 32, color: c.white }));
    parts.push(d.label(1080, Y0 + 64, "0000 0000 0000 0000 = row 0", { size: 32, color: c.blue, mono: true }));
  }
  if (step >= 2) {
    for (let b = 0; b < 8; b++) { const x = X0 + CW * (b + 0.5); parts.push(d.wire([[x, Y0], [x, 30]], rows[0][1][b] === "1")); }
    parts.push(d.label(X0 + 8 * CW + 30, 52, "eight data lines read or write it", { size: 32, color: c.white }));
  }
  $("fig-ram").innerHTML = d.svg(1680, 600, ...parts);
};

window.drawLatch = function (slide, step) {
  const seq = [{ s: 0, r: 0 }, { s: 1, r: 0 }, { s: 0, r: 0 }, { s: 0, r: 1 }];
  let st = { q: 0, qn: 1 };
  for (let i = 0; i <= Math.min(step, 3); i++) st = latchNets(seq[i].s, seq[i].r, st);
  const { s, r } = seq[Math.min(step, 3)];
  const c = d.colors();
  const on = (v) => v === 1;
  const k = 3, gw = 56 * k, gh = 40 * k, gx = 640, y1 = 60, y2 = 420;
  const wires = [
    d.wire([[300, y1 + 10 * k], [gx, y1 + 10 * k]], on(r)), d.wire([[300, y2 + 30 * k], [gx, y2 + 30 * k]], on(s)),
    d.wire([[gx + gw, y1 + gh / 2], [1250, y1 + gh / 2]], on(st.q)),
    d.wire([[gx + gw + 120, y1 + gh / 2], [gx + gw + 120, y1 + gh + 40], [gx - 120, y2 - 40], [gx - 120, y2 + 10 * k], [gx, y2 + 10 * k]], on(st.q)), d.dot(gx + gw + 120, y1 + gh / 2, on(st.q)),
    d.wire([[gx + gw, y2 + gh / 2], [1250, y2 + gh / 2]], on(st.qn)),
    d.wire([[gx + gw + 120, y2 + gh / 2], [gx + gw + 120, y2 - 40], [gx - 120, y1 + gh + 40], [gx - 120, y1 + 30 * k], [gx, y1 + 30 * k]], on(st.qn)), d.dot(gx + gw + 120, y2 + gh / 2, on(st.qn)),
  ];
  const gates = [
    `<g transform="translate(260,${y1 + 10 * k}) scale(2)">${d.toggle(0, 0, on(r), "reset", { size: 16 })}</g>`,
    `<g transform="translate(260,${y2 + 30 * k}) scale(2)">${d.toggle(0, 0, on(s), "set", { size: 16 })}</g>`,
    G("nor", gx, y1, on(st.q), k), G("nor", gx, y2, on(st.qn), k),
    `<g transform="translate(1290,${y1 + gh / 2}) scale(1.8)">${d.lamp(0, 0, on(st.q), "")}</g>`,
    `<g transform="translate(1290,${y2 + gh / 2}) scale(1.8)">${d.lamp(0, 0, on(st.qn), "")}</g>`,
  ];
  const labels = [d.label(1345, y1 + gh / 2 + 12, "q (the bit)", { size: 32, color: c.white, mono: true }), d.label(1345, y2 + gh / 2 + 12, "not q", { size: 32, color: c.gray, mono: true })];
  const svg = d.svg(1680, 620, ...d.layers(wires, gates, labels));
  if (!$("fig-latch")) return svg;
  $("fig-latch").innerHTML = svg;
  $("latch-caption").textContent = ["now with names: b is set, a is reset, x is q (the bit), y is not q. at the start q is 0.",
    "set = 1: the lower nor gives 0, the upper gets two zeros and gives 1. q = 1.",
    "set back to 0: q stays 1. the loop holds it. the circuit remembers.",
    "reset = 1: q drops to 0 and stays there. set, hold, reset."][Math.min(step, 3)];
  return svg;
};

// --- written addition, one cell per digit, as in school ------------------------------
/* The two numbers, the carries small between the second number and the line,
 * then the result. Column by column from the right, one build-up step each;
 * with o.ask two, the column lights up first and its digit follows, so the
 * room can answer before it appears (Nicolas, 2026-12-07). The column that is
 * being added is highlighted by colHl() on every step. o.dec puts the decimal
 * values on the right, shown with the last column (or at o.decStep); from step
 * o.drop on, the leftmost digit of the result is crossed out (it does not fit). */
function colAdd(id, a, b, o = {}) {
  const base = o.base || 2, w = o.width, first = o.first || 1;
  const dig = (v, i) => Math.floor(v / base ** i) % base;
  const cols = [];                                   // i = 0 is the rightmost column
  let carry = 0;
  for (let i = 0; i < w; i++) {
    const t = dig(a, i) + dig(b, i) + carry;
    cols.push({ a: dig(a, i), b: dig(b, i), cin: carry, r: t % base });
    carry = Math.floor(t / base);
  }
  if (carry) cols.push({ a: "", b: "", cin: carry, r: carry });
  const n = cols.length;
  const hlStep = (i) => first + (o.ask ? 2 * i : i), revStep = (i) => hlStep(i) + (o.ask ? 1 : 0);
  const last = revStep(n - 1), map = {};
  cols.forEach((_, i) => { map[hlStep(i)] = i; map[revStep(i)] = i; });
  const yel = (v) => (base === 2 && v === 1 ? "y" : "");
  const td = (i, inner, cls = "") => `<td data-col="${i}"${cls ? ` class="${cls}"` : ""}>${inner}</td>`;
  const at = (txt, step) => `<span data-step="${step}">${txt}</span>`;
  const idx = [...Array(n).keys()].reverse();         // left to right
  const dec = (k, step) => (o.dec ? `<td class="dec">${step ? at(`= ${o.dec[k]}`, step) : `= ${o.dec[k]}`}</td>` : "");
  const decStep = o.decStep || last;
  const rowA = `<tr><td></td>${idx.map((i) => td(i, cols[i].a, yel(cols[i].a))).join("")}${dec(0)}</tr>`;
  // a step only counts if an element carries it: empty markers for the steps that only light a column up
  const marks = o.ask ? cols.map((_, i) => `<span data-step="${hlStep(i)}"></span>`).join("") : "";
  const rowB = `<tr><td>+${marks}</td>${idx.map((i) => td(i, cols[i].b, yel(cols[i].b))).join("")}${dec(1)}</tr>`;
  const rowC = `<tr class="carry"><td></td>${idx.map((i) => td(i, i > 0 && cols[i].cin ? at(cols[i].cin, revStep(i - 1)) : "")).join("")}${o.dec ? "<td></td>" : ""}</tr>`;
  const rowR = `<tr class="res"><td></td>${idx.map((i) => td(i, at(cols[i].r, revStep(i)), yel(cols[i].r))).join("")}${dec(2, decStep)}</tr>`;
  const t = $(id);
  t.innerHTML = rowA + rowB + rowC + rowR;
  t.dataset.hl = JSON.stringify(map);
  if (o.drop) { t.dataset.drop = String(o.drop); t.dataset.dropCol = String(n - 1); }
  return last;
}
/* Hook of every slide with a colAdd table: the column of this step lights up. */
window.colHl = function (slide, step) {
  slide.querySelectorAll("table[data-hl]").forEach((t) => {
    const col = JSON.parse(t.dataset.hl)[step];
    t.querySelectorAll("td[data-col]").forEach((x) => x.classList.toggle("hl", col !== undefined && String(col) === x.dataset.col));
    if (t.dataset.drop) t.querySelectorAll(`tr.res td[data-col="${t.dataset.dropCol}"]`).forEach((x) => x.classList.toggle("gone", step >= Number(t.dataset.drop)));
  });
};
function fillColumnAdds() {
  colAdd("colsum-dec", 478, 356, { base: 10, width: 3 });                      // a refresher, as in school
  colAdd("colsum-bin", 14, 10, { width: 4, ask: true, dec: [14, 10, 24] });     // 1110 + 1010 = 11000
  colAdd("colsum-byte", 6, 3, { width: 4, dec: [6, 3, 9] });                                    // where three bits meet
}

// --- adding two bits: the grid, two digits each, then split into sum and carry ------
/* One drawing for the whole way (Nicolas, 2026-12-07): the grid of + fills case by
 * case, every result gets two digits, the right ones are the sum bits and the left
 * ones the carry bits, and then the digits move into two grids of their own, which
 * turn out to be the tables of xor and and. Same cell size throughout, so nothing
 * jumps; colors mean the role: blue the sum bit, green the carry bit. */
function drawBitAdd() {
  if (!$("fig-bitadd")) return;
  const c = d.colors();
  const CW = 150, CH = 100;
  const center = (gx, gy, a, b) => [gx + CW * (b + 1.5), gy + CH * (a + 1.5)];
  const num = (x, cy, t, color, size = 48) => d.label(x, 0, String(t), { size, color, anchor: "middle", mono: true, centerY: cy });
  const frame = (gx, gy, corner, cornerColor = c.white) => {
    const p = [];
    for (let i = 0; i <= 3; i++) {
      p.push(d.line(gx, gy + i * CH, gx + 3 * CW, gy + i * CH, { color: c.dark, width: 2 }));
      p.push(d.line(gx + i * CW, gy, gx + i * CW, gy + 3 * CH, { color: c.dark, width: 2 }));
    }
    p.push(num(gx + CW / 2, gy + CH / 2, corner, cornerColor, 32));
    [0, 1].forEach((v) => { p.push(num(gx + CW * (v + 1.5), gy + CH / 2, v, c.gray, 32), num(gx + CW / 2, gy + CH * (v + 1.5), v, c.gray, 32)); });
    return p;
  };
  const gateTable = (gx, gy, type) => {
    const p = frame(gx, gy, "");
    [0, 1].forEach((a) => [0, 1].forEach((b) => { const v = FN[type](a, b); const [x, y] = center(gx, gy, a, b); p.push(num(x, y, v, v ? c.yellow : c.light)); }));
    return p;
  };
  const G0 = [160, 170], GC = [230, 70], GS = [1000, 70], GY2 = 470;
  const parts = [d.g("grid0", ...frame(G0[0], G0[1], "+"))];
  const moves = [], pads = [], hlS = [], hlC = [];
  [0, 1].forEach((a) => [0, 1].forEach((b) => {
    const [x, y] = center(G0[0], G0[1], a, b), t = a + b, cd = t >> 1, sd = t & 1, k = `${a}${b}`;
    const pad = t < 2;
    parts.push(d.g(`cd${k}`, num(x - 22, y, cd, pad ? c.gray : c.white)), d.g(`sd${k}`, num(x + 22, y, sd, c.white)));
    if (pad) pads.push(`cd${k}`);
    hlS.push(d.highlight(x + 7, 30, y, 48, { color: c.blue, opacity: 0.5 })); hlC.push(d.highlight(x - 37, 30, y, 48, { color: c.green, opacity: 0.5 }));
    const [cx, cy] = center(GC[0], GC[1], a, b), [sx, sy] = center(GS[0], GS[1], a, b);
    moves.push(["cd" + k, cx - (x - 22), cy - y], ["sd" + k, sx - (x + 22), sy - y]);
  }));
  const L = (x, y, t, color = c.light, size = 32) => d.label(x, y, t, { size, color });
  parts.unshift(d.g("hlS", ...hlS), d.g("hlC", ...hlC));   // behind the digits
  parts.push(
    d.g("ex1", L(760, 230, "every result written with two digits"), L(760, 272, "the added zeros in gray", c.gray, 20)),
    d.g("ex2", L(760, 370, "the right digit we call"), L(760, 414, "the sum bit", c.blue)),
    d.g("ex3", L(760, 510, "the left digit we call …")),
    d.g("ex4", L(760, 554, "the carry bit", c.green)),
    d.g("gC", ...frame(GC[0], GC[1], "+"), d.label(GC[0] + 225, 50, "carry bit", { size: 32, color: c.green, anchor: "middle" })),
    d.g("gS", ...frame(GS[0], GS[1], "+"), d.label(GS[0] + 225, 50, "sum bit", { size: 32, color: c.blue, anchor: "middle" })),
    d.g("q", d.label(840, 0, "doesn't this\nlook familiar?", { size: 32, color: c.white, anchor: "middle", centerY: 220 })),
    d.g("andA", num(GC[0] + 225, 420, "↓", c.gray)), d.g("andT", ...gateTable(GC[0], GY2, "and")), d.g("andL", num(GC[0] + CW / 2, GY2 + CH / 2, "and", c.white, 32)),
    d.g("xorA", num(GS[0] + 225, 420, "↓", c.gray)), d.g("xorT", ...gateTable(GS[0], GY2, "xor")), d.g("xorL", num(GS[0] + CW / 2, GY2 + CH / 2, "xor", c.white, 32)),
  );
  /* The end: the two tables shrink into the gates of the half adder, exactly where
   * the next slide draws them (its figure sits 58 units lower on the slide), and
   * their names stay above the gates (Nicolas, 2026-12-07). */
  const HX = 760, HY = [98, 398], GW = 168, GH = 120;
  parts.push(d.g("xorG", G("xor", HX, HY[0], false, 3)), d.g("andG", G("and", HX, HY[1], false, 3)));
  const toGate = (gx, gy) => [HX + GW / 2 - (gx + 225), gy + GH / 2 - (GY2 + 150)];
  const toLabel = (gx, gy) => [HX + GW / 2 - (gx + CW / 2), gy - 22 - (GY2 + CH / 2)];
  $("fig-bitadd").innerHTML = d.svg(1680, 780, ...parts);
  if (!d.anim) return;
  const an = d.anim("fig-bitadd", { back: "play" });
  an.step(an.show("sd00"));
  an.step(an.par(an.show("sd01"), an.show("sd10")));
  an.step(an.par(an.show("cd11"), an.show("sd11")));
  an.step(an.par(...pads.map((p) => an.show(p)), an.show("ex1")));
  an.step(an.par(an.show("hlS"), an.show("ex2")));
  an.step(an.show("ex3"));
  an.step(an.par(an.show("hlC"), an.show("ex4")));
  an.step(an.par(an.hide("ex1"), an.hide("ex2"), an.hide("ex3"), an.hide("ex4"), an.hide("hlS"), an.hide("hlC"), an.hide("grid0")),
    an.par(an.show("gC"), an.show("gS"), ...moves.map(([t, dx, dy]) => an.move(t, dx, dy, { dur: 1400 })),
      ...pads.map((p) => an.color(p, "gray-light", { part: "text" }))));
  an.step(an.show("q"));
  an.step(an.par(an.show("xorA"), an.show("xorT"), an.show("xorL")));
  an.step(an.par(an.show("andA"), an.show("andT"), an.show("andL")));
  const [xdx, xdy] = toGate(GS[0], HY[0]), [adx, ady] = toGate(GC[0], HY[1]);
  const [xlx, xly] = toLabel(GS[0], HY[0]), [alx, aly] = toLabel(GC[0], HY[1]);
  const rest = ["gC", "gS", "q", "xorA", "andA", ...moves.map(([t]) => t)];
  an.step(an.par(...rest.map((t) => an.hide(t, { dur: 500 }))),
    an.par(an.move("xorT", xdx, xdy, { dur: 1200 }), an.scale("xorT", 0.37, { dur: 1200 }), an.move("andT", adx, ady, { dur: 1200 }), an.scale("andT", 0.37, { dur: 1200 }),
      an.move("xorL", xlx, xly, { dur: 1200 }), an.move("andL", alx, aly, { dur: 1200 })),
    an.par(an.hide("xorT", { dur: 500 }), an.hide("andT", { dur: 500 }), an.show("xorG", { dur: 500 }), an.show("andG", { dur: 500 })));
}

// --- half adder: xor gives the sum bit, and gives the carry bit ---------------------
window.drawHalfAdder = function (slide, step = 1) {
  const c = d.colors();
  const withCarry = step >= 1;
  const k = 3, gw = 56 * k, gh = 40 * k, gx = 420, y1 = 40, y2 = 340;
  const wires = [
    d.wire([[110, y1 + gh / 2], [250, y1 + gh / 2], [250, y1 + 10 * k], [gx, y1 + 10 * k]], false), d.wire([[250, y1 + gh / 2], [250, y2 + 10 * k], [gx, y2 + 10 * k]], false), d.dot(250, y1 + gh / 2, false),
    d.wire([[110, y2 + gh / 2], [330, y2 + gh / 2], [330, y1 + 30 * k], [gx, y1 + 30 * k]], false), d.wire([[330, y2 + gh / 2], [330, y2 + 30 * k], [gx, y2 + 30 * k]], false), d.dot(330, y2 + gh / 2, false),
    d.wire([[gx + gw, y1 + gh / 2], [gx + gw + 80, y1 + gh / 2]], false), d.wire([[gx + gw, y2 + gh / 2], [gx + gw + 80, y2 + gh / 2]], false),
  ];
  const gates = [G("xor", gx, y1, false, k)];
  const labels = [
    d.label(90, y1 + gh / 2 + 12, "a", { size: 32, color: c.light, anchor: "end", mono: true }), d.label(90, y2 + gh / 2 + 12, "b", { size: 32, color: c.light, anchor: "end", mono: true }),
    d.label(gx + gw + 100, y1 + gh / 2 + 12, T("sum bit", "Summenbit"), { size: 32, color: c.blue, mono: true }),
    d.label(gx + gw + 100, y2 + gh / 2 + 12, T("carry bit", "Übertragsbit"), { size: 32, color: withCarry ? c.green : c.gray, mono: true }),
    d.label(gx + gw / 2, 0, "xor", { size: 32, color: c.white, anchor: "middle", mono: true, centerY: y1 - 22 }),
  ];
  if (withCarry) labels.push(d.label(gx + gw / 2, 0, "and", { size: 32, color: c.white, anchor: "middle", mono: true, centerY: y2 - 22 }));
  if (withCarry) gates.push(G("and", gx, y2, false, k));
  else gates.push(d.box(gx, y2, gw, gh, "?", { border: c.dark, dashed: true, color: c.dark, size: 48, mono: true }));
  // drawn 1000 wide, centred on the 1680 canvas so text keeps its size
  const svg = d.svg(1680, 520, `<g transform="translate(340,0)">`, ...d.layers(wires, gates, labels), "</g>");
  if ($("fig-half")) $("fig-half").innerHTML = svg;
  return svg;
};

// --- the half adder at work: the four cases, one per step -----------------------------
/* The same circuit with switches and lamps; every case is a complete drawing in a
 * group of its own, and a step cross-fades to the next one, so the ones travel
 * through the gates in front of the room. */
function halfAdderCase(a, b, show) {
  const c = d.colors();
  const k = 3, gw = 56 * k, gh = 40 * k, gx = 420, y1 = 40, y2 = 340;
  const s = a ^ b, cy = a & b, A = !!a, B = !!b;
  const wires = [
    d.wire([[150, y1 + gh / 2], [250, y1 + gh / 2], [250, y1 + 10 * k], [gx, y1 + 10 * k]], A), d.wire([[250, y1 + gh / 2], [250, y2 + 10 * k], [gx, y2 + 10 * k]], A), d.dot(250, y1 + gh / 2, A),
    d.wire([[150, y2 + gh / 2], [330, y2 + gh / 2], [330, y1 + 30 * k], [gx, y1 + 30 * k]], B), d.wire([[330, y2 + gh / 2], [330, y2 + 30 * k], [gx, y2 + 30 * k]], B), d.dot(330, y2 + gh / 2, B),
    d.wire([[gx + gw, y1 + gh / 2], [gx + gw + 70, y1 + gh / 2]], !!s), d.wire([[gx + gw, y2 + gh / 2], [gx + gw + 70, y2 + gh / 2]], !!cy),
  ];
  const parts = [
    `<g transform="translate(110,${y1 + gh / 2}) scale(2)">${d.toggle(0, 0, A, "a", { size: 16 })}</g>`,
    `<g transform="translate(110,${y2 + gh / 2}) scale(2)">${d.toggle(0, 0, B, "b", { size: 16 })}</g>`,
    G("xor", gx, y1, !!s, k), G("and", gx, y2, !!cy, k),
    `<g transform="translate(${gx + gw + 100},${y1 + gh / 2}) scale(1.8)">${d.lamp(0, 0, !!s, "")}</g>`,
    `<g transform="translate(${gx + gw + 100},${y2 + gh / 2}) scale(1.8)">${d.lamp(0, 0, !!cy, "")}</g>`,
  ];
  const labels = [
    d.label(gx + gw + 150, y1 + gh / 2 + 12, "sum bit", { size: 32, color: c.blue, mono: true }),
    d.label(gx + gw + 150, y2 + gh / 2 + 12, "carry bit", { size: 32, color: c.green, mono: true }),
  ];
  if (show) {
    const cw = 48 * 0.6, x0 = 1000;   // monospace: every character as wide
    labels.push(d.label(x0, 0, `${a} + ${b} = `, { size: 48, color: c.white, mono: true, centerY: 250 }),
      d.label(x0 + 8 * cw, 0, String(cy), { size: 48, color: c.green, mono: true, centerY: 250 }),
      d.label(x0 + 9 * cw, 0, String(s), { size: 48, color: c.blue, mono: true, centerY: 250 }));
  }
  return [`<g transform="translate(140,0)">`, ...d.layers(wires, parts, labels), "</g>"].join("");
}
function drawHalfAdderCases() {
  if (!$("fig-halfcases")) return;
  const cases = [[0, 0, false], [0, 0, true], [0, 1, true], [1, 0, true], [1, 1, true]];
  // at the end the two gates go into a box, the way the full adder will use it
  const c = d.colors(), fx = 360, fy = 15, fw = 420, fh = 470;
  const frame = `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="10" fill="none" stroke="${c.gray}" stroke-width="3" stroke-dasharray="14 10"/>`;
  const box = d.box(fx, fy, fw, fh, "", { border: c.light, width: 3, fill: c.bg }) +
    d.label(fx + fw / 2, 0, "half adder", { size: 48, color: c.white, anchor: "middle", centerY: fy + fh / 2 });
  $("fig-halfcases").innerHTML = d.svg(1680, 520, ...cases.map(([a, b, show], i) => d.g(`case${i}`, halfAdderCase(a, b, show))), d.g("haframe", frame), d.g("habox", box));
  if (!d.anim) return;
  const an = d.anim("fig-halfcases", { back: "play" });
  for (let i = 1; i < cases.length; i++) {
    an.set(`case${i}`, { opacity: 0 });
    an.step(an.swap(`case${i - 1}`, `case${i}`, { dur: 700 }));
  }
  an.set("haframe", { opacity: 0 }); an.set("habox", { opacity: 0 });
  an.step(an.show("haframe"));
  an.step(an.show("habox"));
}

// --- four bits on a wheel: −8 to +7 --------------------------------------------------
/* All sixteen patterns on a circle, like the digits of an odometer (Nicolas,
 * 2026-12-14: 1111 for −1 looked arbitrary, show every number from −8 to +7).
 * Counting up goes clockwise, counting down from 0000 the other way. The line
 * between 1111|0000 and 0111|1000 splits negative from positive, and the same
 * line is the mirror for "flip every bit", which is why flip and add one works. */
const WX = 410, WY = 345, WR = 235;
const wheelAt = (u, r) => { const a = u * Math.PI / 8; return [WX + r * Math.sin(a), WY - r * Math.cos(a)]; };
function wheelArc(from, to, r, color, width = 3) {
  const [x1, y1] = wheelAt(from, r), [x2, y2] = wheelAt(to, r), cw = to > from;
  const a = to * Math.PI / 8, tx = (cw ? 1 : -1) * Math.cos(a), ty = (cw ? 1 : -1) * Math.sin(a);   // direction at the end
  const head = [[x2 + tx * 4, y2 + ty * 4], [x2 - tx * 14 - ty * 8, y2 - ty * 14 + tx * 8], [x2 - tx * 14 + ty * 8, y2 - ty * 14 - tx * 8]];
  return `<path d="M${x1},${y1} A${r},${r} 0 0 ${cw ? 1 : 0} ${x2},${y2}" fill="none" stroke="${color}" stroke-width="${width}"/>` +
    `<polygon points="${head.map((p) => p.join(",")).join(" ")}" fill="${color}"/>`;
}
function wheelSvg(o = {}) {
  const c = d.colors(), parts = [], focus = o.focus || [];
  const mono = c.mono.replace(/"/g, "'");
  parts.push(`<circle cx="${WX}" cy="${WY}" r="${WR}" fill="none" stroke="${c.dark}" stroke-width="2.5"/>`);
  if (o.axis) {
    const [x1, y1] = wheelAt(-0.5, 290), [x2, y2] = wheelAt(7.5, 290);
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.blue}" stroke-width="3" stroke-dasharray="12 9"/>`);
  }
  for (const [from, to, r, color] of o.arcs || []) parts.push(wheelArc(from, to, r, color || c.gray));
  if (o.chord) {
    const [x1, y1] = wheelAt(o.chord[0], WR), [x2, y2] = wheelAt(o.chord[1], WR);
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.blue}" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>`);
  }
  for (let u = 0; u < 16; u++) {
    const v = u < 8 ? u : u - 16, on = focus.includes(u), b = bits(u, 4);
    const [px, py] = wheelAt(u, 300), [dx, dy] = wheelAt(u, WR), [vx, vy] = wheelAt(u, 168);
    if (on) parts.push(`<rect x="${px - 50}" y="${py - 26}" width="100" height="52" rx="10" fill="${c.blue}" fill-opacity="0.22"/>`);
    parts.push(`<circle cx="${dx}" cy="${dy}" r="7" fill="${on ? c.blue : c.gray}"/>`);
    const first = o.signBit && b[0] === "1" ? c.yellow : on ? c.white : c.light;
    parts.push(`<text x="${px}" y="${py + 11}" text-anchor="middle" font-family="${mono}" font-size="32" fill="${on ? c.white : c.light}"><tspan fill="${first}">${b[0]}</tspan>${b.slice(1)}</text>`);
    if (v >= 0 || o.negatives) parts.push(d.label(vx, 0, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), { size: 32, color: on ? c.blue : c.white, anchor: "middle", centerY: vy }));
  }
  return d.svg(820, 690, ...parts);
}
// −8 to +7: up clockwise, down from 0000 the other way, the sign bit, the seam at +7|−8
window.drawWheelSigned = function (slide, step = 3) {
  const c = d.colors();
  const svg = wheelSvg({
    negatives: step >= 1, signBit: step >= 2, axis: step >= 2, focus: step >= 3 ? [7, 8] : [],
    arcs: [[0.3, 2.7, 110], ...(step >= 1 ? [[-0.3, -2.7, 110]] : []), ...(step >= 3 ? [[7.15, 7.85, WR, c.blue]] : [])],
  });
  if ($("fig-wheel-signed")) $("fig-wheel-signed").innerHTML = svg;
  return svg;
};
// flip and add one on the wheel: the mirror at the sign line, then one step on
window.drawWheelFlip = function (slide, step = 3) {
  const c = d.colors();
  const svg = wheelSvg({
    negatives: true, axis: step >= 1, chord: step === 1 || step === 2 ? [3, 12] : null,
    focus: step >= 3 ? [0, 8] : step >= 2 ? [3, 13] : step >= 1 ? [3, 12] : [3],
    arcs: step === 2 ? [[12.15, 12.85, WR, c.blue]] : [],
  });
  if ($("fig-wheel-flip")) $("fig-wheel-flip").innerHTML = svg;
  return svg;
};

// --- the other operations, each from the adder --------------------------------------
// rows: [label, bits, decimal, class, step]
function rowsHtml(rows) {
  return rows.map(([lab, b, dec, cls, step]) => `<tr class="${cls || ""}"${step ? ` data-step="${step}"` : ""}><td class="lab">${lab}</td><td class="bits">${b}</td><td class="dec">${dec ?? ""}</td></tr>`).join("");
}
const sp8 = (v) => "  " + spaced(bits(v));
const sp4 = (v) => spaced(bits(v, 4));
function fillArithmetic() {
  // subtract, in four bits: count down below zero, 5 - 3 = 5 + (-3), then the shortcut
  $("sub-count").innerHTML = rowsHtml([
    ["", sp4(3), "3"], ["− 1", sp4(2), "2"], ["− 1", sp4(1), "1"], ["− 1", sp4(0), "0"],
    ["− 1", sp4(15), '<span class="y" data-step="2">−1</span>', "", 1],
    ["− 1", sp4(14), '<span data-step="2">−2</span>', "", 1],
    ["− 1", sp4(13), '<span data-step="2">−3</span>', "", 1],
  ]);
  colAdd("sub-add", 5, 13, { width: 4, dec: ["5", "−3", "2"], decStep: 6, drop: 6 });
  colAdd("sub-neg", 5, 9, { width: 4, dec: ["5", "−7", "−2"], decStep: 5 });      // a negative result
  $("sub-flip").innerHTML = rowsHtml([
    ["3", sp4(3), "3"],
    ["flip every bit", sp4(12), '<span data-step="4">−4</span>', "", 1],
    ["+ 1", sp4(1), "", "", 2],
    ["", sp4(13), "−3", "result", 2],
  ]);
  // multiply: add again and again; times two is a shift to the left
  $("mul-add").innerHTML = rowsHtml([
    ["13", sp8(13), "13"],
    ["+ 13", sp8(13), "13"],
    ["", sp8(26), "26", "result", 1],
    ["+ 13", sp8(13), "13", "", 2],
    ["13 × 3", sp8(39), "39", "result", 2],
  ]);
  const NEW = (t) => `<span style="color: var(--blue)">${t}</span>`;
  $("mul-shift").innerHTML = rowsHtml([
    ["13", sp8(13), "13", "", 4],
    ["13 × 2", "  " + spaced(bits(26)).slice(0, -1) + NEW("0"), "26", "result", 5],
  ]);
  // divide: subtract again and again; divided by two is a shift to the right
  $("div-shift").innerHTML = rowsHtml([
    ["13", sp8(13), "13", "", 6],
    ["13 ÷ 2", "  " + NEW("0") + spaced(bits(6)).slice(1), "6", "result", 7],
  ]);
}

// --- a shift is only wiring: every bit goes to its neighbour's place ------------------
/* Left × 2, right ÷ 2, each with the bits of 13 on top and the wires to the place
 * one further; a 0 moves in at the free end, the bit at the other end falls out. */
window.drawShift = function (slide, step = 2) {
  const c = d.colors();
  const parts = [], P = 78, top = 120, bot = 440, v = 13;
  const bit = (j) => (v >> (7 - j)) & 1;                       // j = 0 is the leftmost
  const cell = (x, y, t, color, border) => [d.box(x - 30, y - 38, 60, 76, "", { border, rx: 6 }), d.label(x, 0, String(t), { size: 48, color, anchor: "middle", mono: true, centerY: y })];
  [[0, -1, T("13 × 2 = 26: every bit one place left", "13 × 2 = 26: jedes Bit eine Stelle nach links")], [880, 1, T("13 ÷ 2 = 6: every bit one place right", "13 ÷ 2 = 6: jedes Bit eine Stelle nach rechts")]].forEach(([px, dir, title], k) => {
    const X = (j) => px + 70 + j * P + P / 2;
    parts.push(d.label(px + 70, 40, title, { size: 32, color: c.white }));
    for (let j = 0; j < 8; j++) parts.push(...cell(X(j), top, bit(j), bit(j) ? c.yellow : c.light, c.dark));
    if (step < k + 1) return;
    for (let j = 0; j < 8; j++) {
      const to = j + dir, on = !!bit(j);
      if (to < 0 || to > 7) {   // the bit at the end has no place left
        const ex = X(j) + dir * 40;
        parts.push(d.wire([[X(j), top + 38], [X(j), top + 90], [ex, top + 170]], on), d.label(ex, top + 205, dir < 0 ? T("falls out", "fällt heraus") : T("remainder", "Rest"), { size: 20, color: c.gray, anchor: "middle" }));
      } else parts.push(d.wire([[X(j), top + 38], [X(j), top + 90], [X(to), bot - 100], [X(to), bot - 38]], on));
    }
    const free = dir < 0 ? 7 : 0;
    parts.push(d.wire([[X(free), bot - 140], [X(free), bot - 38]], false), d.label(X(free), 0, "0", { size: 32, color: c.blue, anchor: "middle", mono: true, centerY: bot - 165 }));
    for (let j = 0; j < 8; j++) { const from = j - dir, b = from >= 0 && from <= 7 ? bit(from) : 0; parts.push(...cell(X(j), bot, b, j === free ? c.blue : b ? c.yellow : c.light, c.dark)); }
  });
  const svg = d.svg(1680, 500, ...parts);
  if ($("fig-shift")) $("fig-shift").innerHTML = svg;
  return svg;
};

// --- full adder: three bits in, two out; first a box with a question ------------------
/* Built up inside a box (Nicolas, 2026-12-07): the box with three inputs and two
 * outputs and the question what happens inside, then the first half adder, the
 * second, the or that joins the carries, and at the end the inside disappears
 * and the box keeps its name, the way the byte adder shows it. */
function fullAdderParts() {
  const c = d.colors();
  const FX = 300, FY = 30, FW = 1000, FH = 560, k = 2.2, gw = 56 * k, gh = 40 * k, ox = 1100, oy = 404;
  const L = (x, y, t, o = {}) => d.label(x, y, t, Object.assign({ size: 32, color: c.light, mono: true }, o));
  // a half adder box with its two outputs named, so no wire seems to run through it
  const ha = (x, y, h, ys, yc) => [d.box(x, y, 220, h, T("half\nadder", "Halb-\naddierer"), { border: c.light, color: c.light, size: 32, width: 3 }),
    d.label(x + 212, ys + 7, T("sum", "Summe"), { size: 20, color: c.blue, anchor: "end", mono: true }), d.label(x + 212, yc + 7, T("carry", "Übertrag"), { size: 20, color: c.green, anchor: "end", mono: true })];
  const W = (pts) => d.wire(pts, false);
  return {
    outer: [W([[210, 130], [FX, 130]]), W([[210, 230], [FX, 230]]), W([[210, 450], [FX, 450]]),
      W([[FX + FW, 310], [1380, 310]]), W([[FX + FW, 448], [1380, 448]]),
      L(195, 141, "a", { anchor: "end" }), L(195, 241, "b", { anchor: "end" }), L(195, 461, T("carry in", "Übertrag"), { anchor: "end", color: c.green }),
      L(1395, 321, T("sum bit", "Summenbit"), { color: c.blue }), L(1395, 459, T("carry out", "Übertrag"), { color: c.green })],
    frame: d.box(FX, FY, FW, FH, "", { border: c.light, width: 3, fill: "none" }),
    question: d.label(FX + FW / 2, 0, "?", { size: 80, color: c.gray, anchor: "middle", mono: true, centerY: FY + FH / 2 }),
    // wires and boxes apart, so that every wire can lie behind every box
    // (Nicolas, 2026-12-14: the outputs of the first half adder lay on top)
    ha1w: [W([[FX, 130], [380, 130]]), W([[FX, 230], [380, 230]])],
    ha1: ha(380, 80, 200, 130, 230),
    ha2w: [W([[600, 130], [670, 130], [670, 310], [740, 310]]), W([[FX, 450], [740, 450]]), W([[960, 310], [FX + FW, 310]])],
    ha2: ha(740, 260, 240, 310, 450),
    orw: [W([[600, 230], [1050, 230], [1050, oy + 10 * k], [ox, oy + 10 * k]]), W([[960, 450], [1020, 450], [1020, oy + 30 * k], [ox, oy + 30 * k]]), W([[ox + gw, oy + gh / 2], [FX + FW, oy + gh / 2]])],
    or: [G("or", ox, oy, false, k)],
    name: d.label(FX + FW / 2, 0, "full adder", { size: 48, color: c.white, anchor: "middle", centerY: FY + FH / 2 }),
    captions: ["a, b and the carry from the right in, two bits out: what has to happen inside?",
      "first a half adder adds a and b",
      "a second one adds the carry in to their sum bit",
      "either of them can give a carry: an or joins the two",
      "never both: if the first gives a carry, its sum bit is 0, and 0 + carry in gives no carry",
      "two half adders and an or: five gates",
      "from now on just a box: the full adder"].map((t) => d.label(840, 670, t, { size: 32, color: c.gray, anchor: "middle" })),
  };
}
function drawFullAdder() {
  if (!$("fig-full")) return;
  const P = fullAdderParts();
  $("fig-full").innerHTML = d.svg(1680, 700, ...P.outer,
    d.g("ha1w", ...P.ha1w), d.g("ha2w", ...P.ha2w), d.g("orw", ...P.orw), d.g("ha1", ...P.ha1), d.g("ha2", ...P.ha2), d.g("or", ...P.or), P.frame, d.g("question", P.question), d.g("name", P.name),
    ...P.captions.map((t, i) => d.g(`cap${i}`, t)));
  if (!d.anim) return;
  const an = d.anim("fig-full", { back: "play" });
  const parts = ["ha1w", "ha1", "ha2w", "ha2", "orw", "or"];
  for (const p of parts) an.set(p, { opacity: 0 });
  an.set("name", { opacity: 0 });
  for (let i = 1; i < P.captions.length; i++) an.set(`cap${i}`, { opacity: 0 });
  an.step(an.par(an.hide("question"), an.show("ha1w"), an.show("ha1"), an.swap("cap0", "cap1")));
  an.step(an.par(an.show("ha2w"), an.show("ha2"), an.swap("cap1", "cap2")));
  an.step(an.par(an.show("orw"), an.show("or"), an.swap("cap2", "cap3")));
  an.step(an.swap("cap3", "cap4"));
  an.step(an.swap("cap4", "cap5"));
  an.step(an.par(...parts.map((p) => an.hide(p)), an.show("name"), an.swap("cap5", "cap6")));
}

// --- byte adder: eight full adders, 178 + 40, one column per step ----------------------
/* The written addition below stands in the same columns as the blocks, so one
 * highlight shows where we are in both (Nicolas, 2026-12-07): each step adds one
 * column, its sum bit appears, its carry runs to the next block on the left. */
function byteAdderParts(all) {
  const c = d.colors();
  const a = PIXEL, b = PLUS;
  const cols = [];
  let carry = 0;
  for (let i = 0; i < 8; i++) { const ai = (a >> i) & 1, bi = (b >> i) & 1, t = ai + bi + carry; cols.push({ i, ai, bi, cin: carry, sum: t & 1, cout: t >> 1 }); carry = t >> 1; }
  const boxW = 130, gap = 44, pitch = boxW + gap, x0 = 120, top = 130;
  const X = (i) => x0 + (7 - i) * pitch;            // left edge of the block of bit i
  const base = [], steps = Array.from({ length: 8 }, () => []);
  const at = (i, ...p) => (all ? base.push(...p) : steps[i].push(...p));
  const N = (x, y, t, color, size = 48) => d.label(x, y, String(t), { size, color, anchor: "middle", mono: true });
  const Y = (v) => (v ? c.yellow : c.light);
  cols.forEach((col) => {
    const x = X(col.i), cx = x + boxW / 2;
    base.push(N(x + 38, 40, col.ai, Y(col.ai)), N(x + 92, 40, col.bi, Y(col.bi)));
    base.push(d.wire([[x + 38, 60], [x + 38, top]], !!col.ai), d.wire([[x + 92, 60], [x + 92, top]], !!col.bi));
    base.push(d.wire([[x, top + 46], [x - gap, top + 46]], false), d.wire([[cx, top + 92], [cx, top + 150]], false));
    // what this column adds: its sum bit (under the block and in the written sum), its carry
    at(col.i, d.wire([[cx, top + 92], [cx, top + 150]], !!col.sum), N(cx, top + 200, col.sum, Y(col.sum)), N(cx, 618, col.sum, Y(col.sum)));
    if (col.i < 7 || col.cout) at(col.i, d.wire([[x, top + 46], [x - gap, top + 46]], !!col.cout), N(x - gap / 2, top + 30, col.cout, col.cout ? c.yellow : c.gray, 32));
    if (col.cout && col.i < 7) at(col.i, N(X(col.i + 1) + boxW / 2, 552, 1, c.yellow, 32));
    base.push(N(cx, 455, col.ai, Y(col.ai)), N(cx, 512, col.bi, Y(col.bi)));
  });
  const xr = X(0) + boxW;
  base.push(d.wire([[xr + 50, top + 46], [xr, top + 46]], false), d.label(xr + 62, top + 57, "0", { size: 32, color: c.gray, mono: true }), d.label(xr + 62, top + 92, T("carry in", "Übertrag"), { size: 20, color: c.green }));
  base.push(d.label(20, 52, "a b", { size: 32, color: c.gray, mono: true }), d.label(20, top + 212, T("sum", "Summe"), { size: 32, color: c.gray, mono: true }));
  base.push(d.line(x0, 568, X(0) + boxW, 568, { color: c.light, width: 3 }));
  // "=" in one column, the numbers right-aligned behind it
  const eq = (y, v, color) => [d.label(1530, y, "=", { size: 48, color: c.gray, mono: true }), d.label(1670, y, String(v), { size: 48, color, anchor: "end", mono: true })];
  base.push(...eq(455, a, c.gray), ...eq(512, b, c.gray));
  at(7, ...eq(618, a + b, c.white));
  const blocks = cols.map((col) => d.box(X(col.i), top, boxW, 92, T("full\nadder", "Voll-\naddierer"), { border: c.light, color: c.light, size: 20, mono: true, width: 3, fill: c.bg }));
  const hl = `<rect x="${X(0) - 12}" y="2" width="${boxW + 24}" height="636" rx="12" fill="${c.blue}" fill-opacity="0.16"/>`;
  return { base, blocks, steps, hl, pitch };
}
function drawByteAdderAnim() {
  if (!$("fig-byte")) return;
  const P = byteAdderParts(false);
  $("fig-byte").innerHTML = d.svg(1680, 640, d.g("hl", P.hl), ...P.base, ...P.steps.map((p, i) => d.g(`bit${i}`, ...p)), ...P.blocks);
  if (!d.anim) return;
  const an = d.anim("fig-byte", { back: "play" });
  for (let i = 0; i < 8; i++) {
    an.set(`bit${i}`, { opacity: 0 });
    an.step(i ? an.move("hl", -P.pitch, 0, { dur: 600 }) : an.show("hl", { dur: 400 }), an.show(`bit${i}`, { dur: 600 }));
  }
}
// the finished byte adder as one picture, for figures.js
function drawByteAdder() {
  const P = byteAdderParts(true);
  return d.svg(1680, 640, ...P.base, ...P.blocks);
}

// --- a written addition as a table: label, bits, decimal, rule before the result -----
function sumTable(rows) {
  return rows.map(([lab, b, dec, cls]) => `<tr class="${cls || ""}"><td class="lab">${lab}</td><td class="bits">${b}</td><td class="dec">${dec ?? ""}</td></tr>`).join("");
}
/* The carries as a row above the bits, column by column: column c (0 = the
 * ninth, 1 = bit 7 ... 8 = bit 0) stands in the rows of bits (" " + spaced) at
 * character 2c - 1; the ninth at character 0. */
function carriesRow(x, y) {
  let cc = 0; const out = new Array(9).fill(" ");
  for (let i = 0; i < 8; i++) { const s = ((x >> i) & 1) + ((y >> i) & 1) + cc; cc = s > 1 ? 1 : 0; out[8 - (i + 1)] = cc ? "1" : " "; }
  const chars = new Array(17).fill(" ");
  chars[0] = out[0];
  for (let c = 1; c <= 8; c++) chars[2 * c - 1] = out[c];
  return chars.join("");
}

// --- pixel grid from the parrot, and the arithmetic -------------------------------
function pixelValues() {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height;
      const ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0);
      const vals = [];
      for (let r = 0; r < 8; r++) { const row = []; for (let col = 0; col < 8; col++) { const p = ctx.getImageData(36 + col, 84 + r, 1, 1).data; row.push(Math.round(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2])); } vals.push(row); }
      resolve(vals);
    };
    img.onerror = () => resolve(null);
    img.src = "img/parrot.png";
  });
}

function pixGrid(vals, best, opts) {
  // opts.numbers: show the values (data-step), opts.plus: add a value (capped at 255)
  return vals.map((row, r) => row.map((v, cIdx) => {
    const val = Math.min(255, v + (opts.plus || 0));
    const dark = val < 128;
    const hi = best && r === best[0] && cIdx === best[1];
    const num = opts.numbers ? `<span${opts.step ? ` data-step="${opts.step}"` : ""} style="color:${dark ? "var(--gray-light)" : "#000"}">${val}</span>` : "";
    const mark = hi ? `<i class="hi"${opts.step ? ` data-step="${opts.step}"` : ""}></i>` : "";
    return `<div style="background: rgb(${val},${val},${val})">${num}${mark}</div>`;
  }).join("")).join("");
}

function fillPixels(vals) {
  if (!vals) { vals = [[178, 180, 190, 200, 210, 215, 220, 225], [170, 175, 185, 195, 205, 212, 218, 222], [160, 168, 178, 190, 200, 208, 214, 220], [150, 158, 170, 182, 194, 204, 210, 216], [140, 148, 160, 172, 186, 198, 206, 212], [130, 138, 150, 164, 178, 192, 202, 208], [120, 128, 140, 156, 170, 186, 198, 204], [110, 118, 130, 148, 164, 180, 194, 200]]; }
  let best = [0, 0], bestDiff = 999;
  vals.forEach((row, r) => row.forEach((v, cIdx) => { const diff = Math.abs(v - PIXEL); if (diff < bestDiff) { bestDiff = diff; best = [r, cIdx]; } }));
  const example = vals[best[0]][best[1]];
  $("pix-img").innerHTML = pixGrid(vals, best, { numbers: true, step: 1 });
  $("pix-before").innerHTML = pixGrid(vals, best, { numbers: true });
  $("pix-after").innerHTML = pixGrid(vals, best, { numbers: true, plus: PLUS });
  $("ex-val").textContent = String(example);
  // the grids arrive after the first frame was shown: apply the steps again
  if (window.stagekit) window.stagekit.showFrame(window.stagekit.frame);
  // the table stands since the start with PIXEL; only a different photo value redraws it
  if (example !== PIXEL) colAdd("sum-one", example, PLUS, { width: 8, dec: [example, PLUS, example + PLUS] });
}

// --- parity chain: the running xor, left to right ------------------------------------
function drawParity(caption = true) {
  const c = d.colors();
  const b = bits(PIXEL);
  const wires = [], gates = [], labels = [];
  const k = 2.2, gw = 56 * k, gh = 40 * k, pitch = 174, x0 = 150, yBit = 80, yG = 240;
  const yIn = yG + 30 * k;                    // lower input: the result so far
  let acc = 0;
  labels.push(d.label(x0 - 20, yBit + 16, "bits", { size: 32, color: c.gray, anchor: "end" }));
  labels.push(d.label(x0 - 20, yG + gh + 70, "so far", { size: 32, color: c.gray, anchor: "end" }));
  for (let i = 0; i < 8; i++) {
    const bit = Number(b[i]), gx = x0 + i * pitch, cx = gx + gw / 2;
    labels.push(d.label(cx, yBit + 16, b[i], { size: 48, color: bit ? c.yellow : c.light, anchor: "middle", mono: true }));
    wires.push(d.wire([[cx, yBit + 30], [cx, yG - 30], [gx - 10, yG - 30], [gx - 10, yG + 10 * k], [gx, yG + 10 * k]], !!bit));
    if (i === 0) {
      wires.push(d.wire([[gx - 60, yIn], [gx, yIn]], false));
      labels.push(d.label(gx - 70, yIn + 11, "0", { size: 32, color: c.gray, anchor: "end", mono: true }));
    } else {
      wires.push(d.wire([[gx - pitch + gw, yIn], [gx, yIn]], !!acc));
    }
    acc ^= bit;
    gates.push(G("xor", gx, yG, !!acc, k));
    labels.push(d.label(cx, yG + gh + 70, String(acc), { size: 48, color: acc ? c.yellow : c.light, anchor: "middle", mono: true }));
  }
  const last = x0 + 7 * pitch + gw;
  wires.push(d.wire([[last, yIn], [last + 60, yIn]], !!acc));
  gates.push(`<g transform="translate(${last + 90},${yIn}) scale(1.8)">${d.lamp(0, 0, !!acc, "")}</g>`);
  labels.push(d.label(last + 90, yIn + 75, "check", { size: 32, color: c.gray, anchor: "middle", mono: true }));
  if (caption) labels.push(d.label(840, 540, "each xor takes the result so far and the next bit. four ones: even, check bit 0.", { size: 32, color: c.gray, anchor: "middle" }));
  const svg = d.svg(1680, caption ? 580 : 450, ...d.layers(wires, gates, labels));
  if ($("fig-parity")) $("fig-parity").innerHTML = svg;
  return svg;
}

// --- xor with a key -----------------------------------------------------------------
function fillXor() {
  const msg = "01101001", key = "11001010";
  const secret = bits(parseInt(msg, 2) ^ parseInt(key, 2));
  const back = bits(parseInt(secret, 2) ^ parseInt(key, 2));
  $("xor-table").innerHTML = sumTable([
    ["message", spaced(msg), ""],
    ["xor key", spaced(key), ""],
    ["secret", `<span class="y">${spaced(secret)}</span>`, "", "result"],
  ]) + `<tr><td colspan="3" style="height: 40px"></td></tr>` + sumTable([
    ["secret", spaced(secret), ""],
    ["xor key", spaced(key), ""],
    ["message", `<span class="y">${spaced(back)}</span>`, "", "result"],
  ]).replace(/<tr class="([^"]*)">/g, '<tr class="$1" data-step="1">');
}

// --- start ------------------------------------------------------------------------
// Draw on the slides; without slides (a figure script) only provide the functions.
if ($("cards-basic")) {
  fillCards(); drawLatchPlain(); drawFlipFlopBox(); fillColumnAdds(); drawBitAdd();
  drawHalfAdder(null, 1); drawHalfAdderCases(); drawFullAdder(); drawByteAdderAnim(); fillArithmetic(); drawWheelSigned(null, 0); drawWheelFlip(null, 0); drawParity(); fillXor();
  // the brighter pixel, until the photo has given the real value (same number of steps)
  drawShift(null, 2);
  colAdd("sum-one", PIXEL, PLUS, { width: 8, dec: [PIXEL, PLUS, PIXEL + PLUS] });
  pixelValues().then(fillPixels);
}
// the full adder with its inside, as before it becomes a box, for figures.js
function drawFullAdderFigure() {
  const P = fullAdderParts();
  return d.svg(1680, 610, ...P.outer, ...P.ha1w, ...P.ha2w, ...P.orw, ...P.ha1, ...P.ha2, ...P.or, P.frame);
}
window.deck12 = { T, full: drawFullAdderFigure, shift: (step = 2) => window.drawShift(null, step), latch: drawLatch, half: drawHalfAdder, byte: drawByteAdder, parity: drawParity, pixelValues, bits, spaced, carriesRow, G, FN, PIXEL, PLUS };
