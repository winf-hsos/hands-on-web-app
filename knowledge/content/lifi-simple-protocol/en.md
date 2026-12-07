---
title: A simple protocol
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
changes to the template `listener.py` as possible. After every task the file
runs, and the simulation shows you what it can already do. From task 5 on,
you write the code yourselves; hints and a solution can be expanded.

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

## Preparing the template

The first four tasks prepare the template. They only change what the
protocol lays down, so the code is right here with them.

1. Copy the template `listener.py` from [[lifi-challenge-3|Challenge 3]] into
   your project folder and name the copy `simple_listener.py`. That way
   `listener.py` stays free for your own protocol.
2. Replace `COLORS` with the five colors of the protocol and write the two
   markers below as names of their own, so that the code later says `START`
   and `END` instead of `"green"` and `"red"`.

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

`off` stays in the alphabet, although no message sends it: in the pause
before every message the LED is off, and the receiver has to recognize this
pause as `off` instead of taking it for one of the four other colors. If you
found color values in Challenge 1 that your sensor tells apart better, use
them, but keep the names.

3. Replace every `"off"` in the `CODEBOOK` with `"blue"`, most easily with
   search and replace, but only inside the `CODEBOOK`. `LENGTH` stays 5.

```python static
CODEBOOK = {
    " ": ["blue",  "blue",  "blue",  "blue",  "blue"],
    "A": ["blue",  "blue",  "blue",  "blue",  "white"],
    "B": ["blue",  "blue",  "blue",  "white", "blue"],
    # ... and so on until Z
}
LENGTH = 5
```

The `CODEBOOK` of the template already writes every letter as a binary
number. With blue, the LED is lit during the whole message, also for the
space, which used to be five times off, and off is left to the pause:
whenever the receiver sees off, no message is running.

4. In the five places where the template expects your functions from
   Challenge 2, put in your own: `calibrate`, `receive_symbol`,
   `encode_letter`, `send_text` and `decode_letter`. If yours are not
   reliable yet, take these, which work with any alphabet.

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

## The sender frames the message

5. Write `send_message`: first the sender shows the start color, then it
   sends the text with `send_text`, and finally it shows the end color. Start
   and end color each stay on as long as one color of the data.

> [!HINT]
> `send_symbol` only switches the LED and returns at once. How long a color
> stays on is decided by the waiting afterwards, for instance
> `time.sleep(1 / SYMBOL_RATE)`.

> [!HINT]
> `run_test` turns the LED off as soon as `send_message` returns. What does
> that mean for the end color?

> [!SOLUTION]
> ```python static
> def send_message(text):
>     """Start colour, the letters, end colour."""
>     send_symbol(START)
>     time.sleep(1 / SYMBOL_RATE)
>     send_text(text)
>     send_symbol(END)
>     time.sleep(1 / SYMBOL_RATE)
> ```
>
> The second `time.sleep` is needed because `run_test` turns the LED off as
> soon as `send_message` returns; without the pause, red would only flash for
> an instant.

## The receiver waits for the beginning

6. Write the first part of `receive_message`: a loop that measures until the
   start color appears. It should measure far more often than once per
   color, so that it notices the beginning as early as possible. After that,
   print `start found` as a check and return the still empty text.

> [!HINT]
> A `while` loop can measure in its own condition: as long as
> `receive_symbol()` returns something other than `START`, it waits briefly,
> for instance with `time.sleep(0.02)`, and measures again.

> [!SOLUTION]
> ```python static
> def receive_message():
>     """Waits for the start colour, then reads colour after colour until the
>     end colour comes, and returns the text."""
>     text = ""
>     colors = []
>
>     # Wait: look again and again until the start colour shows
>     while receive_symbol() != START:
>         time.sleep(0.02)
>     print("  start found")
>     return text
> ```

7. Test this without a device in the simulation, with a single message. For
   that, the last line gets two more settings, and you start the file with
   `python simple_listener.py` (on a Mac `python3`).

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text="HI")
```

> [!EXPECTED]
> After the calibration and a short pause, `start found` appears. That `HI`
> was sent and nothing received is correct, because reading only comes in
> the next task.

## The receiver reads until the end

8. Replace the `return text` at the end with the second part: the receiver
   reads one color after the other in step with the sender, turns every
   `LENGTH` colors into a letter with `decode_letter` and returns the text as
   soon as the end color comes. The first reading should lie in the middle of
   the first color after green, the best place to measure
   ([[sampling-and-synchronization]]), and every further one exactly one
   color later.

> [!HINT]
> When is the middle of the first color after green? The sensor measures
> over a short time and only reports afterwards, so the receiver sees every
> color with the same small delay, green included. From noticing green, it
> is therefore one whole color to the beginning of the first data color and
> half a color more to its middle.

> [!HINT]
> Work out the time of every reading in advance, as `send_text` does for
> every color: a variable `next_read` holds the next time,
> `time.sleep(max(0, next_read - time.time()))` waits until then, and
> afterwards `next_read` grows by `1 / SYMBOL_RATE`. That way small delays
> do not add up.

> [!HINT]
> Collect the colors of one letter in a list. Once it has `LENGTH` entries,
> it becomes a letter, and the list starts again empty. You may check for the
> end color after every single color, because it appears in no letter.

> [!SOLUTION]
> ```python static
> def receive_message():
>     """Waits for the start colour, then reads colour after colour until the
>     end colour comes, and returns the text."""
>     text = ""
>     colors = []
>
>     # Wait: look again and again until the start colour shows
>     while receive_symbol() != START:
>         time.sleep(0.02)
>     print("  start found")
>
>     # Read: the first time in the middle of the first colour after the
>     # start, then once per colour
>     next_read = time.time() + 1.5 / SYMBOL_RATE
>     while True:
>         time.sleep(max(0, next_read - time.time()))
>         next_read += 1 / SYMBOL_RATE
>         color = receive_symbol()
>         if color == END:
>             return text
>         colors.append(color)
>         if len(colors) == LENGTH:
>             text += decode_letter(colors)
>             colors = []
> ```

9. Test again with `text="HI"` first, then with three messages of different
   lengths in a row.

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text=["HI", "BIG CALM SMILE OLD", "HELLO"])
```

> [!EXPECTED]
> All three messages arrive without a mistake, and at the end it says
> `3 of 3 messages without a mistake`. The protocol works in principle.

## On to the devices

10. Plug both devices into one laptop and leave out `simulate=True`, but keep
    `text=` until your own text arrives.
11. Leave out `text=` as well: then `run_test` fetches three messages from the
    course server, with the secret pause before each, as in the real test.
12. Raise `SYMBOL_RATE` first to 3, then to 4, change nothing else, and note
    at which rate the first mistakes appear and what they look like.

> [!HINT]
> The pattern of the mistakes tells you the cause: if single letters are
> wrong, the receiver mixes up colors, and your own color values from
> Challenge 1 help. If everything slips from one point on, the timing no
> longer fits.

## The whole file

If you lost track on the way, here is `simple_listener.py` with tasks 1 to
9, as it runs without a mistake in the simulation. For the devices, take
`simulate=True` and later `text=` out of the last line.

> [!SOLUTION]
> ```python static file=simple_listener.py
> """
> Challenge 3: a simple protocol
> ==============================
>
> One colour marks the start of a message, another one its end, and two more
> carry the letters in between:
>
>     green   start
>     blue    0
>     white   1
>     red     end
>
> Run it with:  python simple_listener.py   (on a Mac: python3)
> """
>
> import time
>
> from lifi_hardware import receiver, run_test, sender
>
> # The alphabet: off is never sent in a message, but the receiver has to
> # recognise the pause before it
> COLORS = {
>     "off":   (0, 0, 0),
>     "green": (0, 255, 0),
>     "red":   (255, 0, 0),
>     "blue":  (0, 0, 255),
>     "white": (255, 255, 255),
> }
>
> # The two markers of the protocol
> START = "green"
> END = "red"
>
> # The two settings of the receiving sensor, as in Challenge 2
> GAIN = 16
> INTEGRATION_TIME = 154
>
> # How many colours you send per second
> SYMBOL_RATE = 2
>
> # Every character as a binary number of five places, blue for 0, white for 1
> CODEBOOK = {
>     " ": ["blue",  "blue",  "blue",  "blue",  "blue"],
>     "A": ["blue",  "blue",  "blue",  "blue",  "white"],
>     "B": ["blue",  "blue",  "blue",  "white", "blue"],
>     "C": ["blue",  "blue",  "blue",  "white", "white"],
>     "D": ["blue",  "blue",  "white", "blue",  "blue"],
>     "E": ["blue",  "blue",  "white", "blue",  "white"],
>     "F": ["blue",  "blue",  "white", "white", "blue"],
>     "G": ["blue",  "blue",  "white", "white", "white"],
>     "H": ["blue",  "white", "blue",  "blue",  "blue"],
>     "I": ["blue",  "white", "blue",  "blue",  "white"],
>     "J": ["blue",  "white", "blue",  "white", "blue"],
>     "K": ["blue",  "white", "blue",  "white", "white"],
>     "L": ["blue",  "white", "white", "blue",  "blue"],
>     "M": ["blue",  "white", "white", "blue",  "white"],
>     "N": ["blue",  "white", "white", "white", "blue"],
>     "O": ["blue",  "white", "white", "white", "white"],
>     "P": ["white", "blue",  "blue",  "blue",  "blue"],
>     "Q": ["white", "blue",  "blue",  "blue",  "white"],
>     "R": ["white", "blue",  "blue",  "white", "blue"],
>     "S": ["white", "blue",  "blue",  "white", "white"],
>     "T": ["white", "blue",  "white", "blue",  "blue"],
>     "U": ["white", "blue",  "white", "blue",  "white"],
>     "V": ["white", "blue",  "white", "white", "blue"],
>     "W": ["white", "blue",  "white", "white", "white"],
>     "X": ["white", "white", "blue",  "blue",  "blue"],
>     "Y": ["white", "white", "blue",  "blue",  "white"],
>     "Z": ["white", "white", "blue",  "white", "blue"],
> }
> LENGTH = 5
>
> # What the receiver learns during calibration, one entry per colour name
> REFERENCES = {}
>
>
> def calibrate(readings):
>     """Remembers for every colour the average of its readings."""
>     for name in readings:
>         n = len(readings[name])
>         REFERENCES[name] = (
>             sum(reading.r for reading in readings[name]) / n,
>             sum(reading.g for reading in readings[name]) / n,
>             sum(reading.b for reading in readings[name]) / n,
>             sum(reading.c for reading in readings[name]) / n,
>         )
>
>
> def send_symbol(name):
>     """Shows the colour with this name on the LED of the sending device."""
>     r, g, b = COLORS[name]
>     sender.led.set_color(r, g, b)
>
>
> def receive_symbol():
>     """Measures and returns the name of the colour whose reference is closest."""
>     r, g, b, c = receiver.sensor.read()
>     best, best_distance = None, None
>     for name, (rr, rg, rb, rc) in REFERENCES.items():
>         distance = (r - rr) ** 2 + (g - rg) ** 2 + (b - rb) ** 2 + (c - rc) ** 2
>         if best is None or distance < best_distance:
>             best, best_distance = name, distance
>     return best
>
>
> def encode_letter(letter):
>     """Returns the colours of one letter from the CODEBOOK."""
>     return CODEBOOK[letter]
>
>
> def send_text(text):
>     """Sends the colours of every letter, each for 1 / SYMBOL_RATE seconds.
>     Every colour starts at a time counted from the start, so that small
>     delays do not add up."""
>     start = time.time()
>     sent = 0
>     for letter in text:
>         for color in encode_letter(letter):
>             send_symbol(color)
>             sent += 1
>             time.sleep(max(0, start + sent / SYMBOL_RATE - time.time()))
>
>
> def decode_letter(colors):
>     """Returns the letter whose colours are exactly colors, or "?"."""
>     for letter, code in CODEBOOK.items():
>         if code == colors:
>             return letter
>     return "?"
>
>
> def send_message(text):
>     """Start colour, the letters, end colour."""
>     send_symbol(START)
>     time.sleep(1 / SYMBOL_RATE)
>     send_text(text)
>     send_symbol(END)
>     time.sleep(1 / SYMBOL_RATE)
>
>
> def receive_message():
>     """Waits for the start colour, then reads colour after colour until the
>     end colour comes, and returns the text."""
>     text = ""
>     colors = []
>
>     # Wait: look again and again until the start colour shows
>     while receive_symbol() != START:
>         time.sleep(0.02)
>     print("  start found")
>
>     # Read: the first time in the middle of the first colour after the
>     # start, then once per colour
>     next_read = time.time() + 1.5 / SYMBOL_RATE
>     while True:
>         time.sleep(max(0, next_read - time.time()))
>         next_read += 1 / SYMBOL_RATE
>         color = receive_symbol()
>         if color == END:
>             return text
>         colors.append(color)
>         if len(colors) == LENGTH:
>             text += decode_letter(colors)
>             colors = []
>
>
> run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
>          gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
>          simulate=True, text=["HI", "BIG CALM SMILE OLD", "HELLO"])
> ```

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

13. Save a copy as `length_listener.py` and write two new functions in it:
    `encode_length(n_chars)` returns the number of characters as five colors,
    and `decode_length(colors)` turns five colors back into the number.

> [!HINT]
> `format(n, "05b")` writes a number as a binary number with five places,
> for instance `"00010"` for the decimal number 2, and `int("00010", 2)`
> reads it again. All that is missing in between is the translation of `"0"`
> and `"1"` into blue and white.

> [!SOLUTION]
> ```python static
> def encode_length(n_chars):
>     """The number of characters as five colours: 2 becomes blue blue blue white blue."""
>     digits = format(n_chars, "05b")
>     return ["white" if digit == "1" else "blue" for digit in digits]
>
>
> def decode_length(colors):
>     """Five colours back into the number of characters."""
>     digits = "".join("1" if color == "white" else "0" for color in colors)
>     return int(digits, 2)
> ```

14. Change `send_message` so that the length comes after the start color and
    the text after it. The end color is dropped.

> [!SOLUTION]
> ```python static
> def send_message(text):
>     """Start colour, the length, the letters."""
>     send_symbol(START)
>     time.sleep(1 / SYMBOL_RATE)
>     for color in encode_length(len(text)):
>         send_symbol(color)
>         time.sleep(1 / SYMBOL_RATE)
>     send_text(text)
> ```

15. Change `receive_message`: the receiver waits as before and reads in the
    same rhythm, but the first five colors make no letter but the length, and
    it stops as soon as it has that many letters.

> [!HINT]
> A variable `n_chars` that starts as `None` tells whether the length has
> been read yet. The reading loop runs as long as `n_chars` is still `None`
> or the text has fewer characters.

> [!SOLUTION]
> ```python static
> def receive_message():
>     """Waits for the start colour, reads the length and then that many letters."""
>     text = ""
>     colors = []
>     n_chars = None
>
>     while receive_symbol() != START:
>         time.sleep(0.02)
>
>     next_read = time.time() + 1.5 / SYMBOL_RATE
>     while n_chars is None or len(text) < n_chars:
>         time.sleep(max(0, next_read - time.time()))
>         next_read += 1 / SYMBOL_RATE
>         colors.append(receive_symbol())
>         if len(colors) == LENGTH:
>             if n_chars is None:
>                 n_chars = decode_length(colors)
>             else:
>                 text += decode_letter(colors)
>             colors = []
>     return text
> ```

16. Test the new file as in tasks 9 to 11 and compare the two versions by
    their price in colors.

> [!SOLUTION]
> The end marker costs one color per message, the length field five. In
> return, the length field needs no color of its own for the end, so red
> becomes free, for instance for a larger alphabet.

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
