/* Drawings of the deck "presenting with quarto".
 *
 * Numbers: knowledge/media/datasets/milk_survey_compact.csv, the example
 * presentation in knowledge/content/quarto-presentations/example. Share of
 * respondents whose price threshold is two euros at most: 66 % of the 591
 * answers up to 5 euros, 68 % of the 581 answers up to 4 euros.
 */
(function () {
  const d = window.draw;
  const $ = (id) => document.getElementById(id);
  const C = () => d.colors();
  const put = (id, svg) => { const el = $(id); if (el) el.innerHTML = svg; };

  /* One source, two outputs. Step 0: the report, as the groups know it.
   * Step 1: the presentation next to it, which takes its figures from the
   * report (embed, blue: a reference) and computes its numbers from the data. */
  window.showSource = function (slide, step) {
    const c = C();
    const file = (x, y, w, text, o = {}) => d.box(x, y, w, 110, text, { size: 32, mono: true, keepCase: true, ...o });
    const fresh = step === 1 ? { border: c.yellow } : {};
    const wires = [], boxes = [], labels = [];
    // columns: data 20..380, sources 560..1000, outputs 1240..1660
    // widest label "presentation.html": 17 x 32 x 0.6 = 326 + 40 < 420
    boxes.push(file(20, 225, 360, "data/*.csv"));
    boxes.push(file(560, 60, 440, "paper.qmd"));
    boxes.push(file(1240, 60, 420, "paper.pdf"));
    wires.push(d.arrow(380, 250, 560, 135, { color: c.gray }));
    wires.push(d.arrow(1000, 115, 1240, 115, { color: c.gray }));
    labels.push(d.label(1120, 95, "typst", { anchor: "middle", size: 32, color: c.gray }));
    if (step >= 1) {
      boxes.push(file(560, 390, 440, "presentation.qmd", fresh));
      boxes.push(file(1240, 390, 420, "presentation.html", fresh));
      wires.push(d.arrow(380, 310, 560, 425, { color: c.gray }));
      labels.push(d.label(400, 420, "inline r", { size: 32, color: c.gray }));
      wires.push(d.arrow(780, 170, 780, 390, { color: c.blue, width: 4 }));
      labels.push(d.label(810, 280, "embed", { size: 32, color: c.blue, centerY: 280 }));
      wires.push(d.arrow(1000, 445, 1240, 445, { color: c.gray }));
      labels.push(d.label(1120, 425, "revealjs", { anchor: "middle", size: 32, color: c.gray }));
    }
    put("fig-source", d.svg(1680, 520, ...d.layers(wires, boxes, labels)));
  };

  /* A number typed on a slide against a number computed. Step 1: after
   * feedback the filter changes from 5 to 4 euros, the report says 68 %;
   * the typed slide still says 66 %, the computed one follows. */
  window.showStale = function (slide, step) {
    const c = C();
    const cols = [
      { x: 20, head: "report", before: "66 %", after: "68 %", ok: null },
      { x: 590, head: "slide, number typed", before: "66 %", after: "66 %", ok: false },
      { x: 1160, head: "slide, number computed", before: "66 %", after: "68 %", ok: true },
    ];
    const boxes = [], labels = [];
    cols.forEach((col) => {
      labels.push(d.label(col.x + 250, 60, col.head, { anchor: "middle", size: 32, color: c.gray }));
      const text = step >= 1 ? col.after : col.before;
      // 500 x 220: one line in 80, the verdict sign sits at the bottom edge
      boxes.push(d.verdict(col.x, 100, 500, 220, text, step >= 1 ? col.ok : null, { size: 80 }));
    });
    if (step >= 1) {
      labels.push(d.label(840, 400, "after feedback: answers up to 4 instead of 5 euros", { anchor: "middle", size: 32, color: c.gray }));
    }
    put("fig-stale", d.svg(1680, 440, ...d.layers(boxes, labels)));
  };
})();
