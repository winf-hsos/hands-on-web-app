// Drawings of "where we stand": the map of the module, drawn in three states.
// The map has the big question at the top, the five ways of working above it,
// the four questions below it, and under each question what the computer does
// with bits and the concepts that belong there.
//   state 0: the map as a whole, every concept in white
//   state 1: what has been covered is green, the current concept yellow,
//            what is still open dark gray
//   state 2: covered stays green, and what is still open stands out in white
"use strict";

const d = window.draw;
const put = (id, svg) => { const el = document.getElementById(id); if (el) el.innerHTML = svg; return svg; };

// Concepts of the map. done: covered; now: the current one.
const WAYS = [
  { t: "cutting problems", done: true },
  { t: "input, processing, output", done: true },
  { t: "algorithms and programs", done: true },
  { t: "measuring and experimenting", done: true },
  { t: "abstraction and layers", done: true },
];
const COLUMNS = [
  { q: "how do computers\nrepresent\ninformation?", bits: "making bits", state: "done",
    items: [["analog and digital", "done"], ["symbols and information", "done"], ["number systems", "done"], ["code systems", "done"]] },
  { q: "how do computers\nstore\ninformation?", bits: "storing bits", state: "open",
    items: [["memory and storage", "open"]] },
  { q: "how do computers\ntransfer\ninformation?", bits: "transferring bits", state: "now",
    items: [["signal and noise", "done"], ["sampling and sync", "done"], ["protocols", "now"], ["errors and redundancy", "open"], ["throughput and limits", "open"]] },
  { q: "how do computers\nprocess\ninformation?", bits: "processing bits", state: "open",
    items: [["logic and arithmetic", "open"], ["compression", "open"], ["encryption", "open"]] },
];

/* The map is 1600 x 636 inside a picture of 1680, the width of the figure
 * area, so that it is drawn at full scale
 * (a taller one is scaled down and its fonts leave the four sizes).
 * Tags in code font at 20, 40 high: width = characters x 20 x 0.6 + 2 x 20 margin.
 * The five ways of working: 232 + 340 + 316 + 364 + 304 = 1556, plus four
 * gaps of 10 = 1596, starting at x 2 so the border of 2 is not cut off. */
const tagWidth = (t) => Math.round(t.length * 12 + 40);

function mapScene(state) {
  const c = d.colors();
  // color of a concept in a given state of the map
  const look = (s) => {
    if (state === 0) return { border: c.white, color: c.white };
    if (s === "done") return { border: c.green, color: c.green };
    if (s === "now") return state === 1 ? { border: c.yellow, color: c.yellow } : { border: c.green, color: c.green };
    return state === 1 ? { border: c.dark, color: c.gray } : { border: c.white, color: c.white };
  };
  const wires = [], boxes = [], labels = [];
  const tag = (cx, y, text, s) => {
    const w = tagWidth(text), l = look(s);
    boxes.push(d.box(cx - w / 2, y, w, 40, text, { mono: true, size: 20, border: l.border, color: l.color }));
  };

  // the ways of working, in a row at the top
  let x = 2;
  WAYS.forEach((w) => {
    const width = tagWidth(w.t), l = state === 0 ? { border: c.light, color: c.light } : look(w.done ? "done" : "open");
    boxes.push(d.box(x, 2, width, 40, w.t, { mono: true, size: 20, border: l.border, color: l.color }));
    x += width + 10;
  });

  // the big question and the four questions under it
  labels.push(d.label(800, 0, "how do computers solve complex problems?", { size: 48, anchor: "middle", centerY: 112 }));
  COLUMNS.forEach((col, i) => {
    const cx = 200 + i * 400;
    wires.push(d.arrow(800 + (cx - 800) * 0.35, 150, cx, 194, { color: c.light, width: 2 }));
    const qColor = state === 1 && col.state === "open" ? c.gray : c.white;
    labels.push(d.label(cx, 0, col.q, { size: 32, anchor: "middle", centerY: 258, color: qColor }));
    tag(cx, 336, col.bits, col.state);
    col.items.forEach(([t, s], k) => tag(cx, 392 + k * 50, t, s));
  });

  // a legend under the column "process", from state 1 on
  if (state > 0) {
    const rows = state === 1
      ? [[c.green, "covered"], [c.yellow, "current"], [c.dark, "still open"]]
      : [[c.green, "covered"], [c.white, "still open"]];
    rows.forEach(([color, text], k) => {
      const y = 560 + k * 28;
      boxes.push(`<rect x="1290" y="${y - 9}" width="18" height="18" rx="3" fill="none" stroke="${color}" stroke-width="2"/>`);
      labels.push(d.label(1322, 0, text, { size: 20, centerY: y, color: c.light }));
    });
  }
  // 1680 wide like the figure area of a slide, so the map is drawn at scale 1
  return d.svg(1680, 636, `<g transform="translate(40 0)">`, ...wires, ...boxes, ...labels, `</g>`);
}

/* The trail of the opening: a mountain with a switchback trail and one lantern
 * for each of the thirteen concepts of the map, in the order of the module.
 * Covered ones glow green, the current one yellow, open ones stay dark, as on
 * the map in state 1. The picture fills the figure area (1680 x 804) and leaves
 * its left half free for the sentence on the slide. */
function trailScene() {
  const c = d.colors();
  const states = [...COLUMNS[0].items, ...COLUMNS[2].items, ...COLUMNS[1].items, ...COLUMNS[3].items].map(([, s]) => s);
  // the trail, from the bottom to the summit, in eight switchbacks
  const pts = [[960, 776], [1600, 700], [1030, 610], [1510, 530], [1120, 440], [1430, 360], [1200, 280], [1350, 200], [1290, 90]];
  // lanterns per leg, placed at even fractions of the leg so none sits at a turn
  const perLeg = [2, 2, 2, 2, 2, 1, 1, 1];
  const spots = [];
  perLeg.forEach((n, i) => {
    for (let k = 1; k <= n; k++) {
      const f = k / (n + 1), [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      spots.push({ leg: i, f, x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, s: states[spots.length] });
    }
  });
  const now = spots.find((p) => p.s === "now");
  const lit = [...pts.slice(0, now.leg + 1), [now.x, now.y]];
  const poly = (p) => p.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(" ");

  const parts = [];
  // the mountain
  parts.push(`<polyline points="900,804 1290,40 1680,804" fill="none" stroke="${c.dark}" stroke-width="2" stroke-linejoin="round"/>`);
  // the trail: lit up to the current lantern, dark and dashed above it
  parts.push(`<polyline points="${poly(pts)}" fill="none" stroke="${c.dark}" stroke-width="3" stroke-dasharray="10 10" stroke-linejoin="round"/>`);
  parts.push(`<polyline points="${poly(lit)}" fill="none" stroke="${c.gray}" stroke-width="3" stroke-linejoin="round"/>`);
  // the lanterns
  spots.forEach(({ s, x, y }) => {
    if (s === "open") {
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="${c.bg}" stroke="${c.dark}" stroke-width="3"/>`);
    } else {
      const col = s === "now" ? c.yellow : c.green;
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="26" fill="${col}" opacity="0.18"/>`);
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${col}"/>`);
    }
  });
  return d.svg(1680, 804, ...parts);
}
put("fig-trail", trailScene());

window.drawMap = (slide, step = 0) => put("fig-map", mapScene(step));
window.drawMap(null, 0);
put("fig-map-open", mapScene(2));
