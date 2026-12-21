---
title: "Challenge 4: The packet"
summary: >-
  A text, a small picture and, as an extra, a short sound arrive unchanged byte by byte across your light link, framed by a start marker and a length field, and their fingerprint proves it.
objectives:
  intro: "With this challenge you transmit whole files and can then:"
  goals:
    - "turn bytes into bits and bits into colors, and back again on the other side"
    - "frame a file with a start marker and a length field, so that the receiver knows its end from the length"
    - "send at fixed moments and read in the middle of a symbol, instead of stringing pauses together"
    - "work out how long a file takes at your alphabet and your rate"
    - "show with a fingerprint (SHA-256) that a file arrived unchanged"
translation_of: de
based_on: 2026-12-21
---

The final is no longer about text but about bytes. Your codebook from
challenge 2 knew only capital letters and the space, while a file can hold any
of the 256 values of a [[byte]], and a single wrong bit turns a picture into a
heap of garbage. So you no longer send characters but bits, and leave it to
your colors how many of them fit into one symbol.

**Goal:** Three given files arrive unchanged. Required are a **text**, a short
message to the class of about 300 bytes, and a **picture** of 16 × 16 pixels
in four colors as a PNG, 151 bytes. The extra is a **sound**, a short
bell of about a quarter of a second as a WAV with 8 kHz, 8 bits and one
channel, 2,044 bytes. The files differ a little in every run, so a copy saved
from an earlier run does not help. How long the transmission takes does not
matter.

**What is new** comes in three parts. You turn bytes into bits and bits into
colors and back. Every file gets a fixed frame of your start marker and a
length field, so that the receiver knows when it ends. And because a file is
hundreds to thousands of symbols long, you send at fixed moments instead of
pausing after every symbol, because otherwise sender and receiver drift apart
on the way.

**Three tasks:** first you get bits across the link, then you frame a whole
file, and finally you move to the devices with a fixed clock and transmit the
text and the picture. Each task has hints to unfold.

## One file for everything

You work in exactly one file again, `packet.py`. It is your `listener.py`
from challenge 3, one level up: you keep alphabet, sensor and start marker,
and the codebook for letters goes away.

| Part | What goes in |
|---|---|
| `COLORS`, `GAIN`, `INTEGRATION_TIME`, `SYMBOL_RATE` | your alphabet, the sensor settings and your rate from `listener.py` |
| `calibrate`, `send_symbol`, `receive_symbol` | your functions from challenge 3 |
| `START` | your preamble from challenge 3 as a list of color names |
| `BITS_PER_SYMBOL`, `BITS_TO_COLOR` | new: how many bits one color carries and which color stands for which piece of bits, with the keys `"0"` and `"1"` or `"00"` to `"11"` |
| `timing` | prepared: `timing["next_read"]` keeps the moment at which the receiver reads the next color |
| `bytes_to_bits`, `bits_to_bytes`, `number_to_bits`, `bits_to_number` | given: they turn bytes and numbers into lists of zeros and ones and back; you do not change them |
| `send_bits(bits)` | new: sends a list of zeros and ones as colors |
| `receive_bits(count)` | new: reads as many bits as asked for and returns them as a list |
| `send_file(data)` | new: sends the start marker, the length field and the bytes of the file |
| `receive_file()` | new: waits for the start marker, reads the length and then exactly that many bytes, and returns them |
| `run_test(...)` | the last line; it runs the test and you do not change it |

You no longer need `CODEBOOK`, `LENGTH`, `encode_letter`, `decode_letter`,
`send_text`, `send_message` and `receive_message`. Two layers take their
place: at the bottom `send_bits` and `receive_bits`, which know only bits and
colors, and on top `send_file` and `receive_file`, which know only bits and
the frame. You get the template into your course folder with
`/update-semester`, like the earlier ones, and the same file runs with both
devices on one laptop or with one device on each of two laptops.

## The frame

Every file travels in the same frame, and it is the same for all teams except
for the start marker, which each team brings along from challenge 3:

| Start marker | Length | Payload |
|---|---|---|
| your preamble from challenge 3 | 16 bits: the number of bytes in the file | the bytes of the file, 8 bits each |

Nothing else belongs to it: no field for the file type, no checksum and no end
marker. The end follows from the length, because whoever knows that 151 bytes
are coming reads 1,208 bits and stops. `run_test` recognizes the file type by
itself from the content when it saves the file, and it checks with the file's
fingerprint whether it arrived intact, without sending a single bit over the
light for that.

16 bits hold any number from 0 to 65,535, far more than the 2,048 bytes of a
2 KiB file. How a length field works and why it can replace an end marker is
explained in the lesson [[protocols]].

## Fixed moments instead of pauses

So far your sender waited `time.sleep(1 / SYMBOL_RATE)` after every symbol.
That works for a word but no longer for a file, because every `sleep` lasts a
little longer than asked for and the small delays add up. Measured on a
Windows laptop, 1,200 symbols at 20 per second arrived 958 milliseconds late
with `sleep`, that is 19 symbols, while the same sender with fixed moments was
off by only 0.1 milliseconds.

For this the course module [[lifi-hardware]] has `wait_until(moment)`. It
waits until a point in time on the clock `time.perf_counter()` instead of
waiting for a duration. When sending, you count every moment from the start,
so that a delay never spills over into the next symbol:

```python static
start = time.perf_counter()
for i, name in enumerate(names):
    send_symbol(name)
    wait_until(start + (i + 1) / SYMBOL_RATE)
```

When receiving, the same applies from the moment you recognized the start
marker: you then set `timing["next_read"]` to the middle of the first color
after the marker, and `receive_bits` waits with `wait_until` until that
moment, reads one color and moves `timing["next_read"]` on by
`1 / SYMBOL_RATE`. That way you read every color in its middle, where it is
most stable. Why the middle matters and what happens when two clocks run at
different speeds is explained in the lesson [[sampling-and-synchronization]].

## Running the test

```text
python packet.py
```

On a Mac the command is `python3`. At the start the course module asks, as in
challenge 3, which device sends. The last line of `packet.py` reads:

```python static
run_test(send_file, receive_file, calibrate, symbols=COLORS, gain=GAIN,
         integration_time=INTEGRATION_TIME, packet=True)
```

A run begins with the calibration and then sends the text and the picture
from the course server. For each file your `receive_file` listens first on the
receiving side, and the sending side calls your `send_file` after a pause that
only it knows, as in challenge 3: 3 to 15 seconds before the first file, 2 to
6 after that. If `receive_file` has not finished 15 seconds after the sender
is done, the run ends there.

Whatever `receive_file` returns, `run_test` saves in the folder `received`
next to `packet.py` as `file-1.txt`, `file-2.png` and so on, so it recognizes
the type from the content, and it compares the fingerprint with that of the
file that was sent: directly with both devices on one laptop, through the
course server with two laptops. At the end you see the result of the
comparison and the duration of the transmission, and the run appears in your
[[lifi-cockpit|team cockpit]].

You send the sound with `files="sound"` in the same line, and all three files
with `files=["text", "image", "sound"]`; these runs count as well.

For practice there are two ways, and neither ever counts. With
`files="notes.txt"` or a list of paths you send files of your own up to 2,048
bytes, with the paths relative to the folder you start Python in; this works
only with both devices on one laptop. With a short text file you can read you
see fastest whether an error sits at the beginning, in the middle or at the
end. And with `simulate=True` the whole test runs without a device, with a
simulated LED in front of a simulated sensor: it shows whether your bits and
your frame work in principle, but not how your real devices behave.

## The fingerprint

A fingerprint, here by the method SHA-256, is a string of 64 hexadecimal
digits computed from all bytes of a file. Two identical files have the same
fingerprint, and a single flipped bit gives a completely different one. That
is why comparing the two fingerprints is enough, instead of laying the files
side by side byte by byte, and `run_test` does it for you. That the receiver
shows the picture at the end is the show; the proof is the fingerprint.

## Task 1: Bits across the link

Write `send_bits(bits)` and `receive_bits(count)` so that a list of zeros and
ones arrives unchanged on the other side. How many bits fit into one symbol
depends on your alphabet: with two colors each symbol carries one bit, with
four colors two, with eight colors three. So `send_bits` cuts the list into
pieces of that size and sends one color for each piece, and `receive_bits`
turns every color it reads back into its piece of bits.

**File:** `packet.py`

> [!HINT]
> Decide in `BITS_TO_COLOR` which color stands for which piece of bits, for example for `"00"`, `"01"`, `"10"` and `"11"` with four colors, just like in the codebook before. Sender and receiver need the same table. Six colors do not give a whole number of bits; then you use four of them for the data and keep the others for the start marker if you like.

> [!HINT]
> If the number of bits does not divide into pieces, for example 2,400 bits at three bits per symbol, the sender fills the last piece with zeros and the receiver drops the extra bits. After all, it knows how many it is supposed to read.

> [!HINT]
> Check your translation without light first: whatever `bytes_to_bits` makes of a text must, after your two tables and `bits_to_bytes`, be exactly the same text again. You test that in seconds with a few lines of Python, without a device.

## Task 2: Frame the file

Write `send_file(data)` and `receive_file()`. The sender sends the start
marker, then the length of the file as 16 bits and then its bytes, and the
receiver waits for the start marker, reads 16 bits, turns them into the length
with `bits_to_number` and then reads exactly that many bytes. For waiting for
the start marker you take over your logic from `receive_message` in
challenge 3.

**File:** `packet.py`

> [!HINT]
> In challenge 3 you had to fear that your start marker might turn up in the middle of a message. Not any more: once the receiver has found the start marker it stops searching and reads as many bits as the length says, and nothing in the data can confuse it any longer.

> [!HINT]
> The length field is the most sensitive spot of the frame. If the receiver reads one bit wrong there, it expects far too many bytes and waits in vain, or it stops too early. Print the length it read while testing, and you see at once whether the problem lies in the frame or in the data.

## Task 3: In step on the devices

Switch `send_bits` and `receive_bits` to fixed moments with `wait_until`, as
shown above, and transmit the text first, then the picture. Only when both
arrive do you take on the sound.

**File:** `packet.py`

> [!HINT]
> Work out beforehand how long a file takes. The text of 300 bytes is 2,400 bits, so 1,200 symbols with four colors, plus 8 symbols of length field and your start marker; at 10 symbols per second that is a little over two minutes. With the same values the picture of 151 bytes takes a little over a minute and the sound of 2,044 bytes almost a quarter of an hour.

> [!HINT]
> The sensor needs as long for each measurement as `INTEGRATION_TIME` says. If a measurement reaches past the end of a symbol, it averages over two colors, however precisely you hit the moment, and that happens before it is as long as a whole symbol: at 5 symbols per second, so 200 ms per symbol, 154 ms are no longer enough, while 24 ms with gain 60 are. Whoever raises the rate has to bring the integration time along and calibrate again afterwards.

> [!HINT]
> On two laptops the clocks never run quite alike. At a deviation of 50 parts per million, which laptops do show, sender and receiver shift by about 0.4 symbol over the roughly 8,200 symbols the sound needs with four colors. If you take on the extra with two laptops, measure first how far your clocks drift apart, for example with a long known pattern, and read so that the shift does not lead you out of the middle.

## The acceptance test

As before, you run the test at your own place and Nicolas shows your run live
on the projector. You **pass** when the text and the picture arrive unchanged
in one counted run, that is when both fingerprints match, however slowly. The
sound is the extra. The [challenge board](https://lifi.hsos.uber.space/challenges)
shows for each team which files arrived, and Nicolas sets the check mark.
Challenge 4 is accepted after challenge 3.

There is no competition this time and no league points. The duration is shown after every run so
that you see what your link manages, but it is not ranked, and a slow run that
arrives intact counts just as much as a fast one.

## Pitfalls and more

**Typical pitfalls:** code that silently expects text and fails on a byte that
is not a letter. A sender that sends the bits of a byte in a different order
than the receiver puts them together; using the given functions on both sides
avoids that. A receiver that sets `timing["next_read"]` too early or too late
after the start marker and therefore reads at the edge between two symbols.
And a setup that does not survive the trip to the test table.

**For the quick ones:** transmit the sound, on two laptops, with the drift
under control. The way back is allowed: turn one of the devices around and the
receiver can answer the sender, for example to ask for a broken piece again.
Or encrypt the payload, because light is public and any neighboring team can
put its sensor next to yours.
