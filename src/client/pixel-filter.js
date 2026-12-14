// The pixel filter: a photo of 128 × 128 pixels, in gray one byte per pixel,
// in color three (red, green, blue), and a filter as the same small
// calculation on every one of these bytes:
//
//   brighter  new = old + 40            an addition with carries
//   darker    new = old − 40            a subtraction
//   invert    new = 255 − old           a NOT on every bit
//   b/w       new = old ≥ t ? 255 : 0   a comparison and a decision
//             (in color: first the brightness from r, g, b, then the comparison)
//   blend     new = (old + other) ÷ 2   an addition, then one place to the right
//
// "Step" computes ONE pixel and lays the arithmetic open: the bits, the
// carries, the result, in color one column per channel. "Run" does the rest
// row by row in two seconds, while a counter goes up to 16,384 (in color
// 49,152) and estimates the gate switches (eight full adders per addition,
// about five gates per full adder). A result beyond 0 or 255 is always
// capped there after a comparison, as in every photo app.
//
// Taken over from the LiFi concept demos (pixel-filter) and drawn in the
// platform's own design. Written with ```pixel-filter in Markdown
// (remark-knowledge.mjs); the labels come from the page
// (data-pixel-filter-labels on <body>). The photos are the AI-generated ones
// of the photo digitiser in knowledge/media/photos/.
//
// Nothing may move when a setting changes, on the page as in full screen,
// where the frame would otherwise scale the whole anew (Nicolas,
// 2026-12-14): every text that changes keeps the size of its largest form
// (steady() in demo-frame.js), the threshold keeps its row when it is not
// needed, and the arithmetic is as high as its tallest table.
import { keys, steady } from './demo-frame.js';

const L = JSON.parse(document.body.dataset.pixelFilterLabels ?? '{}');
const PHOTOS = '/media/photos/';
const MOTIFS = ['parrot', 'sunset', 'lighthouse'];
const N = 128;
const TOTAL = N * N;
const PLUS = 40;
const GATES_PER_ADD = 8 * 5; // eight full adders of about five gates each
const RUN_MS = 2000;
const FILTERS = [
  { key: 'brighter', op: 'add' },
  { key: 'darker', op: 'sub' },
  { key: 'invert', op: 'not' },
  { key: 'bw', op: 'cmp' },
  { key: 'blend', op: 'blend' },
];

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);
const lang = document.documentElement.lang || 'en';
const number = new Intl.NumberFormat(lang);
const bits = (v) => v.toString(2).padStart(8, '0');
const b9 = (v) => ' ' + bits(v); // nine columns: room for the ninth carry
const luma = (r, g, b) => Math.round(0.299 * r + 0.587 * g + 0.114 * b);

/** The carries of a + b, the ninth (out of bit 7) first, then one per column. */
function carriesOf(a, b) {
  let carry = 0;
  const out = [];
  for (let i = 0; i < 8; i++) {
    const s = ((a >> i) & 1) + ((b >> i) & 1) + carry;
    carry = s > 1 ? 1 : 0;
    out.unshift(carry);
  }
  out.push(0);
  return out;
}

/** One byte through the filter: the raw result, the stored one, and whether it left 0…255. */
function computeByte(op, old, other, threshold) {
  if (op === 'add') {
    const raw = old + PLUS;
    return { raw, val: Math.min(raw, 255), over: raw > 255 };
  }
  if (op === 'sub') {
    const raw = old - PLUS;
    return { raw, val: Math.max(raw, 0), over: raw < 0 };
  }
  if (op === 'not') return { raw: 255 - old, val: 255 - old, over: false };
  if (op === 'cmp') return { raw: old, val: old >= threshold ? 255 : 0, over: false };
  const raw = old + other; // blend: nine bits, then one place to the right
  return { raw, val: raw >> 1, over: false };
}

const cell = (bitText, dec = '') => `<td><span class="pf-bits">${bitText}</span><span class="pf-dec">${dec}</span></td>`;

function setup(box, id) {
  const state = { motif: 0, rgb: false, filter: 0, threshold: 128, src: null, other: null, out: null, next: 0, running: false, last: null };
  const photos = {}; // motif -> { rgb, gray }, both three bytes per pixel
  let ready = false;

  // Two groups, so that full screen can set the pictures beside the
  // settings and the arithmetic; on the page they dissolve (display:
  // contents) and the parts keep this order: settings, rule, pictures,
  // buttons, arithmetic, counter (order in site.css).
  box.innerHTML = `
    <div class="pf-group pf-pictures">
      <div class="pd-pair">
        <div class="pd-side">
          <span class="dg-label pd-caption" data-out="before"></span>
          <div class="pd-frame"><canvas class="pd-canvas pd-pixelated pf-canvas" data-canvas="src" width="${N}" height="${N}" role="img" aria-label="${L.beforeAlt}"></canvas></div>
        </div>
        <div class="pd-side">
          <span class="dg-label pd-caption" data-out="after"></span>
          <div class="pd-frame"><canvas class="pd-canvas pd-pixelated pf-canvas" data-canvas="out" width="${N}" height="${N}" role="img" aria-label="${L.afterAlt}"></canvas><p class="pf-placeholder">${L.placeholder}</p></div>
        </div>
      </div>
      <div class="pf-actions">
        <button type="button" class="button" data-act="step">${L.step}</button>
        <button type="button" class="button" data-act="run">${L.run}</button>
        <button type="button" class="button button-quiet" data-act="reset">${L.reset}</button>
      </div>
      <p class="pf-edge" data-out="edge"></p>
    </div>
    <div class="pf-group pf-controls">
      <div class="pf-settings">
        <div class="dg-choices" role="group" aria-label="${L.picture}">
          <span class="dg-label">${L.picture}</span>
          ${MOTIFS.map((m, i) => `<button type="button" class="pd-motif" data-motif="${i}" aria-label="${L.motifs[m]}" title="${L.motifs[m]}"><img src="${PHOTOS}${m}.png" alt="" width="40" height="40"></button>`).join('')}
        </div>
        <div class="dg-choices" role="group" aria-label="${L.bytesPerPixel}">
          <span class="dg-label">${L.bytesPerPixel}</span>
          <button type="button" class="chip-button" data-rgb="0">${L.gray}</button>
          <button type="button" class="chip-button" data-rgb="1">${L.color}</button>
        </div>
        <div class="dg-choices" role="group" aria-label="${L.filter}">
          <span class="dg-label">${L.filter}</span>
          ${FILTERS.map((f, i) => `<button type="button" class="chip-button" data-filter="${i}">${L.filters[f.key].label}</button>`).join('')}
        </div>
        <div class="pf-threshold">
          <label class="dg-label" for="pf-threshold-${id}">${L.threshold}</label>
          <input type="range" class="dg-range" id="pf-threshold-${id}" min="0" max="255" value="128">
          <span class="pf-threshold-value">128</span>
        </div>
      </div>
      <p class="pf-rule" data-out="rule"></p>
      <p class="pf-hint" data-out="hint"></p>
      <div class="pf-work"><div class="pf-live" data-out="work" aria-live="polite"></div></div>
      <div class="pf-counter"><p class="pf-ops" data-out="ops"></p><p data-out="gates"></p></div>
    </div>
    <p class="dg-note">${L.credit}</p>`;

  const $ = (selector) => box.querySelector(selector);
  const out = (name) => $(`[data-out="${name}"]`);
  const srcCanvas = $('[data-canvas="src"]');
  const outCanvas = $('[data-canvas="out"]');
  const placeholder = $('.pf-placeholder');
  const thresholdBox = $('.pf-threshold');
  const thresholdInput = $('.pf-threshold input');
  const motifButtons = [...box.querySelectorAll('[data-motif]')];
  const modeButtons = [...box.querySelectorAll('[data-rgb]')];
  const filterButtons = [...box.querySelectorAll('[data-filter]')];
  const channels = () => (state.rgb ? 3 : 1);
  const filter = () => FILTERS[state.filter];
  const work = out('work');

  /** One pixel: in gray one byte (copied to all three channels), in color three bytes in turn. */
  function computePixel(i) {
    const { op } = filter();
    const s = state.src;
    const o = state.other;
    const res = { index: i, chans: [] };
    if (op === 'cmp' && state.rgb) {
      // black and white in color compares the brightness, not the single channels
      const l = luma(s[3 * i], s[3 * i + 1], s[3 * i + 2]);
      const v = l >= state.threshold ? 255 : 0;
      res.lum = l;
      res.rgb = [s[3 * i], s[3 * i + 1], s[3 * i + 2]];
      res.chans.push({ old: l, val: v, raw: l, over: false });
      state.out.fill(v, 3 * i, 3 * i + 3);
      return res;
    }
    for (let c = 0; c < channels(); c++) {
      const r = computeByte(op, s[3 * i + c], o[3 * i + c], state.threshold);
      res.chans.push({ old: s[3 * i + c], other: o[3 * i + c], ...r });
      if (state.rgb) state.out[3 * i + c] = r.val;
      else state.out.fill(r.val, 3 * i, 3 * i + 3);
    }
    return res;
  }

  // Pixels not yet computed stay transparent, so the after picture shows
  // nothing of the result in advance. The current pixel gets a small cross.
  function paint(canvas, data, upto, mark) {
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(N, N);
    const d = img.data;
    for (let i = 0; i < upto; i++) {
      d[4 * i] = data[3 * i];
      d[4 * i + 1] = data[3 * i + 1];
      d[4 * i + 2] = data[3 * i + 2];
      d[4 * i + 3] = 255;
    }
    if (mark != null) {
      const x = mark % N;
      const y = Math.floor(mark / N);
      const dot = (px, py) => {
        if (px < 0 || py < 0 || px >= N || py >= N) return;
        const k = 4 * (py * N + px);
        [d[k], d[k + 1], d[k + 2], d[k + 3]] = [245, 166, 35, 255];
      };
      for (let r = 1; r <= 3; r++) {
        dot(x - r, y);
        dot(x + r, y);
        dot(x, y - r);
        dot(x, y + r);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function paintAll() {
    if (!ready) return;
    const mark = state.last ? state.last.index : null;
    paint(srcCanvas, state.src, TOTAL, mark);
    paint(outCanvas, state.out, state.next, mark);
    placeholder.hidden = state.next > 0;
  }

  // The arithmetic of one pixel as a small table, the bits in nine columns.
  function workHtml(p) {
    const { op } = filter();
    const rgb = state.rgb && p.chans.length === 3;
    const answer = (v) => (v >= state.threshold ? L.yesWhite : L.noBlack);
    const rows = [];
    const notes = [];
    const add = (label, cells, result = false) => rows.push({ label, cells, result });
    const each = (f) => p.chans.map(f);

    if (op === 'cmp' && state.rgb) {
      L.channels.forEach((name, c) => add(name, [cell(b9(p.rgb[c]), p.rgb[c])]));
      add(L.rows.brightness, [cell(b9(p.lum), p.lum)], true);
      add(L.rows.threshold, [cell(b9(state.threshold), state.threshold)]);
      add(L.rows.result, [cell(b9(p.chans[0].val), p.chans[0].val)], true);
      notes.push(fill(L.notes.brightness, { l: p.lum, t: state.threshold, answer: answer(p.lum) }));
    } else if (op === 'add' || op === 'blend') {
      const second = (c) => (op === 'add' ? PLUS : c.other);
      add(L.rows.old, each((c) => cell(b9(c.old), c.old)));
      add(op === 'add' ? '+ 40' : L.rows.other, each((c) => cell(b9(second(c)), second(c))));
      add(L.rows.carries, each((c) => cell(carriesOf(c.old, second(c)).map((k) => (k ? '<span class="pf-carry">1</span>' : ' ')).join(''))));
      if (op === 'add') {
        const over = p.chans.some((c) => c.over);
        add(over ? L.rows.sum : L.rows.result, each((c) => (c.over ? cell(`<span class="pf-carry">1</span>${bits(c.raw - 256)}`, c.raw) : cell(b9(c.val), c.val))), true);
        if (over) {
          add('> 255?', each((c) => cell(c.over ? ` ${L.yesCap}` : ` ${L.no}`)), true);
          notes.push(L.notes.capped);
        } else notes.push(L.notes.fits);
      } else {
        add(L.rows.sum, each((c) => cell(`${c.raw > 255 ? '1' : ' '}${bits(c.raw & 255)}`, c.raw)), true);
        add('÷ 2', each((c) => cell(b9(c.val), c.val)), true);
        notes.push(L.notes.half);
      }
    } else if (op === 'sub') {
      add(L.rows.old, each((c) => cell(b9(c.old), c.old)));
      add('− 40', each(() => cell(b9(PLUS), PLUS)));
      add(L.rows.result, each((c) => cell(b9(c.val), c.val)), true);
      const below = p.chans.filter((c) => c.over);
      notes.push(below.length ? fill(L.notes.floored, { values: below.map((c) => c.raw).join(', ') }) : L.notes.subtract);
    } else if (op === 'not') {
      add(L.rows.old, each((c) => cell(b9(c.old), c.old)));
      add(L.rows.invert, each((c) => cell(b9(c.val), c.val)), true);
      notes.push(fill(L.notes.invert, { n: p.chans.length * 8 }));
    } else {
      add(L.rows.old, each((c) => cell(b9(c.old), c.old)));
      add(L.rows.threshold, each(() => cell(b9(state.threshold), state.threshold)));
      add(L.rows.result, each((c) => cell(b9(c.val), c.val)), true);
      notes.push(fill(L.notes.compare, { v: p.chans[0].old, t: state.threshold, answer: answer(p.chans[0].old) }));
    }

    const head = fill(L.head, { i: number.format(p.index + 1), n: number.format(TOTAL), row: Math.floor(p.index / N), col: p.index % N }) + (rgb ? L.headRgb : '');
    const top = rgb ? `<tr><th></th>${L.channels.map((name, c) => `<th class="pf-ch-${'rgb'[c]}">${name}</th>`).join('')}</tr>` : '';
    const body = rows.map((r) => `<tr${r.result ? ' class="pf-result"' : ''}><td class="pf-row">${r.label}</td>${r.cells.join('')}</tr>`).join('');
    return `<p class="pf-head">${head}</p><div class="pf-table"><table>${top}${body}</table></div>${notes.map((n) => `<p class="pf-note">${n}</p>`).join('')}`;
  }

  const explain = (p) => (work.innerHTML = workHtml(p));
  const doneNote = () => `<p class="pf-note pf-done">${fill(L.notes.done, { n: number.format(TOTAL) })}</p>`;
  const idleHtml = (rgb) => `<p class="pf-idle">${fill(L.idle, { bytes: rgb ? L.threeBytes : L.oneByte })}</p>`;
  const idle = () => (work.innerHTML = idleHtml(state.rgb));

  // The arithmetic of every filter in gray and in color, once for a bright
  // and once for a dark pixel, with the note after a run: invisible in the
  // same grid cell as the live arithmetic, so that its place is as high as
  // the tallest of them at every width.
  function sizers() {
    const saved = { ...state };
    const forms = [idleHtml(false), idleHtml(true)];
    FILTERS.forEach((_, f) => {
      for (const rgb of [false, true]) {
        for (const v of [250, 10]) {
          Object.assign(state, { filter: f, rgb, threshold: 255, src: new Uint8Array([v, v, v]), other: new Uint8Array([255, 255, 255]), out: new Uint8Array(3) });
          const p = computePixel(0);
          p.index = TOTAL - 1;
          forms.push(workHtml(p) + doneNote());
        }
      }
    });
    Object.assign(state, saved);
    return forms.map((html) => `<div class="pf-sizer" aria-hidden="true">${html}</div>`).join('');
  }
  $('.pf-work').insertAdjacentHTML('afterbegin', sizers());

  // the texts that change, each as large as its largest form from the start
  const both = (f) => FILTERS.flatMap((x) => [f(x, false), f(x, true)]);
  const opsPerPixel = (op, rgb) => (op === 'cmp' && rgb ? 1 : rgb ? 3 : 1);
  const show = {
    rule: steady(out('rule'), FILTERS.map((f) => (f.op === 'cmp' ? fill(L.filters.bw.rule, { t: 255 }) : L.filters[f.key].rule))),
    hint: steady(out('hint'), both((f, rgb) => L.filters[f.key].hint + (rgb && f.op !== 'cmp' ? L.perChannel : ''))),
    edge: steady(out('edge'), [L.edge]),
    before: steady(out('before'), [L.oneByte, L.threeBytes].map((bytes) => fill(L.before, { n: number.format(TOTAL), bytes }))),
    after: steady(out('after'), [L.afterEmpty, L.afterBusy, fill(L.afterDone, { n: number.format(TOTAL) })]),
    ops: steady(out('ops'), both((f, rgb) => fill(L.counter, { unit: L.filters[f.key].unit, n: number.format(TOTAL * opsPerPixel(f.op, rgb)), all: number.format(TOTAL * opsPerPixel(f.op, rgb)) }))),
    gates: steady(out('gates'), [fill(L.gates, { n: number.format(TOTAL * 3 * (GATES_PER_ADD + 8)) }) + L.gatesDone]),
  };

  function updateCounter() {
    const { key, op } = filter();
    const perPixel = op === 'cmp' && state.rgb ? 1 : channels();
    const n = state.next * perPixel;
    show.ops(fill(L.counter, { unit: L.filters[key].unit, n: number.format(n), all: number.format(TOTAL * perPixel) }));
    const gates = op === 'not' ? n * 8 : op === 'blend' ? n * (GATES_PER_ADD + 8) : n * GATES_PER_ADD;
    show.gates(n === 0 ? '' : fill(L.gates, { n: number.format(gates) }) + (state.next === TOTAL ? L.gatesDone : ''));
    show.after(state.next === 0 ? L.afterEmpty : state.next === TOTAL ? fill(L.afterDone, { n: number.format(TOTAL) }) : L.afterBusy);
  }

  function stepOne() {
    if (state.next >= TOTAL) return;
    state.last = computePixel(state.next);
    state.next += 1;
  }

  function doStep() {
    if (!ready || state.running || state.next >= TOTAL) return;
    stepOne();
    explain(state.last);
    paintAll();
    updateCounter();
  }

  function doRun() {
    if (!ready || state.running || state.next >= TOTAL) return;
    state.running = true;
    const start = state.next;
    const t0 = performance.now();
    // setTimeout rather than requestAnimationFrame: it keeps going in a tab in the background
    const tick = () => {
      const share = Math.min(1, (performance.now() - t0) / RUN_MS);
      const target = start + Math.floor((TOTAL - start) * share);
      while (state.next < target) stepOne();
      paintAll();
      updateCounter();
      if (state.next < TOTAL) {
        setTimeout(tick, 16);
        return;
      }
      state.running = false;
      explain(state.last);
      work.insertAdjacentHTML('beforeend', doneNote());
    };
    setTimeout(tick, 0);
  }

  function reset() {
    const { key, op } = filter();
    motifButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.motif)));
    modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rgb === (state.rgb ? '1' : '0'))));
    filterButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.filter)));
    box.classList.toggle('is-gray', !state.rgb);
    // the threshold keeps its row while another filter is chosen
    thresholdBox.classList.toggle('is-off', op !== 'cmp');
    thresholdInput.disabled = op !== 'cmp';
    show.rule(op === 'cmp' ? fill(L.filters.bw.rule, { t: state.threshold }) : L.filters[key].rule);
    show.hint(L.filters[key].hint + (state.rgb && op !== 'cmp' ? L.perChannel : ''));
    show.edge(op === 'add' || op === 'sub' ? L.edge : '');
    show.before(fill(L.before, { n: number.format(TOTAL), bytes: state.rgb ? L.threeBytes : L.oneByte }));
    state.out = new Uint8Array(TOTAL * 3);
    state.next = 0;
    state.last = null;
    state.running = false;
    if (ready) {
      const pick = (m) => photos[MOTIFS[m]][state.rgb ? 'rgb' : 'gray'];
      state.src = pick(state.motif);
      state.other = pick((state.motif + 1) % MOTIFS.length);
    }
    idle();
    paintAll();
    updateCounter();
  }

  const set = (changes) => {
    if (state.running) return;
    Object.assign(state, changes);
    reset();
  };

  for (const b of motifButtons) b.addEventListener('click', () => set({ motif: Number(b.dataset.motif) }));
  for (const b of modeButtons) b.addEventListener('click', () => set({ rgb: b.dataset.rgb === '1' }));
  for (const b of filterButtons) b.addEventListener('click', () => set({ filter: Number(b.dataset.filter) }));
  thresholdInput.addEventListener('input', () => {
    $('.pf-threshold-value').textContent = thresholdInput.value;
    set({ threshold: Number(thresholdInput.value) });
  });
  $('[data-act="step"]').addEventListener('click', doStep);
  $('[data-act="run"]').addEventListener('click', doRun);
  $('[data-act="reset"]').addEventListener('click', () => set({}));

  // keys only while the focus is in the demonstrator, so the page still scrolls
  keys(
    box,
    [
      ['S', L.keyStep],
      ['R', L.keyRun],
      ['0', L.keyReset],
      ['1 – 5', L.keyFilter],
      ['C', L.keyColor],
      ['N', L.keyPicture],
    ],
    (key) => {
      if (key === 's' || key === 'S') doStep();
      else if (key === 'r' || key === 'R') doRun();
      else if (key === '0') set({});
      else if (key >= '1' && key <= String(FILTERS.length)) set({ filter: Number(key) - 1 });
      else if (key === 'c' || key === 'C') set({ rgb: !state.rgb });
      else if (key === 'n' || key === 'N') set({ motif: (state.motif + 1) % MOTIFS.length });
      else return false;
      return true;
    },
  );

  reset();
  Promise.all(
    MOTIFS.map(
      (m) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = N;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, N, N);
            const d = ctx.getImageData(0, 0, N, N).data;
            const rgb = new Uint8Array(TOTAL * 3);
            const gray = new Uint8Array(TOTAL * 3);
            for (let i = 0; i < TOTAL; i++) {
              rgb[3 * i] = d[4 * i];
              rgb[3 * i + 1] = d[4 * i + 1];
              rgb[3 * i + 2] = d[4 * i + 2];
              gray.fill(luma(d[4 * i], d[4 * i + 1], d[4 * i + 2]), 3 * i, 3 * i + 3);
            }
            photos[m] = { rgb, gray };
            resolve();
          };
          img.onerror = reject;
          img.src = `${PHOTOS}${m}.png`;
        }),
    ),
  ).then(
    () => {
      ready = true;
      reset();
    },
    () => {
      work.innerHTML = `<p class="pf-idle">${L.noPhotos}</p>`;
    },
  );
}

document.querySelectorAll('[data-pixel-filter]').forEach((box, i) => setup(box, i));
