# Lecture notes: where we stand

These notes accompany the stagekit deck "where we stand" and explain its contents for reading afterwards, in the order of the slides. Build-up steps count as frames of their own in the player and in the export (44 frames in all), so the references point to frames.

The core message: the module asks how computers solve complex problems, and it splits that into four questions, how computers represent, store, transfer and process information. The deck takes stock of which of these questions can already be answered and which are still open. The LiFi project is the vehicle for all of it: every idea met on the light link holds in every computer and every network.

## Part 1: the map

**Halfway up (Frame 2).** Whoever climbs a mountain stops at some point and looks around. Part of the trail is already lit, which is the stretch you know and could explain, while further up it is still dark. The thirteen lanterns on the drawing are the thirteen concepts of the map that follows: six glow green because they have been covered, the yellow one is the current topic, protocols, and six are still dark.

**The map of the module (Frames 5 and 6).** At the top the big question, how do computers solve complex problems, and above it the five ways of working that are needed everywhere: cutting problems, input, processing and output, algorithms and programs, measuring and experimenting, abstraction and layers. Below it four smaller questions, because a computer does four things with information: it represents it, stores it, transfers it and processes it. Under each question stands what the computer does with bits, and the concepts that belong there. In the second step the map shows what has been covered in green, the current concept in yellow and what is still open in gray. The question of how computers represent information is covered completely, three of the five concepts on transferring information are covered, storing and processing are still open, and all five ways of working have come up.

**The project is the vehicle (Frames 7 to 12).** Everything you met on your devices exists in every computer and every network, and the table builds up one concept per row. Symbols are colors of an LED on the light link and voltage levels in a wire or charges in a memory cell elsewhere. Your codebook is called ASCII, Unicode or UTF-8 there, and a color on a screen is an RGB code of three bytes. Every cable and every radio link fights noise, USB and Ethernet have to recover the clock from the signal, and protocols such as TCP/IP and HTTP settle where a message begins and ends whenever you open a website. The exam asks about these concepts, not about your device.

## Part 2: representing information

**Questions you can answer now (Frames 14 to 17).** Why does a computer work with a few states instead of exact values? Because a small disturbance changes a value but not a state, so a digital copy does not inherit the noise. How do we measure information? In bits: one bit answers one yes-or-no question that halves the choice, so five such questions find any one of 32 equally likely symbols, and each of them carries five bits. What are a bit, a byte and a kilobyte? A bit has two states, a byte is eight bits and holds two to the power of eight, 256 values, from 0 to 255, and each step up, kilobyte, megabyte, gigabyte, is a thousand times more. Whoever counts in steps of 1,024 instead of 1,000 properly speaks of kibibytes and mebibytes, and that is why a disk holds less in the operating system than on its box.

**Questions you can answer now (Frames 18 to 21).** How does binary work? Like decimal, but with two digits instead of ten, and each place is worth twice the one to its right: 1, 2, 4, 8 and so on. The binary number 1101 is 8 + 4 + 0 + 1, the decimal number 13. Why do computers use it? Two states lie furthest apart and are therefore the safest to tell apart, as a voltage in a wire, a charge in a memory cell or a light that is on or off. The price is longer numbers: the decimal number 13 needs four binary places instead of two decimal ones. What does the byte 0100 1000 mean? Nothing, until both sides know which table applies.

**The same eight bits (Frames 22 to 25).** Read as a binary number, the eight bits 0100 1000 are the decimal number 72. In the ASCII table, 72 stands for the capital letter H. In a grayscale picture the same byte is a dark gray, 72 of 255. Which reading applies is not in the bits but in the agreement, and that is the core of code systems.

## Part 3: transferring information

**Questions you can answer now (Frames 27 to 30).** What decides how many symbols a link can tell apart? The distance between two symbols compared with the spread of the readings; once their clouds overlap, the receiver guesses. Why does a link break once it runs faster? Sender and receiver share no clock, so small timing errors add up from symbol to symbol, and each symbol leaves room for at most half a symbol of error. How does a receiver know where a message begins and where it ends? Only from an agreement: a preamble, a length field or an end marker, and a rule for when something goes wrong.

## Part 4: ways of working

**What you can do now (Frames 32 to 38).** Six things, each belonging to a way of working on the map: cut a problem into pieces that each bring their own test; describe a piece as input, processing and output, where a known input with an expected output is already a test; write an algorithm down so completely that a machine can run it without asking; predict first, change one thing, then measure; look at a system in layers, with text from above and colors from inside; and give an AI small jobs and check its answer against a measurement, because no language model knows your setup.

## Part 5: still open

**The map of the module (Frame 40).** The same map, now with what is still open in white. We know how bits are made from the world and how they get from one place to another. Open are two of the four questions, how bits are kept and how a machine computes with them, and on transferring information errors and redundancy and the limits of throughput. Without processing, the big question at the top cannot be answered, because solving a problem means computing.

**Questions that are still open (Frame 41).** For every open concept one question: where do bits stay when the power is off? How does a machine add two numbers with nothing but switches? How does a receiver notice an error, and how can it repair one? How much can a link carry at most? How can a file get smaller without losing anything? How can a message travel openly and still stay secret?

**Reflect (Frames 42 to 44).** Which of the four questions could you explain to someone who has never heard of bits? Which concept on the map is still the most unclear to you? Where in your everyday life have you met one of these concepts without the light link?
