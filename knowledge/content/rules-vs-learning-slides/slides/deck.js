"use strict";

/* Drawings of the deck "Rules vs. Learning" (2026-12-08).
 *
 * Allowed font sizes: 20, 32, 48, 80, nothing else.
 * Lines first, then boxes, then labels. Slides with a build-up redraw the same
 * canvas in every step; what is not visible yet is left out, never moved.
 *
 * Numbers that are real: the orange-pixel shares (measured on the four images
 * in img/, see the footnote of the slide), the number of possible chess games
 * after n moves (OEIS A048987) and the template matches of the digit 3
 * (computed below). Invented: the evaluation scores of the chess tree and the
 * email counts of the spam filter; the slides say so.
 */

const d = window.draw;
const $ = (id) => document.getElementById(id);
const C = () => window.draw.colors();
const put = (id, svg) => { const e = $(id); if (e) e.innerHTML = svg; };

/* text width in Arial, measured in the browser; the code font is 0.6 × size */
function textWidth(text, size, mono) {
  if (mono) return text.length * size * 0.6;
  const ctx = textWidth.ctx || (textWidth.ctx = document.createElement("canvas").getContext("2d"));
  ctx.font = `${size}px ${C().font}`;
  return ctx.measureText(text).width;
}

/* ------------------------------------------------------------------ */
/* a model for solving problems                                        */
/* ------------------------------------------------------------------ */
// d.ipo spans x … x + 1460; x = 110 centres it on 1680 (box centre 110 + 830 = 940)
function figModel(step) {
  const c = C();
  const parts = [d.ipo(40, "input", step >= 1 ? "rules" : "computation", "output", { x: 110 })];
  if (step >= 1) parts.push(d.label(940, 0, "written down by a person", { size: 32, color: c.gray, anchor: "middle", centerY: 235 }));
  return d.svg(1680, 270, ...parts);
}
function showModel(slide, step) { put("fig-model", figModel(step || 0)); }

/* a simple rule: degrees Celsius to degrees Fahrenheit */
function figTemp() {
  const c = C();
  // box 500 wide: "f = c × 9 / 5 + 32" has 18 characters × 32 × 0.6 = 346 < 460.
  // d.ipo marks only the box as keep-case; °C and °F in input and output need it too
  return d.svg(1680, 270,
    d.ipo(40, "20 °C", "f = c × 9 / 5 + 32", "68 °F", { x: 110, monoBox: true, keepCase: true }),
    d.label(940, 0, "the same rule for every input: −40 °C gives −40 °F, 100 °C gives 212 °F",
      { size: 32, color: c.gray, anchor: "middle", centerY: 235, keepCase: true })).replace(/<text (?!class)/g, '<text class="keep-case" ');
}

/* ------------------------------------------------------------------ */
/* an algorithm: selection sort                                         */
/* ------------------------------------------------------------------ */
const SORT = [9, 5, 2, 1, 4, 7];
const SORT_CAPTIONS = [
  "the smallest number is 1, so it swaps places with the 9 at the front",
  "1 is in place; of the rest, the smallest is 2, it swaps with the 5",
  "of the rest, the smallest is 4, it swaps with the 5",
  "of the rest, the smallest is 5, it swaps with the 9",
  "of the rest, the smallest is 7, it swaps with the 9",
  "sorted after five passes, and the same rule works for any list",
];
function sortStates() {
  const a = SORT.slice(), out = [];
  for (let s = 0; s <= 5; s++) {
    let m = s;
    for (let i = s; i < a.length; i++) if (a[i] < a[m]) m = i;
    out.push({ arr: a.slice(), done: s === 5 ? a.length : s, min: s < 5 ? m : -1 });
    if (s < 5) [a[s], a[m]] = [a[m], a[s]];
  }
  return out;
}
function figSort(step) {
  const c = C();
  const st = sortStates()[Math.min(step, 5)];
  // six cells of 170 with gaps of 30: 6 × 170 + 5 × 30 = 1170, centred: x0 = 255
  const cw = 170, gap = 30, x0 = (1680 - 6 * cw - 5 * gap) / 2, y = 90;
  const parts = [d.label(840, 0, "find the smallest number, swap it to the front, repeat with the rest",
    { size: 32, color: c.white, anchor: "middle", centerY: 30 })];
  st.arr.forEach((v, i) => {
    const col = i < st.done ? c.green : i === st.min ? c.yellow : c.light;
    parts.push(d.box(x0 + i * (cw + gap), y, cw, cw, String(v), { border: col, color: col, size: 80, mono: true, width: i < st.done || i === st.min ? 4 : 2 }));
  });
  parts.push(d.label(840, 0, SORT_CAPTIONS[Math.min(step, 5)], { size: 32, color: c.light, anchor: "middle", centerY: 330 }));
  return d.svg(1680, 370, ...parts);
}
function showSort(slide, step) { put("fig-sort", figSort(step || 0)); }

/* ------------------------------------------------------------------ */
/* chess: easy rules, too many games                                    */
/* ------------------------------------------------------------------ */
function figChess() {
  const c = C();
  return d.svg(1680, 270,
    d.ipo(40, "a position", "next_move()", "e2 → e4", { x: 110, monoBox: true, monoOut: true }),
    d.label(940, 0, "the rules for a single move fit on one page", { size: 32, color: c.gray, anchor: "middle", centerY: 235 }));
}

// OEIS A048987: number of possible chess games at the end of the n-th move of either side
const GAMES = [1, 20, 400, 8902, 197281, 4865609, 119060324];
function figTree(step) {
  const c = C();
  const rows = Math.min(step + 2, 6);           // step 0 shows moves 0 … 2, every step one more
  const rowY = (i) => 40 + i * 100;
  const x0 = 200, x1 = 1150, cx = (x0 + x1) / 2;
  const lines = [], dots = [], labels = [];
  const pos1 = Array.from({ length: 20 }, (_, k) => x0 + 20 + k * (x1 - x0 - 40) / 19);
  dots.push(`<circle cx="${cx}" cy="${rowY(0)}" r="10" fill="${c.white}"/>`);
  pos1.forEach((x) => {
    lines.push(d.line(cx, rowY(0), x, rowY(1), { color: c.dark, width: 2 }));
    dots.push(`<circle cx="${x}" cy="${rowY(1)}" r="7" fill="${c.white}"/>`);
  });
  if (rows >= 2) {
    // every one of the 20 positions has 20 answers: 400 thin lines into a dense row
    const span = (x1 - x0 - 40) / 19;
    pos1.forEach((x) => {
      for (let k = 0; k < 20; k++) {
        const xe = x - span * 0.45 + k * span * 0.9 / 19;
        lines.push(`<line x1="${x}" y1="${rowY(1)}" x2="${xe.toFixed(1)}" y2="${rowY(2)}" stroke="${c.dark}" stroke-width="1"/>`);
        dots.push(`<circle cx="${xe.toFixed(1)}" cy="${rowY(2)}" r="2" fill="${c.white}"/>`);
      }
    });
  }
  // deeper moves: too many to draw, a solid band each
  for (let i = 3; i <= rows; i++) {
    dots.push(`<rect x="${x0}" y="${rowY(i) - 12}" width="${x1 - x0}" height="24" rx="4" fill="${c.light}" fill-opacity="${0.35 + 0.1 * (i - 3)}"/>`);
  }
  for (let i = 0; i <= rows; i++) {
    labels.push(d.label(0, 0, i === 0 ? "start" : `move ${i}`, { size: 32, color: c.gray, centerY: rowY(i) }));
    labels.push(d.label(1680, 0, GAMES[i].toLocaleString("en-US"), { size: 48, mono: true, anchor: "end", centerY: rowY(i), color: i === rows ? c.yellow : c.white }));
  }
  return d.svg(1680, 680, ...d.layers(lines, dots, labels));
}
function showTree(slide, step) { put("fig-tree", figTree(step || 0)); }

/* Deep Blue: search a few moves, then score the positions with rules
 * The scores are invented; the opponent is assumed to answer with its best reply. */
const LEAVES = [[0.5, -1.0, 0.8], [0.6, 0.4, 1.2], [2.0, -3.0, 0.1]];
const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
const BLUE_CAPTIONS = [
  "search only a few moves ahead, not to the end of the game",
  "rules written by grandmasters score every position where the search stops",
  "for each move, assume the opponent picks the reply that is worst for you",
  "play the move whose worst case is the best: here the one in the middle",
];
function figBlue(step) {
  const c = C();
  const root = [840, 50], kids = [340, 840, 1340], ky = 200, ly = 350;
  const best = 1;
  const lines = [], nodes = [], labels = [];
  kids.forEach((kx, i) => {
    const onPath = step >= 3 && i === best;
    lines.push(d.line(root[0], root[1], kx, ky, { color: onPath ? c.yellow : c.light, width: onPath ? 4 : 2 }));
    LEAVES[i].forEach((v, j) => {
      const lx = kx - 150 + j * 150;
      lines.push(d.line(kx, ky, lx, ly, { color: c.light, width: 2 }));
      nodes.push(`<circle cx="${lx}" cy="${ly}" r="14" fill="${c.bg}" stroke="${c.light}" stroke-width="3"/>`);
      // score box: "−3.0" has 4 characters × 32 × 0.6 = 77, box 120 wide
      if (step >= 1) nodes.push(d.box(lx - 60, ly + 40, 120, 64, fmt(v), { border: c.gray, size: 32, mono: true }));
    });
    nodes.push(`<circle cx="${kx}" cy="${ky}" r="18" fill="${c.bg}" stroke="${onPath ? c.yellow : c.white}" stroke-width="4"/>`);
    if (step >= 2) {
      const worst = Math.min(...LEAVES[i]);
      // on a box filled with the background, so that the line to the root passes behind the value;
      // "−3.0" has 4 × 48 × 0.6 = 115 characters' width, box 140
      labels.push(d.box(kx + 28, ky - 34, 140, 68, fmt(worst), { border: null, size: 48, mono: true, color: onPath ? c.yellow : c.white }));
    }
  });
  nodes.push(`<circle cx="${root[0]}" cy="${root[1]}" r="18" fill="${c.white}"/>`);
  // dashed line under the score boxes: here the search stops
  lines.push(d.line(40, 490, 1640, 490, { color: c.dark, width: 2, dashed: true }));
  labels.push(d.label(840, 0, BLUE_CAPTIONS[Math.min(step, 3)], { size: 32, color: c.light, anchor: "middle", centerY: 560, keepCase: true }));
  return d.svg(1680, 600, ...d.layers(lines, nodes, labels));
}
function showBlue(slide, step) { put("fig-blue", figBlue(step || 0)); }

/* ------------------------------------------------------------------ */
/* problems without rules                                               */
/* ------------------------------------------------------------------ */
function figSpam() {
  const c = C();
  return d.svg(1680, 270,
    d.ipo(40, "an email", "is_spam()", "yes or no", { x: 110, monoBox: true }),
    d.label(940, 0, "which rules would you write?", { size: 32, color: c.gray, anchor: "middle", centerY: 235 }));
}

/* four images, the measured share of orange pixels and the rule's answer (share > 0.3) */
const FRUIT = [
  { img: "orange", share: 0.976, truth: true },
  { img: "basketball", share: 0.844, truth: false },
  { img: "peeled", share: 0.058, truth: true },
  { img: "green", share: 0.0, truth: true },
];
function figOranges(step) {
  const c = C();
  const parts = [];
  FRUIT.forEach((f, i) => {
    const cx = 210 + i * 420;
    parts.push(`<image href="img/${f.img}.png" x="${cx - 150}" y="0" width="300" height="300"/>`);
    if (step >= 1) {
      parts.push(d.label(cx, 0, `${Math.round(f.share * 100)} % orange`, { size: 32, color: c.light, anchor: "middle", centerY: 345 }));
      const says = f.share > 0.3;
      // answer box: "no orange" with quotes has 11 characters × 32 × 0.6 = 211 < 340 − 40
      parts.push(d.verdict(cx - 170, 390, 340, 150, says ? '"orange"' : '"no orange"', step >= 2 ? says === f.truth : null, { mono: true, size: 32 }));
    }
  });
  return d.svg(1680, 545, ...parts);
}
function showOranges(slide, step) { put("fig-oranges", figOranges(step || 0)); }

/* the digit 3 against a template, pixel by pixel; match = shared pixels / pixels in either.
 * All three are a 3, so the rule is right only where it says "3". */
const THREE = [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."];
const FLAT = ["#####", "....#", "...#.", "..##.", "....#", "#...#", ".###."];
function grid(rows, dx) {
  const on = new Set();
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "#") on.add(`${x + 1 + dx},${y + 1}`); }));
  return on;
}
function match(a, b) {
  const both = [...a].filter((p) => b.has(p)).length;
  return both / new Set([...a, ...b]).size;
}
const DIGITS = [
  { title: "the template", cells: grid(THREE, 0) },
  { title: "shifted by one pixel", cells: grid(THREE, 1) },
  { title: "written differently", cells: grid(FLAT, 0) },
];
function figDigit(step) {
  const c = C();
  const tpl = DIGITS[0].cells, cs = 34, cols = 7, rows = 9;
  const parts = [];
  DIGITS.forEach((g, i) => {
    const cx = 280 + i * 560, x0 = cx - cols * cs / 2, y0 = 70;
    parts.push(d.label(cx, 0, g.title, { size: 32, color: c.gray, anchor: "middle", centerY: 30 }));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const on = g.cells.has(`${x},${y}`);
      parts.push(`<rect x="${x0 + x * cs + 1}" y="${y0 + y * cs + 1}" width="${cs - 2}" height="${cs - 2}" rx="3" fill="${on ? c.white : c.bg}" stroke="${c.dark}" stroke-width="1"/>`);
    }
    if (step >= 1) {
      const m = match(tpl, g.cells);
      parts.push(d.label(cx, 0, `${Math.round(m * 100)} % match`, { size: 32, color: c.light, anchor: "middle", centerY: 425 }));
      parts.push(d.verdict(cx - 150, 465, 300, 150, m >= 0.8 ? '"3"' : '"no 3"', step >= 2 ? m >= 0.8 : null, { mono: true, size: 32 }));
    }
  });
  parts.push(d.label(840, 0, "rule: if at least 80 % of the pixels match the template, it is a 3", { size: 32, color: c.white, anchor: "middle", centerY: 670 }));
  return d.svg(1680, 700, ...parts);
}
function showDigit(slide, step) { put("fig-digit", figDigit(step || 0)); }

/* ELIZA: the dialog from the book, translated */
const ELIZA = [
  ["you", "i am fighting with my brother."],
  ["eliza", "tell me more about your family."],
  ["you", "we argue about politics all the time."],
  ["eliza", "what does it mean to you that you argue about politics all the time?"],
];
function figEliza() {
  const c = C();
  const parts = [];
  ELIZA.forEach(([who, text], i) => {
    const y = i * 120, w = Math.ceil(textWidth(text, 32) + 80), h = 90;
    const x = who === "you" ? 1680 - w : 140;
    if (who === "eliza") parts.push(d.label(0, 0, "ELIZA", { size: 32, color: c.blue, centerY: y + h / 2, keepCase: true }));
    parts.push(d.box(x, y + 2, w, h, text, { border: who === "you" ? c.dark : c.blue, size: 32, color: who === "you" ? c.light : c.white, rx: 24 }));
  });
  return d.svg(1680, 480, ...parts);
}

/* ------------------------------------------------------------------ */
/* learning: turn the schema around                                     */
/* ------------------------------------------------------------------ */
const FLIP_CAPTIONS = [
  "",
  "for spam, nobody can write these rules down",
  "training data: many inputs, each with the right output",
  "the trained model takes the place of the rules",
];
function figFlip(step) {
  const c = C();
  const top = step >= 3 ? "trained model" : step >= 1 ? "?" : "rules written by a person";
  const wires = [], rows = [], labels = [];
  rows.push(d.ipo(40, "input", top, "output", { x: 110, color: step >= 3 ? c.yellow : undefined }));
  if (step >= 2) rows.push(d.ipo(360, "inputs and\noutputs", "learning algorithm", "trained\nmodel", { x: 110 }));
  if (step >= 3) {
    // from the trained model below up into the box above (x 690 … 1190): right angles only, the arrow ends at the box edge (y 170)
    wires.push(d.line(1490, 372, 1490, 300, { color: c.yellow, width: 3 }));
    wires.push(d.line(1490, 300, 1100, 300, { color: c.yellow, width: 3 }));
    wires.push(d.arrow(1100, 300, 1100, 176, { color: c.yellow, width: 3, head: 16 }));
  }
  if (FLIP_CAPTIONS[step]) // caption left of the yellow path: the longest one ≈ 55 × 32 × 0.5 = 880, centred at 560 it ends at 1000 < 1100
    labels.push(d.label(560, 0, FLIP_CAPTIONS[Math.min(step, 3)], { size: 32, color: c.gray, anchor: "middle", centerY: 255 }));
  return d.svg(1680, 510, ...wires, ...rows, ...labels);
}
function showFlip(slide, step) { put("fig-flip", figFlip(step || 0)); }

/* two phases: training and inference */
function figPhases(step) {
  const parts = [d.ipo(40, "emails with\nlabels", "learning algorithm", "trained\nmodel", { x: 70, level: "training" })];
  if (step >= 1) parts.push(d.ipo(260, "a new email", "trained model", "spam: 95 %", { x: 70, level: "inference" }));
  return d.svg(1680, 410, ...parts);
}
function showPhases(slide, step) { put("fig-phases", figPhases(step || 0)); }

/* ------------------------------------------------------------------ */
/* rules and learning together                                          */
/* ------------------------------------------------------------------ */
const HYBRIDS = [
  ["a navigation app", "traffic forecast", "route search", "your route"],
  ["a chatbot", "language model", "safety filter", "the answer you see"],
];
function figHybrid(step) {
  const c = C();
  const wires = [], boxes = [], labels = [];
  HYBRIDS.forEach(([title, learned, rules, out], i) => {
    if (i > step) return;
    const y = 60 + i * 300;
    labels.push(d.label(0, 0, title, { size: 32, color: c.white, centerY: y - 30 }));
    // boxes 480 wide: "traffic forecast" ≈ 16 × 32 × 0.52 = 266 < 440
    boxes.push(d.box(0, y, 480, 130, learned, { border: c.blue, size: 32, width: 3 }));
    boxes.push(d.box(640, y, 480, 130, rules, { border: c.light, size: 32, width: 3 }));
    wires.push(d.arrow(495, y + 65, 625, y + 65, { color: c.light, width: 3, head: 16 }));
    wires.push(d.arrow(1135, y + 65, 1265, y + 65, { color: c.light, width: 3, head: 16 }));
    labels.push(d.label(1285, 0, out, { size: 32, color: c.light, centerY: y + 65 }));
    labels.push(d.label(240, 0, "learned from data", { size: 32, color: c.blue, anchor: "middle", centerY: y + 170 }));
    labels.push(d.label(880, 0, "written rules", { size: 32, color: c.gray, anchor: "middle", centerY: y + 170 }));
  });
  return d.svg(1680, 580, ...wires, ...boxes, ...labels);
}
function showHybrid(slide, step) { put("fig-hybrid", figHybrid(step || 0)); }

/* AI ⊃ machine learning ⊃ deep learning, with one example each */
const NEST = [
  { name: "artificial intelligence", x: 4, y: 4, w: 1672, h: 592 },
  { name: "machine learning", x: 480, y: 84, w: 1176, h: 492 },
  { name: "deep learning", x: 960, y: 164, w: 676, h: 392 },
];
const EXAMPLES = [
  { x: 242, text: "chess program\nwith written rules" },
  { x: 720, text: "spam filter that\ncounts words" },
  { x: 1298, text: "chat model with\nbillions of numbers" },
];
function figNest(level, examples) {
  const c = C();
  const parts = [];
  NEST.forEach((n, i) => {
    if (i > level) return;
    // width 4: frames start at 4 so that half the stroke stays inside the viewBox
    parts.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="24" fill="${c.bg}" stroke="${i === level && !examples ? c.yellow : c.light}" stroke-width="3"/>`);
    parts.push(d.label(n.x + 36, 0, n.name, { size: 32, color: i === level && !examples ? c.yellow : c.light, centerY: n.y + 50 }));
  });
  EXAMPLES.forEach((e, i) => {
    if (examples === undefined || i >= examples) return;
    parts.push(d.label(e.x, 0, e.text, { size: 32, color: c.white, anchor: "middle", centerY: 380 }));
  });
  return d.svg(1680, 600, ...parts);
}
function showNest(slide, step) { put("fig-nest", figNest(step || 0)); }
function showNestExamples(slide, step) { put("fig-nest-examples", figNest(2, (step || 0) + 1)); }

/* ------------------------------------------------------------------ */
/* static drawings, written once                                        */
/* ------------------------------------------------------------------ */
// deck.js runs at the end of the body, before stagekit.js: the slides exist already
put("fig-temp", figTemp());
put("fig-chess", figChess());
put("fig-spam", figSpam());
put("fig-eliza", figEliza());
