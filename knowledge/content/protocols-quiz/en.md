---
type: quiz
code: 7011
title: "Quiz: Protocols"
summary: >-
  Questions on the preamble and why it has to be longer than one symbol, on
  what the frame costs, on length field and end marker, on the receiver's
  states and the way back to waiting, on the case that the end never comes,
  and on what makes a specification complete. Every answer comes with its
  reason.
level: 1
duration: 25
topics: [transferring-information]
modules: [dup]
questions: [pr-017, pr-001, pr-002, pr-003, pr-004, pr-014, pr-005, pr-013, pr-006, pr-016, pr-007, pr-009, pr-008, pr-015, pr-010, pr-011, pr-012]
relations:
  checks: [protocols]
  see_also: [protocols-slides]
status: published
updated: 2026-11-30
---

## In challenge 2, run_test starts the functions send_text and receive_text(n_chars). Which two things did it take off the receiver's hands that it now has to recognize itself? {#pr-017}

- [ ] The beat of the symbols and the codebook for the characters.
  > The beat and the codebook are already in your own code, in SYMBOL_RATE and CODEBOOK. What came from outside were the start and the length.
- [x] The start, because both begin together, and the length through n_chars.
  > Correct. From now on the receiver runs before the sender starts, and nobody tells it the length, so both have to be in the light itself.
- [ ] The sensor's calibration and the error correction.
  > run_test calibrates nothing and corrects no errors. It starts both sides at once and passes on the number of characters.
- [ ] The choice of colors and the brightness of the LED.
  > The sender decides colors and brightness. run_test only settles when it begins and how many characters come.

## What belongs to a protocol, the agreement two sides have to make before the first transmission? (Several answers may be correct.) {#pr-001}

- [x] The meaning of the symbols: which group of colors stands for which character.
  > Correct, this is the part everyone thinks of first, but it is only one of several.
- [x] How the receiver recognizes the start and the end of a message.
  > Correct: without a rule for start and end, a running receiver cannot tell which readings are meant and which only show the room.
- [x] How both sides react when something goes wrong, for example when the end marker never comes.
  > Correct: an agreement that covers only the normal case leaves the receiver guessing when something goes wrong, and then every implementation behaves differently.
- [ ] The readings the receiver's sensor delivers for each color.
  > Readings depend on distance, room light and device and cannot be agreed on. What is agreed is what the sender sends and how the receiver interprets it; each receiver finds the numbers through its own calibration.
- [ ] The programming language the sender and the receiver are written in.
  > A protocol describes what happens on the link, not the code behind it. That is exactly why another team can build its own receiver for it, in whatever language.

## In the experiment "The Listener" every color stands for a letter. In the first round a four-letter word is hidden in fifteen colors, and MATE, TEAM, MEAT and TAME all fit. In the second round both sides agree beforehand that the word follows red, blue, red, blue, red, blue, and everybody finds the same word. What is this agreed sequence? {#pr-002}

- [ ] A codebook, because red blue now stands for a particular word.
  > Red blue three times stands for no character and carries no information. It only says that the message comes from here on.
- [x] A preamble: an agreed, conspicuous pattern that marks the start but tells nothing itself.
  > Correct. The preamble replaces the start signal that the server used to give, and it works because it is agreed on and does not occur in the noise.
- [ ] An end marker, because after the pattern the room knows that the previous message is over.
  > The sequence comes before the word, not after it. It does not say where a word ends; that needs a rule of its own.
- [ ] A higher symbol rate, because the room now recognizes the colors faster.
  > The pace stays the same. The only new thing is the agreed sequence before the word, and that is how the room recognizes the start.

## Four teams propose a start pattern. The receiver is already running in a lit room and sees readings all the time. Which pattern does it recognize most reliably as the start? {#pr-003}

- [ ] green, green, green, green, green, green
  > The room can deliver a steady green for a long time, for example from a greenish lamp. Only alternating between active colors makes a pattern conspicuous.
- [ ] off, off, off, off, off, off
  > An LED that is switched off looks to the sensor like the room. The receiver cannot tell this pattern from not sending at all.
- [x] red, blue, red, blue, red, blue
  > Correct: long, regular and made of active colors. Chance practically never builds such a sequence in room light.
- [ ] red, green, red
  > Three symbols are better than one, but room light builds such a short sequence by itself now and then. The longer and more regular the pattern, the more rarely chance builds it.

## Your receiver keeps reporting "message starts" although the sender is not even running yet. Your start pattern is a single green. Which change fixes the problem at its root? {#pr-004}

- [ ] Raise the sensor's gain so that the sender's green stands out more.
  > The gain lifts the room's green exactly as much as the sender's green. It changes nothing about the ratio of signal to noise.
- [x] Agree on a longer, regular start pattern of several active colors.
  > Correct: the problem lies in the agreement, not in the sensor. The room produces a single green by itself, but practically never a sequence like red blue three times.
- [ ] Calibrate the sensor again so that it reads room light as off.
  > Calibrating shifts the boundaries between the colors, but a greenish spike in the room is still a greenish spike. A single symbol as the start remains fragile.
- [ ] Send more slowly so that each green is visible for longer.
  > The false starts come before the sender even runs. A slower sender changes nothing about what the room produces by itself.

## Your frame: a preamble of six symbols, then the message, then an end marker of one symbol. You send with three colors and three symbols per character. You transmit a message of 5 characters. What percentage of the symbols you send carry no text? {#pr-014}

- [ ] About 7 %, because seven of the symbols are spent on the frame.
  > Seven is the count, not the share. A percentage only appears once you put the seven in relation to everything sent.
- [ ] About 47 %, because seven frame symbols come on top of 15 text symbols.
  > The 15 is right, the reference is not. Seven out of 15 is the surcharge on the text; the question asks for the share of the symbols sent, and 22 are sent.
- [x] About 32 %: 15 text and 7 frame symbols make 22, 7 of them without text.
  > Correct. The frame costs every message the same seven symbols, however long it is: at 16 characters it is 7 of 55, about 13 %. Short messages pay most.
- [ ] That cannot be said without knowing the sender's symbol rate.
  > You need the symbol rate for the duration, not for the share. Whether two or twenty symbols per second, seven of 22 carry no text.

## Your specification is supposed to answer: "What happens if the start pattern happens to appear in the middle of a message?" Why does this question matter? {#pr-005}

- [ ] It does not matter, because a preamble of six symbols practically never occurs in real data.
  > Rare does not mean never. With many long messages, every sequence turns up in the data at some point.
- [x] A receiver that always searches would take it for a new start and drop the current message.
  > Correct. There are several good answers, such as searching for the pattern only while waiting or counting a length field, and the specification has to say which one applies.
- [ ] Because the sender then has to send the pattern a second time so that the receiver finds it.
  > The sender sends the preamble once before the message. The problem arises at the receiver, which misreads the same sequence in the data.
- [ ] Because the sensor then measures the same color twice and distorts the readings.
  > The sensor measures each symbol once, whatever it means. The question is about interpreting the symbols, not about measuring them.

## Your preamble is red and blue alternating three times. During testing you notice that when this sequence happens to appear in the middle of the data, the receiver takes it for a new start, throws away what it has read and starts again in the middle. Which measures reliably remove the problem? (Several answers may be correct.) {#pr-013}

- [x] Search for the preamble only while waiting, not while reading.
  > Correct: while reading, every symbol is text, including a sequence that looks like the preamble. The state decides how to interpret it.
- [x] Send a length field and count characters instead of searching for patterns.
  > Correct: whoever counts does not search, and then a sequence in the data no longer gets in the way.
- [x] Reserve a color for the frame and strike it from the data.
  > Correct: if the frame symbol never occurs in the text, the text cannot imitate the frame. The price is a smaller or longer codebook.
- [ ] Extend the preamble to twelve symbols.
  > A longer preamble only lowers the probability. With enough data it turns up at some point too, so it is not a reliable solution.
- [ ] Send faster so that there is less time for chance sequences.
  > The sequence is in the data itself, not in the noise. It does not depend on the pace.

## The sender transmits two messages directly one after the other, without a pause. How can the receiver tell where the first one ends? (Several answers may be correct.) {#pr-006}

- [x] From a length field after the preamble that says how many characters follow.
  > Correct: the receiver counts along and knows when the message is over. For that, the length field has to arrive intact.
- [x] From an end marker, an agreed symbol that never occurs in the text.
  > Correct: the receiver reads until it comes. The price is that this symbol must never occur in the text.
- [ ] From the preamble of the next message, which marks the end of the previous one.
  > Then the last message never ends, because no preamble comes after it.
- [ ] From the sentence being complete in content.
  > The receiver does not know the content. It sees symbols and cannot know whether " WORLD" follows "HELLO".

## Your codebook maps the 27 characters A to Z and the space to three symbols each in three colors. Why can you not build an end marker from it? {#pr-016}

- [x] Three colors in three positions give 3 · 3 · 3 = 27 groups, and all of them are already characters; any end marker made from these colors would be text.
  > Correct. Ways out are a reserved symbol, for example white as a fourth color, or a larger codebook: four colors in three positions give 64 groups, of which 37 are free.
- [ ] Three colors in three positions give only 9 groups, so there are not even enough for the alphabet.
  > Nine would be three times three, so two positions. With three positions another factor of three comes in, and there are 27.
- [ ] An end marker must consist of exactly one symbol, and a single red, green or blue is too short.
  > An end marker can be any length. The problem is not its length but that every group of these colors is already a character.
- [ ] You can build one; it only has to be sent twice.
  > Two groups in a row can also occur in the text, for example with a double letter. A character sent twice is still text.

## Both teams send with red, green and blue, three symbols per character. Team A ends each message with the symbol white, which never occurs in the text. Team B sends a length field after the preamble, one group of three symbols that gives the number of characters. Which statement is true? {#pr-007}

- [ ] Team B can send messages of any length, while team A is limited to a maximum length.
  > The other way round: a group of three symbols in three colors has 27 values and counts up to 26 characters. Team A simply reads until white comes and is free in length.
- [x] A: any length, but a fourth color is needed; B: three colors suffice, but at most 26 characters.
  > Correct: both approaches work, and each has its price tag. With B, a misread length field also cuts the whole message wrongly. Neither is the right one; you pick one and write it down.
- [ ] Both approaches are equivalent, because both cost exactly one extra symbol per message.
  > The length field costs three symbols here, the end marker one. Above all, they differ in what they limit and what can go wrong.
- [ ] Team A could just as well build the end marker from red, green and blue and would need no white at all.
  > With three colors and three symbols per character there are 27 groups, and all of them are already characters. Any end marker made of these colors would be text.

## Your receiver has just recognized the symbol red. Why is this reading alone not enough to decide what the program should do with it? {#pr-009}

- [ ] Because red is measured too imprecisely and has to be averaged over several readings first.
  > Even a cleanly measured red means different things depending on the situation. The problem is interpretation, not precision.
- [x] Because the same red is room light or preamble while waiting but text while reading.
  > Correct: the same reading calls for a different reaction depending on what came before, so the receiver needs a memory, a variable for the state.
- [ ] Because red occurs in several characters of the codebook and is therefore ambiguous.
  > In a codebook with three symbols per character, a single red is only a third of a character. But the codebook does not answer whether it belongs to the text at all.
- [ ] Because the program first has to know the sender's symbol rate for that.
  > The symbol rate determines when to measure. What a measured red means depends on whether the receiver is waiting or reading.

## In this receiver the lines state = "waiting" and message = [] are missing after print(message). Two messages come directly one after the other, each with its preamble and end marker. What does the receiver print? {#pr-008}

```python static
PREAMBLE = ["red", "blue", "red", "blue", "red", "blue"]
END = "white"

state = "waiting"
seen = []
message = []
while True:
    color = receive_symbol()
    if state == "waiting":
        seen = (seen + [color])[-6:]
        if seen == PREAMBLE:
            state = "reading"
    elif state == "reading":
        if color == END:
            print(message)
        else:
            message.append(color)
```

- [ ] Both messages, each on its own, just as they were sent.
  > For that, the receiver would have to go back to waiting after the first end marker. Without the line state = "waiting" it stays in reading.
- [x] The first, and later the first again followed by the preamble and the second message.
  > Correct: it stays in reading and never empties message. It takes the preamble of the second message for text, and at the second end marker it prints everything it has collected. No crash and no warning.
- [ ] Only the first message, because it passes over the second completely.
  > It does not pass over the second, because in reading it appends every symbol that is not white. The second end marker triggers another print.
- [ ] Nothing after the first, because the program stops with an error message at the second print.
  > Calling print twice is not an error. The program runs on silently, which is exactly what makes this bug so awkward.

## Your receiver has recognized the preamble and is reading. In the middle of the message somebody holds a hand into the beam, and the rest never arrives, including the end marker. Your specification says nothing about failure cases. What happens to the next messages, and what does the specification have to lay down? {#pr-015}

- [ ] Only this one message is lost; the next one starts with its preamble and is read normally.
  > That is the obvious thought, but the receiver is still in reading and no longer looks for the preamble. It appends the next message, preamble and all, to the broken one.
- [x] It stays in reading and passes over every later preamble; an abort rule after a time or number of symbols is needed.
  > Correct: it does not lose this one message but every later one. Whoever outputs fragments should mark them, because half a message that passes for a whole one is worse than none.
- [ ] The program stops because the end marker is missing and has to be restarted by hand.
  > Nothing stops. The loop keeps reading symbols and appending them, without any warning.
- [ ] Nothing has to be laid down, because the sender repeats a message that did not arrive anyway.
  > The sender knows nothing of it, because it cannot see the receiver. And even a repetition would reach a receiver that is stuck in reading.

## A team hands in this specification: "Symbols: red, green, blue for data, white for the end. Start: red blue red blue red blue. Characters: three symbols each according to the attached codebook. End: one white." What is missing for another team to be able to build a receiver from it at all? {#pr-010}

- [x] How long a symbol lasts.
  > Correct: without the duration of a symbol, another team cannot even sample the preamble reliably. It is obvious to the team that wrote the specification, which is why it is missing so often. The rule for the failure case is missing as well.
- [ ] Which programming language the receiver is written in.
  > The language does not belong in the protocol. Another team can build the receiver in any language if it knows what happens on the link.
- [ ] Which readings the sensor delivers for red, green and blue.
  > Readings depend on device, distance and room light. Each team finds them through its own calibration; they cannot be agreed on.
- [ ] Nothing, the specification is complete.
  > It looks complete, but another team does not know how fast the symbols come or what should happen when the end marker never arrives.

## Another team builds a receiver from your specification alone, and it does not understand your messages. Between your own devices everything works. What does this show first of all? {#pr-011}

- [ ] That the other team has a bug in its code.
  > Possible, but not the first suspect. If it only works between your own devices, there is almost always something in your heads that is not in the document.
- [x] That your specification leaves out something you know but did not write down.
  > Correct: a protocol is an agreement someone else can implement. The test is not your own pair of devices but the other team. A complete example in the specification clears up most misunderstandings.
- [ ] That the teams' devices are calibrated differently and the protocol cannot change that.
  > Calibration is each receiver's own business and lies below the frame. If your messages arrive at your own receiver, the problem is more likely in the agreement than in the readings.
- [ ] That protocols only work between devices of the same manufacturer.
  > The very opposite is the point of a protocol: devices that never met understand each other because both follow the same agreement.

## Shipping containers have the same dimensions worldwide, and only that turned them into world trade. What does this example show about how standards come about? {#pr-012}

- [ ] Standards follow from technology: there is always exactly one best solution, and it prevails.
  > The container dimensions were not the best but the same. The value of a standard lies in everybody sticking to it.
- [x] A standard is an agreement between people, usually arising from comparing solutions that work.
  > Correct. The Transmission Control Protocol was also written down as a document in 1981, RFC 793, and settles in writing the same kind of questions as your specification.
- [ ] Standards are prescribed by an authority before the first solutions exist.
  > Standards rarely come from the drawing board. Usually several working solutions exist first, and then people agree.
- [ ] A standard also lays down how every device must be built inside.
  > A standard governs the interface, not the inside. For the container it is dimensions and corners, for your protocol the frame; colors, speed and calibration stay your business.
