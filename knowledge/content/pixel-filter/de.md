---
type: demo
code: 7340
title: Der Pixelfilter
summary: >-
  Ein Foto ist ein Raster aus Bytes, und ein Filter ist dieselbe kleine
  Rechnung auf jedem davon: Du rechnest ein Pixel Bit für Bit mit, dann
  erledigt die Maschine die übrigen 16.384 und zählt die Schaltvorgänge.
level: 1
duration: 10
topics: [processing-information]
modules: [dup]
relations:
  example_of: [logic-gates]
  see_also: [gate-lab, photo-digitiser]
status: published
updated: 2026-12-14
---

**Ziel:** Du siehst, dass Bildbearbeitung nichts anderes ist als die einfache
Arithmetik eines Addierers, nur sehr oft hintereinander. Heller heißt, zu
jedem Byte 40 zu addieren, Invertieren kippt jedes Bit mit einem NOT, und
Schwarz-Weiß ist ein Vergleich mit einer Schwelle.

**Bedienung:** Wähl oben ein Bild, ob jedes Pixel ein Byte (Graustufen) oder
drei Byte (Rot, Grün, Blau) hat, und einen der fünf Filter. „Schritt“ rechnet
das nächste Pixel und zeigt darunter seine Rechnung, Bit für Bit mit den
Überträgen. „Lauf“ rechnet alle übrigen in etwa zwei Sekunden, und der Zähler
zeigt, wie viele Additionen oder Vergleiche das waren und wie oft dabei ein
Gatter geschaltet hat. Mit den Filtern heller und dunkler siehst du an sehr
hellen und sehr dunklen Pixeln, was passiert, wenn ein Ergebnis nicht mehr in
ein Byte passt.

```pixel-filter
```
