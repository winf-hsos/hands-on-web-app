---
title: The pixel filter
summary: >-
  A photo is a grid of bytes, and a filter is the same small calculation on
  every one of them: you follow one pixel bit by bit, then the machine does
  the other 16,384 and counts the gate switches.
translation_of: de
based_on: 2026-12-14
---

**Goal:** You see that editing a photo is nothing but the simple arithmetic
of an adder, only done very many times. Brighter means adding 40 to every
byte, inverting flips every bit with a NOT, and black and white is a
comparison with a threshold.

**How to use it:** At the top you choose a picture, whether every pixel has
one byte (grayscale) or three (red, green, blue), and one of the five filters.
“Step” computes the next pixel and shows its arithmetic below, bit by bit with
the carries. “Run” computes all the others in about two seconds, and the
counter shows how many additions or comparisons that took and how often a
gate switched along the way. With the filters brighter and darker, very
bright and very dark pixels show what happens when a result no longer fits
into a byte.

```pixel-filter
```
