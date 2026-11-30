---
type: lesson
code: 4700
title: Protocols
summary: >-
  So far the course server told the receiver when a message starts and how long
  it is. This lesson shows what a running receiver needs once that help is
  gone: a preamble that the room cannot fake, a length field or an end marker,
  a state that remembers whether it is waiting or reading, and a rule for the
  case that the end never comes. All of it is an agreement, and it is only
  complete when somebody who does not know you can build a receiver from it.
objectives:
  intro: "Using a link that sends colors with an LED and reads them with a sensor, this lesson shows you how a receiver finds the start and the end of a message by itself, and afterwards you can:"
  goals:
    - "explain why a stream of readings without a frame means nothing and name the three questions a protocol has to answer"
    - "explain what a preamble is, why it consists of active colors and why a single symbol is not enough"
    - "calculate what share of the symbols sent the frame takes up, and explain why short messages pay most for it"
    - "compare a length field with an end marker by what each costs, and explain why a codebook with 27 groups leaves no room for an end marker"
    - "write a receiver with a state variable for waiting and reading in Python and explain why it has to go back to waiting after every message"
    - "explain why a receiver without an abort rule loses every message after an interrupted one"
    - "check a specification by whether somebody who does not know you could build a receiver from it"
    - "show where an HTTP request uses an end marker and where a length field, and explain why Ethernet, IP, TCP and HTTP each have a frame of their own"
level: 1
duration: 30
topics: [transferring-information]
modules: [dup]
relations:
  requires: [code-systems, sampling-and-synchronization]
status: published
updated: 2026-11-30
---

![Slides: Protocols](item:protocols-slides)

A distress call on marine radio always begins with "mayday" three times, as
the [rules for marine radio](https://www.law.cornell.edu/cfr/text/47/80.314) lay down. Not
out of tidiness: the channel is noisy, and nobody knows when a call begins. A
single word gets lost or could be chance, while three identical words in a
row are a pattern that noise does not produce. After that the call has a
fixed shape: the name of the ship, its position, what has happened and what
help it needs. Sailors
settled this long before computers, because without a shape nothing gets
through, and it is exactly what your receiver needs as soon as nobody tells
it when to listen.

## So far, the server said "now"

In [[lifi-challenge-2|challenge 2]], the course server and `run_test` do two
things for you that are easy to overlook. They start `send_text` and `receive_text` at the same
moment, so the receiver begins to read exactly when the first color comes,
and they hand `receive_text` the number of characters, so the receiver knows
when the sentence is over. Your own code keeps the rhythm, but the start and
the length come from outside.

Both helpers now go away. The receiver is already running before the sender
starts, and nobody tells it how long the message is. It sees readings all the
time, because the room is never dark.

![A row of seventy narrow cells. Most of them are gray of varying strength, the light of the room, and a few are faintly reddish. In the middle nine cells are clearly red, green and blue: the message. Above its first and its last cell stands a yellow question mark.](figure:stream "What a running receiver sees: the room on the left and on the right, the message somewhere in the middle. Nothing about the readings themselves says where it begins or where it stops.")

That is the sentence this lesson turns on: a stream of readings without a
frame means nothing. Readings become a message once both sides know where it
starts, where it ends and what it means. No sensor delivers that frame, so
sender and receiver have to agree on it, and the agreement has to answer
three questions. Where does a message start? Where does it end? And what does
the receiver do when something goes wrong, for instance when an expected
pattern never arrives? The third one is the one everybody forgets, because in
the normal case it never shows.

## The start: the preamble

Try it with people first. Every color stands for a letter, red for M, green
for E, blue for A and yellow for T, and a screen shows one color after the
other. In the first round a four-letter word is hidden in fifteen colors
that read `TAEMATEAMEATAME`. `MATE`, `TEAM`, `MEAT` and `TAME` all fit, and
nothing says which one was sent. In the second round both sides agree
beforehand that the word follows red, blue, red, blue, red, blue, and now
everybody finds the same word straight away, because the agreed sequence
says where it starts.

That sequence is called a **preamble**: an agreed pattern in front of the
message that carries no information and only says "from here on". It replaces
the server that used to say "now".

![The same row of cells. In front of the message six cells now alternate red and blue, framed in white and labeled preamble. The yellow question mark only stands at the end of the message.](figure:preamble "The same stream with the agreed pattern in front of the message. The preamble carries nothing, and its whole job is to be recognizable.")

Two properties make a preamble usable: both sides have agreed on it, and it
does not occur in noise. Two things follow from that. The first is that a
preamble is built from active colors, not from light and dark. An LED that is
off looks to the sensor exactly like the room, so a pattern with an off-part
would be half noise. The template of challenge 2 shows the same trap from the
other side: its codebook sends a space as `off` five times, and a receiver
that is no longer told when to listen cannot tell that space from the room.
The second is that a single symbol is not enough.

![Two rows with the same room light. Above, the start pattern is a single red, and yellow marks point at three faintly reddish cells of the room, each labeled false start, before the real start. Below, the start pattern is red-blue three times, and a single yellow mark points at the real preamble.](figure:one-red "The same noise twice. A single red occurs in the room by itself again and again, while six alternating symbols essentially never do.")

The longer the pattern, the more rarely chance imitates it. If the readings
of the room were purely random, length would be the only thing that counts,
because every particular sequence of six symbols would be equally rare. Room
light is not random, though: it changes slowly and stays on one value for a
long time. Six times the same color or six times off is therefore something
the room can deliver, while a constant change between two active colors is
not. If you are fighting false starts, change the agreement, not the gain or
the integration time of the sensor, because those lift the noise exactly as
much as the signal.

## When the data looks like the start

One question every specification has to answer is what happens if the
preamble turns up by chance in the middle of a message.

![A row of cells with the white-framed preamble in front of the message. Further right, inside the data, the same six alternating red and blue cells appear again, framed in dashed yellow and labeled inside the data and a new start?](figure:lookalike "The agreed pattern appears a second time, inside the data. A receiver that keeps looking for it takes that for a new start, throws away what it had and begins again in the middle.")

The problem is real, and there is more than one good answer. Making the
preamble longer is not one of them, because that lowers the probability
without removing it. What does work is to look for the pattern only while
waiting and to ignore it while reading, or to send a length field so that the
receiver counts instead of looking, or to reserve a color for the frame and
drop it from the data, so that the pattern cannot occur in the data at all.
Your specification has to pick one and write it down.

## The end: length field or end marker

In a third round of the same game the words may have any length, and two of
them come back to back, each after the agreed sequence. The first one is
easy, because it ends where the sequence comes again. The second one can be
`TEA`, `TEAM` or `TEAMEAT`, because after it nothing marks an end. There are
two ways to mark it.

![Two rows of cells, both carrying HI. Above, labeled length field: six red and blue cells for the preamble, three cells labeled length 2, red red blue with the digits 0 0 2 inside, explained below in small print as red 0, green 1, blue 2, digits in base 3: 0 · 9 + 0 · 3 + 2 = 2; three for H and three for I; beside it the receiver counts 2 characters, advantage: the text may use every color; drawback: the field must arrive intact and counts only up to 26. Below, labeled end marker: the preamble, three cells each for H and I and one white cell labeled end; beside it the receiver reads until white, advantage: messages of any length; drawback: white must never appear in the text.](figure:framing "Two ways to mark the end of HI. The length field says up front how many characters follow, and the end marker comes after the last one.")

A **length field** says how many characters follow, and the receiver counts
along. If the field is read wrong, the whole message is cut in the wrong
place, and the field's size sets a limit: one group of three symbols in three
colors has 27 values, so it counts up to 26 characters. An **end marker** is
an agreed symbol after the last character, and the receiver stops as soon as
it arrives. Its price is the same question as with the preamble, because the
marker must not occur in the text.

That is where the codebook of challenge 2 comes in. With three colors and
three symbols per character, there are exactly 3 · 3 · 3 = 27 groups for the
27 characters from A to Z and the space.

![Twenty-seven small groups of three colored squares in three rows of nine, each with its character underneath: space, A, B and so on up to Z. Below in yellow: 3 times 3 times 3 equals 27 groups for 27 characters, none is left over for an end marker.](figure:groups "A codebook with three colors and three symbols per character. Every group is a character, so any end marker made of these colors is a character as well.")

Every group already stands for a character, so an end marker made of these
three colors would be read as text. There are two clean ways out. One is a
**reserved symbol**, a fourth color such as white that never appears in the
text and therefore can mark the end without doubt. The other is a larger
codebook: with four colors there are 4 · 4 · 4 = 64 groups, 37 of which are
free, and one of them can serve as the end marker. Both cost something,
either a color that carries no text or symbols the codebook does not use.

Two ideas that sound plausible do not work. Relying on the next preamble to
mark the end of the previous message fails for the last message, which never
ends. And the receiver cannot tell from the content that a sentence is
complete, because it does not know the content. The end has to follow from
the agreement, not from the text.

## Why one white is enough

A preamble needs six symbols, so is a single white at the end not far too
easy to fake? It is not, because the two places differ. The receiver looks
for the start in the light of the room, for as long as it waits, so the
pattern has to be something the room does not build. The end comes while it
reads, and then it only reads the sender's own symbols in the sender's beat.
White never appears in the text, so there it is unambiguous. Only a
disturbance in the middle of a message could look like white, and then that
message is broken anyway.

## What the frame costs

The frame is not free, and it is worth working the number out. Take a team
whose codebook uses three colors and three symbols per character, as in the
figure of the 27 groups, with a preamble of six symbols and one white as the
end marker.

![Two rows of cells. The first shows a preamble of six red and blue cells, forty-eight colored cells of text and one white cell, labeled 16 characters, 7 of 55 symbols carry no text, 13 percent. The second shows the same preamble, six cells of text and the white cell, labeled 2 characters, 7 of 13 symbols carry no text, 54 percent. Under each row brackets name the preamble, the text and the end.](figure:cost "The same frame around two messages. Seven symbols carry no text in both cases, and what changes is how much text they frame.")

The sentence `BUSY FROGS DANCE` has 16 characters, so 48 symbols of text, and
with the frame the sender transmits 55 symbols, 7 of which carry nothing:
about 13 %. Around `HI`, the same 7 symbols stand next to only 6 symbols of
text, so 7 of 13, about 54 %. The frame costs the same per message no matter
how long the message is, which means short messages pay most for it. A
scoreboard that counts characters per second sees the frame as time in which
no character arrives, which argues for a few long messages rather than many
short ones.

## A program with a memory

Your receiver has just recognized a red. What should it do with it? That
cannot be decided from the reading alone. While the receiver is waiting for
the start, the red is either room light or part of the preamble, while it is
reading a message, the same red is a symbol of the text. The same reading
calls for different reactions depending on what came before, so the
receiver needs a memory: a **state** that records where it is.

![Two boxes, waiting on the left and reading on the right. An arrow from waiting to reading is labeled preamble complete, a yellow arrow back is labeled end marker: hand over the message, empty it. Under waiting: looks for the preamble, discards every other color; under reading: keeps every color as text, until the end marker.](figure:states "The two states of the receiver. While it waits, everything that is not the pattern is discarded, and while it reads, everything is kept until the end marker arrives.")

In Python a state is only a variable with one branch per state inside the
loop. The receiver below assumes that `receive_symbol()` returns the name of
the next color each time it is called, in the rhythm of the sender, as your
receiver from challenge 2 does it; the preamble is red-blue three times, and
white is reserved as the end marker.

```python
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
            state = "waiting"
            message = []
        else:
            message.append(color)
```

In the state `waiting`, the list `seen` keeps the last six colors, and the
only check is whether they are the preamble. In the state `reading`, every
color is appended until the end marker arrives, and then the message is
handed over and the receiver goes back to waiting. That way back matters more
than it looks. Without the two lines `state = "waiting"` and `message = []`,
the receiver prints the first message and then stays in `reading`: it
appends the preamble and the text of the second message to the first one and
at the next end marker prints all of it as one long, wrong message. The
program does not crash and gives no warning, so the fault only shows when two
messages come back to back.

## When the end never comes

Now the third of the three questions. Halfway through a message somebody
puts a hand into the beam, the rest never arrives, and the end marker never
comes.

![Two rows of cells. Above, sent: the preamble, the data and one white cell as the end marker, framed with a dashed yellow line, then after a pause the next message. Below, received: the same message, but from the end marker on a gap of empty cells labeled a hand in the beam, with the place of the end marker framed in yellow here too. Further right the next message begins with its preamble, and a yellow mark there says not looked for. Below that a state bar: after the preamble it switches from waiting to a long yellow box, reading until the end marker comes, which lasts to the right edge.](figure:no-end "The transmission breaks off. The receiver stays in the state reading, and the next message begins with its preamble in vain, because the receiver no longer looks for one.")

The obvious thought is that this message is lost, which is bad luck, but that
is not what happens. The receiver is stuck in `reading` and no longer looks
for the preamble at all, because it only does that while waiting, so it does
not lose this message but every message from now on. The specification
therefore needs an abort rule: if the end marker has not arrived after an
agreed time or number of symbols, the receiver discards what it has and goes
back to waiting. If it does output fragments, it has to label them, because
half a message that passes as a whole one is worse than none at all.

Waiting is not the only sign by which a receiver notices that something went
wrong. If it reads off or the light of the room in the middle of a message,
although the sender only sends active colors, the beam is interrupted. If the
preamble turns up while it reads, a new message has probably begun before the
old one ended, though this only holds if the preamble cannot occur in the
data. And a check at the end reveals what got lost or garbled on the way: if
the sender adds the number of characters before the end marker, for example,
the receiver compares it with what has arrived. Whichever sign you choose, the
abort rule stays the same: discard, label, and go back to waiting.

## An agreement somebody else can implement

Nothing about a protocol is self-evident, and all of it has to be settled
before the first symbol: the symbols, the start, the end, the timing and the
failure case. A **protocol** is the complete agreement on how two sides
exchange messages, and its test is not whether it works between your own two
devices but whether somebody who does not know you can build a receiver from
the description alone.

![A card with four lines: symbols, red, green, blue for data, white for the end; start, red blue red blue red blue; characters, three symbols each, as in the attached codebook; end, one white. Below in red: missing, how long a symbol lasts; missing, what happens if the end never comes.](figure:spec "A specification that looks complete. Two lines are missing, and a team that has never spoken to you will fail on both of them.")

The test is to cross out everything you know but did not write down and see
whether the rest is enough. The classic gap is time: symbols, preamble,
codebook and end marker are all there, but not how long a symbol stands. To
you that is obvious, while for another team the specification cannot be
built, because without the symbol duration they cannot even sample the
preamble reliably. The second gap is the failure case. A complete example
saves more misunderstandings than any amount of prose, such as `HI` written
out as everything the sender transmits: red blue red blue red blue, then red
blue blue for H and green red red for I, then white. And if another team's
receiver does not understand your messages while everything works between
your own devices, that is first of all a finding about your document.

Real networks run on documents of exactly this kind. The Transmission
Control Protocol, which carries most of the traffic on the internet, was
written down in 1981 as RFC 793, and it settles in writing the same kind of
questions this lesson has asked about. Standards come about in the same
way: several working solutions are compared, and one is chosen so that
everybody uses the same. The shipping container became world trade only when
everybody agreed on the same dimensions, not because they were the best ones
but because they were the same. A standard is an agreement between people,
not a technical necessity.

## Protocols you use every day

Every time a browser loads a page or sends a form, it uses the Hypertext
Transfer Protocol (HTTP), and an HTTP request is a frame like the one you
built. It is text, line by line: first the request line with the method, the
path and the version, then the headers, one name and one value per line.

![A card with an HTTP request in monospace: POST /messages HTTP/1.1, Host: example.org, Content-Type: text/plain; charset=utf-8, Content-Length: 2 in yellow, then an empty line framed with a dashed yellow line that reads CR LF in gray, then HI followed in gray by = 01001000 01001001. To the right each part is named: request line, method, path and version; headers, one name and value per line; empty line in yellow, the headers end: an end marker; body in yellow, exactly 2 bytes: a length field.](figure:http "An HTTP request. An empty line ends the headers, and Content-Length says how long the body is.")

HTTP uses both ways of marking the end, each where it fits. An empty line ends
the headers, which works as an end marker because a header line is never
empty. The body, on the other hand, may contain anything, empty lines
included, so the header `Content-Length` says beforehand how many bytes
follow, which is a length field.

On the way, every character becomes bytes, just as your codebook turns every
character into colors. The request line and the headers are ASCII, a codebook
with eight places of 0 and 1 per character, so every character is one byte:
`H` is the decimal number 72, which is the binary number `01001000`, and `I`
is the decimal number 73, which is `01001001`. Every line ends with the two
bytes CR and LF, the decimal numbers 13 and 10, and the empty line consists
of nothing else, so the server actually looks for the four bytes CR LF CR LF.
The body is encoded as `Content-Type` says, here in UTF-8, in which the
letters A to Z take one byte each and a letter such as `ä` takes two.
`Content-Length` therefore counts bytes rather than characters. All of this
holds for HTTP/1.1, which is still found everywhere; HTTP/2 and HTTP/3 send
binary frames with a length field at the front instead of lines of text.

![Four rows, one per layer. Ethernet: preamble, addresses, a dashed part it carries, checksum. IP: length, addresses and the part it carries. TCP: byte numbers and the part it carries. HTTP: request line and headers, empty line, body. Lines lead from the carried part of each row to the full width of the row below.](figure:layers "Frames inside frames. Every layer puts its own frame around what the layer above hands it.")

The request does not travel on its own but inside several frames, one inside
the other. Ethernet, in the cable or over Wi-Fi, starts every frame with a
preamble of seven bytes `10101010`, so that the receiver finds the beat and
knows that something begins, and it ends the frame with a checksum, a check
at the end. IP carries the packet across the internet, and its header holds
the addresses and the total length, a length field. TCP numbers every byte;
the receiver confirms what has arrived, and whatever is missing the sender
sends again, which is TCP's answer to the question of what happens when
something goes wrong. TCP delivers a stream of bytes without message
boundaries, which is why HTTP on top needs its own frame once more. Every
layer answers the three questions of this lesson for itself.

## Takeaways

- A running receiver sees light all the time, and a stream of readings
  without a frame means nothing; a protocol answers where a message starts,
  where it ends and what happens when something goes wrong.
- A preamble is an agreed pattern of active colors in front of the message;
  it carries no information, and only a pattern of several symbols is rare
  enough that the room does not produce it by itself.
- The frame costs the same symbols for every message, so short messages pay
  most for it.
- A length field limits the length of a message and must arrive intact, while
  an end marker must never occur in the text; a codebook that uses all its
  groups leaves room only for a reserved symbol.
- A receiver needs a state, because the same reading means something else
  while waiting than while reading, and after every message it has to go back
  to waiting.
- Without an abort rule, an interrupted message costs every message after it.
- A specification is complete when somebody who does not know you can build a
  receiver from it, timing and failure case included.

![Quiz: Protocols](item:protocols-quiz)
