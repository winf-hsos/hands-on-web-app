/* Drawings of the deck "Kommunizieren nach der Minto-Pyramide".
 *
 * Sources named on the slides:
 *   Minto, B. (2009). The Pyramid Principle: Logic in Writing and Thinking (3rd ed.). Pearson.
 *   Lerner, J. S., Li, Y., Valdesolo, P., & Kassam, K. S. (2015). Emotion and decision making.
 *     Annual Review of Psychology, 66, 799-823.
 *   Petty, R. E., & Cacioppo, J. T. (1986). The elaboration likelihood model of persuasion.
 *     Advances in Experimental Social Psychology, 19, 123-205.
 *   Cowan, N. (2001). The magical number 4 in short-term memory. Behavioral and Brain Sciences, 24, 87-114.
 *   Garner, J. K., & Alley, M. (2013). How the design of presentation slides affects audience
 *     comprehension: A case for the assertion-evidence approach. IJEE, 29(6), 1564-1579.
 *
 * Survey numbers: knowledge/media/datasets/milk_survey_compact.csv, share with
 * prefers_organic >= 1 per group, n = 2,798 respondents who answered the item.
 */
(function () {
  const d = window.draw;
  const $ = (id) => document.getElementById(id);
  const C = () => d.colors();
  const put = (id, svg) => { const el = $(id); if (el) el.innerHTML = svg; };

  // a box whose text keeps the theme's white unless a colour is given
  // number the part slides for the "Teil n" label set in the deck's CSS
  document.querySelectorAll(".slide.part").forEach((s, i) => s.style.setProperty("--part-n", `"${i + 1}"`));

  const card = (x, y, w, h, text, o = {}) => d.box(x, y, w, h, text, { size: 32, ...o });

  /* The pyramid: key message, arguments, evidence. The level added last is
   * yellow (the current one), the levels above it turn white. */
  window.showPyramid = function (slide, step) {
    const c = C();
    const top = { x: 540, y: 10, w: 600, h: 100 };
    const args = [100, 620, 1140].map((x) => ({ x, y: 230, w: 440, h: 100 }));
    const wires = [], boxes = [];
    const col = (level) => (level === step ? c.yellow : c.white);
    boxes.push(card(top.x, top.y, top.w, top.h, "Kernaussage", { border: col(0) }));
    if (step >= 1) {
      args.forEach((a, i) => {
        wires.push(d.line(top.x + top.w / 2, top.y + top.h, a.x + a.w / 2, a.y, { color: c.gray }));
        boxes.push(card(a.x, a.y, a.w, a.h, `Argument ${i + 1}`, { border: col(1) }));
      });
    }
    if (step >= 2) {
      args.forEach((a) => {
        [a.x, a.x + 240].forEach((x) => {
          wires.push(d.line(a.x + a.w / 2, a.y + a.h, x + 100, 450, { color: c.gray }));
          boxes.push(card(x, 450, 200, 80, "Beleg", { border: col(2) }));
        });
      });
    }
    put("fig-pyramid", d.svg(1680, 540, ...d.layers(wires, boxes)));
  };

  /* Vertical logic: every statement raises a question that the level below
   * answers, "Warum?" for a finding and "Wie?" for a recommendation. */
  window.showDialogue = function () {
    const c = C();
    const half = (x0, head, top, question, answers) => {
      const wires = [], boxes = [], labels = [];
      labels.push(d.label(x0 + 380, 30, head, { anchor: "middle", color: c.gray }));
      boxes.push(card(x0 + 60, 60, 640, 110, top));
      [x0 + 40, x0 + 420].forEach((x, i) => {
        wires.push(d.line(x0 + 380, 170, x + 150, 330, { color: c.gray }));
        boxes.push(card(x, 330, 300, 110, answers[i]));
      });
      labels.push(d.label(x0 + 380, 260, question, { anchor: "middle", color: c.yellow }));
      return d.layers(wires, boxes, labels);
    };
    put("fig-dialogue", d.svg(1680, 450,
      ...half(40, "Befund", "Umweltbewusste\nbevorzugen eher Bio", "Warum?",
              ["68 % gegenüber\n12 %", "steigt mit\njeder Stufe"]),
      ...half(880, "Empfehlung", "Bio-Werbung an\nUmweltbewusste richten", "Wie?",
              ["Kanäle mit\nUmweltthemen", "Haltung statt\nPreis betonen"])));
  };

  /* Horizontal logic: an inductive group (independent reasons) and, in the
   * next step, a deductive chain (each statement follows from the one before). */
  window.showLogic = function (slide, step) {
    const c = C();
    const half = (x0, head, items, chain) => {
      const wires = [], boxes = [], labels = [];
      labels.push(d.label(x0 + 380, 30, head, { anchor: "middle", color: c.gray }));
      boxes.push(card(x0 + 180, 70, 400, 110, "Probe am\nDonnerstag"));
      items.forEach((t, i) => {
        const x = x0 + i * 265;
        wires.push(d.line(x0 + 380, 180, x + 115, 330, { color: c.gray }));
        boxes.push(card(x, 330, 230, 150, t));
        if (chain && i < items.length - 1) labels.push(d.arrow(x + 232, 405, x + 263, 405, { color: c.yellow, head: 12 }));
      });
      return d.layers(wires, boxes, labels);
    };
    const parts = half(40, "Induktiv: unabhängige Gründe", ["Alle haben\nZeit", "Raum ist\nfrei", "Ein Tag\nPuffer"], false);
    if (step >= 1) parts.push(...half(880, "Deduktiv: eine Schlusskette", ["Probe muss\nvor Freitag\nliegen", "Mittwoch\nfällt aus", "Bleibt der\nDonnerstag"], true));
    put("fig-logic", d.svg(1680, 490, ...parts));
  };

  /* Seven findings from the survey as cards, unordered. */
  const FINDINGS = {
    eco_hi: "Sehr umweltbewusst:\n68 %",
    eco_lo: "Gar nicht\numweltbewusst: 12 %",
    veg: "Vegetarisch oder\nvegan: 64 %",
    omni: "Allesesser:\n30 %",
    age: "18 bis 29 Jahre: 44 %,\nab 60 Jahren: 32 %",
    gender: "Frauen 39 %,\nMänner 37 %",
    town: "Großstadt 40 %,\nDorf 34 %",
  };
  // one-line versions for the narrower cards on the grouping slide
  const SHORT = { age: "18–29 Jahre 44 %, ab 60: 32 %" };
  window.showCards = function () {
    const order = ["age", "eco_hi", "gender", "veg", "town", "eco_lo", "omni"];
    const boxes = order.map((k, i) => {
      const row = i < 4 ? 0 : 1, col = row ? i - 4 : i;
      const x = row ? 215 + col * 430 : col * 430;
      return card(x, row ? 250 : 40, 390, 160, FINDINGS[k]);
    });
    put("fig-cards", d.svg(1680, 450, ...boxes));
  };

  /* The same cards in three groups (step 0), a statement per group (step 1),
   * the key message on top (step 2). */
  window.showGroups = function (slide, step) {
    const c = C();
    const groups = [
      { head: "Haltung", says: "Je umweltbewusster,\ndesto eher Bio", cards: ["eco_hi", "eco_lo"] },
      { head: "Ernährung", says: "Ohne Fleisch\ndoppelt so oft Bio", cards: ["veg", "omni"] },
      { head: "Person", says: "Alter, Geschlecht, Wohnort:\nhöchstens 12 Punkte", cards: ["age", "gender", "town"] },
    ];
    const wires = [], boxes = [], labels = [];
    const key = { x: 140, y: 0, w: 1400, h: 120 };
    groups.forEach((g, i) => {
      const x = i * 580, w = 520;
      g.cards.forEach((k, j) => boxes.push(card(x, 340 + j * 120, w, 100, SHORT[k] || FINDINGS[k].replace("\n", " "), { border: c.gray })));
      if (step >= 1) {
        wires.push(d.line(x + w / 2, 290, x + w / 2, 340, { color: c.gray }));
        boxes.push(card(x, 180, w, 110, g.says, { border: step === 1 ? c.yellow : c.white }));
      } else {
        labels.push(d.label(x + w / 2, 0, g.head, { anchor: "middle", centerY: 235, color: c.gray }));
      }
      if (step >= 2) wires.push(d.line(key.x + key.w / 2, key.y + key.h, x + w / 2, 180, { color: c.gray }));
    });
    if (step >= 2) boxes.push(card(key.x, key.y, key.w, key.h,
      "Wer Bio bevorzugt, unterscheidet sich vor allem in Haltung und Ernährung,\nweniger in Alter, Geschlecht oder Wohnort.", { border: c.yellow }));
    put("fig-groups", d.svg(1680, 700, ...d.layers(wires, boxes, labels)));
  };

  /* The introduction: the usual polite phrase, then situation, problem,
   * question and answer with the survey example. */
  window.showIntro = function (slide, step) {
    const c = C();
    const parts = [d.label(0, 0, "„Hallo, wir freuen uns, euch heute unsere Ergebnisse vorzustellen.\nZuerst zeigen wir euch, wie wir vorgegangen sind …“",
      { centerY: 60, color: c.gray })];
    if (step >= 1) {
      const rows = [
        ["Situation", "Bio-Produkte gibt es heute in fast jedem Supermarkt."],
        ["Problem", "38 % der Befragten bevorzugen sie beim Einkauf, doch worin sie sich\nvon den übrigen unterscheiden, ist offen."],
        ["Frage", "Was unterscheidet Menschen, die Bio bevorzugen, von den übrigen?"],
        ["Antwort", "Vor allem Haltung und Ernährung, weniger Alter, Geschlecht oder Wohnort."],
      ];
      rows.forEach(([tag, text], i) => {
        const y = 170 + i * 125;
        parts.push(card(0, y, 240, 100, tag, { border: tag === "Antwort" ? c.yellow : c.white }));
        parts.push(d.label(290, 0, text, { centerY: y + 50 }));
      });
    }
    put("fig-intro", d.svg(1680, 680, ...parts));
  };

  /* The presentation as a strip of eight slides: introduction with the key
   * message (step 0), the method (step 1), arguments and limits (step 2). */
  window.showStrip = function (slide, step) {
    const c = C();
    const slides = [
      ["Situation", 0], ["Problem und\nForschungsfrage", 0], ["Kernaussage", 0], ["Methodik:\nwarum euch\nglauben?", 1],
      ["Argument 1", 2], ["Argument 2", 2], ["Argument 3", 2], ["Grenzen", 2],
    ];
    const parts = [];
    slides.forEach(([text, from], i) => {
      if (from > step) return;
      const row = i < 4 ? 0 : 1, col = i % 4;
      const x = col * 433, y = row * 280;
      const border = text === "Kernaussage" ? c.yellow : (from === step ? c.white : c.gray);
      parts.push(card(x, y, 380, 214, text, { border }));
      parts.push(d.label(x + 16, y + 34, String(i + 1), { size: 20, color: c.gray }));
    });
    put("fig-strip", d.svg(1680, 500, ...parts));
  };

  /* Evidence for an assertion title: share preferring organic food by level
   * of agreement with "I would describe myself as environmentally conscious". */
  const eco = d.chart({
    type: "bar", width: 1680, height: 620, unit: " %", max: 80,
    labels: ["gar nicht", "eher nicht", "teils, teils", "eher ja", "voll und ganz"],
    values: [12, 19, 22, 47, 68],
    states: [
      { values: "all" },
      { highlight: ["gar nicht", "voll und ganz"], note: { at: "voll und ganz", text: "fast sechsmal so oft" } },
    ],
  });
  put("fig-chart", d.svg(1680, 620, eco.svg()));
  if ($("fig-chart")) eco.steps("fig-chart");

  /* Result, interpretation and recommendation kept apart; the limits below. */
  window.showClaims = function (slide, step) {
    const c = C();
    const cols = [
      ["Ergebnis", "Sehr umweltbewusst:\n68 % Bio,\ngar nicht: 12 %", true],
      ["Deutung", "Bio ist für viele\neine Frage der\nÜberzeugung", "caution"],
      ["Empfehlung", "Anbieter verbinden\nBio-Werbung mit\nUmweltthemen", null],
    ];
    const parts = [];
    cols.forEach(([head, text, ok], i) => {
      const x = i * 580;
      parts.push(d.label(x + 260, 30, head, { anchor: "middle", color: c.gray }));
      parts.push(d.verdict(x, 60, 520, 260, text, ok));
    });
    if (step >= 1) parts.push(card(0, 380, 1680, 120,
      "Grenzen: Selbstauskünfte aus einer Online-Befragung, und eine Befragung zeigt Zusammenhänge, keine Ursachen.",
      { border: c.gray, dashed: true }));
    put("fig-claims", d.svg(1680, 510, ...parts));
  };

  /* Report (IMRaD) above, presentation below: the same parts, the answer moves
   * from the end of the discussion to the front. */
  window.showOrder = function () {
    const c = C();
    const labels = [d.label(0, 0, "Bericht", { centerY: 110, color: c.gray }),
                    d.label(0, 0, "Präsentation", { centerY: 450, color: c.gray })];
    const report = ["Einleitung", "Methode", "Ergebnisse", "Diskussion"].map((t, i) => ({ t, x: 300 + i * 355, w: 315 }));
    const talk = ["Situation\nund Frage", "Antwort", "Methodik", "Ergebnisse als\nArgumente", "Grenzen"].map((t, i) => ({ t, x: 300 + i * 283, w: 248 }));
    const mid = (b) => b.x + b.w / 2;
    const links = [[0, 0, c.gray], [1, 2, c.gray], [2, 3, c.gray], [3, 4, c.gray], [3, 1, c.yellow]];
    const wires = links.map(([a, b, col]) => d.line(mid(report[a]), 170, mid(talk[b]), 390, { color: col, width: col === c.yellow ? 4 : 2 }));
    const boxes = [
      ...report.map((b) => card(b.x, 50, b.w, 120, b.t)),
      ...talk.map((b) => card(b.x, 390, b.w, 120, b.t, { border: b.t === "Antwort" ? c.yellow : c.white })),
    ];
    put("fig-order", d.svg(1680, 520, ...d.layers(wires, boxes, labels)));
  };
})();
