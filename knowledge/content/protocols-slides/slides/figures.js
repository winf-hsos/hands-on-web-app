// Drawings of "Protocols" (docs/figures.md): 1600 units wide, sizes 32 and
// 48 only, still pictures in their final state. Every scene is a function of
// the language and of a build-up step, so the deck protocols-slides can show
// the same scenes step by step: it loads a copy of this file
// (slides/figures.js) and calls window.protocolScenes.
//
// Sent colors are drawn in the theme's red, green, blue and white, the light
// of the room in gray of varying strength; yellow marks the place the text is
// about. Red text only appears where nothing is sent (the specification).
(function () {
  const d = window.draw;

  const ALPHABET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // A codebook with three colors and three symbols per character, as a team
  // might build it in challenge 2: character k gets the digits of k in base 3,
  // 0 red, 1 green, 2 blue. 3 x 3 x 3 = 27 groups, one per character.
  const group = (ch) => {
    const k = ALPHABET.indexOf(ch);
    return ['rgb'[Math.floor(k / 9)], 'rgb'[Math.floor(k / 3) % 3], 'rgb'[k % 3]].join('');
  };
  const encode = (text) => [...text].map(group).join('');

  const PRE = 'rbrbrb';
  const DATA = encode('HIT');            // nine data symbols
  const DATA2 = encode('GO');            // six

  // The light of the room: a fixed pseudo-random sequence, the same in every
  // scene, so the stream looks the same wherever it comes back. Gray of
  // varying strength, and at a few fixed places a reddish value, as a lamp
  // or a shadow produces it by itself.
  const REDDISH = [6, 19, 33, 61, 72];
  const ROOM = (() => {
    let z = 4711;
    const next = () => { z = (z * 1103515245 + 12345) % 2147483648; return z / 2147483648; };
    return Array.from({ length: 90 }, (_, i) => (REDDISH.includes(i) ? 'q' : 0.18 + next() * 0.4));
  })();

  const rect = (x, y, w, h, fill, extra = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}"${extra}/>`;
  const triangle = (cx, y, fill) =>
    `<polygon points="${cx - 14},${y + 24} ${cx + 14},${y + 24} ${cx},${y}" fill="${fill}"/>`;
  const frame = (x, y, w, h, color, dashed) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="${color}" stroke-width="4"${dashed ? ' stroke-dasharray="12 8"' : ''}/>`;

  // One cell of a stream: a sent symbol (r, g, b, w), the room (a number or
  // q for a reddish value) or nothing at all (x: no light).
  function cell(c, x, y, w, h, sym) {
    const light = { r: c.red, g: c.green, b: c.blue, w: c.white };
    if (sym === 'x') return `<rect x="${x + 1}" y="${y + 1}" width="${w - 5}" height="${h - 2}" rx="3" fill="none" stroke="${c.dark}" stroke-width="2"/>`;
    if (sym === 'q') return rect(x, y, w - 3, h, c.red, ' fill-opacity="0.4"');
    if (typeof sym === 'number') return rect(x, y, w - 3, h, c.gray, ` fill-opacity="${sym.toFixed(2)}"`);
    return rect(x, y, w - 3, h, light[sym]);
  }

  // A stream of n cells from x0: the room, with sent symbols laid over it.
  function stream(c, x0, y, w, h, n, sent) {
    const parts = [];
    for (let i = 0; i < n; i += 1) {
      const sym = sent[i] !== undefined ? sent[i] : ROOM[i];
      parts.push(cell(c, x0 + i * w, y, w, h, sym));
    }
    return parts;
  }
  const at = (start, symbols) => Object.fromEntries([...symbols].map((s, k) => [start + k, s]));

  const scenes = {};
  // Size of a side note in a picture: 32 in the lesson, whose figures know
  // no smaller size; the deck sets 20 so that a note stays quiet on a slide.
  scenes.noteSize = 32;

  // What a running receiver sees: 70 cells of 20 from x 100, the message
  // (nine symbols, HIT) in cells 30 to 38, the room around it.
  scenes.stream = (t) => {
    const c = d.colors();
    const x0 = 100, w = 20, y = 90, h = 130;
    const parts = stream(c, x0, y, w, h, 70, at(30, DATA));
    parts.push(
      d.label(x0 + 15 * w, 0, t('der Raum', 'the room'), { anchor: 'middle', centerY: 270, color: c.gray }),
      d.label(x0 + 34.5 * w, 0, t('die Nachricht', 'the message'), { anchor: 'middle', centerY: 270 }),
      d.label(x0 + 55 * w, 0, t('der Raum', 'the room'), { anchor: 'middle', centerY: 270, color: c.gray }),
      d.label(x0 + 30 * w, 0, '?', { size: 48, anchor: 'middle', centerY: 50, color: c.yellow }),
      d.label(x0 + 39 * w, 0, '?', { size: 48, anchor: 'middle', centerY: 50, color: c.yellow }),
    );
    return d.svg(1600, 300, ...parts);
  };

  // The same stream with the preamble in cells 24 to 29 in front of the
  // message, framed white; the end is still open.
  scenes.preamble = (t) => {
    const c = d.colors();
    const x0 = 100, w = 20, y = 90, h = 130;
    const parts = stream(c, x0, y, w, h, 70, { ...at(24, PRE), ...at(30, DATA) });
    parts.push(
      frame(x0 + 24 * w - 6, y - 6, 6 * w + 9, h + 12, c.white),
      d.label(x0 + 27 * w, 0, t('Präambel', 'preamble'), { anchor: 'middle', centerY: 50 }),
      d.label(x0 + 34.5 * w, 0, t('die Nachricht', 'the message'), { anchor: 'middle', centerY: 270 }),
      d.label(x0 + 39 * w, 0, '?', { size: 48, anchor: 'middle', centerY: 50, color: c.yellow }),
    );
    return d.svg(1600, 300, ...parts);
  };

  // The same room twice. Above, the start pattern is a single red: the
  // sender sends one red in cell 50 and the message after it, and every
  // reddish value of the room before is a false start (cells 6, 19, 33).
  // Below, the pattern is red-blue three times in cells 50 to 55 and is found
  // once. The sent start pattern is framed in white in both rows, as in the
  // picture of the preamble. "false start" is 11 x 19.2 = 211 wide, the false
  // starts lie 260 and 280 apart.
  scenes['one-red'] = (t, step = 1) => {
    const c = d.colors();
    const x0 = 100, w = 20, h = 100;
    const parts = [
      d.label(x0, 0, t('Anfangsmuster: ein Rot', 'start pattern: one red'), { centerY: 30, color: c.light }),
      ...stream(c, x0, 60, w, h, 70, { ...at(50, 'r'), ...at(51, DATA) }),
      frame(x0 + 50 * w - 6, 54, w + 9, h + 12, c.white),
    ];
    [6, 19, 33, 50].forEach((i) => {
      const cx = x0 + i * w + 8;
      parts.push(triangle(cx, 172, c.yellow));
      parts.push(d.label(cx, 0, i === 50 ? t('Anfang', 'start') : t('Fehlstart', 'false start'),
        { anchor: 'middle', centerY: 226, color: c.yellow }));
    });
    if (step >= 1) {
      parts.push(
        d.label(x0, 0, t('Anfangsmuster: Rot Blau Rot Blau Rot Blau', 'start pattern: red blue red blue red blue'), { centerY: 300, color: c.light }),
        ...stream(c, x0, 330, w, h, 70, { ...at(50, PRE), ...at(56, DATA) }),
        frame(x0 + 50 * w - 6, 324, 6 * w + 9, h + 12, c.white),
        triangle(x0 + 53 * w, 442, c.yellow),
        d.label(x0 + 53 * w, 0, t('Anfang, genau einmal gefunden', 'start, found exactly once'), { anchor: 'middle', centerY: 496, color: c.yellow }),
      );
    }
    return d.svg(1600, 530, ...parts);
  };

  // Two ways to mark the end, both around HI. Cells of 36 from x 60: above
  // the preamble, a length field (one group of three symbols for the number
  // 2) and the text, below the preamble, the text and one white; the room
  // follows in both rows. Each part is named under its cells. The length
  // field carries its digits in base 3 (red 0, green 1, blue 2) in its cells,
  // and a small gray line below spells out why red red blue is 2. From step
  // 1, the advantage and drawback of each way stand to the right from x 800,
  // about 90 right of the last cell; the longest line, "advantage: the text
  // may use every color", is 39 x 19.2 = 749 wide.
  scenes.framing = (t, step = 1) => {
    const c = d.colors();
    const x0 = 60, w = 36, h = 80, xt = 800;
    const row = (y, title, symbols, names, receiver, buys, costs) => {
      const n = symbols.length;
      const parts = [
        d.label(x0, 0, title, { centerY: y - 30 }),
        ...stream(c, x0, y, w, h, n + 3, at(0, symbols)),
      ];
      names.forEach(([i, k, text]) => {
        parts.push(d.line(x0 + i * w + 4, y + h + 18, x0 + (i + k) * w - 7, y + h + 18, { color: c.gray, width: 3 }));
        parts.push(d.label(x0 + (i + k / 2) * w - 2, 0, text, { anchor: 'middle', centerY: y + h + 52, color: c.light, keepCase: text.length === 1 }));
      });
      parts.push(d.label(xt, 0, receiver, { centerY: y + 10, color: c.light }));
      if (step >= 1) {
        parts.push(d.label(xt, 0, buys, { centerY: y + 60 }));
        costs.forEach((line, k) => parts.push(d.label(xt, 0, line, { centerY: y + 110 + k * 46 })));
      }
      return parts;
    };
    const digits = [...group('B')].map((sym, k) =>
      d.label(x0 + (6 + k) * w + (w - 3) / 2, 0, String('rgb'.indexOf(sym)), { anchor: 'middle', centerY: 110 }));
    const parts = [
      d.label(x0, 0, t('Rot 0, Grün 1, Blau 2 als Ziffern zur Basis 3: 0 · 9 + 0 · 3 + 2 = 2',
        'red 0, green 1, blue 2 as digits in base 3: 0 · 9 + 0 · 3 + 2 = 2'), { size: scenes.noteSize, centerY: scenes.noteSize > 20 ? 300 : 252, color: c.gray }),
      ...row(70, t('Längenfeld', 'length field'), PRE + group('B') + encode('HI'),
        [[0, 6, t('Präambel', 'preamble')], [6, 3, t('Länge 2', 'length 2')], [9, 3, 'H'], [12, 3, 'I']],
        t('der Empfänger zählt 2 Zeichen', 'the receiver counts 2 characters'),
        t('Vorteil: der Text darf jede Farbe nutzen', 'advantage: the text may use every color'),
        [t('Nachteil: muss fehlerfrei ankommen','drawback: the field must arrive intact'), t('und zählt nur bis 26', 'and counts only up to 26')]),
      ...row(410, t('Endmarke', 'end marker'), PRE + encode('HI') + 'w',
        [[0, 6, t('Präambel', 'preamble')], [6, 3, 'H'], [9, 3, 'I'], [12, 1, t('Ende', 'end')]],
        t('der Empfänger liest bis Weiß', 'the receiver reads until white'),
        t('Vorteil: Nachrichten beliebiger Länge', 'advantage: messages of any length'),
        [t('Nachteil: Weiß darf im Text', 'drawback: white must never'), t('nie vorkommen', 'appear in the text')]),
      ...digits,
    ];
    return d.svg(1600, 660, ...parts);
  };

  // What the frame costs: preamble (6) and end marker (one white) around the
  // text, three symbols per character. Cells of 24 from x 60: BUSY FROGS
  // DANCE is 6 + 48 + 1 = 55 cells, 1320 wide; HI is 13 cells. Under every
  // row a bracket names each part, as in the picture of the two ways.
  scenes.cost = (t, step = 1) => {
    const c = d.colors();
    const x0 = 60, w = 24, h = 80;
    const row = (y, text, title) => {
      const n = 3 * text.length;
      const parts = [
        d.label(x0, 0, title, { centerY: y - 30, color: c.light }),
        ...stream(c, x0, y, w, h, 7 + n, at(0, PRE + encode(text) + 'w')),
      ];
      [[0, 6, t('Präambel', 'preamble')], [6, n, t('Text', 'text')], [6 + n, 1, t('Ende', 'end')]].forEach(([i, k, name]) => {
        parts.push(d.line(x0 + i * w + 3, y + h + 18, x0 + (i + k) * w - 6, y + h + 18, { color: c.gray, width: 3 }));
        parts.push(d.label(x0 + (i + k / 2) * w - 2, 0, name, { anchor: 'middle', centerY: y + h + 52, color: c.light }));
      });
      return parts;
    };
    const parts = row(70, 'BUSY FROGS DANCE',
      t('16 Zeichen: 7 von 55 Symbolen tragen keinen Text, 13 %', '16 characters: 7 of 55 symbols carry no text, 13 %'));
    if (step >= 1) {
      parts.push(...row(330, 'HI',
        t('2 Zeichen: 7 von 13 Symbolen tragen keinen Text, 54 %', '2 characters: 7 of 13 symbols carry no text, 54 %')));
    }
    return d.svg(1600, 500, ...parts);
  };

  // The 27 groups of a codebook with three colors, nine per row, 170 apart
  // from x 35: three squares of 40 (132 with the gaps) and the character
  // below. The caption is 76 x 19.2 = 1460 wide.
  scenes.groups = (t) => {
    const c = d.colors();
    const parts = [];
    [...ALPHABET].forEach((ch, k) => {
      const cx = 35 + (k % 9) * 170 + 85, y = 20 + Math.floor(k / 9) * 130;
      [...group(ch)].forEach((sym, j) => parts.push(cell(c, cx - 66 + j * 46, y, 43, 40, sym)));
      parts.push(d.label(cx, 0, ch === ' ' ? t('Leerz.', 'space') : ch, { anchor: 'middle', centerY: y + 76, keepCase: true }));
    });
    parts.push(d.label(800, 0, t('3 · 3 · 3 = 27 Gruppen für 27 Zeichen: keine bleibt für eine Endmarke übrig',
      '3 · 3 · 3 = 27 groups for 27 characters: none is left over for an end marker'), { anchor: 'middle', centerY: 432, color: c.yellow }));
    return d.svg(1600, 460, ...parts);
  };

  // The preamble appears a second time, inside the data: cells of 28 from x
  // 100, preamble in 8 to 13, data in 14 to 35 with red-blue three times in
  // 20 to 25.
  scenes.lookalike = (t) => {
    const c = d.colors();
    const x0 = 100, w = 28, y = 90, h = 120;
    const data = encode('HE') + PRE + encode('IT') + 'gbrb';
    const parts = stream(c, x0, y, w, h, 50, { ...at(8, PRE), ...at(14, data) });
    parts.push(
      frame(x0 + 8 * w - 6, y - 6, 6 * w + 9, h + 12, c.white),
      d.label(x0 + 11 * w, 0, t('Präambel', 'preamble'), { anchor: 'middle', centerY: 50 }),
      frame(x0 + 20 * w - 6, y - 6, 6 * w + 9, h + 12, c.yellow, true),
      d.label(x0 + 23 * w, 0, t('mitten in den Daten', 'inside the data'), { anchor: 'middle', centerY: 50, color: c.yellow }),
      d.label(x0 + 23 * w, 0, t('ein neuer Anfang?', 'a new start?'), { anchor: 'middle', centerY: 260, color: c.yellow }),
    );
    return d.svg(1600, 300, ...parts);
  };

  // The two states of the receiver. Boxes of 420 x 140 at x 190 and 990; the
  // arrow there runs above, the way back (yellow) below. Under each box two
  // lines say what the receiver does in it; the longest, "discards every
  // other color", is 26 x 19.2 = 499 wide, centered under its box.
  scenes.states = (t, step = 2) => {
    const c = d.colors();
    const under = (cx, lines) => lines.map((l, k) =>
      d.label(cx, 0, l, { anchor: 'middle', centerY: 380 + k * 46, color: c.light }));
    const parts = [
      d.box(190, 120, 420, 140, t('wartet', 'waiting'), { size: 48, border: c.white }),
      ...under(400, [t('sucht die Präambel', 'looks for the preamble'), t('verwirft jede andere Farbe', 'discards every other color')]),
    ];
    if (step >= 1) {
      parts.push(
        d.box(990, 120, 420, 140, t('liest', 'reading'), { size: 48, border: c.white }),
        ...under(1200, [t('behält jede Farbe als Text', 'keeps every color as text'), t('bis zur Endmarke', 'until the end marker')]),
        d.arrow(610, 160, 986, 160, { color: c.white, width: 3 }),
        d.label(800, 0, t('Präambel vollständig', 'preamble complete'), { anchor: 'middle', centerY: 120, color: c.light }),
      );
    }
    if (step >= 2) {
      parts.push(
        d.arrow(990, 220, 614, 220, { color: c.yellow, width: 4 }),
        d.label(800, 0, t('Endmarke: Nachricht ausgeben, leeren', 'end marker: hand over the message, empty it'), { anchor: 'middle', centerY: 300, color: c.yellow }),
      );
    }
    return d.svg(1600, 450, ...parts);
  };

  // The end never comes: cells of 24 from x 80. Above, what the sender sends:
  // preamble 4 to 9, data 10 to 18, the end marker in 19, then after a pause
  // the next message with its preamble in 38 to 43, data 44 to 49 and end
  // marker 50; where it sends nothing, the row stays empty. Below, what the
  // receiver gets: the same, but a hand in the beam 19 to 28 (no light)
  // swallows the end marker, and the room fills the pause. Cell 19 is framed
  // yellow in both rows. Under it the state the receiver is in. Step 0 shows
  // only what is sent, step 1 adds what arrives.
  scenes['no-end'] = (t, step = 1) => {
    const c = d.colors();
    const x0 = 80, w = 24, h = 80, ys = 70, yr = 250;
    const message = { ...at(4, PRE), ...at(10, DATA), ...at(38, PRE), ...at(44, DATA2), ...at(50, 'w') };
    const sent = { ...message, ...at(19, 'w') };
    const top = [
      d.label(x0, 0, t('gesendet', 'sent'), { centerY: ys - 30, color: c.light }),
      ...Object.entries(sent).map(([i, sym]) => cell(c, x0 + i * w, ys, w, h, sym)),
      frame(x0 + 19 * w - 6, ys - 6, w + 9, h + 12, c.yellow, true),
      d.label(x0 + 21 * w, 0, t('die Endmarke', 'the end marker'), { centerY: ys + h / 2, color: c.yellow }),
    ];
    if (step < 1) return d.svg(1600, 530, ...top);
    const parts = [
      ...top,
      d.label(x0, 0, t('empfangen', 'received'), { centerY: yr - 30, color: c.light }),
      ...stream(c, x0, yr, w, h, 60, { ...message, ...at(19, 'xxxxxxxxxx') }),
      frame(x0 + 19 * w - 6, yr - 6, w + 9, h + 12, c.yellow, true),
      d.label(x0 + 24 * w, 0, t('Hand im Strahl', 'a hand in the beam'), { anchor: 'middle', centerY: yr + h + 34, color: c.light }),
      triangle(x0 + 41 * w, yr + h + 10, c.yellow),
      d.label(x0 + 41 * w, 0, t('nicht gesucht', 'not looked for'), { anchor: 'middle', centerY: yr + h + 60, color: c.yellow }),
      d.box(x0, 440, 10 * w - 6, 70, t('wartet', 'waiting'), { size: 32, border: c.gray, color: c.light }),
      d.box(x0 + 10 * w, 440, 50 * w - 3, 70, t('liest, bis die Endmarke kommt', 'reading until the end marker comes'), { size: 32, border: c.yellow, color: c.yellow }),
    ];
    return d.svg(1600, 530, ...parts);
  };

  // A specification that looks complete, with two lines missing. Card from x
  // 150, 1300 wide, lines from x 210; the longest, "symbols: red, green,
  // blue for data, white for the end", is 53 x 19.2 = 1018 wide.
  scenes.spec = (t, step = 1) => {
    const c = d.colors();
    const lines = [
      t('Symbole: Rot, Grün, Blau für Daten, Weiß für das Ende', 'symbols: red, green, blue for data, white for the end'),
      t('Anfang: Rot Blau Rot Blau Rot Blau', 'start: red blue red blue red blue'),
      t('Zeichen: je drei Symbole nach dem beigefügten Codebuch', 'characters: three symbols each, as in the attached codebook'),
      t('Ende: ein Weiß', 'end: one white'),
    ];
    const missing = [
      t('fehlt: wie lange ein Symbol steht', 'missing: how long a symbol lasts'),
      t('fehlt: was geschieht, wenn das Ende nie kommt', 'missing: what happens if the end never comes'),
    ];
    const parts = [d.box(150, 20, 1300, 500, '', { border: c.light })];
    lines.forEach((l, i) => parts.push(d.label(210, 0, l, { centerY: 90 + i * 72 })));
    if (step >= 1) missing.forEach((l, i) => parts.push(d.label(210, 0, l, { centerY: 90 + (4 + i) * 72, color: c.red })));
    return d.svg(1600, 540, ...parts);
  };

  // HI written out as everything the sender transmits: 13 cells of 90 from
  // x 215, each part named below it ("preamble" is 8 x 19.2 = 154 wide).
  scenes.hi = (t) => {
    const c = d.colors();
    const x0 = 215, w = 90, y = 40, h = 120;
    const parts = stream(c, x0, y, w, h, 13, at(0, PRE + encode('HI') + 'w'));
    [[0, 6, t('Präambel', 'preamble')], [6, 3, 'H'], [9, 3, 'I'], [12, 1, t('Ende', 'end')]].forEach(([i, n, text]) => {
      parts.push(d.line(x0 + i * w + 4, y + h + 24, x0 + (i + n) * w - 7, y + h + 24, { color: c.gray, width: 3 }));
      parts.push(d.label(x0 + (i + n / 2) * w - 2, 0, text, { anchor: 'middle', centerY: y + h + 64, keepCase: text.length === 1 }));
    });
    return d.svg(1600, 260, ...parts);
  };

  // An HTTP request, written out: a card from x 40 to 920 with the request in
  // mono (32 x 0.632 = 20.2 per character; the longest line, "Content-Type:
  // text/plain; charset=utf-8", is 39 characters, 788 wide from x 72), and to
  // the right from x 980 what each part is, in two lines: the name, then what
  // it does. Step 0 names the request line and the headers; step 1 adds the
  // empty line (an end marker) and the body, whose size Content-Length gives
  // (a length field), in yellow; step 2 shows what goes over the line as
  // bytes, in gray: the empty line is only CR LF, and HI is the two bytes of
  // its ASCII codes. The longest note, "one name and value per line", is
  // 27 x 19.2 = 518 wide; the German ones are at most 30 characters (576).
  scenes.http = (t, step = 2) => {
    const c = d.colors();
    const rows = { request: 70, h1: 160, h2: 230, h3: 300, empty: 400, body: 520 };
    const code = (x, y, text, color = c.white) => d.label(x, 0, text, { mono: true, keepCase: true, centerY: y, color });
    const note = (y, name, what, color) => [
      d.line(932, y, 968, y, { color: c.gray, width: 3 }),
      d.label(980, 0, name, { centerY: y - 22, color }),
      d.label(980, 0, what, { centerY: y + 22, color: c.light }),
    ];
    const parts = [
      `<rect x="40" y="20" width="880" height="550" rx="10" fill="none" stroke="${c.gray}" stroke-width="3"/>`,
      code(72, rows.request, 'POST /messages HTTP/1.1'),
      code(72, rows.h1, 'Host: example.org'),
      code(72, rows.h2, 'Content-Type: text/plain; charset=utf-8'),
      code(72, rows.h3, 'Content-Length: 2', step >= 1 ? c.yellow : c.white),
      code(72, rows.body, 'HI'),
      ...note(rows.request, t('Anfragezeile', 'request line'), t('Methode, Pfad und Version', 'method, path and version'), c.white),
      d.line(932, rows.h1 - 24, 932, rows.h3 + 24, { color: c.gray, width: 3 }),
      ...note(rows.h2, t('Kopfzeilen', 'headers'), t('je Zeile ein Name und ein Wert', 'one name and value per line'), c.white),
    ];
    if (step >= 1) {
      parts.push(
        frame(56, rows.empty - 26, 848, 52, c.yellow, true),
        ...note(rows.empty, t('Leerzeile', 'empty line'), t('Ende der Kopfzeilen: Endmarke', 'the headers end: an end marker'), c.yellow),
        ...note(rows.body, t('Rumpf', 'body'), t('genau 2 Bytes: ein Längenfeld', 'exactly 2 bytes: a length field'), c.yellow),
      );
    }
    if (step >= 2) {
      parts.push(
        code(72, rows.empty, 'CR LF', c.gray),
        code(130, rows.body, '= 01001000 01001001', c.gray),
      );
    }
    return d.svg(1600, 590, ...parts);
  };

  // Frames inside frames: what a browser sends goes through four layers, and
  // each one puts its own frame around what the layer above hands it. Rows of
  // 70 at y 40, 180, 320 and 460, the name of the layer from x 0, the strip
  // from x 240 to 1600; a dashed trapezoid leads from the part a layer carries
  // to the full width of the row below. Step n shows n + 1 rows, from the
  // cable up to HTTP. "length, addresses" in a cell of 400 is 17 x 19.2 = 326.
  scenes.layers = (t, step = 3) => {
    const c = d.colors();
    const h = 70, x0 = 240, x1 = 1600;
    const rows = [
      ['Ethernet', 40, [[240, 440, t('Präambel', 'preamble')], [440, 640, t('Adressen', 'addresses')], [640, 1400, '', true], [1400, 1600, t('Prüfsumme', 'checksum')]]],
      ['IP', 180, [[240, 440, t('Länge', 'length')], [440, 640, t('Adressen', 'addresses')], [640, 1600, '', true]]],
      ['TCP', 320, [[240, 640, t('Bytenummern', 'byte numbers')], [640, 1600, '', true]]],
      ['HTTP', 460, [[240, 760, t('Anfragezeile, Kopfzeilen', 'request line, headers')], [760, 1000, t('Leerzeile', 'empty line')], [1000, 1600, t('Rumpf', 'body')]]],
    ];
    const parts = [];
    rows.slice(0, step + 1).forEach(([name, y, cells], i) => {
      parts.push(d.label(0, 0, name, { centerY: y + h / 2, keepCase: true }));
      cells.forEach(([a, b, text, carried]) => {
        parts.push(`<rect x="${a + 3}" y="${y}" width="${b - a - 6}" height="${h}" rx="6" fill="none" stroke="${carried ? c.gray : c.white}" stroke-width="3"${carried ? ' stroke-dasharray="10 8"' : ''}/>`);
        if (text) parts.push(d.label((a + b) / 2, 0, text, { anchor: 'middle', centerY: y + h / 2 }));
        if (carried && i < step) {
          const yb = rows[i + 1][1];
          parts.push(d.line(a + 3, y + h, x0 + 3, yb, { color: c.gray, width: 2 }), d.line(b - 3, y + h, x1 - 3, yb, { color: c.gray, width: 2 }));
        }
      });
    });
    return d.svg(1600, 540, ...parts);
  };

  window.protocolScenes = scenes;
  // The lesson shows each picture complete, so scenes with build-up steps are
  // drawn at their last step; the deck steps through them itself.
  if (typeof window.figure === 'function') {
    const figure = window.figure;
    const say = (lang) => window.figureParts.say(lang);
    figure('stream', { draw(lang) { return scenes.stream(say(lang)); } });
    figure('preamble', { draw(lang) { return scenes.preamble(say(lang)); } });
    figure('one-red', { draw(lang) { return scenes['one-red'](say(lang), 1); } });
    figure('framing', { draw(lang) { return scenes.framing(say(lang), 1); } });
    figure('cost', { draw(lang) { return scenes.cost(say(lang), 1); } });
    figure('lookalike', { draw(lang) { return scenes.lookalike(say(lang)); } });
    figure('groups', { draw(lang) { return scenes.groups(say(lang)); } });
    figure('states', { draw(lang) { return scenes.states(say(lang), 2); } });
    figure('no-end', { draw(lang) { return scenes['no-end'](say(lang), 1); } });
    figure('spec', { draw(lang) { return scenes.spec(say(lang), 1); } });
    figure('hi', { draw(lang) { return scenes.hi(say(lang)); } });
    figure('http', { draw(lang) { return scenes.http(say(lang), 2); } });
    figure('layers', { draw(lang) { return scenes.layers(say(lang), 3); } });
  }
})();
