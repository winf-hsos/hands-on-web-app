// Drawings of "How a computer runs a program" (docs/figures.md): a Turing
// machine that adds one, the von Neumann architecture and a toy computer that
// runs four instructions. 1600 units wide, sizes 32 and 48 only. The two
// processes (the Turing machine and the cycle of the toy computer) are drawn
// by a painter from one number: each whole number is a resting state, and
// the fraction in between is the way from one state to the next. The deck
// how-a-computer-runs-a-program-slides draws the same scenes at 1680.
(function () {
  const d = window.draw;
  const p = window.figureParts;
  const MONO = 0.632;

  const polygon = (points, fill) => `<polygon points="${points.map((q) => q.join(',')).join(' ')}" fill="${fill}"/>`;
  // a painter finds its group by this attribute; each figure is on the page once
  const holder = (name, inner) => `<g data-painted="${name}">${inner}</g>`;
  const repaint = (name, inner) => {
    document.querySelectorAll(`[data-painted="${name}"]`).forEach((g) => { g.innerHTML = inner; });
  };

  /* ---- Turing machine ------------------------------------------------------
   * Eight cells of 120 from x 60, the binary number 1011 in the cells 2 to 5.
   * The head, a yellow triangle, stands over the cell it reads. To the right
   * the table of rules of the state "carry": columns at x 1130, 1270 and
   * 1385, three rows of 70 from y 170, the row in use framed yellow from 1110
   * to 1590. Widths: "← Übertrag" is 10 × 32 × 0.6 = 192, from 1385 it ends
   * at 1577; the title "rules in the state carry" is 461 from 1120. States: 0 start on cell 5, 1 and 2
   * after writing 0 and moving left, 3 after writing 1 and stopping. */
  const TAPES = [
    ['', '', '1', '0', '1', '1', '', ''],
    ['', '', '1', '0', '1', '0', '', ''],
    ['', '', '1', '0', '0', '0', '', ''],
    ['', '', '1', '1', '0', '0', '', ''],
  ];
  const HEADS = [5, 4, 3, 3];
  const RULES = [null, 0, 0, 1];          // the row used to reach this state
  const CELL = 120, X0 = 60, TAPE_Y = 150;

  function turingScene(v, lang) {
    const t = p.say(lang);
    const c = d.colors();
    const k = Math.min(3, Math.floor(v + 1e-6));
    const f = v - k;
    // on the way to state k + 1: the symbol changes first, then the head moves
    const next = Math.min(3, k + 1);
    const tape = f > 0.3 ? TAPES[next] : TAPES[k];
    const headCell = f > 0.45 ? HEADS[k] + (HEADS[next] - HEADS[k]) * Math.min(1, (f - 0.45) / 0.45) : HEADS[k];
    const rule = f > 0.05 ? RULES[next] : RULES[k];
    const stopped = k === 3 || (f > 0.3 && next === 3);
    const parts = [];
    tape.forEach((s, i) => {
      const x = X0 + i * CELL;
      const here = Math.abs(headCell - i) < 0.5;
      parts.push(d.box(x, TAPE_Y, CELL, CELL, s, { border: here ? c.yellow : c.gray, width: here ? 4 : 2, rx: 0, size: 48, mono: true, color: c.white }));
    });
    const hx = X0 + headCell * CELL + CELL / 2;
    parts.push(polygon([[hx - 30, 80], [hx + 30, 80], [hx, 130]], c.yellow));
    parts.push(d.label(X0 + 4 * CELL, 0,
      stopped ? t('Zustand: Halt', 'state: stop') : t('Zustand: Übertrag', 'state: carry'),
      { size: 32, color: c.light, anchor: 'middle', centerY: 340 }));
    // table of rules
    const tx = 1120;
    parts.push(d.label(tx, 0, t('Regeln, Zustand Übertrag', 'rules in the state carry'), { size: 32, color: c.light, centerY: 52 }));
    [[t('lese', 'read'), 1130], [t('schreibe', 'write'), 1270], [t('dann', 'then'), 1385]].forEach(([h, x]) => {
      parts.push(d.label(x, 0, h, { size: 32, color: c.gray, centerY: 120 }));
    });
    const rows = [
      ['1', '0', t('← Übertrag', '← carry')],
      ['0', '1', t('Halt', 'stop')],
      [t('leer', 'empty'), '1', t('Halt', 'stop')],
    ];
    rows.forEach((r, i) => {
      const y = 170 + i * 70;
      const on = rule === i;
      if (on) parts.push(d.box(1110, y, 480, 64, '', { border: c.yellow, width: 3, fill: 'none' }));
      const col = on ? c.yellow : c.white;
      parts.push(d.label(1130, 0, r[0], { size: 32, mono: i < 2, color: col, centerY: y + 32 }));
      parts.push(d.label(1270, 0, r[1], { size: 32, mono: true, color: col, centerY: y + 32 }));
      parts.push(d.label(1385, 0, r[2], { size: 32, color: col, centerY: y + 32 }));
    });
    return parts.join('');
  }

  figure('turing', {
    draw(lang) {
      return d.svg(1600, 390, holder('turing', turingScene(0, lang)));
    },
    animate(a, lang) {
      a.painter('turing', (v) => repaint('turing', turingScene(v, lang)));
      for (let k = 1; k <= 3; k += 1) a.step(a.value('turing', k, { dur: 1800, ease: 'linear' }));
    },
  });

  /* ---- von Neumann architecture ---------------------------------------------
   * Processor 720 wide from x 40 with three boxes of 640 from x 80; memory
   * 520 wide from x 1040 with six cells; the bus as a box from 740 to 1060
   * behind both, so that only its middle shows; input and output across the
   * bottom, joined to the bus by a line behind the boxes. Widths: "Input and
   * output: keyboard, screen, network, disk, LED" is 53 × 32 × 0.6 = 1018. */
  figure('von-neumann', {
    draw(lang) {
      const t = p.say(lang);
      const c = d.colors();
      const lines = [d.line(900, 330, 900, 620, { color: c.gray, width: 4 })];
      const bus = [d.box(740, 255, 320, 76, t('Bus', 'bus'), { border: c.gray, fill: c.dark, size: 32, color: c.white })];
      const cpu = [
        d.box(40, 40, 720, 500, '', { border: c.white }),
        d.label(400, 0, t('Prozessor (CPU)', 'Processor (CPU)'), { size: 48, anchor: 'middle', centerY: 95 }),
        d.box(80, 145, 640, 100, t('Steuerwerk', 'Control unit'), { border: c.light, size: 48 }),
        d.box(80, 265, 640, 100, t('Rechenwerk (ALU)', 'ALU'), { border: c.light, size: 48 }),
        d.box(80, 385, 640, 100, t('Register', 'Registers'), { border: c.light, size: 48 }),
      ];
      const memory = [
        d.box(1040, 40, 520, 500, '', { border: c.white }),
        d.label(1300, 0, t('Speicher', 'Memory'), { size: 48, anchor: 'middle', centerY: 95 }),
      ];
      for (let i = 0; i < 6; i += 1) {
        const y = 140 + i * 62;
        const program = i < 3;
        memory.push(d.label(1100, 0, String(i), { size: 32, mono: true, color: c.gray, anchor: 'middle', centerY: y + 27 }));
        memory.push(d.box(1140, y, 380, 54, program ? t('Befehl', 'instruction') : t('Wert', 'value'),
          { border: program ? c.blue : c.gray, size: 32, color: program ? c.blue : c.light }));
      }
      const io = [d.box(40, 620, 1520, 100, t('Ein- und Ausgabe: Tastatur, Bildschirm, Netz, Festplatte, LED', 'Input and output: keyboard, screen, network, disk, LED'), { border: c.light, size: 32 })];
      return d.svg(1600, 740, ...d.layers(lines, bus, cpu, memory, io));
    },
  });

  /* ---- the toy computer -------------------------------------------------------
   * Processor 800 wide from x 40: three registers with labels at x 80 and
   * value boxes of 320 from x 490 (the widest value "0001 0101" is 9 × 48 ×
   * 0.632 = 273 plus 40), and below them a line of 730 that says what the
   * control unit is doing (at most 38 × 32 × 0.6 = 730, so 36 characters at
   * most). Memory 520 wide from x 1040: eight cells of 230 from x 1115 with
   * the byte in code type (9 × 32 × 0.632 = 182 plus 40), the address to the
   * left and what the byte means to the right, "STORE 7" being 134 wide from
   * x 1365. The bus between the two turns yellow while a byte is on it.
   * States 0 to 4: before the start and after each of the four cycles. */
  const PROGRAM = ['0001 0101', '0010 0110', '0011 0111', '0000 0000', '0000 0000', '0000 0101', '0000 0011', '0000 0000'];
  const MEANING = ['LOAD 5', 'ADD 6', 'STORE 7', 'HALT', '0', '5', '3', '0'];
  const CYCLES = [
    { ir: '0001 0101', acc: '0000 0101', data: 5, reg: 'acc' },
    { ir: '0010 0110', acc: '0000 1000', data: 6, reg: 'acc', alu: true },
    { ir: '0011 0111', acc: '0000 1000', data: 7, reg: 'mem' },
    { ir: '0000 0000', acc: '0000 1000', data: null, reg: 'ir' },
  ];

  function cycleScene(v, lang) {
    const t = p.say(lang);
    const c = d.colors();
    const k = Math.min(4, Math.floor(v + 1e-6));
    const f = v - k;
    // during cycle n (0-based) = k: fetch below 0.35, decode below 0.6, then execute
    const running = f > 1e-6 && k < 4;
    const n = running ? k : k - 1;                     // the cycle shown
    const phase = running ? (f < 0.35 ? 'fetch' : f < 0.6 ? 'decode' : 'execute') : (k === 0 ? 'ready' : 'done');
    const done = (m) => m < k || (m === k && running && phase === 'execute');
    // registers and memory after what has happened so far
    let pc = 0, ir = '', acc = '0000 0000';
    const cell7 = done(2) ? '0000 1000' : '0000 0000';
    for (let m = 0; m < 4; m += 1) {
      if (m < k || (m === k && running)) { pc = m + 1; ir = CYCLES[m].ir; }
      if (done(m)) acc = CYCLES[m].acc;
    }
    const cyc = n >= 0 ? CYCLES[n] : null;
    const fetching = phase === 'fetch';
    const executing = phase === 'execute' || phase === 'done';
    const yCell = (i) => 130 + i * 58;
    const parts = [];
    // bus behind the boxes
    const busOn = fetching || (executing && cyc && cyc.data !== null && phase === 'execute');
    parts.push(d.box(820, 300, 240, 70, t('Bus', 'bus'), { border: busOn ? c.yellow : c.gray, fill: c.dark, size: 32, color: busOn ? c.yellow : c.white }));
    // processor
    parts.push(d.box(40, 40, 800, 560, '', { border: c.white }));
    parts.push(d.label(440, 0, t('Prozessor', 'Processor'), { size: 48, anchor: 'middle', centerY: 92 }));
    const reg = (y, name, value, on) => [
      d.label(80, 0, name, { size: 32, color: c.light, centerY: y + 38 }),
      d.box(490, y, 320, 76, value, { border: on ? c.yellow : c.gray, width: on ? 4 : 2, size: 48, mono: true, color: on ? c.yellow : c.white }),
    ].join('');
    parts.push(reg(140, t('Befehlszähler', 'Program counter'), String(pc), fetching));
    parts.push(reg(240, t('Befehlsregister', 'Instruction register'), ir || '–', fetching || phase === 'decode' || (phase === 'done' && cyc.reg === 'ir')));
    parts.push(reg(340, t('Akkumulator', 'Accumulator'), acc, executing && cyc && cyc.reg === 'acc'));
    const say = {
      ready: t('bereit: Zähler zeigt auf Zelle 0', 'ready: the counter points to cell 0'),
      fetch: cyc && t(`holen: Zelle ${n} ins Befehlsregister`, `fetch: cell ${n} into the register`),
      decode: cyc && t(`dekodieren: ${MEANING[n]}`, `decode: ${MEANING[n]}`),
    };
    const exec = [
      t('LOAD 5: Zelle 5 in den Akkumulator', 'LOAD 5: cell 5 into the accumulator'),
      t('ADD 6: das Rechenwerk addiert Zelle 6', 'ADD 6: the ALU adds cell 6'),
      t('STORE 7: Akkumulator in Zelle 7', 'STORE 7: accumulator into cell 7'),
      t('HALT: der Prozessor hält an', 'HALT: the processor stops'),
    ];
    const status = phase === 'execute' || phase === 'done' ? exec[n] : say[phase];
    parts.push(d.box(80, 460, 730, 100, status, { border: c.gray, size: 32, color: phase === 'done' && n === 3 ? c.green : c.white }));
    // memory
    parts.push(d.box(1040, 40, 520, 560, '', { border: c.white }));
    parts.push(d.label(1300, 0, t('Speicher', 'Memory'), { size: 48, anchor: 'middle', centerY: 92 }));
    PROGRAM.forEach((byte, i) => {
      const y = yCell(i);
      const value = i === 7 ? cell7 : byte;
      const on = (fetching && i === n) || (executing && cyc && cyc.data === i) || (phase === 'done' && n === 3 && i === 3);
      parts.push(d.label(1080, 0, String(i), { size: 32, mono: true, color: c.gray, anchor: 'middle', centerY: y + 26 }));
      parts.push(d.box(1115, y, 230, 52, value, { border: on ? c.yellow : c.gray, width: on ? 4 : 2, size: 32, mono: true, color: on ? c.yellow : c.white }));
      const meaning = i === 7 ? (value === '0000 1000' ? '8' : '0') : MEANING[i];
      parts.push(d.label(1365, 0, meaning, { size: 32, mono: i < 4, color: i < 4 ? c.blue : c.light, centerY: y + 26, keepCase: true }));
    });
    return parts.join('');
  }

  figure('cycle', {
    draw(lang) {
      return d.svg(1600, 640, holder('cycle', cycleScene(0, lang)));
    },
    animate(a, lang) {
      a.painter('cycle', (v) => repaint('cycle', cycleScene(v, lang)));
      for (let k = 1; k <= 4; k += 1) a.step(a.value('cycle', k, { dur: 3000, ease: 'linear' }));
    },
  });
})();
