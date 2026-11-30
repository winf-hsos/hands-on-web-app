---
type: lesson
code: 7041
title: How a computer runs a program
summary: >-
  The same laptop plays music, edits a flyer and runs your Python program,
  without a single wire being changed. This lesson shows the idea behind it,
  from Turing's machine on paper to the blueprint by which almost every
  computer is built today: a processor that fetches one instruction after
  another from a memory that holds the program and its data side by side.
objectives:
  intro: "This lesson follows a tiny program through a toy computer, from the memory into the processor and back, and afterwards you can:"
  goals:
    - "tell hardware from software and explain why a computer can do new jobs without being rebuilt"
    - "describe a Turing machine with its tape, its head and its table of rules, and run a small machine by hand"
    - "explain what the universal Turing machine shows: a program can be data that another machine reads"
    - "name the parts of the von Neumann architecture, the control unit, the arithmetic logic unit, the registers, the memory, the bus and input and output, and say what each one does"
    - "carry out the cycle of fetch, decode and execute for a short program and give the content of the registers and of the memory after each instruction"
    - "explain why the same byte in memory can be an instruction or a number, and what decides which it is"
    - "describe what happens between typing `python blink.py` and the first instruction of the program, and why the program is copied from the disk into memory first"
level: 1
duration: 30
topics: [processing-information]
modules: [dup]
relations:
  requires: [algorithms-and-programs, logic-gates]
status: draft
updated: 2026-11-27
---

![Slides: How a computer runs a program](item:how-a-computer-runs-a-program-slides)

The laptop in front of you plays music in the morning, lays out a flyer at
noon and in the evening runs the Python program that switches the LED of
your LiFi device. Not a single wire inside it changes in between. What
changes is the program, and that is a remarkable idea: a machine whose job
is not built into it but handed to it. This lesson follows that idea from a
machine on paper to the blueprint by which almost every computer is built
today, and at the end it runs a tiny program through a toy computer, one
instruction after another.

## Hardware and software

**Hardware** is everything about a computer that you can touch: the
processor, the memory chips, the disk, the keyboard, the screen, the LED on
your device. **Software** is the programs, lists of instructions that tell
the hardware what to do. Software can be copied, changed and deleted
without touching the machine, and one piece of hardware can run any number
of programs, one after another or, as it seems, all at the same time.

That separation was not always there. A pocket calculator from the
seventies could only calculate, because its job was in its wiring. ENIAC,
one of the first electronic computers, finished in 1945, was programmed by
plugging cables and setting switches, and preparing it for a new problem
took days. The step that made computers what they are today was to stop
wiring the program into the machine and to store it inside the machine
instead, in the same memory as the data it works on. Two people prepared
that step from very different directions: Alan Turing with a machine that
existed only on paper, and John von Neumann with a blueprint for one that
was actually built.

## Turing's machine

In 1936 the British mathematician Alan Turing asked what it
means to calculate something by following rules, and he answered with a
machine so simple that nobody can doubt what it does. A **Turing machine**
has three parts:

- a **tape** divided into cells, as long as needed, each cell holding one
  symbol such as `0`, `1` or nothing,
- a **head** that stands on one cell, reads its symbol, can overwrite it
  and then moves one cell to the left or to the right,
- a **table of rules** that says, for the state the machine is in and the
  symbol under the head, what to write, where to move and which state
  comes next.

That is all. The machine below adds one to a binary number. It starts in
the state *carry* on the last digit, and its table has only three rules:
under a `1` it writes `0` and moves left, because the one has to be carried
on; under a `0` or an empty cell it writes `1` and stops, because the carry
has found its place.

![A tape of six cells holding the binary number 1011 with empty cells on both sides. Above the last digit stands the head, a yellow triangle. Next to it the table of rules in the state carry: read 1, write 0, move left, stay in carry; read 0, write 1, stop; read empty, write 1, stop. In the last state the tape holds 1100 and the machine has stopped.](figure:turing "A Turing machine that adds one to a binary number. Each step reads one cell, writes it and moves the head; after three steps 1011 has become 1100, the decimal number 11 has become 12.")

Play it step by step. The machine changes the last `1` into `0`, moves
left, does the same with the next `1`, finds a `0`, writes `1` and stops:
the binary number `1011`, the decimal number 11, has become `1100`, the
decimal number 12. The head never knows what a number is; it only follows
its table, cell by cell.

Turing claimed that every calculation a person can carry out by following
rules can also be carried out by such a machine, given enough tape and
time. Nobody has found a counterexample since: everything your laptop
computes, a Turing machine could compute too, only unimaginably slowly. In
the same paper Turing also showed the limit of the idea. Some questions
cannot be answered by any machine, such as whether an arbitrary program
will ever stop, the question that the lesson on
[[algorithms-and-programs|algorithms and programs]] raises with the
shampoo bottle that says *repeat*.

### One machine for every job

The second idea in Turing's paper matters even more for this lesson.
The table of rules of a machine can itself be written onto a tape as a row
of symbols. Turing then described a **universal machine** that reads such
a description from its tape and behaves exactly like the machine it
describes. One machine, whose own rules never change, can thus do the job
of every other machine, as long as it is given the right description.

This is the idea of software. The description on the tape is a program,
and the universal machine is a computer that runs whatever program it is
given. The program is no longer part of the machine; it is data that the
machine reads.

## The von Neumann architecture

A Turing machine is a thought experiment: nobody builds computers with a
tape, because moving a head cell by cell is far too slow. The blueprint
that real computers follow comes from 1945, from a report on a computer
named EDVAC that the mathematician John von Neumann wrote down from the
discussions of the team that had built ENIAC. The design is therefore
named after him, the **von Neumann architecture**, and it has four parts.

![A large box on the left labeled processor, containing three boxes: control unit, ALU and registers. On the right a box labeled memory with six numbered cells, the upper three holding an instruction, the lower three a value. Between them a wide band labeled bus. Below, a box labeled input and output with keyboard, screen, disk and LED.](figure:von-neumann "The four parts of the von Neumann architecture. Program and data lie in the same memory, and the processor reaches both over the same bus.")

- The **processor**, or CPU for central processing unit, carries out the
  instructions. Its **control unit** fetches the next instruction, works
  out what it means and directs the other parts. Its **arithmetic logic
  unit** (ALU) calculates and compares, built from the
  [[logic-gates|logic gates]] that add two bits with an XOR and an AND.
  Its **registers** are a handful of storage cells inside the processor,
  very few but very fast. One of them, the **program counter**, holds the
  address of the next instruction.
- The **memory** is a long row of numbered cells. The number of a cell is
  its **address**, and each cell holds a [[byte|byte]] or a few. The memory
  holds the program and its data side by side, and this is what
  makes the architecture what it is: the stored program of Turing's
  universal machine, built in electronics.
- The **bus** is the bundle of wires between processor and memory. Over
  it the processor sends an address and gets back what is stored there,
  or sends a value to be stored.
- **Input and output** connect the computer with the world: keyboard,
  screen, network, the disk that keeps files, and the sensor and LED of
  your device.

Some computers keep program and data in two separate memories, each with
its own bus, which lets the processor fetch the next instruction while it
reads data. Many small microcontrollers are built that way. Your laptop and
your phone, however, follow von Neumann's design, and the rest of this
lesson does too.

## Fetch, decode, execute

The processor runs a program in a cycle that it repeats as long as the
computer is on, billions of times per second:

1. **Fetch:** the control unit sends the address in the program counter
   over the bus, gets back the instruction stored there and puts it into
   the instruction register. The program counter goes up by one, so that
   it points to the next instruction.
2. **Decode:** the control unit works out what the instruction says, which
   operation and which address.
3. **Execute:** the processor carries out the instruction. It fetches a
   value from memory, has the ALU calculate with it or stores a result,
   and then the cycle begins again.

To see the cycle at work, take a toy computer with a memory of eight cells
of eight bits each. Its processor knows four instructions, each one byte
long: the first four bits say what to do and the last four bits name an
address.

| First four bits | Instruction | What the processor does |
|---|---|---|
| `0001` | `LOAD a` | copies the value in cell a into the accumulator, a register for the current result |
| `0010` | `ADD a` | adds the value in cell a to the accumulator, with the ALU |
| `0011` | `STORE a` | writes the accumulator into cell a |
| `0000` | `HALT` | stops |

The program in the cells 0 to 3 adds the two numbers in the cells 5 and 6
and stores the sum in cell 7. Play the drawing, which runs one instruction
per step.

![The toy computer. On the left the processor with the registers program counter, instruction register and accumulator, the control unit and the ALU. On the right the memory with eight cells: 0 LOAD 5, 1 ADD 6, 2 STORE 7, 3 HALT, 4 empty, 5 the decimal number 5, 6 the decimal number 3, 7 empty. Between them the bus. Step by step the current cell lights up yellow, the instruction travels into the instruction register, the accumulator becomes 5 and then 8, and in the last step cell 7 holds 8.](figure:cycle "The toy computer runs LOAD 5, ADD 6, STORE 7 and HALT. Each step is one cycle of fetch, decode and execute; the cell the processor reads or writes is yellow.")

| Cycle | Instruction in cell | Program counter after | Accumulator after | Cell 7 after |
|---|---|---|---|---|
| 1 | 0: `LOAD 5` | 1 | 5 | 0 |
| 2 | 1: `ADD 6` | 2 | 8 | 0 |
| 3 | 2: `STORE 7` | 3 | 8 | 8 |
| 4 | 3: `HALT` | 4 | 8 | 8 |

The accumulator and cell 7 are given as decimal numbers here; in the
drawing they appear as the bytes the memory really holds.

Three things stand out. First, the processor itself never decides
anything: it does exactly what the next instruction says, the way a Turing
machine follows its table. Second, the program counter only ever counts
up by one, and so the program runs from top to bottom; real processors
also have instructions that set the program counter to another address,
and those jumps are what [[python-if-else|`if`]] and loops become in the
end. Third, each step is tiny. Adding two numbers took three instructions,
and a single line of Python becomes dozens or hundreds of them. That a
computer still feels fast is down to its clock: a processor clocked at
3 GHz ticks three billion times per second, and modern processors finish
several instructions per tick on each of their cores.

### The same byte, two meanings

Look at the cells 3, 4 and 7 before the program runs: all three hold
`0000 0000`. In cell 3 that byte is the instruction `HALT`, while in cells
4 and 7 the same byte is the decimal number 0. Cell 5 holds `0000 0101`,
the decimal number 5, and cell 0 holds `0001 0101`, the instruction
`LOAD 5`; nothing in the memory marks one as an instruction and the other
as data. **What a byte means depends on how the processor uses it:** a
byte the program counter points to is executed as an instruction, and a
byte an instruction names as its address is read as a value.

This is the strength of the stored program and its risk at the same time.
Because a program is just bytes, one program can write or change another,
which is how a program gets installed, translated or updated. The same
property lets a faulty or malicious program make the processor execute
bytes that were meant to be data, and protecting memory against exactly
that is one of the jobs of the operating system.

## What happens when you start a program

Your program `blink.py` lies on the disk as a file. The disk keeps it when
the power is off, but it is far too slow for the processor to work from
directly. The **memory**, often called RAM, is many times faster, but it
forgets everything when the power goes. That is why every program is
copied from the disk into memory before it runs.

| | Memory (RAM) | Storage (disk, SSD) |
|---|---|---|
| holds | the programs and data in use right now | files, also when nothing runs |
| when the power goes | forgets everything | keeps everything |
| speed for the processor | fast enough to fetch every instruction from it | far too slow for that |
| size in a laptop | a few gigabytes | hundreds of gigabytes or more |

When you type `python blink.py` in the
[[command-line|command line]], the operating system loads the program
`python` from the disk into memory and sets the program counter to its
first instruction. From then on the processor runs `python`, and `python`
opens your file `blink.py` and reads it like any other data. Your program
is therefore input to another program, just as the description on the tape
is input to Turing's universal machine. How the lines of your file turn
into instructions that the processor can carry out is a story of its own,
because the processor understands only its own short instructions, such as
`LOAD`, `ADD` and `STORE`, and not a single line of Python.

## Takeaways

- Hardware is what you can touch, and software is the programs that tell
  it what to do; a computer gets a new job by getting a new program, not
  new wiring.
- A Turing machine reads and writes one cell of a tape at a time and
  follows a table of rules, and with enough tape and time it can compute
  everything that can be computed by following rules.
- The universal Turing machine reads the description of another machine
  from its tape and behaves like it, and that makes a program into data.
- The von Neumann architecture consists of a processor with control unit,
  ALU and registers, a memory that holds program and data side by side, a
  bus between them and input and output.
- The processor repeats fetch, decode and execute, and the program counter
  says where the next instruction lies.
- The same byte can be an instruction or a number, depending on whether
  the program counter points to it or an instruction names it as data.
- A program is copied from the disk into memory before it runs, because
  the disk keeps it and the memory is fast enough to run it.

![Quiz: How a computer runs a program](item:how-a-computer-runs-a-program-quiz)
