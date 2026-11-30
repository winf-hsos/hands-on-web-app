// Drawings and the Listener game of "protocols". The scenes come from
// figures.js, a copy of the lesson's knowledge/content/protocols/figures.js:
// the deck shows the same pictures as the lesson, 1600 units wide on the
// 1680 of a figure, and in English. Scenes with build-up steps are redrawn
// per step (data-on-show, data-on-step). Only the picture of run_test is the
// deck's own.
"use strict";

const d = window.draw;
const scenes = window.protocolScenes;
scenes.noteSize = 20;   // side notes in pictures stay small on the slides
const en = (de, english) => english;
const put = (id, svg) => { const el = document.getElementById(id); if (el) el.innerHTML = svg; return svg; };
const code = { mono: true, keepCase: true };

/* So far run_test said "now": a box for run_test at the top, the two
 * functions of challenge 2 below, an arrow to each with what it handed over.
 * "receive_text(n_chars)" is 21 x 32 x 0.632 = 425 wide in a box of 500. */
function drawBefore() {
  const c = d.colors();
  const parts = [
    d.box(600, 30, 400, 100, "run_test(...)", { ...code, size: 32, border: c.white }),
    d.box(150, 330, 500, 100, "send_text(text)", { ...code, size: 32, border: c.light }),
    d.box(950, 330, 500, 100, "receive_text(n_chars)", { ...code, size: 32, border: c.light }),
    d.arrow(700, 134, 450, 324, { color: c.yellow, width: 3 }),
    d.arrow(900, 134, 1150, 324, { color: c.yellow, width: 3 }),
    d.label(470, 0, "start: now", { size: 32, anchor: "end", centerY: 210, color: c.yellow }),
    d.label(1130, 0, "start: now", { size: 32, centerY: 210, color: c.yellow }),
    d.label(1130, 0, "n_chars = 16", { ...code, size: 32, centerY: 262, color: c.yellow }),
  ];
  return put("fig-before", d.svg(1600, 460, ...parts));
}

const stepper = (id, name) => (slide, step = 0) => put(id, scenes[name](en, step));
window.drawOneRed = stepper("fig-one-red", "one-red");
window.drawCost = stepper("fig-cost", "cost");
window.drawFraming = stepper("fig-framing", "framing");
window.drawStates = stepper("fig-states", "states");
window.drawSpec = stepper("fig-spec", "spec");
window.drawNoEnd = stepper("fig-no-end", "no-end");
window.drawHttp = stepper("fig-http", "http");
window.drawLayers = stepper("fig-layers", "layers");

drawBefore();
put("fig-stream", scenes.stream(en));
put("fig-lookalike", scenes.lookalike(en));
window.drawNoEnd(null, 0);
window.drawHttp(null, 0);
window.drawLayers(null, 0);
put("fig-hi", scenes.hi(en));
window.drawOneRed(null, 0);
window.drawCost(null, 0);
window.drawFraming(null, 0);
window.drawStates(null, 0);
window.drawSpec(null, 0);

/* "The Listener", played on the slides. Every color is a letter (M red, E
 * green, A blue, T yellow, as in the codebook warm-up with TEAM and MEAT).
 * The start button shows the round's sequence in the large field, one color
 * after the other with a short dark gap, so that two equal colors in a row
 * stay countable. The sequences are fixed, so the next step can show what was
 * sent, in the talk and in the PDF alike:
 *   round 1: MATE, TEAM, MEAT and TAME all fit, MEAT was sent
 *   round 2: the word follows red blue three times (M A M A M A): TEAM
 *   round 3: two words, each after the pattern: EAT, then TEAM, and nothing
 *            says where the second one ends */
const LETTER_COLOR = { M: "red", E: "green", A: "blue", T: "yellow" };
const ROUNDS = {
  1: { seq: "TAEMATEAMEATAME", frames: [],
       words: [[3, 4, "MATE", 0], [5, 4, "TEAM", 1], [8, 4, "MEAT", 0], [11, 4, "TAME", 1]] },
  2: { seq: "TEMEA" + "MAMAMA" + "TEAM" + "EMTA", frames: [[5, 6]],
       words: [[11, 4, "TEAM", 0]] },
  3: { seq: "AE" + "MAMAMA" + "EAT" + "MAMAMA" + "TEAM" + "EAT", frames: [[2, 6], [11, 6]],
       words: [[8, 3, "EAT", 0], [17, 3, "TEA?", 0], [17, 4, "TEAM?", 1], [17, 7, "TEAMEAT?", 2]] },
};
const SYMBOL_MS = 1300, GAP_MS = 400;

/* What was sent: one cell per color with its letter below, the agreed
 * pattern framed in white, and under the letters a bracket for every word
 * that fits, in up to three rows. Cells of 64 for at most 24 colors (1536);
 * the picture is exactly as wide as its cells and 285 high, so on the slide
 * it starts at the left edge of the field and the letters stay at 32 px.
 * A yellow bracket marks a word that stays open. */
function recap(round) {
  const c = d.colors();
  const { seq, frames, words } = ROUNDS[round];
  const w = 64, x0 = 6, y = 6, h = 56;
  const parts = [];
  [...seq].forEach((ch, i) => {
    parts.push(`<rect x="${x0 + i * w}" y="${y}" width="${w - 6}" height="${h}" rx="4" fill="${c[LETTER_COLOR[ch]]}"/>`);
    parts.push(d.label(x0 + i * w + (w - 6) / 2, 0, ch, { anchor: "middle", centerY: y + h + 28, keepCase: true }));
  });
  frames.forEach(([i, n]) => parts.push(
    `<rect x="${x0 + i * w - 6}" y="${y - 6}" width="${n * w + 6}" height="${h + 12}" rx="6" fill="none" stroke="${c.white}" stroke-width="4"/>`));
  words.forEach(([i, n, word, level]) => {
    const open = word.endsWith("?"), color = open ? c.yellow : c.white;
    const ly = y + h + 56 + level * 60, xa = x0 + i * w + 2, xb = x0 + (i + n) * w - 8;
    parts.push(d.line(xa, ly, xb, ly, { color, width: 3 }));
    parts.push(d.line(xa, ly - 10, xa, ly, { color, width: 3 }), d.line(xb, ly - 10, xb, ly, { color, width: 3 }));
    parts.push(d.label((xa + xb) / 2, 0, word, { anchor: "middle", centerY: ly + 24, color, keepCase: true }));
  });
  return d.svg(seq.length * w + 6, 285, ...parts);
}

let listenerRun = 0;   // a newer run (or a reset) stops the one that is playing
function listenerReset(slide) {
  listenerRun += 1;
  const field = slide.querySelector(".lis-field"), button = slide.querySelector(".lis-start");
  if (field) field.style.background = "";
  if (button) { button.disabled = false; button.textContent = "start"; }
}
window.listenerReset = listenerReset;

function play(slide) {
  const run = ++listenerRun;
  const field = slide.querySelector(".lis-field"), button = slide.querySelector(".lis-start");
  const seq = ROUNDS[slide.dataset.round].seq;
  button.disabled = true;
  let i = 0;
  const tick = () => {
    if (run !== listenerRun) return;
    if (i >= seq.length) { field.style.background = ""; button.disabled = false; button.textContent = "again"; return; }
    field.style.background = `var(--${LETTER_COLOR[seq[i]]})`;
    setTimeout(() => {
      if (run !== listenerRun) return;
      field.style.background = "";
      i += 1;
      setTimeout(tick, GAP_MS);
    }, SYMBOL_MS);
  };
  setTimeout(tick, 600);
}

document.querySelectorAll(".slide.listener").forEach((slide) => {
  slide.querySelector(".lis-recap").innerHTML = recap(slide.dataset.round);
  const button = slide.querySelector(".lis-start");
  button.addEventListener("click", () => { button.blur(); play(slide); });
});

/* "You just used a preamble": the sequence of round two again, the agreed
 * pattern framed in white and named above it, the word after it named below.
 * Cells of 76 from x 78, 19 cells (1444), the letters under the cells. */
function drawPreambleRound() {
  const c = d.colors();
  const { seq } = ROUNDS[2];
  const w = 76, x0 = 78, y = 110, h = 90;
  const parts = [];
  [...seq].forEach((ch, i) => {
    parts.push(`<rect x="${x0 + i * w}" y="${y}" width="${w - 8}" height="${h}" rx="5" fill="${c[LETTER_COLOR[ch]]}"/>`);
    parts.push(d.label(x0 + i * w + (w - 8) / 2, 0, ch, { anchor: "middle", centerY: y + h + 36, keepCase: true }));
  });
  parts.push(`<rect x="${x0 + 5 * w - 7}" y="${y - 7}" width="${6 * w + 6}" height="${h + 14}" rx="7" fill="none" stroke="${c.white}" stroke-width="4"/>`);
  parts.push(d.label(x0 + 8 * w - 4, 0, "preamble", { anchor: "middle", centerY: y - 40 }));
  const xa = x0 + 11 * w + 2, xb = x0 + 15 * w - 10, ly = y + h + 76;
  parts.push(d.line(xa, ly, xb, ly, { color: c.white, width: 3 }),
    d.line(xa, ly - 12, xa, ly, { color: c.white, width: 3 }), d.line(xb, ly - 12, xb, ly, { color: c.white, width: 3 }));
  parts.push(d.label((xa + xb) / 2, 0, "the message", { anchor: "middle", centerY: ly + 30 }));
  return put("fig-preamble-round", d.svg(1600, 360, ...parts));
}
drawPreambleRound();
