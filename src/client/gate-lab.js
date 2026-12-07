// The gate lab: switches in, lamps out, and between them gates and wires that
// show where a 1 flows. Ten stations, chosen with the buttons on top:
//
//   gates        one gate, two switches, its truth table with the row that
//                holds right now
//   half adder   XOR for the sum, AND for the carry
//   full adder   takes the carry from the right as well
//   byte adder   eight full adders in a row, the carry running through; a
//                click on a block opens it as the full adder
//   compare      a ≥ b as an addition: a + (255 − b) + 1, the ninth carry
//                is the answer
//   flip-flop    two crossed NOR gates that keep a bit
//   D latch      d and store become set and reset for that flip-flop
//   register     eight of them, one byte that stays until store comes
//   parity       an XOR chain over a byte: an even or an odd number of ones
//   mystery      the flip-flop again, with neutral names (a, b, x, y) and no
//                word on what it does, for the room to find out (Nicolas,
//                2026-12-07); a table keeps what was tried
//
// Every station lies in the same grid cell and only the chosen one is
// visible, so the demonstrator keeps one size whatever is chosen, and every
// text that changes keeps its place (demo-frame.js, steady()). The drawing is
// SVG in the colours of the page, made from the net lists in
// gate-lab-model.js. Taken over from the LiFi concept demos (gate-lab) and
// drawn in the platform's own design; `?circuit=<station>` in the address
// opens a station, as it did there.
//
// Written with ```gate-lab in Markdown (remark-knowledge.mjs); the labels
// come from the page (data-gate-lab-labels on <body>).
import { keys, steady } from './demo-frame.js';
import { GATES, simulate, gateCircuit, halfAdderCircuit, fullAdderCircuit, crossedNorCircuit, dLatchCircuit, byteAdder, parityChain } from './gate-lab-model.js';

const L = JSON.parse(document.body.dataset.gateLabLabels ?? '{}');
const STATIONS = ['gates', 'half-adder', 'full-adder', 'byte-adder', 'compare', 'flip-flop', 'd-latch', 'register', 'parity', 'mystery'];
const GATE_ORDER = ['and', 'or', 'xor', 'not', 'nand', 'nor'];
const TRIED = 6; // rows of the table of the mystery circuit
const MYSTERY = { top: 'a', bottom: 'b', q: 'x', qn: 'y' };
// the keys that flip a switch in each station: key → net
const LETTERS = {
  gates: { a: 'a', b: 'b' },
  'half-adder': { a: 'a', b: 'b' },
  'full-adder': { a: 'a', b: 'b', c: 'c' },
  'flip-flop': { s: 's', r: 'r' },
  'd-latch': { d: 'd', s: 'store' },
  register: { s: 'store' },
  mystery: { a: 'r', b: 's' },
};

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);
const bin = (v, w = 8) => v.toString(2).padStart(w, '0');
const name = (label) => L.names?.[label] ?? label;
const cls = (base, on) => `${base}${on ? ' is-on' : ''}`;
const combos = (n) => Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, k) => (i >> (n - 1 - k)) & 1));

// --- drawing: wires, gates, switches, lamps ------------------------------------
// Colours come from site.css by class, so the drawing follows the theme.

function wire(pts, on) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  return `<path class="${cls('gl-wire', on)}" d="${d}"/>`;
}

const dot = (x, y, on) => `<circle class="${cls('gl-dot', on)}" cx="${x}" cy="${y}" r="3.2"/>`;

// where the body of a gate ends on the right, before its bubble
const TIP = { and: 48, nand: 48, or: 46, nor: 46, xor: 52, not: 40 };

/** A gate 56 wide and 40 high at (x, y), its outline in the accent colour when its output is 1. */
function gateShape(type, x, y, on) {
  let body;
  if (type === 'and' || type === 'nand') body = `<path d="M${x},${y} h28 a20,20 0 0 1 0,40 h-28 z"/>`;
  else if (type === 'not') body = `<path d="M${x},${y} l40,20 l-40,20 z"/>`;
  else {
    body = `<path d="M${x + (type === 'xor' ? 6 : 0)},${y} q14,20 0,40 q30,0 46,-20 q-16,-20 -46,-20 z"/>`;
    if (type === 'xor') body += `<path class="gl-open" d="M${x},${y} q14,20 0,40"/>`;
  }
  const bubble = type === 'nand' || type === 'nor' || type === 'not';
  if (bubble) body += `<circle cx="${x + TIP[type] + 4}" cy="${y + 20}" r="4"/>`;
  const end = TIP[type] + (bubble ? 8 : 0);
  if (type !== 'not' && end < 56) body += `<path class="gl-open" d="M${x + end},${y + 20} H${x + 56}"/>`;
  return `<g class="${cls('gl-gate', on)}">${body}</g>`;
}

const lamp = (x, y, on, label) =>
  `<g class="${cls('gl-lamp', on)}"><circle class="gl-halo" cx="${x}" cy="${y}" r="18"/><circle class="gl-bulb" cx="${x}" cy="${y}" r="11"/>` +
  `<text class="gl-text" x="${x}" y="${y + 31}" text-anchor="middle" font-size="13">${label}</text></g>`;

/** A switch: its name on the left, a toggle (left 0, right 1), the wire leaves on the right. */
function port(x, y, on, label, net) {
  const reach = label ? 28 + label.length * 8.5 : 22;
  return (
    `<g class="${cls('gl-port', on)}" data-net="${net}" data-focus="${net}" role="button" tabindex="0" aria-pressed="${Boolean(on)}" aria-label="${fill(L.switchLabel, { name: label || name(net), v: on ? 1 : 0 })}">` +
    `<rect class="gl-hit" x="${x - reach}" y="${y - 15}" width="${reach + 22}" height="30"/>` +
    (label ? `<text class="gl-name" x="${x - 25}" y="${y + 5}" text-anchor="end" font-size="14">${label}</text>` : '') +
    `<rect class="gl-track" x="${x - 18}" y="${y - 10}" width="36" height="20" rx="10"/>` +
    `<circle class="gl-knob" cx="${on ? x + 8 : x - 8}" cy="${y}" r="6.5"/></g>`
  );
}

/** A circuit from gate-lab-model.js with the values of its nets. */
function drawCircuit(c, nets, aria) {
  const on = (net) => nets[net] === 1;
  const left = c.left ?? 0;
  let s = `<svg class="gl-svg" viewBox="${left} 0 ${c.w - left} ${c.h}" role="group" aria-label="${aria}">`;
  for (const w of c.wires) s += wire(w.pts, on(w.net));
  // short stubs into every input, so that the wire meets the curved back of an OR
  for (const g of c.gates) (g.in.length === 1 ? [20] : [10, 30]).forEach((pin, k) => (s += wire([[g.x, g.y + pin], [g.x + 10, g.y + pin]], on(g.in[k]))));
  for (const [x, y, net] of c.dots) s += dot(x, y, on(net));
  for (const g of c.gates) s += gateShape(g.type, g.x, g.y, on(g.out));
  for (const t of c.texts ?? []) s += `<text class="gl-text" x="${t.x}" y="${t.y}" text-anchor="middle" font-size="12">${name(t.text)}</text>`;
  for (const p of c.ports) s += port(p.x, p.y, on(p.net), name(p.label), p.net);
  for (const l of c.lamps) s += lamp(l.x, l.y, on(l.net), name(l.label));
  return `${s}</svg>`;
}

/** Eight full adders as blocks, bit 7 on the left; with `invertB` a NOT in front of every b. */
function drawBlocks(res, invertB) {
  const boxW = 84;
  const gap = 14;
  const x0 = 60;
  const top = invertB ? 120 : 84;
  let s = `<svg class="gl-svg" viewBox="0 0 900 ${top + 170}" role="group" aria-label="${invertB ? L.aria.compare : L.aria['byte-adder']}">`;
  const label = (x, y, text, on, size = 13, extra = '') => `<text class="${cls(`gl-text${extra}`, on)}" x="${x}" y="${y}" text-anchor="middle" font-size="${size}">${text}</text>`;
  for (let k = 0; k < 8; k++) {
    const col = res.cols[7 - k];
    const x = x0 + k * (boxW + gap);
    s += wire([[x + 22, 22], [x + 22, top]], col.ai) + label(x + 22, 14, `a=${col.ai}`, col.ai);
    if (invertB) {
      // the NOT stands upright in the wire of b: in at the top, out at the bottom
      s += wire([[x + 58, 22], [x + 58, 62]], col.b0) + label(x + 58, 14, `b=${col.b0}`, col.b0);
      s += `<g transform="translate(${x + 70},62) rotate(90) scale(0.6)">${gateShape('not', 0, 0, col.bi)}</g>`;
      s += wire([[x + 58, 91], [x + 58, top]], col.bi);
    } else {
      s += wire([[x + 58, 22], [x + 58, top]], col.bi) + label(x + 58, 14, `b=${col.bi}`, col.bi);
    }
    s +=
      `<g class="${cls('gl-block', col.sum || col.cout)}" data-block="${col.i}" data-focus="block${col.i}" role="button" tabindex="0" aria-label="${fill(L.openBlock, { n: col.i })}">` +
      `<rect x="${x}" y="${top}" width="${boxW}" height="54" rx="7"/>` +
      label(x + boxW / 2, top + 24, name('fullAdder'), false, 12, ' gl-sans') +
      label(x + boxW / 2, top + 42, `${name('bit')} ${col.i} · ${name('open')}`, false, 11, ' gl-sans') +
      `</g>`;
    // the carry to the next block on the left, or out of the byte
    s += wire([[x, top + 27], [x - gap, top + 27]], col.cout);
    s += label(x - gap / 2, top + 19, col.cout, col.cout, 11);
    s += wire([[x + boxW / 2, top + 54], [x + boxW / 2, top + 95]], col.sum);
    s += lamp(x + boxW / 2, top + 108, col.sum, `s${col.i}`);
  }
  // the carry in on the right; the ninth one out on the left, as a lamp in the row of the sum
  const xr = x0 + 8 * (boxW + gap) - gap;
  const cin = res.cols[0].cin;
  s += wire([[xr + gap, top + 27], [xr, top + 27]], cin) + `<text class="${cls('gl-text', cin)}" x="${xr + gap + 4}" y="${top + 31}" font-size="12">c=${cin}</text>`;
  const xl = x0 - gap;
  s += wire([[xl, top + 27], [xl - 18, top + 27], [xl - 18, top + 95]], res.cout);
  s += lamp(xl - 18, top + 108, res.cout, invertB ? 'a ≥ b' : name('ninth'));
  return `${s}</svg>`;
}

/** Eight D latches side by side, with the store switch on the right. */
function drawRegister(reg) {
  const boxW = 72;
  const gap = 26;
  const x0 = 60;
  const xr = x0 + 8 * (boxW + gap) - gap;
  let s = `<svg class="gl-svg" viewBox="0 0 900 215" role="group" aria-label="${L.aria.register}">`;
  s += wire([[x0 - 10, 132], [xr + 16, 132]], reg.store);
  for (let k = 0; k < 8; k++) {
    const i = 7 - k;
    const x = x0 + k * (boxW + gap);
    const d = (reg.d >> i) & 1;
    const q = (reg.q >> i) & 1;
    s += wire([[x + 36, 22], [x + 36, 60]], d) + `<text class="${cls('gl-text', d)}" x="${x + 36}" y="14" text-anchor="middle" font-size="13">d${i}=${d}</text>`;
    s += wire([[x + 36, 132], [x + 36, 114]], reg.store) + dot(x + 36, 132, reg.store);
    s +=
      `<g class="${cls('gl-block', q)}"><rect x="${x}" y="60" width="${boxW}" height="54" rx="7"/>` +
      `<text class="gl-text" x="${x + boxW / 2}" y="84" text-anchor="middle" font-size="12">${name('dLatch')}</text>` +
      `<text class="gl-text" x="${x + boxW / 2}" y="102" text-anchor="middle" font-size="10">${name('bit')} ${i}</text></g>`;
    s += wire([[x + 10, 114], [x + 10, 150]], q) + lamp(x + 10, 163, q, `q${i}`);
  }
  // the switch without a name on its left, where the wire runs; the name stands below it
  s += port(xr + 34, 132, reg.store, '', 'store');
  s += `<text class="gl-text" x="${xr + 34}" y="160" text-anchor="middle" font-size="13">${name('store')}</text>`;
  return `${s}</svg>`;
}

/** The XOR chain over a byte, with the result so far under every gate. */
function drawParity(byte) {
  const pitch = 100;
  const x0 = 80;
  const yBit = 30;
  const yG = 104;
  const yIn = yG + 30;
  let s = `<svg class="gl-svg" viewBox="0 0 900 230" role="group" aria-label="${L.aria.parity}">`;
  const steps = parityChain(byte);
  steps.forEach((step, k) => {
    const gx = x0 + k * pitch;
    const cx = gx + 28;
    s += `<text class="${cls('gl-text gl-big', step.bit)}" x="${cx}" y="${yBit + 8}" text-anchor="middle" font-size="18">${step.bit}</text>`;
    s += wire([[cx, yBit + 16], [cx, yG - 16], [gx - 10, yG - 16], [gx - 10, yG + 10], [gx + 10, yG + 10]], step.bit);
    if (k === 0) s += wire([[gx - 40, yIn], [gx + 10, yIn]], 0) + `<text class="gl-text" x="${gx - 46}" y="${yIn + 5}" text-anchor="end" font-size="14">0</text>`;
    else s += wire([[gx - pitch + 56, yIn], [gx + 10, yIn]], step.before);
    s += gateShape('xor', gx, yG, step.after);
    s += `<text class="${cls('gl-text gl-big', step.after)}" x="${cx}" y="${yG + 74}" text-anchor="middle" font-size="16">${step.after}</text>`;
  });
  const last = x0 + 7 * pitch + 56;
  const p = steps.at(-1).after;
  s += wire([[last, yIn], [last + 30, yIn]], p) + lamp(last + 48, yIn, p, name('check'));
  s += `<text class="gl-text" x="${x0 - 30}" y="${yG + 74}" text-anchor="end" font-size="13">${name('soFar')}</text>`;
  return `${s}</svg>`;
}

/** A truth table; `rows` hold { in, out }, padded with invisible rows to `size`. */
function truthTable(headsIn, headsOut, rows, current, size = rows.length) {
  const cell = (v, first) => `<td class="${[v ? 'is-on' : '', first ? 'gl-first-out' : ''].join(' ').trim()}">${v}</td>`;
  let h = `<table class="gl-truth"><thead><tr>${headsIn.map((x) => `<th scope="col">${x}</th>`).join('')}${headsOut.map((x, k) => `<th scope="col"${k ? '' : ' class="gl-first-out"'}>${x}</th>`).join('')}</tr></thead><tbody>`;
  rows.forEach((r, i) => {
    h += `<tr${i === current ? ' class="is-now"' : ''}>${r.in.map((v) => cell(v)).join('')}${r.out.map((v, k) => cell(v, k === 0)).join('')}</tr>`;
  });
  for (let i = rows.length; i < size; i++) h += `<tr class="gl-filler" aria-hidden="true">${[...headsIn, ...headsOut].map(() => '<td>0</td>').join('')}</tr>`;
  return `${h}</tbody></table>`;
}

/** Puts new markup into a place and gives the focus back to the control that had it. */
function redraw(place, markup) {
  const key = place.contains(document.activeElement) ? document.activeElement.dataset?.focus : null;
  place.innerHTML = markup;
  if (key) place.querySelector(`[data-focus="${key}"]`)?.focus({ preventScroll: true });
}

function setup(box) {
  const asked = new URLSearchParams(location.search).get('circuit');
  const state = {
    station: STATIONS.includes(asked) ? asked : 'gates',
    gate: 'and',
    small: { a: 1, b: 1, c: 0 }, // gates, half and full adder
    a: 178, // byte adder and compare
    b: 40,
    ff: { r: 0, s: 0 },
    ffNets: { q: 0, qn: 1 }, // the nets stay, so the loop keeps its bit
    dl: { d: 1, store: 0 },
    dlNets: { q: 0, qn: 1 },
    reg: { d: 178, q: 0, store: 0 }, // store is a level: while it is 1, q follows d
    parity: 178,
    my: { r: 0, s: 0 },
    myNets: { q: 0, qn: 1 },
    tried: [{ a: 0, b: 0, x: 0, y: 1 }],
  };

  box.innerHTML = `
    <div class="gl-stations" role="group" aria-label="${L.choose}">${STATIONS.map((k) => `<button type="button" class="chip-button" data-station="${k}">${L.stations[k]}</button>`).join('')}</div>
    <div class="gl-stage">${STATIONS.map((k) => `<section class="gl-station" data-panel="${k}" aria-label="${L.stations[k]}"></section>`).join('')}</div>`;

  const bitRow = (row, label) =>
    `<div class="gl-row"><span class="gl-row-label">${label}</span><span class="gl-bits">${[7, 6, 5, 4, 3, 2, 1, 0]
      .map((exp) => `<button type="button" class="gl-bit" data-bit="${row}" data-exp="${exp}" aria-label="${fill(L.bitLabel, { row: label, n: exp })}"></button>`)
      .join('')}</span><span class="gl-row-value" data-value="${row}"></span></div>`;

  /** The parts of a station: hint, controls, drawing, reading, message, table, note. */
  function make(key, { hint, note, readout, message, controls = '', table = false }) {
    const panel = box.querySelector(`[data-panel="${key}"]`);
    panel.innerHTML = `<p class="gl-hint"></p>${controls}<div class="gl-bench"></div><p class="gl-readout"></p>${message ? '<p class="gl-message"></p>' : ''}${table ? '<div class="gl-table"></div>' : ''}<p class="dg-note gl-note"></p>`;
    const $ = (selector) => panel.querySelector(selector);
    const text = (place, forms) => (Array.isArray(forms) ? steady(place, forms) : ((place.textContent = forms ?? ''), () => {}));
    return {
      panel,
      bench: $('.gl-bench'),
      table: $('.gl-table'),
      hint: text($('.gl-hint'), hint),
      note: text($('.gl-note'), note),
      readout: steady($('.gl-readout'), readout),
      readoutPlace: $('.gl-readout'),
      message: message ? steady($('.gl-message'), message) : null,
      messagePlace: $('.gl-message'),
    };
  }

  const showBits = (panel, row, value) => {
    for (const b of panel.querySelectorAll(`[data-bit="${row}"]`)) {
      const on = (value >> Number(b.dataset.exp)) & 1;
      b.textContent = String(on);
      b.setAttribute('aria-pressed', String(Boolean(on)));
    }
    panel.querySelector(`[data-value="${row}"]`).textContent = `= ${value}`;
  };

  // --- the stations ---------------------------------------------------------------
  const gateText = (g, a, b, q) => `${g.toUpperCase()}(${GATES[g].ins === 1 ? a : `${a}, ${b}`}) = ${q}`;
  const gates = make('gates', {
    hint: GATE_ORDER.map((g) => L.gateRules[g]),
    note: [L.notes.gates, L.notes.universal],
    readout: GATE_ORDER.flatMap((g) => combos(2).map(([a, b]) => gateText(g, a, b, GATES[g].fn(a, b)))),
    controls: `<div class="gl-gates" role="group" aria-label="${L.chooseGate}">${GATE_ORDER.map((g) => `<button type="button" class="chip-button" data-gate="${g}">${g.toUpperCase()}</button>`).join('')}</div>`,
    table: true,
  });

  const adderText = (ins) => {
    const total = ins.reduce((x, y) => x + y, 0);
    return fill(L.adderReading, { sum: ins.join(' + '), total, binary: bin(total, 2), s: total & 1, c: total >> 1 });
  };
  const half = make('half-adder', { hint: L.hints['half-adder'], note: L.notes['half-adder'], readout: combos(2).map(adderText), table: true });
  const full = make('full-adder', { hint: L.hints['full-adder'], note: L.notes['full-adder'], readout: combos(3).map(adderText), table: true });

  const byteText = (a, b, res) => fill(L.byteReading, { a, b, total: a + b, binary: `${res.cout ? '1 ' : ''}${bin(res.sum)}` });
  const byte = make('byte-adder', {
    hint: L.hints['byte-adder'],
    note: L.notes['byte-adder'],
    controls: bitRow('a', 'a') + bitRow('b', 'b'),
    readout: [byteText(255, 255, byteAdder(255, 255)), byteText(8, 8, byteAdder(8, 8))],
    message: ['', L.overflow],
  });
  const compareWork = (res, a, b) => fill(L.compareWork, { total: a + (255 - b) + 1, binary: `${res.cout} ${bin(res.sum)}` });
  const compare = make('compare', {
    hint: L.hints.compare,
    note: L.notes.compare,
    controls: bitRow('a', 'a') + bitRow('b', 'b'),
    readout: [L.yes, L.no].map((answer) => fill(L.compareReading, { a: 255, b: 255, answer })),
    message: [compareWork(byteAdder(255, 0, 1, true), 255, 0)],
  });

  const ffText = (s, r, q) => (s && r ? L.ffBoth : s ? L.ffSet : r ? L.ffReset : fill(L.ffHold, { q }));
  const ff = make('flip-flop', { hint: L.hints['flip-flop'], note: L.notes['flip-flop'], readout: [ffText(1, 1), ffText(1, 0), ffText(0, 1), ffText(0, 0, 0), ffText(0, 0, 1)] });

  const latchText = (store, d, q) => (store ? fill(L.latchOn, { line: d ? 'set' : 'reset', q }) : fill(L.latchOff, { q }));
  const latch = make('d-latch', { hint: L.hints['d-latch'], note: L.notes['d-latch'], readout: combos(3).map(([s, d, q]) => latchText(s, d, q)) });

  const registerText = (store, q) => fill(store ? L.registerOn : L.registerOff, { binary: bin(q), value: q });
  const register = make('register', {
    hint: L.hints.register,
    note: L.notes.register,
    controls: bitRow('reg', L.names.input),
    readout: [registerText(1, 255), registerText(0, 255)],
    message: ['', fill(L.registerAhead, { d: 255 })],
  });

  const parityText = (n, p) => (n === 1 ? fill(L.parityOne, { p }) : fill(L.parityReading, { n, kind: n % 2 ? L.odd : L.even, p }));
  const parity = make('parity', {
    hint: L.hints.parity,
    note: L.notes.parity,
    controls: bitRow('parity', L.names.byte),
    readout: Array.from({ length: 9 }, (_, n) => parityText(n, n % 2)),
  });

  const mysteryText = (a, b, x, y) => fill(L.mysteryReading, { a, b, x, y });
  const mystery = make('mystery', {
    hint: L.hints.mystery,
    note: L.notes.mystery,
    readout: combos(4).map(([a, b, x, y]) => mysteryText(a, b, x, y)),
    table: true,
  });

  // --- drawing every station from the state ----------------------------------------
  function draw() {
    const { a, b, c } = state.small;

    // one gate
    const gc = gateCircuit(state.gate);
    const one = GATES[state.gate].ins === 1;
    redraw(gates.bench, drawCircuit(gc, simulate(gc, { a, b }), fill(L.aria.gates, { gate: state.gate.toUpperCase() })));
    gates.readout(gateText(state.gate, a, b, GATES[state.gate].fn(a, b)));
    gates.hint(L.gateRules[state.gate]);
    gates.note(state.gate === 'nand' || state.gate === 'nor' ? L.notes.universal : L.notes.gates);
    for (const button of gates.panel.querySelectorAll('[data-gate]')) button.setAttribute('aria-pressed', String(button.dataset.gate === state.gate));
    const gateRows = combos(one ? 1 : 2).map((ins) => ({ in: ins, out: [GATES[state.gate].fn(ins[0], ins[1] ?? 0)] }));
    const gateNow = gateRows.findIndex((r) => r.in[0] === a && (one || r.in[1] === b));
    gates.table.innerHTML = truthTable(one ? ['a'] : ['a', 'b'], [name('out')], gateRows, gateNow, 4);

    // half and full adder
    for (const [part, n, circuit] of [[half, 2, halfAdderCircuit()], [full, 3, fullAdderCircuit()]]) {
      const ins = n === 2 ? [a, b] : [a, b, c];
      redraw(part.bench, drawCircuit(circuit, simulate(circuit, n === 2 ? { a, b } : { a, b, c }), n === 2 ? L.aria['half-adder'] : L.aria['full-adder']));
      part.readout(adderText(ins));
      const rows = combos(n).map((x) => {
        const total = x.reduce((p, q) => p + q, 0);
        return { in: x, out: [total & 1, total >> 1] };
      });
      const now = rows.findIndex((r) => r.in.every((v, k) => v === ins[k]));
      part.table.innerHTML = truthTable(n === 2 ? ['a', 'b'] : ['a', 'b', 'c'], [name('sum'), name('carry')], rows, now);
    }

    // byte adder and compare
    const sum = byteAdder(state.a, state.b);
    showBits(byte.panel, 'a', state.a);
    showBits(byte.panel, 'b', state.b);
    redraw(byte.bench, drawBlocks(sum, false));
    byte.readout(byteText(state.a, state.b, sum));
    byte.message(sum.cout ? L.overflow : '');
    byte.messagePlace.classList.add('is-bad');
    const cmp = byteAdder(state.a, state.b, 1, true);
    showBits(compare.panel, 'a', state.a);
    showBits(compare.panel, 'b', state.b);
    redraw(compare.bench, drawBlocks(cmp, true));
    compare.readout(fill(L.compareReading, { a: state.a, b: state.b, answer: cmp.cout ? L.yes : L.no }));
    compare.message(compareWork(cmp, state.a, state.b));

    // flip-flop
    const ffc = crossedNorCircuit();
    state.ffNets = simulate(ffc, state.ff, state.ffNets);
    redraw(ff.bench, drawCircuit(ffc, state.ffNets, L.aria['flip-flop']));
    ff.readout(ffText(state.ff.s, state.ff.r, state.ffNets.q));
    ff.readoutPlace.classList.toggle('is-bad', Boolean(state.ff.s && state.ff.r));

    // D latch
    const dlc = dLatchCircuit();
    state.dlNets = simulate(dlc, state.dl, state.dlNets);
    redraw(latch.bench, drawCircuit(dlc, state.dlNets, L.aria['d-latch']));
    latch.readout(latchText(state.dl.store, state.dl.d, state.dlNets.q));

    // register
    if (state.reg.store) state.reg.q = state.reg.d;
    showBits(register.panel, 'reg', state.reg.d);
    redraw(register.bench, drawRegister(state.reg));
    register.readout(registerText(state.reg.store, state.reg.q));
    register.message(!state.reg.store && state.reg.d !== state.reg.q ? fill(L.registerAhead, { d: state.reg.d }) : '');

    // parity
    showBits(parity.panel, 'parity', state.parity);
    redraw(parity.bench, drawParity(state.parity));
    const ones = [...bin(state.parity)].filter((x) => x === '1').length;
    parity.readout(parityText(ones, ones % 2));

    // the mystery circuit and what was tried on it, the newest on top
    const myc = crossedNorCircuit(MYSTERY);
    state.myNets = simulate(myc, state.my, state.myNets);
    redraw(mystery.bench, drawCircuit(myc, state.myNets, L.aria.mystery));
    mystery.readout(mysteryText(state.my.r, state.my.s, state.myNets.q, state.myNets.qn));
    const tried = state.tried.slice(-TRIED).reverse().map((t) => ({ in: [t.a, t.b], out: [t.x, t.y] }));
    mystery.table.innerHTML = `<p class="gl-table-label">${L.tried}</p>${truthTable(['a', 'b'], ['x', 'y'], tried, 0, TRIED)}`;
  }

  // --- choosing a station, flipping switches --------------------------------------------
  function show(key) {
    state.station = key;
    for (const button of box.querySelectorAll('[data-station]')) button.setAttribute('aria-pressed', String(button.dataset.station === key));
    for (const panel of box.querySelectorAll('[data-panel]')) {
      const hidden = panel.dataset.panel !== key;
      panel.classList.toggle('is-hidden', hidden);
      panel.inert = hidden;
    }
  }

  function toggle(station, net) {
    if (['gates', 'half-adder', 'full-adder'].includes(station)) state.small[net] ^= 1;
    else if (station === 'flip-flop') state.ff[net] ^= 1;
    else if (station === 'd-latch') state.dl[net] ^= 1;
    else if (station === 'register') state.reg.store ^= 1;
    else if (station === 'mystery') {
      state.my[net] ^= 1;
      state.myNets = simulate(crossedNorCircuit(MYSTERY), state.my, state.myNets);
      state.tried.push({ a: state.my.r, b: state.my.s, x: state.myNets.q, y: state.myNets.qn });
    }
    draw();
  }

  function flipBit(row, exp) {
    if (row === 'reg') state.reg.d ^= 1 << exp;
    else if (row === 'parity') state.parity ^= 1 << exp;
    else state[row] ^= 1 << exp;
    draw();
  }

  // a block of the byte adder opens as the full adder, with its three bits
  function openBlock(i) {
    const col = byteAdder(state.a, state.b, state.station === 'compare' ? 1 : 0, state.station === 'compare').cols[i];
    state.small = { a: col.ai, b: col.bi, c: col.cin };
    draw();
    show('full-adder');
  }

  function act(target) {
    const panel = target.closest('[data-panel]')?.dataset.panel;
    if (target.dataset.station) show(target.dataset.station);
    else if (target.dataset.gate) {
      state.gate = target.dataset.gate;
      draw();
    } else if (target.dataset.bit) flipBit(target.dataset.bit, Number(target.dataset.exp));
    else if (target.dataset.block) openBlock(Number(target.dataset.block));
    else if (target.dataset.net) toggle(panel, target.dataset.net);
  }

  box.addEventListener('click', (e) => {
    const target = e.target.closest('[data-station], [data-gate], [data-bit], [data-block], [data-net]');
    if (target && box.contains(target)) act(target);
  });
  // the switches and blocks in the drawing are not buttons, so Enter and Space are taught here
  box.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.gl-port, .gl-block[data-block]')) {
      e.preventDefault();
      e.stopPropagation();
      act(e.target);
    }
  });

  // keys only while the focus is in the demonstrator, so the page still scrolls
  keys(
    box,
    [
      ['1 – 9', L.keyStation],
      ['0', L.keyMystery],
      ['← / →', L.keyPrevNext],
      ['A B C D R S', L.keySwitch],
      ['G', L.keyGate],
    ],
    (key) => {
      const at = STATIONS.indexOf(state.station);
      const letter = LETTERS[state.station]?.[key.toLowerCase()];
      if (/^[0-9]$/.test(key)) show(STATIONS[(Number(key) + 9) % 10]);
      else if (key === 'ArrowRight') show(STATIONS[(at + 1) % STATIONS.length]);
      else if (key === 'ArrowLeft') show(STATIONS[(at + STATIONS.length - 1) % STATIONS.length]);
      else if (letter && !(state.station === 'gates' && letter === 'b' && GATES[state.gate].ins === 1)) toggle(state.station, letter);
      else if ((key === 'g' || key === 'G') && state.station === 'gates') {
        state.gate = GATE_ORDER[(GATE_ORDER.indexOf(state.gate) + 1) % GATE_ORDER.length];
        draw();
      } else return false;
      return true;
    },
  );

  draw();
  show(state.station);
}

document.querySelectorAll('[data-gate-lab]').forEach((box) => setup(box));
