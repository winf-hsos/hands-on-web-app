---
title: Logic and arithmetic
summary: >-
  The smallest building blocks a computer calculates with: logic gates that
  turn one or two bits into a new bit according to a fixed rule, and how they
  become an adder with which the computer also subtracts, multiplies and
  divides.
objectives:
  intro: "This lesson introduces the logic gates a computer calculates with, and afterwards you can:"
  goals:
    - "tell the gates NOT, AND, OR, XOR, NAND, NOR and XNOR apart by their rules and read their truth tables"
    - "explain that a gate is a rule that can be built from relays, vacuum tubes or transistors"
    - "derive from the written addition of two bits why a half adder consists of XOR and AND"
    - "argue why longer numbers need a full adder, and explain how eight of them add two bytes"
    - "show how subtracting, multiplying and dividing come down to adding and shifting bits"
translation_of: de
based_on: 2026-12-14
---

![Slides: Logic and arithmetic](item:logic-and-arithmetic-slides)

A computer does not calculate with numbers but with bits, and every
calculation can be broken down into very small steps, each turning one or two
bits into a new bit. The circuits that carry out these steps are called
**logic gates**. A gate has one or more inputs and one output, and which bit
appears at the output depends only on the bits at the inputs.

## The most important gates

| Gate | Output is 1 if … |
|---|---|
| NOT | the input is 0 |
| AND | both inputs are 1 |
| OR | at least one input is 1 |
| XOR | exactly one input is 1 |
| NAND | not both inputs are 1 |
| NOR | no input is 1 |
| XNOR | both inputs are equal |

NOT has only one input and inverts it. The others have two inputs, and NAND,
NOR and XNOR are AND, OR and XOR followed by a NOT, which is what the N in
their names hints at. So XOR asks "different?", and XNOR asks "equal?".

![Four gates side by side, each with its symbol, its name and its truth table: AND gives 1 only for a = 1 and b = 1, OR in every row except 0 and 0, XOR for 0 and 1 and for 1 and 0, NOT inverts its single input.](media/gates-toolbox.en.svg "The toolbox: AND, OR, XOR and NOT, each with its rule as a table.")

## Everything at a glance: the truth table

Since two inputs have only four combinations, every gate can be described
completely in a table. It is called a **truth table**, and here all two-input
gates stand side by side:

| A | B | AND | OR | XOR | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

It pays to read the table column by column: row by row, NAND is the opposite
of AND, NOR the opposite of OR and XNOR the opposite of XOR.

In the gate lab you flip the inputs yourself and see which row of the table
applies:

![The gate lab](item:gate-lab)

## What gates are made of

A gate is at first only a rule, and it can be built from anything that has
two states. The first calculating machines used relays, switches moved by an
electromagnet, later vacuum tubes, and today transistors, of which a modern
processor contains many billions. The rule stays the same; only the parts get
smaller and faster.

## Adding two bits: the half adder

Binary numbers are added in writing just like decimal numbers, column by
column from the right, only with two digits instead of ten. A column with two
bits has four cases: 0 + 0 = 0, 0 + 1 = 1, 1 + 0 = 1 and 1 + 1 = 10, since
the binary system has no digit for two. Written with two digits each, as 00,
01, 01 and 10, the right digit is called the **sum bit** and the left one the
**carry bit**; the carry is the same one you know from written addition.

Put the two digits into a table each, and something familiar appears. The sum
bits are exactly the table of XOR, because the sum is 1 when the two bits
differ. The carry bits are exactly the table of AND, because a carry comes
only from two ones. This circuit of two gates is called a **half adder**.

![On the left an XOR gate above and an AND gate below, both receiving the inputs a and b; the XOR gives the sum bit, the AND the carry bit. On the right the table: 0 and 0 give sum 0 and carry 0, 0 and 1 as well as 1 and 0 give sum 1 and carry 0, 1 and 1 give sum 0 and carry 1.](media/half-adder.en.svg "The half adder: XOR gives the sum bit, AND the carry bit. The last row is 1 + 1 = 10.")

## Longer numbers: the full adder

The half adder is called half because it is not enough for longer numbers.
In the right column two bits meet, but from the second column on there are
three, the two digits and the carry from the column to the right, and a half
adder has only two inputs.

The **full adder** takes three bits, a, b and the carry from the right, and
gives two, the sum bit and the carry to the left. Inside are two half adders
and an OR. The first adds a and b, the second adds the carry from the right
to its sum bit, and the second's sum bit is the result. Either can produce a
carry, and the OR joins them. That they never both do shows in the first: if
it gives a carry, 1 + 1 was involved and its sum bit is 0, so the second only
adds 0 and the carry from the right and cannot produce a carry. As a check,
1 + 1 + 1: the first gives sum 0 and carry 1, the second adds 0 + 1 and gives
sum 1 without a carry, together the binary number 11, the decimal number 3.

![A large box with three inputs on the left, a, b and carry in, and two outputs on the right, sum bit and carry out. Inside, a first half adder receives a and b, and a second one receives its sum and the carry from the right; the sum of the second is the sum bit, and the carries of both run into an OR gate whose output is the carry to the left.](media/full-adder.en.svg "The full adder: two half adders and an OR, five gates in all.")

## Eight full adders: the byte adder

Put eight full adders side by side and lead the carry of each block into the
block to its left, and the circuit adds two bytes the way you add in writing:
from right to left, with carry. On the far right a fixed 0 goes in as the
carry. The way from the half adder through the full adder to this adding
machine for eight bits follows Charles Petzold in [[petzold-code]], chapter 14
"Adding with Logic Gates", pp. 169–182, where it is built with switches and
light bulbs.

![Eight full adder boxes in a row; above each stand the two bits of one column of the binary numbers 1011 0010 and 0010 1000, below each its sum bit, and between the boxes the carry runs to the left. Underneath the same sum in writing in the same columns: 178 plus 40 equals 218.](media/byte-adder.en.svg "The byte adder computes the decimal numbers 178 + 40 = 218. The only carry arises in the sixth column from the right.")

## Subtracting is adding

To subtract, the computer needs no new circuit, only an agreement on what
negative numbers look like. Count down with four bits, and after 0000 comes
1111, just as an old car's odometer rolls back from 0000 to 9999. So 1111
stands for −1, 1110 for −2, 1101 for −3 and so on.

It becomes clearest when you write all 16 patterns of four bits on a wheel,
like the digits of an odometer, with 0000 on top. Counting up means going
clockwise: 0001 is +1, and so on up to 0111, that is +7. Counting down means
going the other way from 0000: 1111 is −1, 1110 is −2, and so on down to 1000,
that is −8. So 1111 is not −1 by chance, since 1111 is the pattern one step
before 0000.

![A circle with the 16 patterns of four bits, 0000 on top, clockwise 0001 to 0111 with the values +1 to +7, counterclockwise 1111 to 1000 with the values −1 to −8. In the patterns of the left half the first digit, a 1, is highlighted. A dashed line splits the circle between 1111 and 0000 on top and between 0111 and 1000 at the bottom. At the bottom an arrow marks the step from 0111 to 1000.](media/number-wheel.en.svg "Four bits on a wheel: from −8 to +7. On the left every pattern starts with a 1, on the right with a 0.")

A line splits the wheel in half: on the left every pattern starts with a 1, on
the right with a 0. So the first bit tells you whether a number is negative,
and that follows from the wheel rather than from an extra rule. At the bottom
+7 and −8 meet: one step after 0111 comes 1000, that is −8, because there is
no room for +8. Sixteen patterns give sixteen numbers, from −8 to +7 instead
of from 0 to 15. Read without a sign, the same patterns are 0 to 15, and 1111
is 15; which reading applies is decided by the program, not by the bits.

This turns 5 − 3 into the addition 5 + (−3):

```text
  0101     5
+ 1101    −3
------
1 0010     2
```

The fifth digit does not fit into four bits and falls away, leaving 0010, the
decimal number 2. When the result is negative, the same rule applies: 5 − 7 is
0101 + 1001, which gives 1110, with a 1 in front, and 1110 is −2.

There is a quicker way to a negative number than counting down: flip every
bit and add one. The binary number 0011, the decimal number 3, flipped becomes
1100, and plus one 1101, that is −3. This works because a number and its
flipped bits always add up to 1111, that is −1. So the flipped 3 is
−1 − 3 = −4, and one more gives −3. NOT does the flipping, the adder the
adding. The method is called **two's complement**.

The wheel shows why this works for every number. Flipping every bit mirrors
the wheel at exactly the line that split negative from positive: a number and
its flipped pattern add up to 1111, so they lie equally far from that line,
one on each side. 0011 thus becomes 1100, that is −4, and plus one is one step
further clockwise, to 1101, that is −3.

![The same wheel as above. The dashed line between 1111 and 0000 is the mirror axis; a dotted line joins 0011 (+3) with its mirror image 1100 (−4), and an arrow leads from 1100 one step further to 1101 (−3). 0011 and 1101 are highlighted.](media/flip-wheel.en.svg "Flipping mirrors 0011 onto 1100, that is −4; plus one leads one step further to 1101, that is −3.")

Mirroring and one step on thus gives the number as far before 0000 as the old
one was after it, and that is its negative. It also works backwards: −3
flipped is 0010, plus one 0011, that is 3. 0 stays 0, since flipped it is
1111, and plus one gives 1 0000, where the fifth digit falls away. The one
exception is −8: flipped 0111, plus one 1000 again, because +8 is not on the
wheel. With eight bits the same edge lies at −128.

## Multiplying, dividing and shifting

Multiplying is adding again and again, and since the adder always takes two
numbers, it computes 13 × 3 in two steps: 13 + 13 = 26, then 26 + 13 = 39.
Dividing is subtracting again and again: for 13 ÷ 4 it takes 4 away as long
as it can, which is three times, leaving the remainder 1. Both are a loop, as
you know them from programs.

Times two and divided by two are simpler still, because every bit just moves
one place, just as appending a 0 in the decimal system means times ten. That
takes not a single gate, only wires laid differently: every wire leads to the
place next door, a 0 goes into the free place, and the bit at the other end
falls out. When dividing by two, that bit is the remainder. Gates come in only
when the processor is to choose whether to shift or not.

![On the left the binary number 0000 1101, below it the same bits moved one place to the left, 0001 1010, with a new 0 on the right; the wire of the leftmost bit ends with the label falls out. On the right the same number moved one place to the right, 0000 0110, with a new 0 on the left, and the rightmost bit falls out as the remainder.](media/shift-wiring.en.svg "Shifting as wiring: 13 × 2 = 26 and 13 ÷ 2 = 6, remainder 1.")

## One gate for everything

You do not need all the gates to build a computer. NAND alone can make all
the others, and why that is so and what follows from it is shown on
[[nand-gate|the card on the NAND gate]].

The slides go beyond this lesson: with two NOR gates that feed each other
their outputs, a circuit remembers a bit, and from that come registers and
working memory. At the end they edit a picture pixel by pixel with the same
adder and use XOR for a parity bit and a simple encryption.
