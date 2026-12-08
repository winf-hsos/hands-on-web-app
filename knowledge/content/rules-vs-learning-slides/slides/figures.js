"use strict";

/* The figures of the lesson "rules vs. learning", rendered by stagekit
 * tools/figures.py in the light palette (scripts/deck-figures.mjs). They are
 * the same drawing functions as on the slides (deck.js), each in the state its
 * build-up ends in. The four images of the orange rule are photos and stay on
 * the slides; the lesson gives their numbers as a table.
 *
 * `rand` adds a narrow margin above and below, since some labels reach a few
 * pixels beyond the slide's viewBox; `bottom` trims the margin below where the
 * slide leaves room under the drawing, `top` the margin above. */

function rand(svg, bottom = 16, top = 16) {
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
  const height = h + top + bottom;
  return svg
    .replace(/^<svg[^>]*viewBox="[^"]*"([^>]*)>/, `<svg width="${w}" height="${height}" viewBox="0 0 ${w} ${height}"$1><g transform="translate(0 ${top})">`)
    .replace(/<\/svg>$/, "</g></svg>");
}

window.figures = {
  "schema": () => rand(figModel(1), 0, -20),
  "chess-games": () => rand(figTree(4), 0),
  "deep-blue": () => rand(figBlue(3), 0, -20),
  "digit-three": () => rand(figDigit(2), 0, -10),
  "learning-schema": () => rand(figFlip(3), 0, -20),
  "training-and-inference": () => rand(figPhases(1), 0, -20),
  "hybrids": () => rand(figHybrid(1), 0, -10),
  "nested-terms": () => rand(figNest(2, 3), 0, 0),
};
