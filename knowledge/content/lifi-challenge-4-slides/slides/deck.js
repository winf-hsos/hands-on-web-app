/* Drawings for the deck "challenge 4: the packet".
 * Rules: drawing area 1680 x 700 (with a punchline 1680 x 620), only the four
 * sizes of the theme (20, 32, 48, 80), labels in 32, values in 48, punchlines
 * as <div class="punch"> on the slide, never in a drawing. Wires before boxes
 * (d.layers), every frame inset by at least half its stroke. */
"use strict";

const d = window.draw;
const $ = (id) => document.getElementById(id);
const W = 1680;

function put(id, svg) {
  if ($(id)) $(id).innerHTML = svg;
  return svg;
}

/* A box with centred text, the same everywhere. It is filled with the slide
 * background so that it covers the wire leading into it. */
function card(x, y, w, h, text, o = {}) {
  const c = d.colors();
  return d.box(x, y, w, h, text, { size: 32, rounded: true, rx: 10, width: 3, fill: c.bg, ...o });
}

/* --- the stairs: challenge 4 is the last step ------------------------------- */
// five steps of 260 with gaps of 60: 5 * 260 + 4 * 60 = 1540, x0 = (1680 - 1540) / 2 = 70
window.drawStairs = function () {
  const c = d.colors();
  const parts = [];
  const steps = [
    { t: "light\non/off", n: "challenge 0" },
    { t: "multiple\ncolors", n: "challenge 1" },
    { t: "a letter", n: "challenge 2" },
    { t: "a word", n: "challenge 3" },
    { t: "a whole\nfile", n: "challenge 4" },
  ];
  const boxW = 260, gap = 60, x0 = 70, base = 600;
  steps.forEach((s, i) => {
    const x = x0 + i * (boxW + gap), h = 130 + i * 80, y = base - h;
    const here = i === steps.length - 1;
    parts.push(card(x, y, boxW, h, s.t, {
      border: here ? c.blue : c.dark, color: here ? c.bg : c.gray, fill: here ? c.blue : c.bg,
    }));
    parts.push(d.label(x + boxW / 2, base + 46, s.n, { size: 32, color: here ? c.blue : c.gray, anchor: "middle" }));
  });
  // the top step begins at y = 600 - 450 = 150, the label sits 40 above it
  const lastX = x0 + 4 * (boxW + gap) + boxW / 2;
  parts.push(d.label(lastX, 110, "you are here", { size: 32, color: c.blue, anchor: "middle" }));
  return put("fig-stairs", d.svg(W, base + 80, ...parts));
};

/* --- three files ------------------------------------------------------------ */
// three cards of 440 with gaps of 180: 3 * 440 + 2 * 180 = 1680 - 2 * 2 (inset 2)
window.drawFiles = function () {
  const c = d.colors();
  const parts = [];
  const files = [
    { name: "text", size: "about 300 bytes", what: "a message to the class", need: "required" },
    { name: "picture", size: "151 bytes", what: "16 × 16 pixels as PNG", need: "required" },
    { name: "sound", size: "2,044 bytes", what: "a short bell as WAV", need: "the extra" },
  ];
  const boxW = 440, gap = (W - 4 - 3 * boxW) / 2;
  files.forEach((f, i) => {
    const x = 2 + i * (boxW + gap), cx = x + boxW / 2;
    const extra = f.need === "the extra";
    parts.push(card(x, 40, boxW, 160, f.name, { size: 48, border: extra ? c.gray : c.white, color: extra ? c.gray : c.white }));
    parts.push(d.label(cx, 290, f.size, { size: 48, color: extra ? c.gray : c.white, anchor: "middle" }));
    // "a message to the class": 22 chars * 32 * 0.6 = 422 < 440
    parts.push(d.label(cx, 370, f.what, { size: 32, color: c.gray, anchor: "middle", keepCase: i > 0 }));
    parts.push(d.label(cx, 460, f.need, { size: 32, color: extra ? c.gray : c.white, anchor: "middle" }));
  });
  return put("fig-files", d.svg(W, 500, ...parts));
};

/* --- bits into colors -------------------------------------------------------- */
/* The letter H is the byte 72, the bits 0100 1000. With four colors a color
 * carries two bits: 01 00 10 00. The squares show real LED colors, so every
 * label next to them is white (rule in design-rules.md). */
const PAIRS = ["01", "00", "10", "00"];
const TABLE = [["00", "blue"], ["01", "green"], ["10", "red"], ["11", "white"]];

window.drawBits = function (slide, step) {
  const c = d.colors();
  const real = { blue: c.blue, green: c.green, red: c.red, white: c.white };
  const parts = [];
  // bits: 8 cells of 64, pairs 128 wide with gaps of 56 -> 4 * 128 + 3 * 56 = 680
  const cell = 64, pairGap = step >= 1 ? 56 : 24, x0 = 220, bitsY = 120;
  parts.push(d.label(80, 0, "H", { size: 80, color: c.white, mono: true, keepCase: true, centerY: bitsY }));
  PAIRS.forEach((pair, p) => {
    const px = x0 + p * (2 * cell + pairGap);
    [...pair].forEach((bit, b) => {
      parts.push(d.label(px + b * cell + cell / 2, 0, bit, { size: 48, color: c.white, mono: true, anchor: "middle", centerY: bitsY }));
    });
    if (step >= 1) {
      // a bracket under every pair
      parts.push(d.line(px + 6, bitsY + 50, px + 2 * cell - 6, bitsY + 50, { color: c.light, width: 2 }));
      parts.push(d.arrow(px + cell, bitsY + 60, px + cell, 300, { color: c.light, width: 2 }));
    }
    if (step >= 2) {
      const name = TABLE.find(([bits]) => bits === pair)[1];
      parts.push(`<rect x="${px + 4}" y="310" width="${2 * cell - 8}" height="${2 * cell - 8}" rx="10" fill="${real[name]}"/>`);
      parts.push(d.label(px + cell, 0, name, { size: 32, color: c.white, anchor: "middle", centerY: 490 }));
    }
  });
  if (step >= 1) {
    // the table: BITS_TO_COLOR, from x 1160, rows of 100
    parts.push(d.label(1160, 0, "BITS_TO_COLOR", { size: 32, color: c.gray, mono: true, keepCase: true, centerY: 30 }));
    TABLE.forEach(([bits, name], i) => {
      const cy = 120 + i * 100;
      parts.push(d.label(1160, 0, `"${bits}"`, { size: 48, color: c.white, mono: true, centerY: cy }));
      parts.push(`<rect x="1340" y="${cy - 32}" width="64" height="64" rx="8" fill="${real[name]}"/>`);
      parts.push(d.label(1440, 0, name, { size: 32, color: c.white, centerY: cy }));
    });
    // "your table, your choice": 22 * 32 * 0.6 = 422, from 1160 to 1582 < 1680
    parts.push(d.label(1160, 0, "your table, your choice", { size: 32, color: c.gray, centerY: 500 }));
  }
  return put("fig-bits", d.svg(W, 540, ...parts));
};

/* --- the frame ---------------------------------------------------------------- */
// three segments: 360 + 440 + 836 = 1636 plus two gaps of 20 = 1676, x0 = 2
window.drawFrame = function (slide, step) {
  const c = d.colors();
  const parts = [];
  const segs = [
    { w: 360, name: "start marker", note: "your preamble\nfrom challenge 3" },
    { w: 440, name: "length", note: "0000 0000 1001 0111", note2: "is 151 bytes" },
    { w: 836, name: "the bytes of the file", note: "151 × 8 = 1,208 bits" },
  ];
  let x = 2;
  segs.forEach((s, i) => {
    const shown = step >= i;
    const now = step === i;
    const border = now ? c.yellow : shown ? c.white : c.dark;
    parts.push(card(x, 60, s.w, 160, shown ? s.name : "", { size: 48, border, color: now ? c.yellow : c.white, dashed: !shown }));
    if (shown) {
      // "0000 0000 1001 0111": 19 * 32 * 0.6 = 365 < 440
      if (s.note2) {
        // the bits in code font, the reading below them in the text font,
        // at the same two line centres as "your preamble / from challenge 3"
        parts.push(d.label(x + s.w / 2, 0, s.note, { size: 32, color: c.gray, anchor: "middle", mono: true, centerY: 299 }));
        parts.push(d.label(x + s.w / 2, 0, s.note2, { size: 32, color: c.gray, anchor: "middle", centerY: 341 }));
      } else {
        parts.push(d.label(x + s.w / 2, 0, s.note, { size: 32, color: c.gray, anchor: "middle", centerY: 320, lineHeight: 1.3 }));
      }
    }
    x += s.w + 20;
  });
  // the width of each segment says nothing about its length on the light
  return put("fig-frame", d.svg(W, 420, ...parts));
};

/* --- the two layers ------------------------------------------------------------- */
/* Three rows, built from the bottom: what you have, what turns bits into
 * colors, what puts the frame around the file. The names in the boxes stand
 * left-aligned. Longest line "receive_symbol()" 16 * 32 * 0.6 = 307, box 480. */
window.drawLayers = function (slide, step) {
  const c = d.colors();
  const wires = [], boxes = [], labels = [];
  const rows = [
    { names: ["send_file(data)", "receive_file()"], text: "the frame: start marker, length, bytes", tag: "new, yours to write" },
    { names: ["send_bits(bits)", "receive_bits(count)"], text: "bits into colors and back", tag: "new, yours to write" },
    { names: ["send_symbol(name)", "receive_symbol()"], text: "one color on the light", tag: "from challenge 3" },
  ];
  const boxX = 2, boxW = 480, boxH = 140, gap = 70;
  rows.forEach((r, i) => {
    const level = rows.length - 1 - i;        // 0 is the bottom row
    if (step < level) return;
    const y = 10 + i * (boxH + gap), cy = y + boxH / 2;
    const fresh = level > 0;
    if (i < rows.length - 1 && step >= level) {
      wires.push(d.arrow(boxX + boxW / 2, y + boxH, boxX + boxW / 2, y + boxH + gap, { color: c.dark, width: 2 }));
    }
    boxes.push(card(boxX, y, boxW, boxH, "", { border: fresh ? c.white : c.gray }));
    // two lines of 32 in 140: centres at cy - 22 and cy + 22, text from cy - 38 to cy + 38, 32 above and below
    r.names.forEach((n, k) => {
      labels.push(d.label(boxX + 40, 0, n, { size: 32, color: fresh ? c.white : c.gray, mono: true, keepCase: true, centerY: cy - 22 + k * 44 }));
    });
    labels.push(d.label(boxX + boxW + 60, 0, r.text, { size: 48, color: fresh ? c.white : c.gray, centerY: cy - 22 }));
    labels.push(d.label(boxX + boxW + 60, 0, r.tag, { size: 32, color: c.gray, centerY: cy + 30 }));
  });
  return put("fig-layers", d.svg(W, 640, ...d.layers(wires, boxes, labels)));
};

/* --- one run --------------------------------------------------------------------- */
// five boxes of 280 with gaps of 69: 5 * 280 + 4 * 69 = 1676, x0 = 2
window.drawRun = function (slide, step) {
  const c = d.colors();
  const wires = [], boxes = [], labels = [];
  // each box has two lines; the one that names code or a folder is set in code font
  const items = [
    [["receive_file", true], ["listens", false]],
    [["a secret", false], ["pause", false]],
    [["send_file", true], ["sends", false]],
    [["saved in", false], ["received/", true]],
    [["fingerprints", false], ["compared", false]],
  ];
  const boxW = 280, gap = 69, y = 120, h = 180;
  items.forEach((lines, i) => {
    if (step < i) return;
    const x = 2 + i * (boxW + gap);
    const now = step === i;
    if (i > 0) wires.push(d.arrow(x - gap, y + h / 2, x, y + h / 2, { color: c.dark, width: 2 }));
    boxes.push(card(x, y, boxW, h, "", { border: now ? c.yellow : c.white }));
    // "fingerprints": 12 * 32 * 0.6 = 230 < 280 - 40; line centres 22 above and below the middle
    lines.forEach(([t, mono], k) => {
      labels.push(d.label(x + boxW / 2, 0, t, { size: 32, color: now ? c.yellow : c.white, anchor: "middle", mono, keepCase: mono, centerY: y + h / 2 - 22 + k * 44 }));
    });
  });
  const notes = ["", "3 to 15 seconds", "", "file-1.txt", "SHA-256"];
  notes.forEach((n, i) => {
    if (!n || step < i) return;
    const x = 2 + i * (boxW + gap);
    labels.push(d.label(x + boxW / 2, 0, n, { size: 32, color: c.gray, anchor: "middle", mono: i === 3, keepCase: i === 4, centerY: y + h + 60 }));
  });
  return put("fig-run", d.svg(W, 400, ...d.layers(wires, boxes, labels)));
};

/* --- your start: a simple packet ---------------------------------------------- */
/* The first colors of the file "HE..." with one bit per color: green as the
 * start marker, blue for 0, white for 1. Squares of 36 with gaps of 8; groups
 * of four bits apart by 16, groups of fields apart by 40. Real colors, so the
 * labels are white or gray. */
window.drawSimple = function () {
  const c = d.colors();
  const parts = [];
  const sq = 36, g = 8, nib = 16, field = 40;
  const groups = [
    { label: "start", bits: ["S"] },
    { label: "length: 2 bytes", bits: "0000000000000010".split("") },
    { label: "H", bits: "01001000".split(""), mono: true },
    { label: "E", bits: "01000101".split(""), mono: true },
  ];
  let x = 2;
  const y = 120;
  groups.forEach((grp) => {
    const x0 = x;
    grp.bits.forEach((b, k) => {
      if (k > 0 && k % 4 === 0) x += nib;
      const fill = b === "S" ? c.green : b === "1" ? c.white : c.blue;
      parts.push(`<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="6" fill="${fill}"/>`);
      x += sq + g;
    });
    // a group of one square is narrower than its label, so that label starts at the square
    const one = grp.bits.length === 1;
    const at = one ? x0 : (x0 + x - g) / 2;
    parts.push(d.label(at, 0, grp.label, { size: 32, color: c.white, anchor: one ? "start" : "middle", mono: !!grp.mono, keepCase: !!grp.mono, centerY: y - 50 }));
    x += field - g;
  });
  // legend under the squares, from the left edge
  const legend = [[c.green, "start"], [c.blue, "0"], [c.white, "1"]];
  let lx = 2;
  legend.forEach(([col, t]) => {
    parts.push(`<rect x="${lx}" y="${y + 120}" width="${sq}" height="${sq}" rx="6" fill="${col}"/>`);
    parts.push(d.label(lx + sq + 20, 0, t, { size: 32, color: c.white, centerY: y + 120 + sq / 2 }));
    lx += sq + 20 + t.length * 32 * 0.6 + 80;
  });
  return put("fig-simple", d.svg(W, y + 180, ...parts));
};
