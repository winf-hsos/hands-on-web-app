"use strict";

/* Drawings of the deck "Rules vs. Learning" (2026-12-08, revised the same day
 * after Nicolas' feedback).
 *
 * Allowed font sizes: 20, 32, 48, 80, nothing else.
 * Lines first, then boxes, then labels. Slides with a build-up either redraw
 * the same canvas in every step (data-on-step) or are animated (anim.js, drawn
 * once); what is not visible yet is left out, never moved.
 *
 * Numbers that are real: the orange-pixel shares (measured on the images in
 * img/, see the footnote of the slides), the number of possible chess games
 * after n moves (OEIS A048987) and the template matches of the digit 3
 * (computed below). Invented: the evaluation scores of the chess tree and the
 * email counts of the spam filter; the slides say so.
 */

const d = window.draw;
const $ = (id) => document.getElementById(id);
const C = () => window.draw.colors();
const put = (id, svg) => { const e = $(id); if (e) e.innerHTML = svg; };
// a named group for anim.js (the same markup as d.g, which only exists with anim.js loaded)
const grp = (name, ...parts) => `<g data-a="${name}">${parts.flat().join("")}</g>`;
// a group that travels to the next slide (magic move)
const morph = (key, ...parts) => `<g data-morph="${key}">${parts.flat().join("")}</g>`;
const keepCase = (svg) => svg.replace(/<text (?!class)/g, '<text class="keep-case" ');

/* text width in Arial, measured in the browser; the code font is 0.6 × size */
function textWidth(text, size, mono) {
  if (mono) return text.length * size * 0.6;
  const ctx = textWidth.ctx || (textWidth.ctx = document.createElement("canvas").getContext("2d"));
  ctx.font = `${size}px ${C().font}`;
  return ctx.measureText(text).width;
}

// Bootstrap Icons 1.11.3 (MIT, (c) The Bootstrap Authors), from tools/icon.py
const ICON = {
  rules: '<path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/><path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>',
  thermo: '<path d="M9.5 12.5a1.5 1.5 0 1 1-2-1.415V6.5a.5.5 0 0 1 1 0v4.585a1.5 1.5 0 0 1 1 1.415"/><path d="M5.5 2.5a2.5 2.5 0 0 1 5 0v7.55a3.5 3.5 0 1 1-5 0zM8 1a1.5 1.5 0 0 0-1.5 1.5v7.987l-.167.15a2.5 2.5 0 1 0 3.333 0l-.166-.15V2.5A1.5 1.5 0 0 0 8 1"/>',
  sunset: '<path d="M7.646 4.854a.5.5 0 0 0 .708 0l1.5-1.5a.5.5 0 0 0-.708-.708l-.646.647V1.5a.5.5 0 0 0-1 0v1.793l-.646-.647a.5.5 0 1 0-.708.708zm-5.303-.51a.5.5 0 0 1 .707 0l1.414 1.413a.5.5 0 0 1-.707.707L2.343 5.05a.5.5 0 0 1 0-.707zm11.314 0a.5.5 0 0 1 0 .706l-1.414 1.414a.5.5 0 1 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zM8 7a3 3 0 0 1 2.599 4.5H5.4A3 3 0 0 1 8 7m3.71 4.5a4 4 0 1 0-7.418 0H.499a.5.5 0 0 0 0 1h15a.5.5 0 0 0 0-1h-3.79zM0 10a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2A.5.5 0 0 1 0 10m13 0a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>',
  bulb: '<path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a2 2 0 0 0-.453-.618A5.98 5.98 0 0 1 2 6m6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1"/>',
  fire: '<path d="M8 16c3.314 0 6-2 6-5.5 0-1.5-.5-4-2.5-6 .25 1.5-1.25 2-1.25 2C11 4 9 .5 6 0c.357 2 .5 4-2 6-1.25 1-2 2.729-2 4.5C2 14 4.686 16 8 16m0-1c-1.657 0-3-1-3-2.75 0-.75.25-2 1.25-3C6.125 10 7 10.5 7 10.5c-.375-1.25.5-3.25 2-3.5-.179 1-.25 2 1 3 .625.5 1 1.364 1 2.25C11 14 9.657 15 8 15"/>',
  door: '<path d="M3 2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v13h1.5a.5.5 0 0 1 0 1h-13a.5.5 0 0 1 0-1H3zm1 13h8V2H4z"/><path d="M9 9a1 1 0 1 0 2 0 1 1 0 0 0-2 0"/>',
  mail: '<path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z"/>',
};

// Lucide 1.50.0 (ISC, (c) Lucide Contributors), line icons for the examples:
// one per use case, top right on every slide of that example and next to the
// input where the example is introduced
const CASE = {
  chess: '<path d="M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456"/><path d="m15 5 1.425-1.425"/><path d="m17 8 1.53-1.53"/><path d="M9.713 12.185 7 18"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sort: '<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><rect x="15" y="4" width="4" height="6" ry="2"/><path d="M17 20v-6h-2"/><path d="M15 20h4"/>',
  orange: '<path d="M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z"/><path d="M19.65 15.66A8 8 0 0 1 8.35 4.34"/><path d="m14 10-5.5 5.5"/><path d="M14 17.85V10H6.15"/>',
  digit: '<path d="M13 21h8"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  chat: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
};
/* a use-case icon in a drawing, `size` px square with its top left at x, y */
function caseIcon(x, y, size, name, color) {
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${CASE[name]}</g>`;
}
/* the icon left of the input of an IPO row at y (input centred at 310) */
const inputIcon = (c, y, input, name) => caseIcon(310 - textWidth(input, 32) / 2 - 84, y + 65 - 32, 64, name, c.light);

/* d.ipo with x = 10 spans 10 … 1470: input centred at 310, box 590 … 1090
 * (centre 840, the middle of the 1680 drawing), output centred at 1390. */
const IPO_X = 10;

/* ------------------------------------------------------------------ */
/* a schema for solving problems                                       */
/* ------------------------------------------------------------------ */
// The rules come from outside: a document icon appears above the box and moves
// into it, where it replaces "computation". Row at y 160 … 290 (centre 225).
const MODEL_Y = 160;
function modelParts(c, end) {
  const cy = MODEL_Y + 65;
  return {
    row: d.ipo(MODEL_Y, "input", "", "output", { x: IPO_X }),
    blackbox: d.label(840, 0, "computation", { size: 32, color: c.light, anchor: "middle", centerY: cy }),
    // icon 80 wide, centred on 840 above the box; at the end 60 wide, centred at 770, cy
    icon: end ? d.icon(740, cy - 30, 60, ICON.rules, { color: c.yellow }) : d.icon(800, 10, 80, ICON.rules, { color: c.yellow }),
    word: d.label(870, 0, "rules", { size: 32, color: c.white, anchor: "middle", centerY: cy }),
    by: d.label(840, 0, "written down by a person", { size: 32, color: c.gray, anchor: "middle", centerY: MODEL_Y + 185 }),
  };
}
// static, for the lesson: 0 the black box, 1 the rules in place
function figModel(step) {
  const c = C(), p = modelParts(c, true);
  return d.svg(1680, 380, p.row, ...(step >= 1 ? [p.icon, p.word, p.by] : [p.blackbox]));
}
function drawModel() {
  const el = $("fig-model");
  if (!el) return;
  const c = C(), p = modelParts(c, false);
  el.innerHTML = d.svg(1680, 380, p.row, grp("blackbox", p.blackbox), grp("rules-icon", p.icon),
    grp("rules-word", p.word), grp("rules-by", p.by));
  const a = d.anim("fig-model");
  // from centre (840, 50) to (770, 225), shrinking from 80 to 60
  a.step(a.show("rules-icon", { dur: 500 }), a.wait(300),
    a.par(a.move("rules-icon", -70, 175, { dur: 1100 }), a.scale("rules-icon", 0.75, { dur: 1100 }), a.hide("blackbox", { dur: 500 })),
    a.par(a.show("rules-word", { dur: 400 }), a.show("rules-by", { dur: 400 })));
}

/* a simple rule: degrees Celsius to degrees Fahrenheit, with a real fraction */
function figTemp() {
  const c = C();
  const y = 40, cy = y + 65;
  const parts = [d.ipo(y, "20 °C", "", "68 °F", { x: IPO_X, keepCase: true })];
  // a thermometer left of input and output (centred at 310 and 1390)
  parts.push(caseIcon(310 - textWidth("20 °C", 32) / 2 - 76, cy - 30, 60, "thermo", c.light));
  parts.push(caseIcon(1390 - textWidth("68 °F", 32) / 2 - 76, cy - 30, 60, "thermo", c.light));
  // f = 9/5 · c + 32 at 48, centred on the box: numerator and denominator ± 30 around the bar
  const left = "f =", right = "· c + 32", gap = 20, fw = textWidth("9", 48) + 20;
  let x = 840 - (textWidth(left, 48) + gap + fw + gap + textWidth(right, 48)) / 2;
  parts.push(d.label(x, 0, left, { size: 48, centerY: cy }));
  x += textWidth(left, 48) + gap;
  parts.push(d.label(x + fw / 2, 0, "9", { size: 48, anchor: "middle", centerY: cy - 32 }));
  parts.push(d.line(x, cy, x + fw, cy, { color: c.white, width: 3 }));
  parts.push(d.label(x + fw / 2, 0, "5", { size: 48, anchor: "middle", centerY: cy + 32 }));
  x += fw + gap;
  parts.push(d.label(x, 0, right, { size: 48, centerY: cy }));
  // d.ipo marks only the box as keep-case; °C and °F need it too
  return keepCase(d.svg(1680, 210, ...parts));
}

/* ------------------------------------------------------------------ */
/* a set of rules: selection sort                                      */
/* ------------------------------------------------------------------ */
const SORT = [9, 5, 2, 1, 4, 7];
// the problem: six large cells, centred (6 × 170 + 5 × 30 = 1170, x0 = 255)
function figSortProblem() {
  const c = C(), cw = 170, gap = 30, x0 = (1680 - 6 * cw - 5 * gap) / 2;
  return d.svg(1680, 300,
    d.label(840, 0, "put the numbers in order, from small to large", { size: 32, color: c.white, anchor: "middle", centerY: 30 }),
    ...SORT.map((v, i) => morph(`sort-${v}`, d.box(x0 + i * (cw + gap), 90, cw, cw, String(v), { border: c.light, color: c.light, size: 80, mono: true }))));
}
// the rules next to a smaller list: list 6 × 100 + 5 × 16 = 680, code 44 × 32 × 0.6 = 845, gap 120 → 1645, x0 = 17
const SORT_GEO = { cw: 100, gap: 16, x0: 17, y: 100 };
const SORT_CODE = [
  "for each position, from left to right:",
  "    find the smallest number from here on",
  "    swap it with the number at this position",
];
const SORT_CAPTIONS = [
  "",
  "the smallest number is 1, so it swaps places with the 9 at the front",
  "1 is in place; of the rest, the smallest is 2, it swaps with the 5",
  "of the rest, the smallest is 4, it swaps with the 5",
  "of the rest, the smallest is 5, it swaps with the 9",
  "of the rest, the smallest is 7, it swaps with the 9",
  "sorted after five passes, and the same rules sort any list",
];
function drawSort() {
  const el = $("fig-sort");
  if (!el) return;
  const c = C(), { cw, gap, x0, y } = SORT_GEO, codeX = x0 + 6 * cw + 5 * gap + 120;
  const cells = SORT.map((v, i) => morph(`sort-${v}`, grp(`cell-${v}`,
    d.box(x0 + i * (cw + gap), y, cw, cw, String(v), { border: c.light, color: c.light, size: 48, mono: true, width: 3 }))));
  const code = SORT_CODE.map((l, i) => d.label(codeX, 0, l.replace(/ /g, " "), { size: 32, mono: true, color: c.white, centerY: y + i * 50 }));
  const captions = SORT_CAPTIONS.map((t, i) => i ? grp(`cap-${i}`, d.label(840, 0, t, { size: 32, color: c.light, anchor: "middle", centerY: 310 })) : "");
  // the captions sit in one wrapper group: magic move fades in the wrapper,
  // so the captions anim.js still hides keep their opacity during the move
  el.innerHTML = d.svg(1680, 340,
    d.label(codeX, 0, "the rules: selection sort", { size: 32, color: c.gray, centerY: 30 }),
    ...cells, ...code, `<g>${captions.join("")}</g>`);
  // play the algorithm: mark the smallest of the rest, then swap with a little hop
  const a = d.anim("fig-sort"), arr = SORT.slice(), step = cw + gap;
  const mark = (v, col) => a.par(a.color(`cell-${v}`, col, { dur: 300 }), a.color(`cell-${v}`, col, { part: "text", dur: 300 }));
  let prevCap = 0;
  for (let s = 0; s <= 5; s++) {
    const items = [];
    if (s > 0) {
      // swap the marked number into place s − 1
      const p = s - 1;
      let m = p; for (let i = p; i < arr.length; i++) if (arr[i] < arr[m]) m = i;
      if (m !== p) {
        const a1 = `cell-${arr[p]}`, a2 = `cell-${arr[m]}`, dx = (m - p) * step;
        items.push(a.par(a.move(a1, 0, -70, { dur: 300 }), a.move(a2, 0, 70, { dur: 300 })),
          a.par(a.move(a1, dx, 0, { dur: 700 }), a.move(a2, -dx, 0, { dur: 700 })),
          a.par(a.move(a1, 0, 70, { dur: 300 }), a.move(a2, 0, -70, { dur: 300 })));
        [arr[p], arr[m]] = [arr[m], arr[p]];
      }
      items.push(mark(arr[p], "green"));
      if (s === 5) items.push(mark(arr[5], "green"));
    }
    if (s < 5) {
      let m = s; for (let i = s; i < arr.length; i++) if (arr[i] < arr[m]) m = i;
      items.push(mark(arr[m], "yellow"));
    }
    const cap = s + 1;
    items.push(prevCap ? a.swap(`cap-${prevCap}`, `cap-${cap}`, { dur: 400 }) : a.show(`cap-${cap}`, { dur: 400 }));
    prevCap = cap;
    a.step(...items);
  }
}

/* rules at home: if this happens, do that */
const HOME = [
  [ICON.sunset, "the sun sets", ICON.bulb, "outdoor lights on"],
  [ICON.thermo, "the room reaches 21 °C", ICON.fire, "heating off"],
  [ICON.door, "the front door opens at night", ICON.bulb, "hallway light on"],
];
function figHome(step) {
  const c = C();
  // widths: icon 64, gap 30, text; arrow 120 between the columns; centre the whole row
  const leftW = 64 + 30 + Math.max(...HOME.map((r) => textWidth(r[1], 32)));
  const rightW = 64 + 30 + Math.max(...HOME.map((r) => textWidth(r[3], 32)));
  const x0 = (1680 - (leftW + 200 + rightW)) / 2, x1 = x0 + leftW + 200;
  const parts = [d.label(x0, 0, "if", { size: 32, color: c.gray, centerY: 30 }), d.label(x1, 0, "then", { size: 32, color: c.gray, centerY: 30 })];
  HOME.forEach(([ia, ta, ib, tb], i) => {
    if (i > step) return;
    const cy = 130 + i * 130;
    parts.push(d.icon(x0, cy - 32, 64, ia, { color: c.light }), d.label(x0 + 94, 0, ta, { size: 32, centerY: cy, keepCase: true }));
    parts.push(d.arrow(x0 + leftW + 40, cy, x1 - 40, cy, { color: c.light, width: 3, head: 16 }));
    parts.push(d.icon(x1, cy - 32, 64, ib, { color: c.yellow }), d.label(x1 + 94, 0, tb, { size: 32, centerY: cy }));
  });
  return d.svg(1680, 440, ...parts);
}
function showHome(slide, step) { put("fig-home", figHome(step || 0)); }

/* ------------------------------------------------------------------ */
/* chess: the rules are easy, a good move is not                        */
/* ------------------------------------------------------------------ */
function figChess() {
  const c = C();
  return d.svg(1680, 270,
    d.ipo(40, "a position", "best_move()", "e2 → e4", { x: IPO_X, monoBox: true, monoOut: true }),
    inputIcon(c, 40, "a position", "chess"),
    d.label(840, 0, "the rules say which moves are allowed, not which one is good", { size: 32, color: c.gray, anchor: "middle", centerY: 235 }));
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
/* On the slide, every step adds one move: the lines of a move draw
 * themselves, the number on the right counts up to the number of games and
 * stays yellow until the next move. For move 2 the camera first goes close to
 * the first answers, where single lines can still be told apart, and back out
 * to all 400. */
function drawTree() {
  const el = $("fig-tree");
  if (!el) return;
  const c = C();
  const rowY = (i) => 40 + i * 100;
  const x0 = 200, x1 = 1150, cx = (x0 + x1) / 2;
  const pos1 = Array.from({ length: 20 }, (_, k) => x0 + 20 + k * (x1 - x0 - 40) / 19);
  const span = (x1 - x0 - 40) / 19;
  const l1 = [], d1 = [], l2 = [], d2 = [];
  pos1.forEach((x) => {
    l1.push(d.line(cx, rowY(0), x, rowY(1), { color: c.dark, width: 2 }));
    d1.push(`<circle cx="${x}" cy="${rowY(1)}" r="7" fill="${c.white}"/>`);
    for (let k = 0; k < 20; k++) {
      const xe = x - span * 0.45 + k * span * 0.9 / 19;
      l2.push(`<line x1="${x}" y1="${rowY(1)}" x2="${xe.toFixed(1)}" y2="${rowY(2)}" stroke="${c.dark}" stroke-width="1"/>`);
      d2.push(`<circle cx="${xe.toFixed(1)}" cy="${rowY(2)}" r="2" fill="${c.white}"/>`);
    }
  });
  const bands = [], labels = [], nums = [];
  for (let i = 3; i <= 6; i++) {
    bands.push(grp(`b${i}`, `<rect x="${x0}" y="${rowY(i) - 12}" width="${x1 - x0}" height="24" rx="4" fill="${c.light}" fill-opacity="${0.35 + 0.1 * (i - 3)}"/>`));
  }
  for (let i = 0; i <= 6; i++) {
    labels.push(grp(`lab${i}`, d.label(0, 0, i === 0 ? "start" : `move ${i}`, { size: 32, color: c.gray, centerY: rowY(i) })));
    nums.push(grp(`n${i}`, d.label(1680, 0, i === 0 ? "1" : "0", { size: 48, mono: true, anchor: "end", centerY: rowY(i), color: c.white })));
  }
  el.innerHTML = d.svg(1680, 680, grp("l1", l1), grp("l2", l2), ...bands,
    `<circle cx="${cx}" cy="${rowY(0)}" r="10" fill="${c.white}"/>`, grp("d1", d1), grp("d2", d2), ...labels, ...nums);
  const a = d.anim("fig-tree");
  for (let i = 1; i <= 6; i++) {
    const text = el.querySelector(`[data-a="n${i}"] text`);
    a.painter(`v${i}`, (v) => { text.textContent = Math.round(v).toLocaleString("en-US"); });
  }
  const count = (i) => a.par(a.show(`lab${i}`, { dur: 400 }), a.show(`n${i}`, { dur: 300 }),
    a.value(`v${i}`, GAMES[i], { dur: 1400, ease: "out" }), a.color(`n${i}`, "yellow", { part: "text", dur: 400 }),
    ...(i > 1 ? [a.color(`n${i - 1}`, "white", { part: "text", dur: 400 })] : []));
  a.step(a.draw("l1", { dur: 900 }), a.show("d1", { dur: 300 }), count(1));
  a.step(a.camera([150, 70, 560, 227], { dur: 1200 }), a.par(a.draw("l2", { dur: 1600 }), a.show("d2", { dur: 1600 })),
    a.wait(300), a.camera([0, 0, 1680, 680], { dur: 1200 }), count(2));
  for (let i = 3; i <= 6; i++) a.step(a.show(`b${i}`, { dur: 500 }), count(i));
}

/* Deep Blue: search a few moves, then score the positions with rules
 * The scores are invented; the opponent is assumed to answer with its best reply.
 * Colours rate a score for us: green good (1 and more), yellow even (0 to 1), red bad. */
const LEAVES = [[0.5, -1.0, 0.8], [0.6, 0.4, 1.2], [2.0, -3.0, 0.1]];
const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
const rate = (c, v) => (v >= 1 ? c.green : v >= 0 ? c.yellow : c.red);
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
    lines.push(d.line(root[0], root[1], kx, ky, { color: onPath ? c.blue : c.light, width: onPath ? 6 : 2 }));
    LEAVES[i].forEach((v, j) => {
      const lx = kx - 150 + j * 150;
      lines.push(d.line(kx, ky, lx, ly, { color: c.light, width: 2 }));
      nodes.push(`<circle cx="${lx}" cy="${ly}" r="14" fill="${c.bg}" stroke="${c.light}" stroke-width="3"/>`);
      // score box: "−3.0" has 4 characters × 32 × 0.6 = 77, box 120 wide
      if (step >= 1) nodes.push(d.box(lx - 60, ly + 40, 120, 64, fmt(v), { border: rate(c, v), color: rate(c, v), size: 32, mono: true, width: 3 }));
    });
    nodes.push(`<circle cx="${kx}" cy="${ky}" r="18" fill="${c.bg}" stroke="${onPath ? c.blue : c.white}" stroke-width="4"/>`);
    if (step >= 2) {
      // the worst case beside the move, on the side away from the line to the root:
      // left of the first move, right of the other two, above the lines to the leaves
      const worst = Math.min(...LEAVES[i]);
      labels.push(d.label(i === 0 ? kx - 36 : kx + 36, 0, fmt(worst),
        { size: 48, mono: true, anchor: i === 0 ? "end" : "start", centerY: ky - 40, color: rate(c, worst) }));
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
    d.ipo(40, "an email", "is_spam()", "yes or no", { x: IPO_X, monoBox: true }),
    inputIcon(c, 40, "an email", "mail"),
    d.label(840, 0, "which rules would you write?", { size: 32, color: c.gray, anchor: "middle", centerY: 235 }));
}

/* three rules and the email that breaks each: the email flies in, the rule
 * appears next to it, and with the next rule the email drops onto a pile.
 * The part that triggers the rule is marked in yellow. */
const MAILS = [
  { rule: '"free" in the text → spam', from: "your bank", subject: "free transfers from today on", body: "all transfers are now free of charge.", mark: ["subject", "free"] },
  { rule: 'three "!" or more → spam', from: "a friend", subject: "you passed!!! congrats!!!", body: "let's celebrate tonight!", mark: ["subject", "!!!"] },
  { rule: "unknown sender → spam", from: "new.colleague@yourcompany.com", subject: "hello from your new colleague", body: "i start in your team on monday.", mark: ["from", "new.colleague@yourcompany.com"] },
];
// card 720 × 250 at x 920, y 70 (centre 1280, 195); the pile below it around y 490
const CARD = { x: 920, y: 70, w: 720, h: 250 };
const PILE = [[-110, 300, -7], [10, 290, 5], [110, 305, -3]];
function mailCard(c, m) {
  const { x, y, w, h } = CARD;
  const rows = { from: { x: x + 92, cy: y + 52, color: c.gray }, subject: { x: x + 36, cy: y + 130, color: c.white }, body: { x: x + 36, cy: y + 195, color: c.light } };
  const parts = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${c.bg}" stroke="${c.light}" stroke-width="3"/>`,
    d.icon(x + 36, y + 32, 40, ICON.mail, { color: c.gray })];
  // marks first, so that the text lies on them: every occurrence of the trigger
  const [field, word] = m.mark, r = rows[field], text = m[field];
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + word.length))
    parts.push(d.highlight(r.x + textWidth(text.slice(0, i), 32), textWidth(word, 32), r.cy, 32, { color: c.yellow }));
  for (const k of ["from", "subject", "body"]) parts.push(d.label(rows[k].x, 0, m[k], { size: 32, color: rows[k].color, centerY: rows[k].cy }));
  return parts.join("");
}
function drawMails() {
  const el = $("fig-mails");
  if (!el) return;
  const c = C();
  const rules = MAILS.map((m, i) => grp(`rule-${i}`, d.label(0, 0, m.rule, { size: 32, mono: true, color: c.white, centerY: 140 + i * 110 })));
  el.innerHTML = d.svg(1680, 620,
    d.label(0, 0, "rule", { size: 32, color: c.gray, centerY: 40 }),
    ...rules, ...MAILS.map((m, i) => grp(`mail-${i}`, mailCard(c, m))));
  const a = d.anim("fig-mails"), cx = CARD.x + CARD.w / 2, cy = CARD.y + CARD.h / 2;
  MAILS.forEach((m, i) => a.set(`mail-${i}`, { x: 900, opacity: 0 }));
  MAILS.forEach((m, i) => {
    const items = [];
    if (i > 0) {
      const [dx, dy, rot] = PILE[i - 1];
      items.push(a.par(a.move(`mail-${i - 1}`, dx, dy, { dur: 900 }), a.scale(`mail-${i - 1}`, 0.4, { dur: 900 }), a.rotate(`mail-${i - 1}`, rot, { dur: 900 }),
        a.color(`rule-${i - 1}`, "gray", { part: "text", dur: 600 })));
    }
    items.push(a.par(a.show(`rule-${i}`, { dur: 500 }), a.show(`mail-${i}`, { dur: 500 }), a.move(`mail-${i}`, -900, 0, { dur: 900, ease: "out" })));
    a.step(...items);
  });
  return [cx, cy];
}

/* the oranges: images with the measured share of orange pixels and the rule's answer (share > 0.3) */
const FRUIT = {
  orange: { img: "orange", share: 0.961, truth: true },
  peeled: { img: "peeled", share: 0.069, truth: true },
  green: { img: "green", share: 0.0, truth: true },
  bowl: { img: "bowl", share: 0.104, truth: true },
  bw: { img: "bw", share: 0.0, truth: true },
  basketball: { img: "basketball", share: 0.826, truth: false },
  pumpkin: { img: "pumpkin", share: 0.911, truth: false },
  cone: { img: "cone", share: 0.583, truth: false },
};
function figOranges(names, step) {
  const c = C();
  const parts = [];
  names.forEach((n, i) => {
    const f = FRUIT[n], cx = 840 + (i - (names.length - 1) / 2) * 420;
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
const ORANGE_MISSES = ["peeled", "green", "bowl", "bw"];
const ORANGE_FALSE = ["basketball", "pumpkin", "cone"];
// the question and the rule: the first orange alone, large
// the orange glides from here onto the next slide, where the rule stands beside it
/* The orange glides right onto the next slide (magic move). An invisible
 * rect twice its width on its left, in both groups, makes the moving group
 * wide enough that stagekit does not lift it over its neighbours in an arc:
 * the move stays straight. */
function figOrangeBig() { return d.svg(1680, 520, morph("orange", '<rect x="-460" y="0" width="1040" height="520" fill="none"/><image href="img/orange.png" x="580" y="0" width="520" height="520"/>')); }
function showOrangeMisses(slide, step) { put("fig-orange-misses", figOranges(ORANGE_MISSES, step || 0)); }
function showOrangeFalse(slide, step) { put("fig-orange-false", figOranges(ORANGE_FALSE, step || 0)); }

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
// The template is yellow; from step 1 it lies faintly behind the other two, so
// a white pixel with a yellow rim matches, a faint yellow cell is a template
// pixel the digit misses, and a white pixel without rim lies outside it.
function figDigit(step) {
  const c = C();
  const tpl = DIGITS[0].cells, cs = 34, cols = 7, rows = 9, inset = 5;
  const parts = [];
  // step 0 the template, 1 and 2 bring the other two digits, 3 the overlay,
  // match and answer, 4 the verdict
  DIGITS.forEach((g, i) => {
    if (i > step) return;
    const cx = 280 + i * 560, x0 = cx - cols * cs / 2, y0 = 70;
    parts.push(d.label(cx, 0, g.title, { size: 32, color: c.gray, anchor: "middle", centerY: 30 }));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const key = `${x},${y}`, on = g.cells.has(key);
      const rx = x0 + x * cs + 1, ry = y0 + y * cs + 1;
      parts.push(`<rect x="${rx}" y="${ry}" width="${cs - 2}" height="${cs - 2}" rx="3" fill="${c.bg}" stroke="${c.dark}" stroke-width="1"/>`);
      if (i > 0 && step >= 3 && tpl.has(key)) parts.push(`<rect x="${rx}" y="${ry}" width="${cs - 2}" height="${cs - 2}" rx="3" fill="${c.yellow}" fill-opacity="0.4"/>`);
      if (on) parts.push(`<rect x="${rx + inset}" y="${ry + inset}" width="${cs - 2 - 2 * inset}" height="${cs - 2 - 2 * inset}" rx="2" fill="${i === 0 ? c.yellow : c.white}"/>`);
    }
    if (step >= 3) {
      const m = match(tpl, g.cells);
      parts.push(d.label(cx, 0, `${Math.round(m * 100)} % match`, { size: 32, color: c.light, anchor: "middle", centerY: 425 }));
      parts.push(d.verdict(cx - 150, 465, 300, 150, m >= 0.8 ? '"3"' : '"no 3"', step >= 4 ? m >= 0.8 : null, { mono: true, size: 32 }));
    }
  });
  parts.push(d.label(840, 0, "rule: if at least 80 % of the pixels match the template, it is a 3", { size: 32, color: c.white, anchor: "middle", centerY: 670 }));
  return d.svg(1680, 700, ...parts);
}
function showDigit(slide, step) { put("fig-digit", figDigit(step || 0)); }

/* reading a digit as input, processing, output: nine digits from the MNIST
 * test set (img/mnist-mixed.png, 3 × 3 tiles of 112 px with 12 px gaps) in,
 * one of ten classes out */
function figDigitProblem() {
  const c = C(), y = 80, cy = y + 65, side = 270, x = 175, top = cy - side / 2;
  const tile = side * 112 / 360, step = side * 124 / 360;
  const parts = [d.ipo(y, "", "which_digit()", "", { x: IPO_X, monoBox: true }),
    `<image href="img/mnist-mixed.png" x="${x}" y="${top}" width="${side}" height="${side}" style="image-rendering: pixelated"/>`];
  for (let k = 0; k < 9; k++) parts.push(`<rect x="${x + (k % 3) * step}" y="${top + Math.floor(k / 3) * step}" width="${tile}" height="${tile}" rx="3" fill="none" stroke="${c.dark}" stroke-width="1"/>`);
  const cw = 70, gap = 12, ox = 1260, oy = cy - cw - gap / 2;
  for (let k = 0; k < 10; k++) parts.push(d.box(ox + (k % 5) * (cw + gap), oy + Math.floor(k / 5) * (cw + gap), cw, cw, String(k), { mono: true, size: 48, border: c.light, color: c.white, width: 2, rx: 8 }));
  parts.push(d.label(310, 0, "images of 28 × 28 pixels", { size: 32, color: c.gray, anchor: "middle", centerY: cy + side / 2 + 50 }));
  parts.push(d.label(ox + (5 * cw + 4 * gap) / 2, 0, "ten classes", { size: 32, color: c.gray, anchor: "middle", centerY: cy + side / 2 + 50 }));
  return d.svg(1680, cy + side / 2 + 80, ...parts);
}

/* thirty 3s from the MNIST test set, white on black (img/mnist-threes.png, 1580 × 460) */
function figMnist() {
  return d.svg(1680, 460, '<image href="img/mnist-threes.png" x="50" y="0" width="1580" height="460" style="image-rendering: pixelated"/>');
}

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
  rows.push(d.ipo(40, "input", top, "output", { x: IPO_X, color: step >= 3 ? c.yellow : undefined }));
  if (step >= 2) rows.push(d.ipo(360, "inputs and\noutputs", "learning algorithm", "trained\nmodel", { x: IPO_X }));
  if (step >= 3) {
    // from the trained model below (centre 1390) up into the box above (590 … 1090): right angles only,
    // the arrow ends at the box edge (y 170)
    wires.push(d.line(1390, 372, 1390, 300, { color: c.yellow, width: 3 }));
    wires.push(d.line(1390, 300, 1000, 300, { color: c.yellow, width: 3 }));
    wires.push(d.arrow(1000, 300, 1000, 176, { color: c.yellow, width: 3, head: 16 }));
  }
  if (FLIP_CAPTIONS[step]) // caption left of the yellow path: the longest ≈ 55 × 32 × 0.5 = 880, centred at 470 it ends at 910 < 1000
    labels.push(d.label(470, 0, FLIP_CAPTIONS[Math.min(step, 3)], { size: 32, color: c.gray, anchor: "middle", centerY: 255 }));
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
  ["an AI agent", "language model", "tools and skills", "the task done"],
];
function figHybrid(step) {
  const c = C();
  const wires = [], boxes = [], labels = [];
  // "learned from data" and "written rules" once, as heads of the two columns
  labels.push(d.label(240, 0, "learned from data", { size: 32, color: c.blue, anchor: "middle", centerY: 20 }));
  labels.push(d.label(880, 0, "written rules", { size: 32, color: c.gray, anchor: "middle", centerY: 20 }));
  HYBRIDS.forEach(([title, learned, rules, out], i) => {
    if (i > step) return;
    const y = 130 + i * 210;
    labels.push(d.label(0, 0, title, { size: 32, color: c.white, centerY: y - 30, keepCase: true }));
    // boxes 480 wide: "traffic forecast" ≈ 16 × 32 × 0.52 = 266 < 440
    boxes.push(d.box(0, y, 480, 130, learned, { border: c.blue, size: 32, width: 3 }));
    boxes.push(d.box(640, y, 480, 130, rules, { border: c.light, size: 32, width: 3 }));
    wires.push(d.arrow(495, y + 65, 625, y + 65, { color: c.light, width: 3, head: 16 }));
    wires.push(d.arrow(1135, y + 65, 1265, y + 65, { color: c.light, width: 3, head: 16 }));
    labels.push(d.label(1285, 0, out, { size: 32, color: c.light, centerY: y + 65 }));
  });
  return d.svg(1680, 680, ...wires, ...boxes, ...labels);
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
/* static and animated drawings, written once                           */
/* ------------------------------------------------------------------ */
// deck.js runs at the end of the body, after anim.js and before stagekit.js: the slides exist already
put("fig-temp", figTemp());
put("fig-sort-problem", figSortProblem());
put("fig-orange-one", figOrangeBig());
put("fig-chess", figChess());
put("fig-spam", figSpam());
put("fig-mnist", figMnist());
put("fig-digit-problem", figDigitProblem());
put("fig-eliza", figEliza());
if (window.draw.anim) { drawModel(); drawSort(); drawMails(); drawTree(); }

// the icon of the example top right, on every slide with data-case="…"
document.querySelectorAll(".slide[data-case]").forEach((s) => {
  if (s.querySelector(".case-icon")) return;
  const icon = document.createElement("div");
  icon.className = "case-icon";
  icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${CASE[s.dataset.case]}</svg>`;
  s.appendChild(icon);
});
