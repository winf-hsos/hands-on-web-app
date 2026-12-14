/* Figures of the deck for lessons, rendered by stagekit's tools/figures.py with
 * ?theme=light. Every function returns a complete SVG from draw.js; the drawings
 * are the same as on the slides (deck.js), so they change with the deck. */
"use strict";

(function () {
  const d = window.draw, k12 = window.deck12;
  const { bits, spaced, G, FN, PIXEL, PLUS, T } = k12;
  // 16 units of room above and below, since some labels reach past the viewBox
  function rand(svg, bottom = 16, top = 16) {
    const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    const height = h + top + bottom;
    return svg
      .replace(/^<svg[^>]*viewBox="[^"]*"([^>]*)>/, `<svg width="${w}" height="${height}" viewBox="0 0 ${w} ${height}"$1><g transform="translate(0 ${top})">`)
      .replace(/<\/svg>$/, "</g></svg>");
  }

  // the toolbox: and, or, xor, not, each with symbol, name and table
  function toolbox() {
    const c = d.colors();
    const parts = [];
    const k = 2.2, gw = 56 * k, gh = 40 * k;
    ["and", "or", "xor", "not"].forEach((type, i) => {
      const x0 = 40 + i * 410, gx = x0 + 100, gy = 20;
      const one = type === "not";
      const wires = one ? [d.wire([[gx - 60, gy + gh / 2], [gx, gy + gh / 2]], false)]
        : [d.wire([[gx - 60, gy + 10 * k], [gx, gy + 10 * k]], false), d.wire([[gx - 60, gy + 30 * k], [gx, gy + 30 * k]], false)];
      wires.push(d.wire([[gx + gw, gy + gh / 2], [gx + gw + 60, gy + gh / 2]], false));
      parts.push(...d.layers(wires, [G(type, gx, gy, false, k)]));
      parts.push(d.label(gx + gw / 2, gy + gh + 60, type, { size: 48, color: c.white, anchor: "middle", mono: true }));
      const rows = (one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]).map((r) => [...r, FN[type](r[0], r[1] ?? 0)]);
      const headers = one ? ["a", T("out", "aus")] : ["a", "b", T("out", "aus")];
      const tw = d.table.width(headers.length);
      parts.push(d.table(gx + gw / 2 - tw / 2, gy + gh + 110, headers, rows));
    });
    return d.svg(1680, 490, ...parts);
  }

  // the flip-flop in the state that shows the memory: set back to 0, q stays 1
  const flipFlop = () => k12.latch(null, 2);

  // half adder: circuit left, table right, carry column highlighted
  function halfAdder() {
    // the slide centres the circuit with translate(340,0); here it starts at the left, the table beside it
    const circuit = k12.half(null, 1).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace("translate(340,0)", "translate(0,0)");
    const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [a, b, (a + b) & 1, (a + b) >> 1]);
    const table = d.table(960, 100, ["a", "b", T("sum", "Summe"), T("carry", "Übertrag")], rows, { cw: 170, rh: 60, size: 40 });
    return rand(d.svg(1700, 480, circuit, table), 0);
  }

  const byteAdder = () => rand(k12.byte(), 0);
  const parity = () => k12.parity(false);

  // the pixel grid with values (the example pixel marked) and the arithmetic next to it
  async function pixelGrid() {
    const c = d.colors();
    const vals = (await k12.pixelValues()) || [[178, 180, 190, 200, 210, 215, 220, 225], [170, 175, 185, 195, 205, 212, 218, 222], [160, 168, 178, 190, 200, 208, 214, 220], [150, 158, 170, 182, 194, 204, 210, 216], [140, 148, 160, 172, 186, 198, 206, 212], [130, 138, 150, 164, 178, 192, 202, 208], [120, 128, 140, 156, 170, 186, 198, 204], [110, 118, 130, 148, 164, 180, 194, 200]];
    let best = [0, 0], bestDiff = 999;
    vals.forEach((row, r) => row.forEach((v, j) => { const diff = Math.abs(v - PIXEL); if (diff < bestDiff) { bestDiff = diff; best = [r, j]; } }));
    const ex = vals[best[0]][best[1]];
    const parts = [], cell = 70, x0 = 20, y0 = 20;
    vals.forEach((row, r) => row.forEach((v, j) => {
      const x = x0 + j * cell, y = y0 + r * cell;
      parts.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="rgb(${v},${v},${v})" stroke="${c.bg}" stroke-width="2"/>`);
      parts.push(d.label(x + cell / 2, y + cell / 2 + 9, String(v), { size: 20, color: v < 128 ? "#e6e9ec" : "#000", anchor: "middle", mono: true }));
    }));
    parts.push(`<rect x="${x0 + best[1] * cell}" y="${y0 + best[0] * cell}" width="${cell}" height="${cell}" fill="none" stroke="${c.yellow}" stroke-width="5"/>`);
    parts.push(d.label(x0 + 4 * cell, y0 + 8 * cell + 44, "8 \u00d7 8 pixels from the parrot's beak", { size: 32, color: c.gray, anchor: "middle" }));
    // the arithmetic on the right: old, + 40, carries, new; digits aligned
    const tx = 760, ty = 120, lh = 62;
    const sp = (v) => " " + spaced(bits(v));
    const rowsTxt = [["old", sp(ex), String(ex), c.light], ["+ 40", sp(PLUS), String(PLUS), c.light]];
    rowsTxt.forEach(([lab, b, dec, col], i) => {
      parts.push(d.label(tx, ty + i * lh, lab, { size: 32, color: c.gray, mono: true }));
      parts.push(d.label(tx + 140, ty + i * lh, b, { size: 48, color: col, mono: true }));
      parts.push(d.label(tx + 780, ty + i * lh, dec, { size: 48, color: col, anchor: "end", mono: true }));
    });
    parts.push(d.label(tx + 140, ty + 2 * lh, k12.carriesRow(ex, PLUS), { size: 48, color: c.yellow, mono: true }));
    parts.push(d.line(tx, ty + 2 * lh + 18, tx + 790, ty + 2 * lh + 18, { color: c.light, width: 3 }));
    parts.push(d.label(tx, ty + 3 * lh + 6, "new", { size: 32, color: c.white, mono: true }));
    parts.push(d.label(tx + 140, ty + 3 * lh + 6, sp(ex + PLUS), { size: 48, color: c.white, mono: true }));
    parts.push(d.label(tx + 780, ty + 3 * lh + 6, String(ex + PLUS), { size: 48, color: c.white, anchor: "end", mono: true }));
    parts.push(d.label(tx, ty + 4 * lh + 30, "the same addition as in the byte adder, once per pixel", { size: 32, color: c.gray }));
    return d.svg(1600, 660, ...parts);
  }

  // xor with a key: there and back
  function xorKey() {
    const c = d.colors();
    const msg = "01101001", key = "11001010";
    const secret = bits(parseInt(msg, 2) ^ parseInt(key, 2));
    const back = bits(parseInt(secret, 2) ^ parseInt(key, 2));
    const parts = [];
    const block = (x, y, rows) => rows.forEach(([lab, b, hot], i) => {
      const y1 = y + i * 62;
      parts.push(d.label(x, y1, lab, { size: 32, color: hot ? c.white : c.gray, mono: true }));
      parts.push(d.label(x + 200, y1, spaced(b), { size: 48, color: hot ? c.yellow : c.light, mono: true }));
      if (i === 1) parts.push(d.line(x, y1 + 18, x + 620, y1 + 18, { color: c.light, width: 3 }));
    });
    block(40, 60, [["message", msg, false], ["xor key", key, false], ["secret", secret, true]]);
    block(880, 60, [["secret", secret, false], ["xor key", key, false], ["message", back, true]]);
    parts.push(d.label(360, 290, "encrypt: xor with the key", { size: 32, color: c.gray, anchor: "middle" }));
    parts.push(d.label(1200, 290, "decrypt: xor with the same key", { size: 32, color: c.gray, anchor: "middle" }));
    return d.svg(1680, 320, ...parts);
  }

  window.figures = { "full-adder": () => rand(k12.full(), 0), "shift-wiring": () => rand(k12.shift(2), 0), "gates-toolbox": () => rand(toolbox(), 0), "flip-flop-holds": flipFlop, "half-adder": halfAdder, "byte-adder": byteAdder,
                     "pixel-grid-addition": pixelGrid, "parity-chain": parity, "xor-key": xorKey,
                     // the four-bit wheel from -8 to +7, and flip and add one on it (lesson logic-gates)
                     "number-wheel": () => rand(window.drawWheelSigned(null, 3), 0), "flip-wheel": () => rand(window.drawWheelFlip(null, 2), 0) };
})();
