---
title: A simple packet
summary: >-
  A finished `packet.py` that gets a file across the light safely but slowly,
  one bit per color: green is the start marker, blue a 0, white a 1. You test
  it in the simulation first, make it faster with two bits per color and a
  higher rate, and put in your own start marker.
objectives:
  intro: "In this exercise you extend a working solution for challenge 4 and can then:"
  goals:
    - "send a file with a start marker, a 16-bit length field and its payload across the light link and receive it unchanged"
    - "explain how `send_bits` and `receive_bits` turn bits into colors, and why the rest of the program does not notice"
    - "speed up the transfer with two bits per color and a higher rate, and check with a file of your own where it starts to make mistakes"
    - "replace the start marker with your preamble from challenge 3"
translation_of: de
based_on: 2026-12-21
---

In [[lifi-challenge-4|challenge 4]] you send whole files across the light. So
that you do not sit in front of an empty template, you get a `packet.py` here
that already works: it sends one bit per color, and a file arrives unchanged
byte by byte, only slowly. You test it in the simulation first and then extend
it step by step until it manages the text and the picture in a few minutes.
The tasks come with hints and solutions to unfold.

## The agreement

The packet needs three colors, plus `off` for the pause before every file:

| Color | Meaning |
|---|---|
| `green` | A file begins here. |
| `blue` | a 0 |
| `white` | a 1 |

The frame is the one from challenge 4: first the start marker, then the length
of the file as 16 bits, then its bytes with eight bits each. A file holding the
two characters `HE` thus crosses the link as 33 colors:

| Start | Length 2 | H | E |
|---|---|---|---|
| `green` | `0000 0000 0000 0010` | `0100 1000` | `0100 0101` |

Every 0 is blue, every 1 white. Since green appears in no number, the receiver
never mistakes the start marker for data, and since it knows the length, it
needs no end marker.

## The file

The file is the template `packet.py` from challenge 4 with all gaps filled in.
Two helper functions have been added: `send_colors` shows a list of colors at
fixed moments, and `receive_colors` reads as many colors as asked for, each at
its moment `timing["next_read"]`. `send_bits` and `receive_bits` build on
them, and those two know only `BITS_PER_SYMBOL` and `BITS_TO_COLOR`. Whoever
changes something there changes the whole transfer without touching any other
function.

`calibrate` and `receive_symbol` are the ones from the exercise
[[lifi-simple-protocol]]. If you have your own that work better with your
sensor, put them in.

```python static file=simple_packet.py
"""
Challenge 4: a simple packet
============================

A file crosses the light one bit per colour:

    green   start marker
    blue    0
    white   1

The frame is the one of Challenge 4: start marker, the length of the file
as 16 bits, then its bytes. It arrives, but slowly; making it faster is
your part.

Run it with:  python simple_packet.py   (on a Mac: python3)
"""

import time

from lifi_hardware import receiver, run_test, sender, wait_until

# The alphabet: off is never sent in a file, but the receiver has to
# recognise the pause before it
COLORS = {
    "off":   (0, 0, 0),
    "green": (0, 255, 0),
    "blue":  (0, 0, 255),
    "white": (255, 255, 255),
}

# The two settings of the receiving sensor, as in Challenge 3
GAIN = 16
INTEGRATION_TIME = 154

# How many colours you send per second
SYMBOL_RATE = 2

# The colours that say "a file begins here"
START = ["green"]

# Which colour stands for which piece of bits: one bit per colour
BITS_PER_SYMBOL = 1
BITS_TO_COLOR = {
    "0": "blue",
    "1": "white",
}

# What the receiver learns during calibration, one entry per colour name
REFERENCES = {}

# The receiver's clock: the moment (on time.perf_counter()) at which it
# reads its next colour
timing = {"next_read": 0.0}


# --- Given: bytes, numbers and bits ----------------------------------------------

def number_to_bits(number, width):
    """A number as a list of width bits, the highest first:
    number_to_bits(5, 8) gives [0, 0, 0, 0, 0, 1, 0, 1]."""
    return [int(digit) for digit in format(number, f"0{width}b")]


def bits_to_number(bits):
    """A list of bits as a number: bits_to_number([0, 1, 0, 1]) gives 5."""
    return int("".join(str(bit) for bit in bits), 2)


def bytes_to_bits(data):
    """Eight bits per byte, the highest first: bytes_to_bits(b"A") gives
    [0, 1, 0, 0, 0, 0, 0, 1]."""
    bits = []
    for byte in data:
        bits += number_to_bits(byte, 8)
    return bits


def bits_to_bytes(bits):
    """The reverse of bytes_to_bits: every eight bits become one byte."""
    return bytes(bits_to_number(bits[i:i + 8]) for i in range(0, len(bits), 8))


# --- From Challenge 3 --------------------------------------------------------------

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


# --- Colours at fixed moments ------------------------------------------------------

def send_colors(names):
    """Shows the colours one after the other, each for 1 / SYMBOL_RATE
    seconds, at fixed moments counted from one start."""
    start = time.perf_counter()
    for i, name in enumerate(names):
        send_symbol(name)
        wait_until(start + (i + 1) / SYMBOL_RATE)


def receive_colors(count):
    """Reads count colours, each at the moment timing["next_read"], and
    moves that moment on by one colour after every reading."""
    colors = []
    for _ in range(count):
        wait_until(timing["next_read"])
        colors.append(receive_symbol())
        timing["next_read"] += 1 / SYMBOL_RATE
    return colors


# --- Bits and colours --------------------------------------------------------------

def send_bits(bits):
    """Sends a list of zeros and ones as colours, BITS_PER_SYMBOL bits per
    colour; the last piece is filled with zeros if it is too short."""
    names = []
    for i in range(0, len(bits), BITS_PER_SYMBOL):
        piece = bits[i:i + BITS_PER_SYMBOL]
        piece = piece + [0] * (BITS_PER_SYMBOL - len(piece))
        names.append(BITS_TO_COLOR["".join(str(bit) for bit in piece)])
    send_colors(names)


def receive_bits(count):
    """Reads count bits and returns them as a list of zeros and ones."""
    color_to_bits = {name: piece for piece, name in BITS_TO_COLOR.items()}
    n_colors = -(-count // BITS_PER_SYMBOL)           # count / BITS_PER_SYMBOL, rounded up
    bits = []
    for color in receive_colors(n_colors):
        piece = color_to_bits.get(color, "0" * BITS_PER_SYMBOL)
        bits += [int(digit) for digit in piece]
    return bits[:count]


# --- The frame -----------------------------------------------------------------------

def send_file(data):
    """Start marker, the length as 16 bits, the bytes."""
    send_colors(START)
    send_bits(number_to_bits(len(data), 16))
    send_bits(bytes_to_bits(data))


def receive_file():
    """Waits for the start marker, reads the length and then that many bytes."""
    while True:
        # Wait: look again and again until the first colour of the marker shows
        while receive_symbol() != START[0]:
            time.sleep(0.02)
        # Read the rest of the marker, the first time in the middle of the
        # colour after the one just seen, then once per colour
        timing["next_read"] = time.perf_counter() + 1.5 / SYMBOL_RATE
        if receive_colors(len(START) - 1) == START[1:]:
            break
    print("  start found")

    length = bits_to_number(receive_bits(16))
    print(f"  length: {length} bytes")
    return bits_to_bytes(receive_bits(8 * length))


run_test(send_file, receive_file, calibrate, symbols=COLORS, gain=GAIN,
         integration_time=INTEGRATION_TIME, packet=True,
         simulate=True, files="notes.txt")
```

The length and the bytes cross the link in two separate calls of `send_bits`,
and the receiver reads them just as separately. There is a reason: if 16 bits
do not fit into whole colors, for example at three bits per color, `send_bits`
fills the last color of the length with zeros, and the receiver throws these
bits away again before the bytes begin.

## In the simulation

1. Save the file as `simple_packet.py` in `my-code/challenge-4/`, where
   `/update-semester` also put the template `packet.py`. That keeps `packet.py` free for your
   own solution.
2. Next to it, create a text file `notes.txt` that holds only `HELLO CLASS`,
   and start `python simple_packet.py` (on a Mac `python3`). With
   `simulate=True` and `files="notes.txt"` the last line sends your own file
   through simulated devices; such runs never count.

> [!EXPECTED]
> After the calibration and a short pause, `start found` and
> `length: 11 bytes` appear. After about a minute both fingerprints are
> shown with `same` behind them, and below them `HELLO CLASS`. The line at the
> end reports `105 colours in 52.5 s`: one color of start marker, 16 for the
> length and 88 for the eleven bytes.

3. Work out how long the text from the course server with about 300 bytes and
   the picture with 151 bytes would take with this file.

> [!SOLUTION]
> The text has 2,400 bits, so with start marker and length 2,417 colors, and
> at two colors per second that is a little over 20 minutes. The picture has
> 1,208 bits, 1,225 colors in all and a little over 10 minutes. It works, but
> it is too slow for an acceptance test; the next tasks make it faster.

## Two bits per color

4. Switch the packet to two bits per color. For that you need four colors for
   the data and green for the start, as before. Take two colors from your
   alphabet from challenge 1 that your sensor reliably tells apart from blue,
   white and green. Change only `COLORS`, `BITS_PER_SYMBOL` and
   `BITS_TO_COLOR`.

> [!HINT]
> With two bits per color, `BITS_TO_COLOR` has four keys, `"00"`, `"01"`,
> `"10"` and `"11"`, and each of the four data colors appears in it exactly
> once.

> [!HINT]
> `send_bits` and `receive_bits` stay as they are: they already cut the bits
> into pieces of `BITS_PER_SYMBOL` bits and look up every piece in the table.

> [!SOLUTION]
> For example with red and magenta as the new colors:
>
> ```python static
> COLORS = {
>     "off":     (0, 0, 0),
>     "green":   (0, 255, 0),
>     "blue":    (0, 0, 255),
>     "white":   (255, 255, 255),
>     "red":     (255, 0, 0),
>     "magenta": (255, 0, 255),
> }
>
> BITS_PER_SYMBOL = 2
> BITS_TO_COLOR = {
>     "00": "blue",
>     "01": "white",
>     "10": "red",
>     "11": "magenta",
> }
> ```

5. Test again with `notes.txt` in the simulation and then with the picture,
   also in the simulation. For that, raise `SYMBOL_RATE` to 5 and replace
   `files="notes.txt"` in the last line with `files="image"`.

> [!EXPECTED]
> `HELLO CLASS` now needs only 53 colors instead of 105. The picture arrives
> after a little over two minutes, with `length: 151 bytes`, matching
> fingerprints and the message `a PNG picture`.

## On the devices

6. Plug both devices into one laptop, leave out `simulate=True` and send
   `notes.txt` again. Start with the rate that worked reliably in challenge 3.
7. Raise `SYMBOL_RATE` in small steps and send `notes.txt` each time. Note
   from which rate on the fingerprint no longer matches and what the file in
   `received` looks like then.

> [!HINT]
> The kind of error tells you the cause. If the file is far too long or too
> short, or the receiver waits in vain, the length was read wrongly. If it has
> the right length but wrong characters, the receiver mixes up colors or reads
> at their edge.

> [!HINT]
> The sensor measures for as long as `INTEGRATION_TIME` says. If a
> measurement reaches past the end of a color, it mixes two colors, however
> precisely the moment is hit, and that happens well before the measurement
> is as long as a whole color. With two devices on one laptop at rate 5, so
> 200 ms per color, the given 154 ms already broke the length, while
> `INTEGRATION_TIME = 24` with `GAIN = 60` got a file of 300 bytes across
> unchanged. Whoever raises the rate therefore lowers the integration time,
> makes up for the weaker signal with the gain and calibrates again; the
> allowed values are in [[lifi-hardware-reference]].

## Your own start marker

8. Replace `START` with your preamble from challenge 3, as a list of color
   names. Make sure its first color is none of the data colors, and test again
   with `notes.txt`.

> [!HINT]
> `receive_file` can do this already: it waits for the first color of the
> start marker, then reads the rest in step and compares it with `START[1:]`.
> If it does not match, it starts over.

> [!SOLUTION]
> For example like this, if your preamble was green, blue, green:
>
> ```python static
> START = ["green", "blue", "green"]
> ```
>
> Nothing else changes. The start marker costs two more colors per file, and
> in return a single green that was measured wrongly no longer becomes the
> beginning of a file.

## The acceptance test

9. Take `simulate=True` and `files=` out of the last line. Then `run_test`
   fetches the text and the picture from the course server, with the secret
   pause before them, just as in the acceptance test.

> [!EXPECTED]
> Both files arrive with matching fingerprints. The text appears in the
> terminal and the picture as colored blocks, and the challenge board shows
> for your team which files have arrived.

10. The extra: send the bell with `files="sound"`, 2,044 bytes. Work out
    beforehand how long that takes at your rate.

## To think about

- What does your receiver do when someone holds a hand into the beam in the
  middle of the file? When does it notice, and what is in `received` then?
- `receive_bits` quietly turns an unknown color into zeros. Would it be better
  to stop loudly? What speaks for it, what against?
- How many colors does the text need at one, two and three bits per color, and
  how much of that is frame?
- At three bits per color, `send_bits` pads the length with two zeros. What
  would go wrong if `send_file` sent the length and the bytes in a single call
  of `send_bits`, while the receiver reads them separately?
