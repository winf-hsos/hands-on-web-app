/* Drawings of the deck "communicating with the Minto pyramid".
 *
 * Sources named on the slides:
 *   Minto, B. (1995). The Pyramid Principle: Logic in Writing and Thinking. London:
 *     Financial Times Prentice Hall (first published 1987). Chapters 1-4, pages on the slides.
 *   Petty, R. E., & Cacioppo, J. T. (1986). The elaboration likelihood model of persuasion.
 *     Advances in Experimental Social Psychology, 19, 123-205.
 *   Cowan, N. (2001). The magical number 4 in short-term memory. Behavioral and Brain Sciences, 24, 87-114.
 *   Garner, J. K., & Alley, M. (2013). How the design of presentation slides affects audience
 *     comprehension: A case for the assertion-evidence approach. IJEE, 29(6), 1564-1579.
 *
 * Survey numbers: knowledge/media/datasets/milk_survey_compact.csv. Organic shoppers are
 * respondents with prefers_organic >= 1 (1,056), the rest have prefers_organic <= 0 (1,742).
 * Every card compares the share in both groups.
 *
 * Box widths follow the rule chars x size x 0.6 + 2 x 20; at size 32 a line of
 * n characters needs 19.2 n + 40 units. Boxes keep at least 2 units from the
 * edge of the drawing, so that their frame is not cut in half.
 */
(function () {
  const d = window.draw;
  const $ = (id) => document.getElementById(id);
  const C = () => d.colors();
  const put = (id, svg) => { const el = $(id); if (el) el.innerHTML = svg; };

  // a box in the small size; its text keeps the theme's white unless a color is given
  const card = (x, y, w, h, text, o = {}) => d.box(x, y, w, h, text, { size: 32, ...o });

  /* A real pyramid: a triangle with its apex at (cx, top) and a base of half
   * width hw at y = base, cut into three tiers at y1 and y2. The middle tier is
   * split into three parts, the lowest into nine. Every tier is drawn in its own
   * color, so that the tier that is talked about can be yellow. */
  function pyramid(cx, top, base, hw, y1, y2) {
    const c = C();
    const half = (y) => hw * (y - top) / (base - top);
    const poly = (pts, col) =>
      `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
    const split = (ya, yb, n, col) => {
      const out = [];
      for (let k = 1; k < n; k++) {
        out.push(d.line(cx - half(ya) + 2 * half(ya) * k / n, ya, cx - half(yb) + 2 * half(yb) * k / n, yb, { color: col }));
      }
      return out;
    };
    // centers of the parts of a tier at height y
    const centers = (y, n) => Array.from({ length: n }, (_, k) => cx - half(y) + half(y) * (2 * k + 1) / n);
    return {
      half, centers,
      top: (col = c.white) => poly([[cx, top], [cx + half(y1), y1], [cx - half(y1), y1]], col),
      mid: (col = c.white) => [poly([[cx - half(y1), y1], [cx + half(y1), y1], [cx + half(y2), y2], [cx - half(y2), y2]], col),
                               ...split(y1, y2, 3, col)].join(""),
      low: (col = c.white) => [poly([[cx - half(y2), y2], [cx + half(y2), y2], [cx + hw, base], [cx - hw, base]], col),
                               ...split(y2, base, 9, col)].join(""),
    };
  }

  /* The pyramid as a schema, 1 - 3 - 9: motivation points at the top (step 1),
   * ability at the structure below it (step 2). The tier that is talked about
   * is yellow and drawn last, so that its edges lie on top. */
  window.showFrame = function (slide, step) {
    const c = C();
    const cx = 700, p = pyramid(cx, 4, 500, 600, 160, 330);
    const topCol = step === 1 ? c.yellow : c.white;
    const lowCol = step === 2 ? c.yellow : c.white;
    const tiers = step === 1 ? [p.mid(lowCol), p.low(lowCol), p.top(topCol)] : [p.top(topCol), p.mid(lowCol), p.low(lowCol)];
    const labels = [d.label(cx, 0, "key message", { anchor: "middle", centerY: 118 })];   // 11 x 17.6 = 194 in 276
    p.centers(250, 3).forEach((x) => labels.push(d.label(x, 0, "argument", { anchor: "middle", centerY: 250 })));
    labels.push(d.label(20, 0, "evidence", { centerY: 415, color: c.gray }));
    if (step >= 1) {
      const col = step === 1 ? c.yellow : c.white;
      labels.push(d.arrow(1160, 110, cx + p.half(110) + 14, 110, { color: col }));
      labels.push(d.label(1180, 0, "motivation:\ndo I want to know?", { centerY: 110, color: col, keepCase: true }));
    }
    if (step >= 2) {
      labels.push(d.line(1330, 160, 1330, 500, { color: c.yellow }),
        d.line(1312, 160, 1330, 160, { color: c.yellow }), d.line(1312, 500, 1330, 500, { color: c.yellow }));
      labels.push(d.label(1360, 0, "ability:\ncan I follow?", { centerY: 330, color: c.yellow, keepCase: true }));
    }
    put("fig-frame", d.svg(1680, 506, ...tiers, ...labels));
  };

  /* Rule 2: one plural noun names the group. Four statements, of which three
   * are differences (step 1); the fourth is a step of the method and moves
   * away (step 2). */
  (function sameKind() {
    if (!$("fig-kind")) return;
    const c = C();
    const texts = [
      "organic shoppers\nare more\neco-conscious.",
      "organic shoppers\neat noticeably\nless meat.",
      "they hardly differ\nin gender, age\nand residence.",       // 18 x 19.2 + 40 = 386 in 400
      "we surveyed\n2,798 people\nonline.",
    ];
    const boxes = texts.map((t, i) => d.g("kind-" + i, card(2 + i * 425, 150, 400, 150, t)));
    const noun = d.g("noun",
      d.line(2, 120, 1252, 120, { color: c.yellow }), d.line(2, 120, 2, 140, { color: c.yellow }), d.line(1252, 120, 1252, 140, { color: c.yellow }),
      d.label(627, 0, "differences", { anchor: "middle", centerY: 70, size: 48, color: c.yellow }));
    const odd = d.g("odd", d.label(1240, 0, "not a difference,\nit belongs to the method", { anchor: "end", centerY: 420, color: c.gray }));
    put("fig-kind", d.svg(1680, 500, ...boxes, noun, odd));
    const a = d.anim("fig-kind");
    a.step(a.show("noun"), a.color("kind-3", "gray"));
    a.step(a.par(a.moveTo("kind-3", 1477, 420, { dur: 1000 }), a.color("kind-3", "gray", { part: "text" })), a.show("odd"));
  })();

  /* Rule 3: a logical order. The three arguments of the example, each with the
   * largest difference in its group; first in no order, then sorted from the
   * largest difference to the smallest (step 1). */
  (function logicalOrder() {
    if (!$("fig-rank")) return;
    const c = C();
    const rows = [   // [statement, largest difference in percentage points, place after sorting]
      ["in gender, age and residence they\nhardly differ from the rest.", 7, 2],      // 34 x 19.2 + 40 = 693 in 780
      ["organic shoppers are more\neco-conscious and enjoy cooking more.", 34, 0],   // 37 x 19.2 + 40 = 750
      ["organic shoppers eat noticeably\nless meat than the rest.", 23, 1],
    ];
    const Y = (r) => 110 + r * 160;
    const groups = rows.map(([text, gap], i) => {
      const y = Y(i), w = gap * 18;
      return d.g("rank-" + i,
        card(2, y - 65, 780, 130, text),
        `<rect x="830" y="${y - 25}" width="${w}" height="50" fill="${c.light}"/>`,
        d.label(846 + w, 0, gap + " points", { centerY: y }));
    });
    const head = d.label(830, 0, "largest difference in the group, in percentage points", { centerY: 22, size: 20, color: c.gray });
    put("fig-rank", d.svg(1680, 510, head, ...groups));
    const a = d.anim("fig-rank");
    a.step(a.par(...rows.map(([, , to], i) => a.move("rank-" + i, 0, Y(to) - Y(i), { dur: 1200 }))));
  })();

  /* Minto's shopping list: nine items in the order they were called out, then
   * sorted into the three aisles of the supermarket. The items move, because
   * sorting is what the listener's mind does with them. */
  (function shoppingList() {
    if (!$("fig-shop")) return;
    const c = C();
    const X = [340, 840, 1340];
    const heard = ["grapes", "milk", "potatoes", "eggs", "carrots", "oranges", "butter", "apples", "sour cream"];
    const sorted = {
      milk: [0, 0], eggs: [0, 1], butter: [0, 2], "sour cream": [0, 3],
      grapes: [1, 0], oranges: [1, 1], apples: [1, 2],
      potatoes: [2, 0], carrots: [2, 1],
    };
    const id = (item) => "item-" + item.replace(" ", "-");
    const items = heard.map((item, i) => {
      const cx = X[i % 3], cy = 170 + Math.floor(i / 3) * 100;
      return d.g(id(item), card(cx - 180, cy - 35, 360, 70, item));   // "sour cream": 10 x 19.2 + 40 = 232
    });
    const heads = d.g("aisles", ...["dairy", "fruit", "vegetables"].map((t, i) =>
      d.label(X[i], 0, t, { anchor: "middle", centerY: 60, size: 48, color: c.yellow })));
    put("fig-shop", d.svg(1680, 470, heads, ...items));
    const a = d.anim("fig-shop");
    a.step(a.par(a.show("aisles"), ...heard.map((item) => {
      const [col, row] = sorted[item];
      return a.moveTo(id(item), X[col], 150 + row * 90, { dur: 1400 });
    })));
  })();

  /* Vertical logic: a finding raises "why? how do you know?" (step 1), and the
   * three answers below it appear one by one (steps 2 to 4), each a statement
   * of its own. Each answer raises the question again (step 5), and the
   * evidence answers it: the share in both groups, organic shoppers in blue as
   * in the chart later on (step 6). The part added last is yellow. */
  window.showDialogue = function (slide, step) {
    const c = C();
    const wires = [], boxes = [], marks = [];
    // 57 characters: 57 x 19.2 + 40 = 1134
    boxes.push(card(240, 2, 1200, 80, "organic shoppers eat noticeably less meat than the rest."));
    if (step >= 1) {
      // 21 characters: 21 x 19.2 + 40 = 443
      boxes.push(card(615, 112, 450, 60, "why? how do you know?", { border: c.yellow, color: c.yellow, dashed: true }));
    }
    const answers = [
      ["half of organic shoppers\neat little or no meat,\na quarter of the rest.", 49, 26],
      ["one in ten is vegetarian\nor vegan, but only one in\ntwenty-five of the rest.", 10, 4],
      ["only half of them love\nmeals with meat, but two\nthirds of the rest do.", 51, 64],
    ];
    answers.forEach(([text, organic, rest], i) => {
      if (step < i + 2) return;
      const x = 20 + i * 560;                                 // longest line 25 x 19.2 + 40 = 520
      wires.push(d.line(840, 82, x + 260, 220, { color: c.gray }));
      boxes.push(card(x, 220, 520, 150, text, { border: step === i + 2 ? c.yellow : c.white }));
      if (step >= 5) {
        wires.push(d.line(x + 260, 370, x + 260, 410, { color: c.gray }));
        // 16 characters: 16 x 19.2 + 40 = 347
        boxes.push(card(x + 75, 410, 370, 56, "how do you know?", { border: c.yellow, color: c.yellow, dashed: true }));
      }
      if (step >= 6) {
        wires.push(d.line(x + 260, 466, x + 260, 500, { color: c.gray }));
        boxes.push(card(x, 500, 520, 150, "", { border: c.yellow }));
        [["organic shoppers", organic, c.blue], ["the rest", rest, c.gray]].forEach(([name, v, col], r) => {
          const y = 545 + r * 60, w = v * 3.5;                 // 64 % ends at x + 414, its value at x + 480
          marks.push(d.label(x + 20, 0, name, { centerY: y, size: 20, color: col }));
          marks.push(`<rect x="${x + 190}" y="${y - 18}" width="${w}" height="36" fill="${col}"/>`);
          marks.push(d.label(x + 200 + w, 0, v + " %", { centerY: y, size: 20, color: col }));
        });
      }
    });
    put("fig-dialogue", d.svg(1680, 652, ...d.layers(wires, boxes, marks)));
  };

  /* Horizontal logic: an inductive group of independent reasons on top, and
   * below it a deductive chain whose steps appear one by one (steps 1 to 3). */
  window.showLogic = function (slide, step) {
    const c = C();
    const wires = [], boxes = [], labels = [];
    const k = { keepCase: true };
    labels.push(d.label(20, 0, "inductive: independent reasons", { centerY: 20, color: c.gray }));
    // 36 characters: 36 x 19.2 + 40 = 731
    boxes.push(card(460, 50, 760, 70, "the rehearsal is on Thursday at 2 pm", k));
    ["everyone in the group\nhas time on Thursday.", "the group room in the\nlibrary is free then.", "a day of buffer remains\nbefore Friday's talk."]
      .forEach((text, i) => {
        const x = 20 + i * 560;                               // longest line 23 x 19.2 + 40 = 482
        wires.push(d.line(840, 120, x + 260, 170, { color: c.gray }));
        boxes.push(card(x, 170, 520, 110, text, k));
      });
    if (step >= 1) labels.push(d.label(20, 0, "deductive: a chain of reasoning", { centerY: 360, color: c.gray }));
    ["the rehearsal must take\nplace before Friday.", "Lena and Tom cannot\ncome on Wednesday.", "so Thursday is the\nonly day left."]
      .forEach((text, i) => {
        if (step < i + 1) return;
        const x = 20 + i * 570;                               // longest line 23 x 19.2 + 40 = 482
        boxes.push(card(x, 400, 500, 110, text, { ...k, border: step === i + 1 ? c.yellow : c.white }));
        if (i > 0) labels.push(d.arrow(x - 66, 455, x - 4, 455, { color: c.white }));
      });
    put("fig-logic", d.svg(1680, 520, ...d.layers(wires, boxes, labels)));
  };

  /* Building from the bottom with nine handwritten cards: unsorted (step 0),
   * sorted into three groups (step 1), shrunk below one statement per group
   * (step 2), and the key message on top (step 3). The cards move, because
   * sorting and summarizing is what the analyst does with them. */
  (function buildFromCards() {
    if (!$("fig-cards")) return;
    const c = C();
    const W = 440, H = 254;                                   // the card photos are 900 x 520
    const X = [340, 840, 1340], Y = [127, 400, 673];          // centers of the 3 x 3 grid
    const unsorted = ["a1", "p1", "d1", "p2", "a3", "d2", "d3", "p3", "a2"];
    const groups = [["a1", "a2", "a3"], ["d1", "d2", "d3"], ["p1", "p2", "p3"]];
    const cards = unsorted.map((k, i) =>
      d.g("card-" + k, d.image(X[i % 3] - W / 2, Y[Math.floor(i / 3)] - H / 2, W, H, `img/card-${k}.jpg`)));
    // statements: longest line 22 x 19.2 + 40 = 462 in a box of 470, 30 apart
    const says = [
      "organic shoppers are\nmore eco-conscious and\nenjoy cooking more.",
      "organic shoppers eat\nnoticeably less meat\nthan the rest.",
      "in gender, age and\nresidence they hardly\ndiffer from the rest.",
    ];
    const statements = d.g("statements", ...says.map((t, i) => card(X[i] - 235, 190, 470, 160, t, { border: c.yellow })));
    const toCards = d.g("to-cards", ...X.map((x) => d.line(x, 350, x, 387, { color: c.gray })));
    // 74 characters: 74 x 19.2 + 40 = 1461
    const key = d.g("key", card(90, 10, 1500, 120,
      "people who prefer organic food differ from the rest in attitude and diet,\nbut hardly in gender, age or place of residence.", { border: c.yellow }));
    const toStatements = d.g("to-statements", ...X.map((x) => d.line(840, 130, x, 190, { color: c.gray })));
    put("fig-cards", d.svg(1680, 800, toStatements, toCards, ...cards, statements, key));

    const a = d.anim("fig-cards");
    a.step(a.par(...groups.flatMap((g, col) => g.map((k, row) => a.moveTo("card-" + k, X[col], Y[row], { dur: 1400 })))));
    // first the cards make room, then the statements appear above them
    a.step(a.par(
      ...groups.flatMap((g, col) => g.map((k, row) => a.par(
        a.scale("card-" + k, 0.5, { dur: 1200 }),
        a.moveTo("card-" + k, X[col], 452 + row * 134, { dur: 1200 }))))),
      a.par(a.show("statements", { dur: 700 }), a.show("to-cards", { dur: 700 })));
    a.step(a.par(a.show("key"), a.show("to-statements"), a.color("statements", "white")));
  })();

  /* The introduction: situation, problem, question and answer, one per step,
   * each with its letter in blue, so that SPQA can be read from top to bottom.
   * The part added last is yellow. */
  window.showIntro = function (slide, step) {
    const c = C();
    const parts = [];
    const rows = [
      ["S", "situation", "organic products are sold in almost every supermarket today."],
      ["P", "problem", "38 % of respondents prefer organic food when shopping,\nbut how they differ from the rest is open."],
      ["Q", "question", "how do people who prefer organic food differ from the rest?"],
      ["A", "answer", "they differ from the rest in attitude and diet,\nbut hardly in gender, age or place of residence."],
    ];
    rows.forEach(([letter, tag, text], i) => {
      if (step < i + 1) return;
      const y = 10 + i * 140;
      parts.push(d.label(40, 0, letter, { anchor: "middle", centerY: y + 50, size: 80, color: c.blue, keepCase: true }));
      parts.push(card(110, y, 240, 100, tag, { border: step === i + 1 ? c.yellow : c.white }));
      parts.push(d.label(400, 0, text, { centerY: y + 50 }));
    });
    put("fig-intro", d.svg(1680, 560, ...parts));
  };

  /* SPQA as a path (step 1): situation, problem, question and answer, one after
   * the other. Then the path folds into the pyramid (step 2): situation, problem
   * and question stand small above it, the answer becomes the key message at
   * its top, and below it the tiers of arguments and evidence draw themselves. */
  (function introOnTop() {
    if (!$("fig-spqa")) return;
    const c = C();
    const X = [240, 640, 1040, 1440], Y = 330;
    const words = ["situation", "problem", "question", "answer"];
    const steps = words.map((w, i) => d.g("path-" + i, card(X[i] - 150, Y - 50, 300, 100, w, { border: i === 3 ? c.yellow : c.white })));
    const letters = ["S", "P", "Q", "A"].map((l, i) =>
      d.g("letter-" + i, d.label(X[i], 0, l, { anchor: "middle", centerY: Y - 110, size: 80, color: c.blue, keepCase: true })));
    const arrows = [0, 1, 2].map((i) => d.g("arrow-" + i, d.arrow(X[i] + 160, Y, X[i + 1] - 160, Y, { color: c.white })));
    const cx = 840, p = pyramid(cx, 290, 790, 620, 470, 630);
    const tiers = d.g("tiers", p.top(c.yellow), p.mid(), p.low());
    const tierText = d.g("tier-text",
      ...p.centers(550, 3).map((x) => d.label(x, 0, "argument", { anchor: "middle", centerY: 550 })),
      d.label(cx - p.half(710) - 30, 0, "evidence", { anchor: "end", centerY: 710, color: c.gray }),
      d.label(cx - 150, 0, "introduction", { anchor: "end", centerY: 120, color: c.gray }));
    const key = d.g("key", d.label(cx, 0, "key message", { anchor: "middle", centerY: 430, color: c.yellow }));   // 194 in 2 x 161
    const lead = d.g("lead", d.arrow(cx, 240, cx, 284, { color: c.gray }));
    put("fig-spqa", d.svg(1680, 800, tiers, tierText, lead, ...arrows, ...letters, ...steps, key));

    const a = d.anim("fig-spqa");
    a.set("tiers", { draw: 0 });
    ["tier-text", "key", "lead", "arrow-0", "arrow-1", "arrow-2", "path-1", "path-2", "path-3",
     "letter-1", "letter-2", "letter-3"].forEach((t) => a.set(t, { opacity: 0 }));
    const next = (i) => a.par(a.show("path-" + i, { dur: 400 }), a.show("letter-" + i, { dur: 400 }));
    a.step(
      a.draw("arrow-0", { dur: 500 }), next(1),
      a.draw("arrow-1", { dur: 500 }), next(2),
      a.draw("arrow-2", { dur: 500 }), next(3));
    // situation, problem and question shrink to 210 x 70 and stack 80 apart above the apex
    a.step(
      a.par(a.hide("arrow-0"), a.hide("arrow-1"), a.hide("arrow-2"), ...[0, 1, 2, 3].map((i) => a.hide("letter-" + i)),
        ...[0, 1, 2].map((i) => a.par(a.scale("path-" + i, 0.7, { dur: 1200 }), a.moveTo("path-" + i, cx, 40 + i * 80, { dur: 1200 }))),
        a.par(a.scale("path-3", 0.7, { dur: 1200 }), a.moveTo("path-3", cx, 430, { dur: 1200 }))),
      a.par(a.draw("tiers", { dur: 1400 }), a.show("lead")),
      a.par(a.swap("path-3", "key"), a.show("tier-text")));
  })();

  /* The presentation as a strip of eight slides: introduction with the key
   * message (step 0), the method (step 1), arguments and limits (step 2). */
  window.showStrip = function (slide, step) {
    const c = C();
    const slides = [
      ["situation", 0], ["problem and\nresearch question", 0], ["key message", 0], ["method:\nwhy believe\nyou?", 1],
      ["argument 1", 2], ["argument 2", 2], ["argument 3", 2], ["limitations", 2],
    ];
    const parts = [];
    slides.forEach(([text, from], i) => {
      if (from > step) return;
      const row = i < 4 ? 0 : 1, col = i % 4;
      const x = 2 + col * 432, y = row * 280;                 // the last ends at 2 + 1296 + 380 = 1678
      const border = text === "key message" ? c.yellow : (from === step ? c.white : c.gray);
      parts.push(card(x, y + 2, 380, 214, text, { border }));
      parts.push(d.label(x + 16, y + 36, String(i + 1), { size: 20, color: c.gray }));
    });
    put("fig-strip", d.svg(1680, 500, ...parts));
  };

  /* Evidence for an assertion title: answers to "I would describe myself as
   * environmentally conscious", share in each group, the rest first. */
  const eco = d.chart({
    type: "bar", width: 1680, height: 620, unit: " %", max: 50,
    labels: ["not at all", "rather not", "partly", "rather yes", "fully"],
    series: [
      { name: "the rest", values: [6, 12, 43, 32, 8] },
      { name: "organic shoppers", values: [1, 5, 20, 46, 28] },
    ],
    states: [
      { show: ["the rest"], values: "all" },
      { show: ["the rest", "organic shoppers"], focus: "organic shoppers", values: "highlight" },
    ],
  });
  put("fig-chart", d.svg(1680, 620, eco.svg()));
  if ($("fig-chart")) eco.steps("fig-chart");

  /* Result, interpretation and recommendation kept apart, each a full
   * sentence; the limits below (step 1). */
  window.showClaims = function (slide, step) {
    const c = C();
    const cols = [
      ["result", "74 % of organic shoppers\ncall themselves\neco-conscious, 40 % of\nthe rest.", true],
      ["interpretation", "for many organic\nshoppers, buying organic\nis a matter of\nconviction.", "caution"],
      ["recommendation", "a provider of organic\nfood should address\nenvironmental topics\nin its advertising.", null],
    ];
    const parts = [];
    cols.forEach(([head, text, ok], i) => {
      const x = 2 + i * 578;                                  // longest line 24 x 19.2 + 40 = 501 in 520
      parts.push(d.label(x + 260, 30, head, { anchor: "middle", color: c.gray }));
      parts.push(d.verdict(x, 60, 520, 300, text, ok));
    });
    if (step >= 1) parts.push(card(2, 400, 1676, 120,
      "limitations: all answers are self-reports from an online survey,\nand a survey shows associations, not causes.",
      { border: c.gray, dashed: true }));
    put("fig-claims", d.svg(1680, 530, ...parts));
  };

  /* Report (IMRaD) above, presentation below: the same parts, the answer moves
   * from the end of the discussion to the front. */
  window.showOrder = function () {
    const c = C();
    const labels = [d.label(0, 0, "report", { centerY: 110, color: c.gray }),
                    d.label(0, 0, "presentation", { centerY: 450, color: c.gray })];
    const report = ["introduction", "method", "results", "discussion"].map((t, i) => ({ t, x: 300 + i * 345, w: 315 }));
    const talk = ["situation\nand question", "answer", "method", "results as\narguments", "limitations"].map((t, i) => ({ t, x: 300 + i * 275, w: 248 }));
    const mid = (b) => b.x + b.w / 2;
    const links = [[0, 0, c.gray], [1, 2, c.gray], [2, 3, c.gray], [3, 4, c.gray], [3, 1, c.yellow]];
    const wires = links.map(([a, b, col]) => d.line(mid(report[a]), 170, mid(talk[b]), 390, { color: col, width: col === c.yellow ? 4 : 2 }));
    const boxes = [
      ...report.map((b) => card(b.x, 50, b.w, 120, b.t)),
      ...talk.map((b) => card(b.x, 390, b.w, 120, b.t, { border: b.t === "answer" ? c.yellow : c.white })),
    ];
    put("fig-order", d.svg(1680, 520, ...d.layers(wires, boxes, labels)));
  };
})();
