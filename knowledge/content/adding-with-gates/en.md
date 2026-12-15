---
type: video
code: 2757
title: "Adding with logic gates: from dots to a byte adder"
summary: >-
  An animated explanation of binary addition with dots that stay or jump, and
  how the two questions behind it become an XOR and an AND gate, then a half
  adder, a full adder and eight full adders that add two bytes.
file: media/adding-with-gates.mp4
level: 1
duration: 2
topics: [processing-information]
modules: [dup]
status: published
updated: 2026-12-15
---

The video adds two binary numbers with dots: a dot stands for a one and an
empty place for a zero. In every column the dots of both numbers drop into one
place, where a single dot stays, while two dots merge and jump one column to
the left. What stays is the sum bit and what jumps is the carry bit, so the
decimal numbers 2 + 3 give the binary number 0101, which is 5.

For one column a machine only has to answer two questions. If there is exactly
one dot, a dot stays, and that is the XOR gate; if there are two dots, one
jumps, and that is the AND gate. Side by side, the two gates form a half
adder.

It is only half, because a carry from the right can land in the column too,
and then three dots meet. The column therefore pairs them twice, first a with
b and then what is left with the carry. Only one of the two pairings can ever
make a carry, so an OR gate passes it on, and two half adders and an OR make a
full adder of five gates.

At the end eight full adders stand in a row, and the carries ripple from
right to left while they add the decimal numbers 107 + 45 = 152, with forty
gates in all.

The lesson [[logic-gates]] builds the same way from the half adder through the
full adder to the byte adder, with truth tables and the circuits as drawings.
