---
type: quiz
code: 6432
title: "Quiz: How a computer runs a program"
summary: >-
  Twelve questions on hardware and software, the Turing machine, the von Neumann
  architecture and the cycle of fetch, decode and execute, each answer with
  its reason. The questions come from the pool of the module and are in the
  format of its exam.
level: 1
duration: 24
topics: [processing-information]
relations:
  checks: [how-a-computer-runs-a-program]
modules: [dup]
questions: [crp-001, crp-002, crp-003, crp-004, crp-005, crp-006, crp-007, crp-008, crp-009, crp-010, crp-011, crp-012]
status: draft
updated: 2026-11-27
---

## The same laptop plays music in the morning, lays out a flyer at noon and runs your program for the LED in the evening. What changes inside the laptop? {#crp-001}

- [ ] The operating system reroutes the wires between processor and memory for every job.
  > No wire changes. Replugging wires was how ENIAC worked, and a stored program is exactly what makes that unnecessary.
- [x] A different program sits in memory, and the processor carries it out instruction by instruction.
  > Correct: the hardware stays the same and only the software changes. A computer gets a new job by getting a new program.
- [ ] The processor switches to one of several built-in parts, each made for one kind of job.
  > A processor has no section for music and another for flyers. It always carries out the same small instructions, and the program decides which ones.
- [ ] Nothing, because all three jobs are part of one single program that comes built in from the factory.
  > Programs can be installed, changed and deleted without touching the machine. Your program for the LED cannot have been built in at the factory.

## ENIAC, finished in 1945, was programmed with cables and switches. What sets a stored-program computer, such as the Manchester Baby of 1948, apart from it? {#crp-002}

- [ ] It calculates faster because its wires are shorter and the signals travel less far.
  > Speed is not the point. What matters is where the program sits: in memory instead of in the wiring.
- [x] The program sits in the same memory as the data and can be swapped without new wiring.
  > Correct: that is the idea of the stored program. Instead of spending days on cables, you load a different program into memory.
- [ ] It no longer needs a program, because it works out the task from the input data by itself.
  > A stored-program computer decides nothing by itself either. It carries out exactly what the next instruction says.
- [ ] Its program is fixed on a tape that the head reads cell by cell.
  > The tape belongs to Turing's machine on paper. Real computers put the program into numbered memory cells that the processor accesses directly.

## The Turing machine from the lesson adds one: in the state carry it reads a cell and follows its table (read 1: write 0, move left; read 0: write 1, stop; read empty: write 1, stop). It starts on the last digit of the binary number 1001. What is on the tape when it stops? {#crp-003}

- [x] the binary number 1010
  > Correct: the last 1 becomes 0, the head moves left, finds a 0, writes 1 and stops. The decimal number 9 becomes the decimal number 10.
- [ ] the binary number 1000
  > This misses the second step. After overwriting the last 1, the head moves left and writes another 1 there before it stops.
- [ ] the binary number 1011
  > That would be 1001 plus 2. When the machine reads a 1, it writes a 0, so it does not leave the last digit as it is.
- [ ] the binary number 10010
  > The machine stops at the first 0 it finds. It only needs a new digit in front when every digit is a 1.

## The Turing machine from the lesson adds one: in the state carry it reads a cell and follows its table (read 1: write 0, move left; read 0: write 1, stop; read empty: write 1, stop). It starts on the last digit of the binary number 111, and to its left the tape is empty. What is on the tape afterwards, and how many cells has the head written? {#crp-004}

- [ ] the binary number 1000, three cells written
  > The result is right but the count is not: besides the three ones that become 0, the head also writes a 1 into the empty cell.
- [x] the binary number 1000, four cells written
  > Correct: three ones turn into 0 from right to left, then the head reads an empty cell, writes 1 and stops. The decimal number 7 becomes 8.
- [ ] the binary number 000, three cells written
  > The machine does not stop at the empty cell without writing. For read empty its table says: write 1, then stop.
- [ ] the binary number 110, one cell written
  > That would be one less instead of one more. On a 1 the machine writes 0 and moves on to the left instead of stopping.

## What is the core of Turing's universal machine U? {#crp-005}

- [ ] U has its own table of rules for every conceivable job and picks the right one.
  > No machine can contain infinitely many tables. U has one single table that never changes.
- [x] U reads the description of another machine from the tape and behaves like it, without changing its own rules.
  > Correct: the description is a program that sits on the tape as data. That is the idea of software.
- [ ] U is so fast that it reproduces any other Turing machine in one single step.
  > U even needs more steps than the machine it describes, because it has to read that machine's table first. The point is the principle, not speed.
- [ ] U can decide for every program whether it stops and only runs programs that do.
  > That is exactly what no machine can do. Turing showed in the same paper that no such procedure exists.

## Which statement about the halting problem is true? {#crp-006}

- [x] There is no program that decides, for any program at all, whether it will ever stop.
  > Correct: Turing showed this in 1936. For single programs it is often easy to see, but for arbitrary programs it is impossible in principle.
- [ ] Today's computers are too slow for it, and faster ones will decide it one day.
  > The limit has nothing to do with speed. It holds for every machine that computes by rules, however fast.
- [ ] A program that runs longer than a fixed time limit will certainly never stop.
  > A program can compute for a very long time and still stop. A time limit only tells you that it has not stopped yet.
- [ ] Only programs with loops can run forever, so it is enough to look for loops.
  > Almost every useful program has loops, and most of them end. Whether a loop ends is exactly the question that cannot be decided in general.

## Which parts and features belong to the von Neumann architecture? (Several answers may be correct.) {#crp-007}

- [x] a processor with control unit, arithmetic logic unit and registers
  > Correct: the processor carries out the instructions, and these three parts work together inside it.
- [x] one memory in which program and data sit side by side in numbered cells
  > Correct: that is the core of the design, Turing's stored program built in electronics.
- [x] a bus over which the processor sends addresses and gets contents back
  > Correct: the bus connects processor, memory, and input and output.
- [ ] a separate memory just for the program, apart from the memory for data
  > Two separate memories mark the Harvard architecture of some microcontrollers. In von Neumann's design, program and data share one memory.
- [ ] a disk from which the processor carries out the instructions directly
  > The disk belongs to input and output and is far too slow. A program is first loaded into memory and run from there.

## What does the program counter of a processor hold? {#crp-008}

- [ ] the number of instructions carried out since the start
  > The name is misleading: the program counter does not keep a tally but points to a place in memory.
- [x] the address of the memory cell holding the next instruction
  > Correct: during fetch the control unit sends this address over the bus, and then the counter goes up by one.
- [ ] the result of the last calculation of the arithmetic logic unit
  > The current result sits in the accumulator, a different register.
- [ ] the instruction the processor is carrying out right now
  > The current instruction sits in the instruction register. The program counter already points to the next one.

## A processor repeats fetch, decode and execute. What happens during fetch? {#crp-009}

- [ ] The arithmetic logic unit calculates the result and puts it into the accumulator.
  > That is execute, the third step. During fetch the processor does not even know yet what to calculate.
- [x] The instruction at the address in the program counter goes into the instruction register, and the counter goes up by one.
  > Correct: the control unit sends the address over the bus, gets the instruction back, and afterwards the program counter points to the next instruction.
- [ ] The control unit works out which operation and which address the instruction means.
  > That is decode, the second step. For it, the instruction already has to sit in the instruction register.
- [ ] The operating system loads the whole program from the disk into the registers.
  > Programs are loaded into memory when they start, not into the registers, and this happens once, not in every cycle.

## The toy computer from the lesson (0001 LOAD, 0010 ADD, 0011 STORE, 0000 HALT; the last four bits are an address) starts with the program counter at 0. Memory holds: cell 0: 0001 0110, cell 1: 0010 0101, cell 2: 0011 0111, cell 3: 0000 0000, cell 5: 0000 0100, cell 6: 0000 0010, cell 7: 0000 0000. What is in cell 7 when the processor stops? {#crp-010}

- [x] the binary number 0000 0110
  > Correct: LOAD 6 brings the decimal number 2 into the accumulator, ADD 5 adds the decimal number 4, STORE 7 writes the decimal number 6 into cell 7, and then HALT follows.
- [ ] the binary number 0000 0100
  > That is just the content of cell 5. After ADD the accumulator holds the sum of both numbers, and that is what gets stored.
- [ ] the binary number 0000 0010
  > That is the value after LOAD 6. ADD 5 still follows before STORE 7 writes the accumulator.
- [ ] the binary number 0000 0000
  > Cell 7 does not stay empty: the third instruction 0011 0111 means STORE 7 and writes the accumulator exactly there.

## The byte 0011 0111 sits in the memory of the toy computer. Which statement is true? {#crp-011}

- [ ] It is an instruction, because an extra bit in memory marks instructions.
  > There is no such marking in memory. Program and data are bytes that look alike there.
- [x] As an instruction it means STORE 7, as a number it is the decimal number 55; it depends on how the processor uses it.
  > Correct: 0011 means STORE and 0111 is address 7, while as a number it gives 32 + 16 + 4 + 2 + 1 = 55. If the program counter points to it, it gets executed.
- [ ] As an instruction it means STORE 7, as a number it is the decimal number 37.
  > The instruction is right but the number is not. The binary number 0011 0111 has ones at the places 32, 16, 4, 2 and 1, which gives the decimal number 55.
- [ ] It is always a number, because instructions consist of letters such as STORE.
  > Words such as STORE are only names for people. The processor sees bits, and to it 0011 is the operation we call STORE.

## You type python blink.py at the command line. What happens? {#crp-012}

- [ ] The processor reads blink.py line by line from the disk and carries out each line directly.
  > The processor understands no line of Python, only its own short instructions. It also works from memory, not from the disk.
- [x] The operating system loads the program python into memory, and python then reads blink.py as data.
  > Correct: your program is the input to another program, as the tape is the input to Turing's universal machine.
- [ ] The operating system copies blink.py into the registers, where the processor carries it out as instructions.
  > Registers hold only a handful of values. And even in memory, the text of blink.py would not be instructions for the processor but data.
- [ ] The disk runs blink.py itself and only sends the results to the processor.
  > The disk only stores and does not calculate. Only the processor carries out anything, namely instructions from memory.
