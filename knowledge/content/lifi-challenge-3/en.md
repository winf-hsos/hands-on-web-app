---
title: "Challenge 3: The listener"
summary: >-
  The receiver listens until a message begins and finds the beginning and the end of a message of unknown length from the light alone, following a protocol that another team understands as well.
objectives:
  intro: "With this challenge you design a protocol and can then:"
  goals:
    - "frame a message with a preamble and an end marker or a length field"
    - "build a receiver that recognizes the beginning of a message in a stream of colors and finds its end"
    - "test how beginning and end are found without any device, on lists of colors you write by hand and in the simulation"
    - "write down a protocol so that another team can build a receiver from it"
translation_of: de
based_on: 2026-11-30
---

Think of a radio that stays on all day. Most of the time there is only noise,
and then somebody speaks: you notice at once that something has begun, you
follow the words, and you know when the sentence is over. That is exactly what
your receiver has to learn now. In challenge 2, `run_test` told it when to
start and how many characters were coming, and now nobody tells it anything,
so the light alone has to say where a message begins and where it ends.

**Goal:** Transmit three messages in a row without errors and as fast as
possible, with your receiver finding the beginning and the end of each message
by itself. A message is one to five real words in capital letters with spaces
between them, such as `BIG CALM SMILE OLD` or just `HELLO`, fresh from the
course server for every run.

**What is new** is that nobody says when or how long. The receiver is already
running before the sender starts, and the sender begins after a pause that
only it knows. The receiver does not learn how long the message is either, so
it has to recognize the end from the light as well. How you mark the beginning
and the end is your decision, and that is the actual work of this challenge.
What you need for it, namely a preamble, an end marker, a length field and a
receiver with a memory, is explained in the lesson [[protocols]].

**Three tasks:** first you get your receiver to find the beginning of a
message, then its end, so that three messages arrive in a row, and finally you
move to the devices and raise the speed. After that you describe your protocol
for another team, whose receiver is to read your messages. Each task has hints
to unfold; a sample solution comes at the earliest after the competition.

## One file for everything

You work in exactly one file again, `listener.py`. It is your `word.py` from
challenge 2, one level up, and you bring most of it along unchanged.

| Part | What goes in |
|---|---|
| `COLORS`, `GAIN`, `INTEGRATION_TIME`, `SYMBOL_RATE` | your alphabet, the sensor settings and your rate from `word.py` |
| `CODEBOOK`, `LENGTH` | your codebook from `word.py` |
| `calibrate`, `send_symbol`, `receive_symbol`, `encode_letter`, `send_text`, `decode_letter` | your functions from challenge 2 |
| `send_message(text)` | new: marks the beginning, sends the letters with your `send_text` and marks the end; the call to `send_text` is already there, the two markers are yours to write |
| `receive_message()` | new: gets no length, waits until a message begins, reads it until it ends and returns the text |
| `run_test(...)` | the last line; it starts the test, and you do not change it |

On the sending side your `send_text` stays exactly as it was and simply gets
wrapped: something before the first letter, something after the last one. On
the receiving side `receive_text` is gone, because it needs to know how many
characters are coming, and that is exactly what the receiver no longer
learns. Its loop moves into `receive_message`, which has to check after every
letter whether the message has ended.

Only `listen=True` in the last line turns `run_test` into the test for
challenge 3. The course module can do that from version 0.10.0 on
([[lifi-hardware]]), and you update older versions with the same
`pip install` as at installation. This is the template; whatever is marked
`TODO` there and comes from `word.py` you replace with your own version, and
in `send_message` and `receive_message` your new code is missing:

```python static file=listener.py
"""
Challenge 3: The Listener
=========================

Can your receiver find the beginning and the end of a message all by itself?

This is your file from Challenge 2, one level up again. Everything from
word.py stays as it was: COLORS, the sensor settings, SYMBOL_RATE, CODEBOOK,
LENGTH, calibrate, send_symbol, receive_symbol, encode_letter, send_text
and decode_letter (copy yours over). receive_text is not needed any more,
because the receiver no longer learns how long a message is. New are two
functions you write:

- send_message(text) marks the beginning, sends the letters with your
  send_text and marks the end, so that the receiver can tell where the
  message begins and where it ends.
- receive_message() gets no length any more. It is already running before
  the sender starts, waits until a message begins, reads it until it ends
  and returns the text.

run_test at the bottom starts receive_message first. The sender begins a
few seconds later, and nobody tells the receiver when. Then the next message
comes, and run_test calls receive_message again.

Run it with:  python listener.py   (on a Mac: python3)

For a quick test with your own text and both devices on one laptop, add
text="HELLO WORLD" to the last line. To try your logic without any device,
add simulate=True as well. Such runs never count.
"""

import time

from lifi_hardware import receiver, run_test, sender

# Your alphabet from Challenge 2, one colour per line, each with a name
# TODO: copy your own COLORS over from word.py
COLORS = {
    "off":     (0, 0, 0),
    "white":   (255, 255, 255),
}

# The two settings of the receiving sensor, as in Challenge 2
# TODO: copy your own settings over from word.py
GAIN = 16
INTEGRATION_TIME = 154

# How many colours you send per second, as in Challenge 2
# TODO: copy your own SYMBOL_RATE over from word.py
SYMBOL_RATE = 2

# Which colours stand for which character, as in Challenge 2
# TODO: copy your own CODEBOOK and LENGTH over from word.py
CODEBOOK = {
    " ": ["off",   "off",   "off",   "off",   "off"],
    "A": ["off",   "off",   "off",   "off",   "white"],
    "B": ["off",   "off",   "off",   "white", "off"],
    "C": ["off",   "off",   "off",   "white", "white"],
    "D": ["off",   "off",   "white", "off",   "off"],
    "E": ["off",   "off",   "white", "off",   "white"],
    "F": ["off",   "off",   "white", "white", "off"],
    "G": ["off",   "off",   "white", "white", "white"],
    "H": ["off",   "white", "off",   "off",   "off"],
    "I": ["off",   "white", "off",   "off",   "white"],
    "J": ["off",   "white", "off",   "white", "off"],
    "K": ["off",   "white", "off",   "white", "white"],
    "L": ["off",   "white", "white", "off",   "off"],
    "M": ["off",   "white", "white", "off",   "white"],
    "N": ["off",   "white", "white", "white", "off"],
    "O": ["off",   "white", "white", "white", "white"],
    "P": ["white", "off",   "off",   "off",   "off"],
    "Q": ["white", "off",   "off",   "off",   "white"],
    "R": ["white", "off",   "off",   "white", "off"],
    "S": ["white", "off",   "off",   "white", "white"],
    "T": ["white", "off",   "white", "off",   "off"],
    "U": ["white", "off",   "white", "off",   "white"],
    "V": ["white", "off",   "white", "white", "off"],
    "W": ["white", "off",   "white", "white", "white"],
    "X": ["white", "white", "off",   "off",   "off"],
    "Y": ["white", "white", "off",   "off",   "white"],
    "Z": ["white", "white", "off",   "white", "off"],
}
LENGTH = 5

# What the receiver learns during calibration, one entry per colour name
REFERENCES = {}


def calibrate(readings):
    """Your calibrate from Challenge 2."""
    for name in readings:
        # TODO: copy your own version over from word.py
        REFERENCES[name] = readings[name][0]


def send_symbol(name):
    """Shows the colour with this name on the LED of the sending device."""
    r, g, b = COLORS[name]
    sender.led.set_color(r, g, b)


def receive_symbol():
    """Your receive_symbol from Challenge 2."""
    r, g, b, c = receiver.sensor.read()
    # TODO: copy your own version over from word.py
    return "off"


def encode_letter(letter):
    """Your encode_letter from Challenge 2."""
    # TODO: copy your own version over from word.py
    return []


def send_text(text):
    """Your send_text from Challenge 2."""
    # TODO: copy your own version over from word.py
    pass


def decode_letter(colors):
    """Your decode_letter from Challenge 2."""
    # TODO: copy your own version over from word.py
    return "?"


def send_message(text):
    """Sends a whole message, so that the receiver can find it on its own.

    The receiver is already listening, but it does not know when you start,
    and it does not know how long the message is. Before this function
    returns, the receiver must be able to tell where the message began and
    where it ended. As soon as it returns, run_test turns the LED off and
    stops the clock.
    """
    # TODO: send something that tells the receiver "a message begins here"
    send_text(text)
    # TODO: send something that tells the receiver "the message ends here"


def receive_message():
    """Waits for a message, reads it and returns it as one text.

    It is called before the sender starts and gets no length. Return as
    soon as the message has ended: run_test calls this function again right
    away for the next message.
    """
    text = ""
    # TODO: wait until a message begins
    # TODO: read letter after letter, as in receive_text of Challenge 2
    # TODO: stop when the message ends, and return what you read
    return text


run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True)
```

## Running the test

```text
python listener.py
```

On a Mac the command is `python3`. As in challenge 2, the same file runs with
both devices on one laptop or with one device on each of two laptops; at the
start the course module asks which device sends, and both laptops need WLAN.

A run has four parts. First, as before, comes the calibration, in which
`run_test` shows every color of `COLORS` once and calls your `calibrate`. Then
come three messages. For each one, `receive_message` starts on the receiving
device, and the sending device calls `send_message` after its secret pause:
between 3 and 15 seconds before the first message, between 2 and 6 seconds
before each of the others. During the pause the LED is off, and the receiver
sees what "off" looks like on your sensor, plus the light of the room. As soon
as `send_message` returns, the LED goes off.

If the receiver has not returned 15 seconds after the sender finished, the run
stops there. That is how a run ends whose receiver does not recognize the end,
because it would otherwise wait forever; the run is stored but cannot count.

At the end both sides show each message as sent and as received, with every
wrong character in red, and the speed of the run. Below that, the test says
what the mistakes suggest: a missing beginning means the receiver started
reading too late, extra text at the end means it missed the end, and a message
not received at all means `receive_message` never returned. The run appears in
your [[lifi-cockpit|team cockpit]].

### Testing without waiting

Three settings in the last line make testing quicker, and none of these runs
ever counts:

- `messages=1` sends just one message instead of three.
- `text="HELLO WORLD"` sends your own text instead of words from the server,
  with both devices on one laptop; a list such as
  `text=["HI", "HELLO WORLD"]` sends several messages one after the other.
  Every character in them has to be in your `CODEBOOK`.
- `simulate=True` runs the whole test without any device. A simulated LED
  shines into a simulated sensor inside your program, with some room light and
  a little noise, so you try out your logic for beginning and end in seconds
  instead of minutes.

The simulation tells you whether your idea works in principle, but not how
your real devices behave, because only measuring shows that. As soon as a
message comes through in the simulation, go back to the devices.

## Task 1: Find the beginning

Decide what a message begins with, and get your receiver to recognize it.
`send_message` sends an agreed pattern before the text, a **preamble**, and
`receive_message` keeps reading, discards everything that does not match, and
only starts collecting letters after the preamble. Start with the rate and the
codebook that worked in challenge 2, and with a single message in the
simulation, that is with `simulate=True, messages=1` in the last line. For now
the receiver may stop after as many letters as your test text has; the end is
task 2.

**File:** `listener.py`, the functions `send_message` and `receive_message`;
in the template:

```python static
def send_message(text):
    """Sends a whole message, so that the receiver can find it on its own.

    The receiver is already listening, but it does not know when you start,
    and it does not know how long the message is. Before this function
    returns, the receiver must be able to tell where the message began and
    where it ended. As soon as it returns, run_test turns the LED off and
    stops the clock.
    """
    # TODO: send something that tells the receiver "a message begins here"
    send_text(text)
    # TODO: send something that tells the receiver "the message ends here"


def receive_message():
    """Waits for a message, reads it and returns it as one text.

    It is called before the sender starts and gets no length. Return as
    soon as the message has ended: run_test calls this function again right
    away for the next message.
    """
    text = ""
    # TODO: wait until a message begins
    # TODO: read letter after letter, as in receive_text of Challenge 2
    # TODO: stop when the message ends, and return what you read
    return text
```

> [!HINT]
> A preamble consists of active colors and not of off, because an LED that is switched off looks to the sensor exactly like the room, and during the pause before every message the room is all the receiver sees.

> [!HINT]
> A single symbol does not work as a beginning, because the room produces it again and again by itself. A constant change between two active colors, on the other hand, practically never occurs in room light.

> [!HINT]
> Keep the question "which colors do I send?" apart from the question "how do I find a message in a stream of colors?". If `receive_message` collects the colors with `receive_symbol` and a separate function decides whether the colors so far contain a beginning, you can test that function with lists of color names you write by hand, without any device and without waiting.

> [!HINT]
> While it waits, the receiver does not know the sender's rhythm, and if it measures only once per color, the measurement easily falls right on a change of color. So measure more than once per color while waiting, and align your reading rhythm with the first change in the preamble; the lesson [[sampling-and-synchronization]] explains why the middle of a color is the best place.

## Task 2: Find the end

Now the end comes in: `send_message` marks it after the last letter, and
`receive_message` stops reading as soon as it comes and returns the text.
There are two ways to do this, an **end marker** after the last letter or a
**length field** after the preamble that says how many letters follow. Do not
stop until three messages arrive in a row, in the simulation without
`messages=1` and with your own texts of different lengths, such as
`text=["HI", "BIG CALM SMILE OLD", "HELLO"]`.

**File:** `listener.py`, the same two functions `send_message` and
`receive_message`.

> [!HINT]
> An end marker must not occur in the text. If every possible group in your codebook already stands for a character, as with three colors and three positions giving 27 groups for 27 characters, any end marker made of these colors would be read as text. Then a color that only marks the end helps, or a larger codebook with free groups.

> [!HINT]
> What happens if your preamble happens to turn up in the middle of a message? If the receiver only searches for it while waiting and ignores the pattern while reading, it does no harm; but you have to decide on an answer and write it down.

> [!HINT]
> Darkness does not work as the end: in the template the space is five times `off`, and a receiver that takes off for the end cuts the message at the first space. The next preamble does not work either, because after the last message none comes.

> [!HINT]
> If the end never comes, say because somebody holds a hand into the beam, a receiver without a rule for giving up gets stuck. Decide after how many letters or seconds without an end it gives up and returns what it has, instead of waiting for the 15 seconds of `run_test`.

## Task 3: Onto the devices and faster

Once it runs in the simulation, move to the devices: first with your own text,
then with the messages from the server, until a run of three messages arrives
without errors. Only then raise the speed, that is `SYMBOL_RATE`, the number
of your colors or the length of your markers. Note down how long your markers
are and at which rates it still works; you will need this series of
measurements again when another team is to implement your protocol.

| `SYMBOL_RATE` | Preamble (colors) | End (colors) | Result |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |

> [!HINT]
> A long preamble makes your receiver safer and your run slower, because the clock counts the markers too. The lesson [[protocols]] works out what the frame costs: the same for every message, so short messages pay the most for it.

> [!HINT]
> Only ever change one thing, the rate, the alphabet or a marker. If you change several at once, you will not know afterwards what caused the error.

## Two teams, one protocol

The first step is followed by a second one, the interop test: your receiver
reads the messages of another team's sender, and their receiver reads yours.
For that, each team writes down its method in the template
`protocol-template.md` and hands it to the other team. Nicolas announces when
the pairs are formed.

The template asks exactly about what you forget when you describe your own
protocol: in which order the colors stand in `COLORS`, what happens if the
preamble happens to appear inside the message, which characters are allowed
at all, and how the end is recognized. The most useful part is section 8, the
complete example, because whoever does not understand your text usually
understands the example. The check is the same as in the lesson
[[protocols]]: in your mind, cross out everything you know but have not
written down, and see whether what remains is enough.

```markdown file=protocol-template.md
# Protocol specification of team ___

> You fill in this file and hand it to another team at the interop test. With it, that team should be able to build a receiver for **your** method without talking to you.
>
> The check is simple: in your mind, cross out everything you know but have not written down. Is what remains enough?

## 1. The symbols

How many symbols do you use, and which ones are they? List them in the order of your `COLORS`: `run_test` shows them in this order during the calibration, so the other team's `COLORS` needs the same colours in the same order.

| Symbol | Name in `COLORS` | Colour values (r, g, b) |
|---|---|---|
| 0 | | |
| 1 | | |

## 2. Calibration

`run_test` shows every colour of `COLORS` once and hands the readings to `calibrate`; that part is the same for everybody. What does your `calibrate` make of the readings, and how does your `receive_symbol` decide which colour it sees? Which `GAIN` and `INTEGRATION_TIME` work for you?

## 3. Time

How many symbols per second (`SYMBOL_RATE`)? How long is a symbol shown, and are there pauses in between?

How do you make sure that sender and receiver still match up even after many symbols?

## 4. Beginning of a message

Which pattern comes at the beginning, and how long is it?

What happens if this pattern happens to appear in the middle of a message as well?

## 5. The message itself

How does a letter become a sequence of symbols? Give the complete mapping, not just an example.

Which characters are allowed? Only capital letters, digits too, spaces too?

Are all characters coded with the same length?

## 6. End of a message

How does the receiver recognise that the message is over?

## 7. When something goes wrong

What does the receiver do if the end never comes, say because somebody put a hand into the beam? After how many symbols or after how much time does it give up, and what does it do with what it has read up to that point?

This question is the one most often overlooked, because in normal operation it never shows. A receiver without an answer to it gets stuck in its reading state at the first interruption and afterwards misses **every** following message, not just the interrupted one.

## 8. A complete example

Write down a short message, for example `HI`, and next to it the complete sequence of symbols that goes across the link, including the start and end patterns.

This example is the most useful part of the whole specification. Whoever does not understand your text usually understands the example.

## 9. What else the other team should know

Everything you noticed yourselves: quirks, limits, things that can go wrong.
```

**Building the receiver for the other team.** Copy your `listener.py` to a new
file in the same folder, named after the other team, for example
`listener_team_07.py`. In it, take over from their specification `COLORS`,
with the same colors in the same order, because the calibration goes by the
order, as well as `SYMBOL_RATE`, `CODEBOOK` and `LENGTH`, and write
`receive_message` with everything the other team's method needs. Your own
`listener.py` stays as it is, because it is the sender the other team reads.

**Testing before the interop run.** The new file also gets a `send_message`
that follows the other team's specification. Then the file runs on its own as
usual, without `partner=`, that is with `simulate=True`, with `text=` or with
both devices on one laptop. Once your receiver reads your own version of the
other team's sender, you have understood the specification. If the interop
run still fails, the difference between your `send_message` and the other
team's shows where the specification was unclear.

**Running the interop test.** It takes two laptops with one device each, and
both need WLAN. Each side enters the name of the other team in its last line,
as it appears on the
[challenge board](https://lifi.hsos.uber.space/challenges); the course module
can do that from version 0.11.0 on ([[lifi-hardware]]):

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True, partner="team-07")
```

The sending team starts its own `listener.py` and answers `s`, and the
receiving team starts the file it built and answers `r`. The course server
pairs the two laptops, and the test runs as usual with the calibration, three
messages from the server and the secret pause. Then you swap roles, so that
the other team sends and yours receives. `text=` and `simulate=True` do not
work with `partner=`, which is what the test before is for.

When all three messages of a run arrive without a mistake, the challenge
board ticks "read another team" for the receiving team and "was read" for the
sending team under challenge 3, by itself. The interop runs appear in both
teams' cockpits and count neither for the ranking nor for the tick of
challenge 3. If a message comes out wrong, the mistake can sit in the
specification as well as in the code: compare section 8 with what the
receiver read, and talk to the other team.

You do not have to keep anything else, but it helps: your series of
measurements from task 3 and a list of the mistakes you ran into on the way.
Both stay with your team, while the specification goes to another one.

## Acceptance and scoring

As before you run the test at your own place, and Nicolas shows your run live
on the projector. While your receiver is listening, he can make the sender
start at once, so that nobody waits through the long pause. You pass when all
three messages of one run arrive without a single mistake, with beginning and
end found by your receiver alone, at any speed; Nicolas then confirms the
acceptance.

The secret pause does not count. The clock starts when the sender begins and
stops when `send_message` returns, so your markers for beginning and end are
part of the time. As in challenge 2, the
[challenge board](https://lifi.hsos.uber.space/challenges) shows the
characters per second, that is the characters of the three messages divided
by this time, and the ranking goes by them. Next to them stand the bits per
second, calculated from all colors sent, markers included:

> bits per second = colors sent / measured time · log2(number of colors)

An example: a team with four colors and three colors per character sends three
messages with 40 characters in total, that is 120 colors of text, and frames
each with a preamble of six colors and an end marker of three. That makes 27
colors of frame and 147 colors in all. If it needs 30 seconds for them, it
transmits 40 / 30 ≈ 1.3 characters and 147 / 30 · log2 4 ≈ 9.8 bits per
second, and without the frame it would have been done in just under 25 seconds
at the same rate. The fastest teams by characters per second show their run
in front of everyone at the competition.

## Pitfalls and more

**Typical pitfalls:** the receiver takes the light of the room for a preamble
and starts too early, or while waiting it measures right on the changes of
color and never recognizes the preamble. A receiver that takes darkness for
the end cuts the message at the first space if the codebook sends it as all
off. The receiver does not recognize the end and the run stops after 15
seconds. If it recognizes the end only long after the last letter, say after
several seconds of darkness, the run does not get slower, because the clock
stops with the sender, but it comes close to the limit of 15 seconds. And a
variable outside
`receive_message` that keeps the state of the previous message mixes it into
the next one.

**For the quick ones:** make the markers as short as your measurements allow,
and compare end marker and length field by their price in colors. A receiver
that notices an error and goes back to waiting instead of getting stuck at
least saves the following messages when one message is disturbed.
