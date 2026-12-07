---
title: "A simple protocol: start, data, end"
summary: >-
  Together, extend the template of Challenge 3 step by step into a first
  protocol that works: green marks the beginning of a message, red its end,
  and in between blue and white carry the letters as binary numbers. As an
  add-on at the end, the same message with a length field instead of the end
  marker.
objectives:
  intro: "In this exercise you build a first complete protocol into the template `listener.py`, and afterwards you can:"
  goals:
    - "frame a message with a start color and an end color, and explain why neither of them may appear in the data"
    - "write a receiver that first waits for the beginning and then reads in step with the sender until the end comes"
    - "explain why the receiver waits one and a half colors after the start before it reads for the first time"
    - "test the protocol first in the simulation and then on the devices"
    - "compare end marker and length field by their price in colors"
translation_of: de
based_on: 2026-12-07
---

In [[lifi-challenge-3|Challenge 3]] your receiver finds the beginning and
the end of a message from the light alone. Before you design your own
protocol, you build the simplest one that works here together, with as few
changes to the template `listener.py` as possible. After every step the file
runs, and the simulation shows you what it can already do.

## The agreement

The protocol needs four colors, and each has exactly one job:

| Color | Meaning |
|---|---|
| `green` | A message begins here. |
| `blue` | a 0 in a letter |
| `white` | a 1 in a letter |
| `red` | The message ends here. |

As in the template, every letter consists of five colors, that is of a
binary number with five places: A is the binary number 00001 and becomes
blue, blue, blue, blue, white. The message `HI` therefore crosses the link
as twelve colors:

| Start | H | I | End |
|---|---|---|---|
| `green` | `blue white blue blue blue` | `blue white blue blue white` | `red` |

Since green and red appear in no letter, the receiver never mistakes them
for data. It may therefore check after every single color whether the
message is over, and it does not need to know how long the message is.

## Step 1: A new file from the template

Copy the template `listener.py` from [[lifi-challenge-3|Challenge 3]] into
your project folder and name the copy `simple_listener.py`. That way
`listener.py` stays free for your own protocol.

## Step 2: The alphabet and the two markers

Replace `COLORS` with the five colors of the protocol and write the two
markers below as names of their own, so that the code later says `START`
and `END` instead of `"green"` and `"red"`. `off` stays in the alphabet,
although no message sends it: in the pause before every message the LED is
off, and the receiver has to recognize this pause as `off` instead of taking
it for one of the four other colors.

```python static
COLORS = {
    "off":   (0, 0, 0),
    "green": (0, 255, 0),
    "red":   (255, 0, 0),
    "blue":  (0, 0, 255),
    "white": (255, 255, 255),
}

# The two markers of the protocol
START = "green"
END = "red"
```

If you found color values in Challenge 1 that your sensor tells apart
better, use them, but keep the names.

## Step 3: Blue instead of off in the codebook

The `CODEBOOK` of the template already writes every letter as a binary
number of `off` and `white`. Replace every `"off"` in it with `"blue"`,
most easily with search and replace, but only inside the `CODEBOOK`.
`LENGTH` stays 5.

```python static
CODEBOOK = {
    " ": ["blue",  "blue",  "blue",  "blue",  "blue"],
    "A": ["blue",  "blue",  "blue",  "blue",  "white"],
    "B": ["blue",  "blue",  "blue",  "white", "blue"],
    # ... and so on until Z
}
LENGTH = 5
```

With blue, the LED is lit during the whole message, also for the space,
which used to be five times off, and off is left to the pause: whenever the
receiver sees off, no message is running.

## Step 4: The building blocks from Challenge 2

In five places the template expects your functions from Challenge 2:
`calibrate`, `receive_symbol`, `encode_letter`, `send_text` and
`decode_letter`. If you have them, copy them in. If yours are not reliable
yet, take these, which work with any alphabet:

```python static
def calibrate(readings):
    """Remembers for every colour the average of its readings."""
    for name in readings:
        n = len(readings[name])
        REFERENCES[name] = (
            sum(reading.r for reading in readings[name]) / n,
            sum(reading.g for reading in readings[name]) / n,
            sum(reading.b for reading in readings[name]) / n,
            sum(reading.c for reading in readings[name]) / n,
        )


def receive_symbol():
    """Measures and returns the name of the colour whose reference is closest."""
    r, g, b, c = receiver.sensor.read()
    best, best_distance = None, None
    for name, (rr, rg, rb, rc) in REFERENCES.items():
        distance = (r - rr) ** 2 + (g - rg) ** 2 + (b - rb) ** 2 + (c - rc) ** 2
        if best is None or distance < best_distance:
            best, best_distance = name, distance
    return best


def encode_letter(letter):
    """Returns the colours of one letter from the CODEBOOK."""
    return CODEBOOK[letter]


def send_text(text):
    """Sends the colours of every letter, each for 1 / SYMBOL_RATE seconds.
    Every colour starts at a time counted from the start, so that small
    delays do not add up."""
    start = time.time()
    sent = 0
    for letter in text:
        for color in encode_letter(letter):
            send_symbol(color)
            sent += 1
            time.sleep(max(0, start + sent / SYMBOL_RATE - time.time()))


def decode_letter(colors):
    """Returns the letter whose colours are exactly colors, or "?"."""
    for letter, code in CODEBOOK.items():
        if code == colors:
            return letter
    return "?"
```

`receive_symbol` compares the reading with every color from the calibration
and takes the closest, and `send_text` works out when every color begins
instead of stringing short pauses together, whose small errors would add
up.

## Step 5: The sender frames the message

The call of `send_text` is already in `send_message`. Before it comes the
start color and after it the end color, each as long as one color of the
data:

```python static
def send_message(text):
    """Start colour, the letters, end colour."""
    send_symbol(START)
    time.sleep(1 / SYMBOL_RATE)
    send_text(text)
    send_symbol(END)
    time.sleep(1 / SYMBOL_RATE)
```

The second `time.sleep` is needed because `run_test` turns the LED off as
soon as `send_message` returns; without the pause, red would only flash for
an instant.

## Step 6: The receiver waits for the beginning

`receive_message` is already running before the sender starts. Its first
part is a loop that measures again and again until green appears. It
measures far more often than once per color, so that it notices the
beginning as early as possible. For the first test it only reports that it
has found it and returns an empty text:

```python static
def receive_message():
    """Waits for the start colour, then reads colour after colour until the
    end colour comes, and returns the text."""
    text = ""
    colors = []

    # Wait: look again and again until the start colour shows
    while receive_symbol() != START:
        time.sleep(0.02)
    print("  start found")
    return text
```

Test this without a device in the simulation, with a single message. For
that, the last line gets two more settings:

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text="HI")
```

Start the file with `python simple_listener.py` (on a Mac `python3`). If
`start found` appears after the calibration and a short pause, the receiver
has recognized the beginning. That `HI` was sent and nothing received is
correct, because reading only comes in the next step.

## Step 7: The receiver reads until the end

Now replace the `return text` at the end with the second part: the receiver
reads one color after the other in step with the sender, stops at red and
turns every five colors into a letter.

```python static
    # Read: the first time in the middle of the first colour after the
    # start, then once per colour
    next_read = time.time() + 1.5 / SYMBOL_RATE
    while True:
        time.sleep(max(0, next_read - time.time()))
        next_read += 1 / SYMBOL_RATE
        color = receive_symbol()
        if color == END:
            return text
        colors.append(color)
        if len(colors) == LENGTH:
            text += decode_letter(colors)
            colors = []
```

Why one and a half colors? The sensor measures over a short time and only
reports afterwards, so the receiver sees every color with the same small
delay, green included. Counting one whole color on from noticing green, it
therefore stands, with the same delay, at the beginning of the first data
color, and half a color more takes it to the middle, the best place to
measure ([[sampling-and-synchronization]]). From there it moves on in steps
of one color, and as when sending, `next_read` counts the time from the
start, so that nothing adds up.

Test again with `text="HI"` first, then with three messages of different
lengths in a row:

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text=["HI", "BIG CALM SMILE OLD", "HELLO"])
```

If all three arrive without a mistake, the protocol works in principle.

## Step 8: On to the devices

Plug both devices into one laptop and leave out `simulate=True`, but keep
`text=`. Once your own text arrives, leave out `text=` as well: then
`run_test` fetches three messages from the course server, with the secret
pause before each, as in the real test.

Only once a run comes through without a mistake do you raise `SYMBOL_RATE`,
first to 3, then to 4, changing nothing else. At which rate do the first
mistakes appear, and are they single wrong letters, or does everything slip
from one point on?

## The whole file

If you lost track on the way, here is `simple_listener.py` with all steps up
to step 7, as it runs without a mistake in the simulation. For the devices,
take `simulate=True` and later `text=` out of the last line.

```python static file=simple_listener.py
"""
Challenge 3: a simple protocol
==============================

One colour marks the start of a message, another one its end, and two more
carry the letters in between:

    green   start
    blue    0
    white   1
    red     end

Run it with:  python simple_listener.py   (on a Mac: python3)
"""

import time

from lifi_hardware import receiver, run_test, sender

# The alphabet: off is never sent in a message, but the receiver has to
# recognise the pause before it
COLORS = {
    "off":   (0, 0, 0),
    "green": (0, 255, 0),
    "red":   (255, 0, 0),
    "blue":  (0, 0, 255),
    "white": (255, 255, 255),
}

# The two markers of the protocol
START = "green"
END = "red"

# The two settings of the receiving sensor, as in Challenge 2
GAIN = 16
INTEGRATION_TIME = 154

# How many colours you send per second
SYMBOL_RATE = 2

# Every character as a binary number of five places, blue for 0, white for 1
CODEBOOK = {
    " ": ["blue",  "blue",  "blue",  "blue",  "blue"],
    "A": ["blue",  "blue",  "blue",  "blue",  "white"],
    "B": ["blue",  "blue",  "blue",  "white", "blue"],
    "C": ["blue",  "blue",  "blue",  "white", "white"],
    "D": ["blue",  "blue",  "white", "blue",  "blue"],
    "E": ["blue",  "blue",  "white", "blue",  "white"],
    "F": ["blue",  "blue",  "white", "white", "blue"],
    "G": ["blue",  "blue",  "white", "white", "white"],
    "H": ["blue",  "white", "blue",  "blue",  "blue"],
    "I": ["blue",  "white", "blue",  "blue",  "white"],
    "J": ["blue",  "white", "blue",  "white", "blue"],
    "K": ["blue",  "white", "blue",  "white", "white"],
    "L": ["blue",  "white", "white", "blue",  "blue"],
    "M": ["blue",  "white", "white", "blue",  "white"],
    "N": ["blue",  "white", "white", "white", "blue"],
    "O": ["blue",  "white", "white", "white", "white"],
    "P": ["white", "blue",  "blue",  "blue",  "blue"],
    "Q": ["white", "blue",  "blue",  "blue",  "white"],
    "R": ["white", "blue",  "blue",  "white", "blue"],
    "S": ["white", "blue",  "blue",  "white", "white"],
    "T": ["white", "blue",  "white", "blue",  "blue"],
    "U": ["white", "blue",  "white", "blue",  "white"],
    "V": ["white", "blue",  "white", "white", "blue"],
    "W": ["white", "blue",  "white", "white", "white"],
    "X": ["white", "white", "blue",  "blue",  "blue"],
    "Y": ["white", "white", "blue",  "blue",  "white"],
    "Z": ["white", "white", "blue",  "white", "blue"],
}
LENGTH = 5

# What the receiver learns during calibration, one entry per colour name
REFERENCES = {}


def calibrate(readings):
    """Remembers for every colour the average of its readings."""
    for name in readings:
        n = len(readings[name])
        REFERENCES[name] = (
            sum(reading.r for reading in readings[name]) / n,
            sum(reading.g for reading in readings[name]) / n,
            sum(reading.b for reading in readings[name]) / n,
            sum(reading.c for reading in readings[name]) / n,
        )


def send_symbol(name):
    """Shows the colour with this name on the LED of the sending device."""
    r, g, b = COLORS[name]
    sender.led.set_color(r, g, b)


def receive_symbol():
    """Measures and returns the name of the colour whose reference is closest."""
    r, g, b, c = receiver.sensor.read()
    best, best_distance = None, None
    for name, (rr, rg, rb, rc) in REFERENCES.items():
        distance = (r - rr) ** 2 + (g - rg) ** 2 + (b - rb) ** 2 + (c - rc) ** 2
        if best is None or distance < best_distance:
            best, best_distance = name, distance
    return best


def encode_letter(letter):
    """Returns the colours of one letter from the CODEBOOK."""
    return CODEBOOK[letter]


def send_text(text):
    """Sends the colours of every letter, each for 1 / SYMBOL_RATE seconds.
    Every colour starts at a time counted from the start, so that small
    delays do not add up."""
    start = time.time()
    sent = 0
    for letter in text:
        for color in encode_letter(letter):
            send_symbol(color)
            sent += 1
            time.sleep(max(0, start + sent / SYMBOL_RATE - time.time()))


def decode_letter(colors):
    """Returns the letter whose colours are exactly colors, or "?"."""
    for letter, code in CODEBOOK.items():
        if code == colors:
            return letter
    return "?"


def send_message(text):
    """Start colour, the letters, end colour."""
    send_symbol(START)
    time.sleep(1 / SYMBOL_RATE)
    send_text(text)
    send_symbol(END)
    time.sleep(1 / SYMBOL_RATE)


def receive_message():
    """Waits for the start colour, then reads colour after colour until the
    end colour comes, and returns the text."""
    text = ""
    colors = []

    # Wait: look again and again until the start colour shows
    while receive_symbol() != START:
        time.sleep(0.02)
    print("  start found")

    # Read: the first time in the middle of the first colour after the
    # start, then once per colour
    next_read = time.time() + 1.5 / SYMBOL_RATE
    while True:
        time.sleep(max(0, next_read - time.time()))
        next_read += 1 / SYMBOL_RATE
        color = receive_symbol()
        if color == END:
            return text
        colors.append(color)
        if len(colors) == LENGTH:
            text += decode_letter(colors)
            colors = []


run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text=["HI", "BIG CALM SMILE OLD", "HELLO"])
```

## Add-on: a length field instead of the end marker

Instead of marking the end, the sender can also say beforehand how many
letters will come. This **length field** follows right after the start and
is built just like a letter, five colors as a binary number, blue for 0 and
white for 1. The message `HI` has two characters, and the decimal number 2
is the binary number 00010. Five places reach up to the decimal number 31,
and the longest message from the server has 29 characters.

| Start | Length 2 | H | I |
|---|---|---|---|
| `green` | `blue blue blue white blue` | `blue white blue blue blue` | `blue white blue blue white` |

Save a copy as `length_listener.py` for this. Two new functions translate
the length into colors and back; `format(n, "05b")` writes a number as a
binary number with five places, and `int(digits, 2)` reads it again:

```python static
def encode_length(n_chars):
    """The number of characters as five colours: 2 becomes blue blue blue white blue."""
    digits = format(n_chars, "05b")
    return ["white" if digit == "1" else "blue" for digit in digits]


def decode_length(colors):
    """Five colours back into the number of characters."""
    digits = "".join("1" if color == "white" else "0" for color in colors)
    return int(digits, 2)
```

The sender sends the length after the start and no longer needs red:

```python static
def send_message(text):
    """Start colour, the length, the letters."""
    send_symbol(START)
    time.sleep(1 / SYMBOL_RATE)
    for color in encode_length(len(text)):
        send_symbol(color)
        time.sleep(1 / SYMBOL_RATE)
    send_text(text)
```

The receiver waits as before and reads in the same rhythm. The only new
thing is that the first five colors make no letter but the length, and that
it stops as soon as it has that many letters:

```python static
def receive_message():
    """Waits for the start colour, reads the length and then that many letters."""
    text = ""
    colors = []
    n_chars = None

    while receive_symbol() != START:
        time.sleep(0.02)

    next_read = time.time() + 1.5 / SYMBOL_RATE
    while n_chars is None or len(text) < n_chars:
        time.sleep(max(0, next_read - time.time()))
        next_read += 1 / SYMBOL_RATE
        colors.append(receive_symbol())
        if len(colors) == LENGTH:
            if n_chars is None:
                n_chars = decode_length(colors)
            else:
                text += decode_letter(colors)
            colors = []
    return text
```

Test it as in step 7, first in the simulation, then on the devices, and
compare the two versions: the end marker costs one color per message, the
length field five. In return, the length field needs no color of its own for
the end, so red becomes free, for instance for a larger alphabet.

## Food for thought

- What does your receiver do if somebody puts a hand into the beam during a
  message and red never arrives? What happens in the same situation with the
  length field, and what if a single color of the length is measured wrong?
- A single green is enough as the beginning here. When would it be too
  little, and what would a longer preamble cost?
- With the end marker, the message `HI` needs twelve colors, two of them for
  the frame. How large is the share of the frame for `BIG CALM SMILE OLD`,
  and how large with the length field?
- What would another team need to know about this protocol to build a
  receiver for it? Check it against the template `protocol-template.md` from
  Challenge 3.
