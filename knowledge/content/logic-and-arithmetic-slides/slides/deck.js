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
  $("cards-basic").innerHTML = ["and", "or", "xor"].map(gateCard).join("");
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
    labels.push(d.label(CX, y + mid + 11, caption, { size: 32, color: c.gray }));
  };
  row(20, "not", (x, y) => { const gx = x + 110;
    wires.push(d.wire([[x + 30, y + mid], [x + 65, y + mid], [x + 65, y + 10 * k], [gx, y + 10 * k]], false), d.wire([[x + 65, y + mid], [x + 65, y + 30 * k], [gx, y + 30 * k]], false), d.dot(x + 65, y + mid, false), d.wire([[gx + gw, y + mid], [gx + gw + 50, y + mid]], false));
    gates.push(G("nand", gx, y, false, k));
    labels.push(lab(x + 15, y + mid, "a"), lab(gx + gw + 65, y + mid, "not a", "start")); }, "the same bit into both inputs");
  row(230, "and", (x, y) => { const gx = x + 110, g2 = gx + gw + 80;
    wires.push(d.wire([[x + 30, y + 10 * k], [gx, y + 10 * k]], false), d.wire([[x + 30, y + 30 * k], [gx, y + 30 * k]], false),
      d.wire([[gx + gw, y + mid], [g2 - 40, y + mid], [g2 - 40, y + 10 * k], [g2, y + 10 * k]], false), d.wire([[g2 - 40, y + mid], [g2 - 40, y + 30 * k], [g2, y + 30 * k]], false), d.dot(g2 - 40, y + mid, false), d.wire([[g2 + gw, y + mid], [g2 + gw + 50, y + mid]], false));
    gates.push(G("nand", gx, y, false, k), G("nand", g2, y, false, k));
    labels.push(lab(x + 15, y + 10 * k, "a"), lab(x + 15, y + 30 * k, "b"), lab(g2 + gw + 65, y + mid, "a and b", "start")); }, "nand, then flipped again");
  row(470, "or", (x, y) => { const gx = x + 110, g1y = y - 75, g2y = y + 75, g3x = gx + gw + 80;
    wires.push(d.wire([[x + 30, g1y + mid], [x + 65, g1y + mid], [x + 65, g1y + 10 * k], [gx, g1y + 10 * k]], false), d.wire([[x + 65, g1y + mid], [x + 65, g1y + 30 * k], [gx, g1y + 30 * k]], false), d.dot(x + 65, g1y + mid, false),
      d.wire([[gx + gw, g1y + mid], [g3x - 40, g1y + mid], [g3x - 40, y + 10 * k], [g3x, y + 10 * k]], false),
      d.wire([[x + 30, g2y + mid], [x + 65, g2y + mid], [x + 65, g2y + 10 * k], [gx, g2y + 10 * k]], false), d.wire([[x + 65, g2y + mid], [x + 65, g2y + 30 * k], [gx, g2y + 30 * k]], false), d.dot(x + 65, g2y + mid, false),
      d.wire([[gx + gw, g2y + mid], [g3x - 40, g2y + mid], [g3x - 40, y + 30 * k], [g3x, y + 30 * k]], false), d.wire([[g3x + gw, y + mid], [g3x + gw + 50, y + mid]], false));
    gates.push(G("nand", gx, g1y, false, k), G("nand", gx, g2y, false, k), G("nand", g3x, y, false, k));
    labels.push(lab(x + 15, g1y + mid, "a"), lab(x + 15, g2y + mid, "b"), lab(g3x + gw + 65, y + mid, "a or b", "start")); }, "both flipped first, then nand");
  const svg = d.svg(1680, 660, ...d.layers(wires, gates, labels));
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
    d.label(fx + fw / 2, fy + fh / 2 + 56, "ff", { size: 32, color: c.gray, anchor: "middle", mono: true });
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
    parts.push(d.box(x, y0, bw, bh, "ff", { border: v ? c.yellow : c.light, color: c.gray, size: 32, mono: true, width: 3 }));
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

/* Memory: many rows of eight, each with an address; then how a row is chosen,
 * then how it is read or written. */
window.drawRam = function (slide, step) {
  const c = d.colors();
  const parts = [];
  const rows = [["0", "01000001"], ["1", "01101001"], ["2", "00100000"], ["…", "········"], ["65,535", "10110010"]];
  rows.forEach((r, j) => {
    const y = 40 + j * 90;
    parts.push(d.label(240, y + 46, r[0], { size: 32, color: step >= 1 ? c.blue : c.gray, mono: true, anchor: "end" }));
    parts.push(d.box(280, y, 640, 66, spaced(r[1]), { border: j === 0 && step >= 1 ? c.yellow : c.dark, color: j === 3 ? c.dark : c.light, size: 32, mono: true, rx: 6 }));
  });
  parts.push(d.label(240, 520, "address", { size: 32, color: c.gray, anchor: "end" }), d.label(600, 520, "one byte per row", { size: 32, color: c.gray, anchor: "middle" }));
  if (step >= 1) parts.push(d.arrow(1100, 56, 960, 56, { color: c.blue, width: 3 }), d.label(1120, 67, "the address lines choose a row", { size: 32, color: c.white }));
  if (step >= 2) parts.push(d.arrow(1030, 92, 1100, 92, { color: c.light, width: 3 }), d.arrow(1030, 92, 960, 92, { color: c.light, width: 3 }), d.label(1120, 103, "the data lines read or write it", { size: 32, color: c.white }));
  $("fig-ram").innerHTML = d.svg(1680, 560, ...parts);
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
  $("latch-caption").textContent = ["now with names: b is set, a is reset, x is q (the bit), y is not q. both 0: q is 0.",
    "set = 1: the lower nor gives 0, the upper gets two zeros and gives 1. q = 1.",
    "set back to 0: q stays 1. the loop holds it. the circuit remembers.",
    "reset = 1: q drops to 0 and stays there. set, hold, reset."][Math.min(step, 3)];
  return svg;
};

// --- written addition: decimal as everyone knows it, binary column by column ------
function fillColumnAdd() {
  // binary 1110 + 1010 = 11000, one column per step from the right (Nicolas' old slides)
  const a = "01110", b = "01010", res = "11000";
  const carries = ["", "", "1", "1", "1"];          // carry into column i (from the right)
  const carryStep = [0, 0, 2, 3, 4];                // the step in which that carry appears
  const cell = (ch, step, cls = "") => `<td${cls ? ` class="${cls}"` : ""}>${step ? `<span data-step="${step}">${ch}</span>` : ch}</td>`;
  let rowC = "<tr class=\"carry\"><td></td>", rowA = "<tr><td></td>", rowB = "<tr><td>+</td>", rowR = "<tr class=\"res\"><td></td>";
  for (let j = 0; j < 5; j++) {
    const i = 4 - j;
    rowC += carries[i] ? cell(carries[i], carryStep[i]) : cell("", 0);
    rowA += cell(j === 0 ? "" : a[j], 0, a[j] === "1" ? "y" : "");
    rowB += cell(j === 0 ? "" : b[j], 0, b[j] === "1" ? "y" : "");
    rowR += cell(res[j], i + 1, res[j] === "1" ? "y" : "");
  }
  $("colsum-bin").innerHTML = rowA + "</tr>" + rowB + "</tr>" + rowC + "</tr>" + rowR + "</tr>";
  // decimal 478 + 356 = 834, complete from the start
  const dc = ["", "1", "1", ""], da = ["", "4", "7", "8"], db = ["+", "3", "5", "6"], dr = ["", "8", "3", "4"];
  const tr = (arr, cls) => `<tr${cls ? ` class="${cls}"` : ""}>` + arr.map((x) => `<td>${x}</td>`).join("") + "</tr>";
  $("colsum-dec").innerHTML = tr(da) + tr(db) + tr(dc, "carry") + tr(dr, "res");
}

// --- adding two bits: the grid of + filled case by case, then two digits each -----
function fillBitAdd() {
  // [carry digit, its step, sum digit, its step]
  const cells = { "00": ["0", 4, "0", 1], "01": ["0", 4, "1", 2], "10": ["0", 4, "1", 2], "11": ["1", 3, "0", 3] };
  const td = (a, b) => {
    const [cd, cs, sd, ss] = cells[`${a}${b}`];
    return `<td><span class="${cs === 4 ? "pad" : "y"}" data-step="${cs}">${cd}</span><span class="${sd === "1" ? "y" : ""}" data-step="${ss}">${sd}</span></td>`;
  };
  $("grid-bitadd").innerHTML = `<tr><th class="corner">+</th><th>0</th><th>1</th></tr>` +
    [0, 1].map((a) => `<tr><th>${a}</th>${td(a, 0)}${td(a, 1)}</tr>`).join("");
}

// --- doesn't this look familiar? sum and carry, then xor and and --------------------
function fillFamiliar() {
  $("grid-sum").outerHTML = grid("+", (a, b) => (a + b) & 1, { hl: true }).replace('<table class="grid"', '<table class="grid" id="grid-sum"');
  $("grid-carry").outerHTML = grid("+", (a, b) => (a + b) >> 1, { hl: true }).replace('<table class="grid"', '<table class="grid" id="grid-carry"');
  $("grid-xor").innerHTML = gateGrid("xor");
  $("grid-and").innerHTML = gateGrid("and");
}

// a long triangle lying on its side: "from this follows"
function derivesArrow() {
  return d.svg(110, 220, `<polygon points="0,0 110,110 0,220" fill="${d.colors().dark}"/>`);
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
    d.label(gx + gw + 100, y1 + gh / 2 + 12, "sum bit", { size: 32, color: c.white, mono: true }),
    d.label(gx + gw + 100, y2 + gh / 2 + 12, "carry bit", { size: 32, color: withCarry ? c.white : c.gray, mono: true }),
  ];
  if (withCarry) gates.push(G("and", gx, y2, false, k));
  else gates.push(d.box(gx, y2, gw, gh, "?", { border: c.dark, dashed: true, color: c.dark, size: 48, mono: true }));
  // drawn 1000 wide, centred on the 1680 canvas so text keeps its size
  const svg = d.svg(1680, 520, `<g transform="translate(340,0)">`, ...d.layers(wires, gates, labels), "</g>");
  if ($("fig-half")) $("fig-half").innerHTML = svg;
  return svg;
};

// --- the other operations, each from the adder --------------------------------------
// rows: [label, bits, decimal, class, step]
function rowsHtml(rows) {
  return rows.map(([lab, b, dec, cls, step]) => `<tr class="${cls || ""}"${step ? ` data-step="${step}"` : ""}><td class="lab">${lab}</td><td class="bits">${b}</td><td class="dec">${dec ?? ""}</td></tr>`).join("");
}
// nine columns at even character positions, the ninth bit leftmost
const sp8 = (v) => "  " + spaced(bits(v));
const sp9 = (v) => spaced(bits(v, 9));
function carries9(x, y) {
  const chars = new Array(17).fill(" ");
  let cc = 0;
  for (let i = 0; i < 8; i++) {
    const t = ((x >> i) & 1) + ((y >> i) & 1) + cc; cc = t >> 1;
    if (cc) chars[2 * (8 - (i + 1))] = "1";             // carry into bit i + 1
  }
  return chars.join("");
}
function fillArithmetic() {
  // subtract 13 - 5: make -5 (flip, add one), then add, then drop the ninth bit
  $("sub-neg").innerHTML = rowsHtml([
    ["5", sp8(5), "5"],
    ["flip every bit", sp8(255 - 5), "", "", 1],
    ["+ 1", sp8(1), "", "", 2],
    ["= −5", sp8(256 - 5), "−5", "result", 2],
  ]);
  $("sub-add").innerHTML = rowsHtml([
    ["13", sp8(13), "13", "", 3],
    ["+ (−5)", sp8(256 - 5), "", "", 3],
    ["", carries9(13, 256 - 5), "", "carries", 4],
    ["", sp9(13 + 251), "", "result", 4],
    ["drop the ninth bit", sp8(8), "8", "result", 5],
  ]);
  // multiply: add again and again; times two is a shift to the left
  $("mul-add").innerHTML = rowsHtml([
    ["13", sp8(13), "13"],
    ["+ 13", sp8(13), "13"],
    ["+ 13", sp8(13), "13"],
    ["13 × 3", sp8(39), "39", "result", 1],
  ]);
  $("mul-shift").innerHTML = rowsHtml([
    ["13", sp8(13), "13", "", 2],
    ["13 × 2", sp8(26), "26", "result", 3],
  ]);
  // divide: subtract again and again; divided by two is a shift to the right
  $("div-shift").innerHTML = rowsHtml([
    ["13", sp8(13), "13", "", 5],
    ["13 ÷ 2", sp8(6), "6", "result", 6],
  ]);
}

// --- full adder: two half adders and an or, three bits in ----------------------------
function drawFullAdder() {
  const c = d.colors();
  const wires = [], boxes = [], labels = [];
  const bw = 260, bh = 200, h1x = 420, h1y = 60, h2x = 900, h2y = 300;
  const k = 2.6, gw = 56 * k, gh = 40 * k, ox = 1300, oy = 340;
  // inputs a and b into the first half adder, the carry in into the second
  wires.push(d.wire([[200, h1y + 60], [h1x, h1y + 60]], false), d.wire([[200, h1y + 140], [h1x, h1y + 140]], false));
  wires.push(d.wire([[200, h2y + 150], [h2x, h2y + 150]], false));
  // sum of the first into the second, carries into the or
  wires.push(d.wire([[h1x + bw, h1y + 60], [h2x - 80, h1y + 60], [h2x - 80, h2y + 50], [h2x, h2y + 50]], false));
  wires.push(d.wire([[h1x + bw, h1y + 140], [ox - 40, h1y + 140], [ox - 40, oy + 10 * k], [ox, oy + 10 * k]], false));
  wires.push(d.wire([[h2x + bw, h2y + 150], [ox - 80, h2y + 150], [ox - 80, oy + 30 * k], [ox, oy + 30 * k]], false));
  // outputs: the sum bit from the second half adder, the carry out from the or
  wires.push(d.wire([[h2x + bw, h2y + 50], [h2x + bw + 60, h2y + 50], [h2x + bw + 60, 20], [1560, 20]], false));
  wires.push(d.wire([[ox + gw, oy + gh / 2], [1560, oy + gh / 2]], false));
  boxes.push(d.box(h1x, h1y, bw, bh, "half\nadder", { border: c.light, color: c.light, size: 32, width: 3 }));
  boxes.push(d.box(h2x, h2y, bw, bh, "half\nadder", { border: c.light, color: c.light, size: 32, width: 3 }));
  boxes.push(G("or", ox, oy, false, k));
  const L = (x, y, t, o = {}) => d.label(x, y, t, Object.assign({ size: 32, color: c.light, mono: true }, o));
  labels.push(L(180, h1y + 71, "a", { anchor: "end" }), L(180, h1y + 151, "b", { anchor: "end" }), L(180, h2y + 161, "carry in", { anchor: "end", color: c.white }));
  labels.push(L(1580, 31, "sum bit", { color: c.white }), L(1580, oy + gh / 2 + 11, "carry out", { color: c.white }));
  labels.push(d.label(840, 600, "2 × (xor + and) + or = five gates", { size: 32, color: c.gray, anchor: "middle", mono: true }));
  $("fig-full").innerHTML = d.svg(1680, 620, ...d.layers(wires, boxes, labels));
}

// --- byte adder: eight full adders, 178 + 40 --------------------------------------
function drawByteAdder() {
  const c = d.colors();
  const a = PIXEL, b = PLUS;
  const wires = [], boxes = [], labels = [];
  let carry = 0;
  const cols = [];
  for (let i = 0; i < 8; i++) { const ai = (a >> i) & 1, bi = (b >> i) & 1, t = ai + bi + carry; cols.push({ i, ai, bi, cin: carry, sum: t & 1, cout: t >> 1 }); carry = t >> 1; }
  const boxW = 130, gap = 44, x0 = 80, top = 130;
  for (let j = 0; j < 8; j++) {
    const col = cols[7 - j], x = x0 + j * (boxW + gap);
    labels.push(d.label(x + 38, 40, String(col.ai), { size: 48, color: col.ai ? c.yellow : c.light, anchor: "middle", mono: true }));
    labels.push(d.label(x + 92, 40, String(col.bi), { size: 48, color: col.bi ? c.yellow : c.light, anchor: "middle", mono: true }));
    wires.push(d.wire([[x + 38, 60], [x + 38, top]], !!col.ai), d.wire([[x + 92, 60], [x + 92, top]], !!col.bi));
    boxes.push(d.box(x, top, boxW, 92, "full\nadder", { border: c.light, color: c.light, size: 20, mono: true, width: 3, fill: c.bg }));
    wires.push(d.wire([[x, top + 46], [x - gap, top + 46]], !!col.cout));
    labels.push(d.label(x - gap / 2, top + 30, String(col.cout), { size: 32, color: col.cout ? c.yellow : c.gray, anchor: "middle", mono: true }));
    wires.push(d.wire([[x + 65, top + 92], [x + 65, top + 165]], !!col.sum));
    labels.push(d.label(x + 65, top + 215, String(col.sum), { size: 48, color: col.sum ? c.yellow : c.light, anchor: "middle", mono: true }));
  }
  const xr = x0 + 8 * (boxW + gap) - gap;            // right edge of the last block
  wires.push(d.wire([[xr + 60, top + 46], [xr, top + 46]], false));
  labels.push(d.label(xr + 75, top + 57, "0", { size: 32, color: c.gray, mono: true }), d.label(xr + 75, top + 100, "carry in", { size: 20, color: c.gray }));
  labels.push(d.label(4, top + 100, "carry out", { size: 20, color: c.gray }));
  labels.push(d.label(30, 34, "a b", { size: 32, color: c.gray, mono: true }), d.label(30, top + 209, "sum", { size: 32, color: c.gray, mono: true }));
  // digits exactly below each other: bits right-aligned on one edge, "=" fixed, decimal right-aligned
  const rowY = [470, 530, 610], vals = [[bits(a), a, c.light], [bits(b), b, c.light], [bits(a + b), a + b, c.yellow]];
  vals.forEach(([bs, dec, col], i) => {
    labels.push(d.label(960, rowY[i], spaced(bs), { size: 48, color: col, anchor: "end", mono: true }));
    labels.push(d.label(1000, rowY[i], "=", { size: 48, color: c.gray, mono: true }));
    labels.push(d.label(1150, rowY[i], String(dec), { size: 48, color: col, anchor: "end", mono: true }));
  });
  labels.push(d.line(520, 555, 1160, 555, { color: c.light, width: 3 }));
  const svg = d.svg(1680, 640, ...d.layers(wires, boxes, labels));
  if ($("fig-byte")) $("fig-byte").innerHTML = svg;
  return svg;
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
  const sp = (v) => " " + spaced(bits(v));                 // nine columns: room for the ninth carry
  // the grids arrive after the first frame was shown: apply the steps again
  if (window.stagekit) window.stagekit.showFrame(window.stagekit.frame);
  $("sum-one").innerHTML = sumTable([
    ["old", sp(example), example],
    ["+ 40", sp(PLUS), PLUS],
    ["", carriesRow(example, PLUS), "", "carries"],
    ["new", sp(example + PLUS), example + PLUS, "result"],
  ]);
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
  fillCards(); drawLatchPlain(); drawFlipFlopBox(); fillColumnAdd(); fillBitAdd(); fillFamiliar();
  drawHalfAdder(null, 1); drawFullAdder(); drawByteAdder(); fillArithmetic(); drawParity(); fillXor();
  pixelValues().then(fillPixels);
}
window.deck12 = { latch: drawLatch, half: drawHalfAdder, byte: drawByteAdder, parity: drawParity, pixelValues, bits, spaced, carriesRow, G, FN, PIXEL, PLUS };
