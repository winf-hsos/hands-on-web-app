// Drawings and animations of "how a computer runs a program". Every figure
// is 1680 units wide, the width of a figure on the 1920 canvas, so text sizes
// come out as written (20, 32, 48, 80); on slides with a punchline a figure is
// at most 660 high. Static figures are redrawn per build-up step
// (data-on-show, data-on-step); the Turing machine and the toy computer are
// animated: a painter draws each scene from one number, whole numbers being
// the resting states. The lesson how-a-computer-runs-a-program draws the same
// scenes at 1600 (figures.js); the geometry here is that of the lesson,
// shifted 40 to the right.
"use strict";

const d = window.draw;
const $ = (id) => document.getElementById(id);
const put = (id, svg) => { const el = $(id); if (el) el.innerHTML = svg; return svg; };
const shift = (inner) => `<g transform="translate(40 0)">${inner}</g>`;
const polygon = (points, fill) => `<polygon points="${points.map((q) => q.join(",")).join(" ")}" fill="${fill}"/>`;
const holder = (name, inner) => `<g data-painted="${name}">${inner}</g>`;
const repaint = (name, inner) => {
  document.querySelectorAll(`[data-painted="${name}"]`).forEach((g) => { g.innerHTML = inner; });
};
const code = { mono: true, keepCase: true };

/* ---- part 1: hardware and software ----------------------------------------
 * Two boxes of 700, hardware on the left and software on the right, and an
 * arrow from software to hardware in the gap of 200 between them. Lines in
 * the boxes at 32, left-aligned at x + 40; the longest, "lists of
 * instructions", is 21 × 32 × 0.6 = 403. Step 1 adds the software box. */
function drawHwSw(slide, step = 0) {
  const c = d.colors();
  const col = (x, title, lines, on) => [
    d.box(x, 120, 700, 400, "", { border: on ? c.white : c.dark }),
    d.label(x + 40, 0, title, { size: 48, color: on ? c.white : c.dark, centerY: 190 }),
    ...lines.map((l, i) => d.label(x + 40, 0, l, { size: 32, color: on ? c.light : c.dark, centerY: 290 + i * 60 })),
  ];
  const parts = [
    ...col(40, "hardware", ["processor and memory", "disk, keyboard, screen", "the LED on your device"], true),
    ...col(940, "software", ["programs:", "lists of instructions", "copied, changed, deleted"], step >= 1),
  ];
  if (step >= 1) {
    parts.push(d.arrow(936, 320, 744, 320, { color: c.blue, width: 3 }));
    parts.push(d.label(840, 0, "tells it\nwhat to do", { size: 32, color: c.blue, anchor: "middle", centerY: 230 }));
  }
  return put("fig-hwsw", d.svg(1680, 560, ...parts));
}

/* ---- part 2: the Turing machine --------------------------------------------
 * Eight cells of 120 from x 60 (lesson coordinates), the binary number 1011 in
 * cells 2 to 5, the head a yellow triangle over the cell it reads. Table of
 * rules of the state "carry": columns at 1130, 1270 and 1385, three rows of
 * 70 from y 170, the row in use framed yellow from 1110 to 1590. States: 0
 * start on cell 5, 1 and 2 after writing 0 and moving left, 3 after writing
 * 1 and stopping. Between two states the symbol changes first, then the head
 * moves. */
const TAPES = [
  ["", "", "1", "0", "1", "1", "", ""],
  ["", "", "1", "0", "1", "0", "", ""],
  ["", "", "1", "0", "0", "0", "", ""],
  ["", "", "1", "1", "0", "0", "", ""],
];
const HEADS = [5, 4, 3, 3];
const RULES = [null, 0, 0, 1];

function turingScene(v) {
  const c = d.colors();
  const k = Math.min(3, Math.floor(v + 1e-6));
  const f = v - k;
  const next = Math.min(3, k + 1);
  const tape = f > 0.3 ? TAPES[next] : TAPES[k];
  const headCell = f > 0.45 ? HEADS[k] + (HEADS[next] - HEADS[k]) * Math.min(1, (f - 0.45) / 0.45) : HEADS[k];
  const rule = f > 0.05 ? RULES[next] : RULES[k];
  const stopped = k === 3 || (f > 0.3 && next === 3);
  const parts = [];
  tape.forEach((s, i) => {
    const x = 60 + i * 120;
    const here = Math.abs(headCell - i) < 0.5;
    parts.push(d.box(x, 150, 120, 120, s, { border: here ? c.yellow : c.gray, width: here ? 4 : 2, rx: 0, size: 48, mono: true }));
  });
  const hx = 60 + headCell * 120 + 60;
  parts.push(polygon([[hx - 30, 80], [hx + 30, 80], [hx, 130]], c.yellow));
  parts.push(d.label(540, 0, stopped ? "state: stop" : "state: carry", { size: 32, color: c.light, anchor: "middle", centerY: 340 }));
  parts.push(d.label(1120, 0, "rules in the state carry", { size: 32, color: c.light, centerY: 52 }));
  [["read", 1130], ["write", 1270], ["then", 1385]].forEach(([h, x]) => parts.push(d.label(x, 0, h, { size: 32, color: c.gray, centerY: 120 })));
  [["1", "0", "← carry"], ["0", "1", "stop"], ["empty", "1", "stop"]].forEach((r, i) => {
    const y = 170 + i * 70;
    const on = rule === i;
    if (on) parts.push(d.box(1110, y, 480, 64, "", { border: c.yellow, width: 3, fill: "none" }));
    const col = on ? c.yellow : c.white;
    parts.push(d.label(1130, 0, r[0], { size: 32, mono: i < 2, color: col, centerY: y + 32 }));
    parts.push(d.label(1270, 0, r[1], { size: 32, mono: true, color: col, centerY: y + 32 }));
    parts.push(d.label(1385, 0, r[2], { size: 32, color: col, centerY: y + 32 }));
  });
  return shift(parts.join(""));
}

/* ---- part 2: the universal machine -------------------------------------------
 * The tape as two boxes, the description of a machine M (blue, 1060 wide,
 * "description of machine M" is 24 × 48 × 0.6 = 691) and its input (540);
 * below them the universal machine U, and below that what comes out. Step 1
 * adds U and the arrow from the tape, step 2 the output. */
function drawUniversal(slide, step = 0) {
  const c = d.colors();
  const lines = [];
  const boxes = [
    d.label(40, 0, "tape", { size: 32, color: c.gray, centerY: 46 }),
    d.box(40, 80, 1060, 110, "description of machine M", { border: c.blue, size: 48, color: c.blue }),
    d.box(1100, 80, 540, 110, "input", { border: c.gray, size: 48 }),
  ];
  if (step >= 1) {
    lines.push(d.arrow(840, 190, 840, 286, { color: c.gray, width: 3 }));
    boxes.push(d.box(490, 290, 700, 120, "universal machine U", { border: c.white, size: 48 }));
    boxes.push(d.label(1230, 0, "rules that never change", { size: 32, color: c.gray, centerY: 350 }));
  }
  if (step >= 2) {
    lines.push(d.arrow(840, 410, 840, 476, { color: c.gray, width: 3 }));
    boxes.push(d.box(390, 480, 900, 100, "output: what M would produce", { border: c.green, size: 48, color: c.green }));
  }
  return put("fig-universal", d.svg(1680, 600, ...d.layers(lines, boxes)));
}

/* ---- part 3: the von Neumann architecture ---------------------------------------
 * The lesson's figure, built in four steps: processor, memory, bus, input and
 * output, and 70 lower than in the lesson so that it fits under the heading:
 * processor and memory 460 high, three boxes of 640 × 100 from y 130, six
 * cells of 50 every 58 from y 128, the bus a box from 740 to 1060 behind both,
 * input and output 90 high from y 560. */
function drawVonNeumann(slide, step = 0) {
  const c = d.colors();
  const lines = [], bus = [], cpu = [], memory = [], io = [];
  cpu.push(d.box(40, 40, 720, 460, "", { border: c.white }));
  cpu.push(d.label(400, 0, "processor (CPU)", { size: 48, anchor: "middle", centerY: 90, keepCase: true }));
  [["control unit", 130], ["ALU", 245], ["registers", 360]].forEach(([name, y]) => {
    cpu.push(d.box(80, y, 640, 100, name, { border: c.light, size: 48, keepCase: name === "ALU" }));
  });
  if (step >= 1) {
    memory.push(d.box(1040, 40, 520, 460, "", { border: c.white }));
    memory.push(d.label(1300, 0, "memory", { size: 48, anchor: "middle", centerY: 90 }));
    for (let i = 0; i < 6; i += 1) {
      const y = 128 + i * 58;
      const program = i < 3;
      memory.push(d.label(1100, 0, String(i), { size: 32, mono: true, color: c.gray, anchor: "middle", centerY: y + 25 }));
      memory.push(d.box(1140, y, 380, 50, program ? "instruction" : "value", { border: program ? c.blue : c.gray, size: 32, color: program ? c.blue : c.light }));
    }
  }
  if (step >= 2) bus.push(d.box(740, 232, 320, 76, "bus", { border: c.gray, fill: c.dark, size: 32 }));
  if (step >= 3) {
    lines.push(d.line(900, 308, 900, 560, { color: c.gray, width: 4 }));
    io.push(d.box(40, 560, 1520, 90, "input and output: keyboard, screen, network, disk, LED", { border: c.light, size: 32, keepCase: true }));
  }
  return put("fig-vn", d.svg(1680, 670, shift(d.layers(lines, bus, cpu, memory, io).join(""))));
}

/* ---- part 3: inside the processor -------------------------------------------------
 * Three rows of 130 from y 40: a box of 440 with the name and two lines at 32
 * to its right from x 540; the longest, "a few very fast cells in the
 * processor, such as", is 47 × 32 × 0.6 = 902. One row per step. */
function drawInside(slide, step = 0) {
  const c = d.colors();
  const rows = [
    ["control unit", "fetches the next instruction, works out\nwhat it means and directs the other parts"],
    ["ALU", "calculates and compares, built from\nlogic gates such as the half adder"],
    ["registers", "a few very fast cells in the processor, such as\nthe program counter with the next address"],
  ];
  const parts = [];
  rows.forEach(([name, text], i) => {
    if (i > step) return;
    const y = 40 + i * 180;
    parts.push(d.box(40, y, 440, 130, name, { border: c.white, size: 48, keepCase: name === "ALU" }));
    parts.push(d.label(540, 0, text, { size: 32, color: c.light, centerY: y + 65 }));
  });
  return put("fig-inside", d.svg(1680, 560, ...parts));
}

/* ---- part 4: the cycle ----------------------------------------------------------------
 * Three boxes of 460 with a gap of 80 for the arrows: the phase at 48 and a
 * line at 32 below it ("operation and address" is 21 × 32 × 0.6 = 403). A
 * loop leads from execute back to fetch, with its label below. */
function drawCycle() {
  const c = d.colors();
  const phases = [["fetch", "the next instruction"], ["decode", "operation and address"], ["execute", "load, add or store"]];
  const lines = [
    d.line(1380, 300, 1380, 380, { color: c.gray, width: 3 }),
    d.line(1380, 380, 300, 380, { color: c.gray, width: 3 }),
    d.arrow(300, 380, 300, 304, { color: c.gray, width: 3 }),
  ];
  const boxes = [];
  phases.forEach(([name, text], i) => {
    const x = 70 + i * 540;
    boxes.push(d.box(x, 100, 460, 200, "", { border: c.white }));
    boxes.push(d.label(x + 230, 0, name, { size: 48, anchor: "middle", centerY: 170 }));
    boxes.push(d.label(x + 230, 0, text, { size: 32, anchor: "middle", color: c.light, centerY: 240 }));
    if (i < 2) lines.push(d.arrow(x + 464, 200, x + 536, 200, { color: c.gray, width: 3 }));
  });
  boxes.push(d.label(840, 0, "and again, billions of times per second", { size: 32, anchor: "middle", color: c.gray, centerY: 430 }));
  return put("fig-cycle", d.svg(1680, 470, ...d.layers(lines, boxes)));
}

/* ---- part 4: the toy computer -----------------------------------------------------------
 * The lesson's figure: processor 800 wide from x 40 with three registers
 * (value boxes of 320 from x 490; "0001 0101" is 9 × 48 × 0.632 = 273) and a
 * status line of 730; memory 520 wide from x 1040 with eight cells of 230,
 * the address to the left and the meaning to the right. Resting states at
 * n + 0.55 (fetched and decoded) and n + 1 (executed), so the talk can stop
 * after decoding and before executing. */
const PROGRAM = ["0001 0101", "0010 0110", "0011 0111", "0000 0000", "0000 0000", "0000 0101", "0000 0011", "0000 0000"];
const MEANING = ["LOAD 5", "ADD 6", "STORE 7", "HALT", "0", "5", "3", "0"];
const CYCLES = [
  { ir: "0001 0101", acc: "0000 0101", data: 5, reg: "acc" },
  { ir: "0010 0110", acc: "0000 1000", data: 6, reg: "acc" },
  { ir: "0011 0111", acc: "0000 1000", data: 7, reg: "mem" },
  { ir: "0000 0000", acc: "0000 1000", data: null, reg: "ir" },
];
const EXEC = [
  "LOAD 5: cell 5 into the accumulator",
  "ADD 6: the ALU adds cell 6",
  "STORE 7: accumulator into cell 7",
  "HALT: the processor stops",
];

function toyScene(v) {
  const c = d.colors();
  const k = Math.min(4, Math.floor(v + 1e-6));
  const f = v - k;
  const running = f > 1e-6 && k < 4;
  const n = running ? k : k - 1;
  const phase = running ? (f < 0.35 ? "fetch" : f < 0.6 ? "decode" : "execute") : (k === 0 ? "ready" : "done");
  const done = (m) => m < k || (m === k && running && phase === "execute");
  let pc = 0, ir = "", acc = "0000 0000";
  const cell7 = done(2) ? "0000 1000" : "0000 0000";
  for (let m = 0; m < 4; m += 1) {
    if (m < k || (m === k && running)) { pc = m + 1; ir = CYCLES[m].ir; }
    if (done(m)) acc = CYCLES[m].acc;
  }
  const cyc = n >= 0 ? CYCLES[n] : null;
  const fetching = phase === "fetch";
  const executing = phase === "execute" || phase === "done";
  const parts = [];
  const busOn = fetching || (phase === "execute" && cyc && cyc.data !== null);
  parts.push(d.box(820, 300, 240, 70, "bus", { border: busOn ? c.yellow : c.gray, fill: c.dark, size: 32, color: busOn ? c.yellow : c.white }));
  parts.push(d.box(40, 40, 800, 560, "", { border: c.white }));
  parts.push(d.label(440, 0, "processor", { size: 48, anchor: "middle", centerY: 92 }));
  const reg = (y, name, value, on) => [
    d.label(80, 0, name, { size: 32, color: c.light, centerY: y + 38 }),
    d.box(490, y, 320, 76, value, { border: on ? c.yellow : c.gray, width: on ? 4 : 2, size: 48, mono: true, color: on ? c.yellow : c.white }),
  ].join("");
  parts.push(reg(140, "program counter", String(pc), fetching));
  parts.push(reg(240, "instruction register", ir || "–", fetching || phase === "decode" || (phase === "done" && cyc.reg === "ir")));
  parts.push(reg(340, "accumulator", acc, executing && cyc && cyc.reg === "acc"));
  const status = phase === "ready" ? "ready: the counter points to cell 0"
    : phase === "fetch" ? `fetch: cell ${n} into the register`
    : phase === "decode" ? `decode: ${MEANING[n]}`
    : EXEC[n];
  parts.push(d.box(80, 460, 730, 100, status, { border: c.gray, size: 32, keepCase: true, color: phase === "done" && n === 3 ? c.green : c.white }));
  parts.push(d.box(1040, 40, 520, 560, "", { border: c.white }));
  parts.push(d.label(1300, 0, "memory", { size: 48, anchor: "middle", centerY: 92 }));
  PROGRAM.forEach((byte, i) => {
    const y = 130 + i * 58;
    const value = i === 7 ? cell7 : byte;
    const on = (fetching && i === n) || (executing && cyc && cyc.data === i) || (phase === "done" && n === 3 && i === 3);
    parts.push(d.label(1080, 0, String(i), { size: 32, mono: true, color: c.gray, anchor: "middle", centerY: y + 26 }));
    parts.push(d.box(1115, y, 230, 52, value, { border: on ? c.yellow : c.gray, width: on ? 4 : 2, size: 32, mono: true, color: on ? c.yellow : c.white }));
    const meaning = i === 7 ? (value === "0000 1000" ? "8" : "0") : MEANING[i];
    parts.push(d.label(1365, 0, meaning, { size: 32, mono: i < 4, color: i < 4 ? c.blue : c.light, centerY: y + 26, keepCase: true }));
  });
  return shift(parts.join(""));
}

/* ---- part 5: starting a program ---------------------------------------------------------------
 * Disk, memory and processor as three boxes of 480 with gaps of 80. Step 0:
 * the two files on the disk. Step 1: python is copied into memory and the
 * program counter points to its first instruction. Step 2: python reads
 * blink.py as data. Rows at 32 in code type; "blink.py, read as data" is
 * 22 × 32 × 0.6 = 422, inside 440. */
function drawStart(slide, step = 0) {
  const c = d.colors();
  const lines = [], boxes = [];
  const col = (x, title) => {
    boxes.push(d.box(x, 60, 480, 480, "", { border: c.white }));
    boxes.push(d.label(x + 240, 0, title, { size: 48, anchor: "middle", centerY: 120, keepCase: true }));
  };
  col(40, "disk (SSD)");
  col(600, "memory (RAM)");
  col(1160, "processor");
  boxes.push(d.box(80, 190, 400, 80, "python", { border: step >= 1 ? c.blue : c.gray, size: 32, ...code }));
  boxes.push(d.box(80, 310, 400, 80, "blink.py", { border: step >= 2 ? c.blue : c.gray, size: 32, ...code }));
  boxes.push(d.box(640, 190, 400, 80, step >= 1 ? "program: python" : "", { border: step >= 1 ? c.blue : c.dark, size: 32, color: c.blue }));
  boxes.push(d.box(640, 310, 400, 80, step >= 2 ? "data: blink.py" : "", { border: step >= 2 ? c.blue : c.dark, size: 32, color: c.blue }));
  if (step >= 1) {
    lines.push(d.arrow(480, 230, 636, 230, { color: c.blue, width: 3 }));
    lines.push(d.arrow(1180, 230, 1044, 230, { color: c.yellow, width: 3 }));
    boxes.push(d.label(1400, 0, "program counter:\nfirst instruction\nof python", { size: 32, anchor: "middle", color: c.yellow, centerY: 330 }));
  }
  if (step >= 2) lines.push(d.arrow(480, 350, 636, 350, { color: c.blue, width: 3 }));
  boxes.push(d.label(840, 0, "forgets everything\nwithout power", { size: 32, anchor: "middle", color: c.gray, centerY: 470 }));
  boxes.push(d.label(280, 0, "keeps everything\nwithout power", { size: 32, anchor: "middle", color: c.gray, centerY: 470 }));
  return put("fig-start", d.svg(1680, 580, ...d.layers(lines, boxes)));
}

/* ---- wiring ------------------------------------------------------------------------------------- */
window.drawHwSw = drawHwSw;
window.drawUniversal = drawUniversal;
window.drawVonNeumann = drawVonNeumann;
window.drawInside = drawInside;
window.drawStart = drawStart;

drawHwSw(null, 0);
drawUniversal(null, 0);
drawVonNeumann(null, 0);
drawInside(null, 0);
drawCycle();
drawStart(null, 0);

put("fig-turing", d.svg(1680, 390, holder("turing", turingScene(0))));
{
  const a = d.anim("fig-turing");
  a.painter("turing", (v) => repaint("turing", turingScene(v)));
  for (let k = 1; k <= 3; k += 1) a.step(a.value("turing", k, { dur: 1800, ease: "linear" }));
}

put("fig-toy", d.svg(1680, 640, holder("toy", toyScene(0))));
{
  const a = d.anim("fig-toy");
  a.painter("toy", (v) => repaint("toy", toyScene(v)));
  for (let k = 0; k < 4; k += 1) {
    a.step(a.value("toy", k + 0.55, { dur: 1600, ease: "linear" }));
    a.step(a.value("toy", k + 1, { dur: 1200, ease: "linear" }));
  }
}
