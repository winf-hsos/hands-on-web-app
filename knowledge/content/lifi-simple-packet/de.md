---
type: exercise
code: 4157
title: Ein einfaches Paket
summary: >-
  Eine fertige `packet.py`, die eine Datei mit einem Bit je Farbe sicher, aber
  langsam über das Licht bringt: Grün ist die Startmarke, Blau eine 0, Weiß
  eine 1. Ihr testet sie erst in der Simulation, macht sie mit zwei Bits je
  Farbe und einer höheren Rate schneller und setzt eure eigene Startmarke ein.
objectives:
  intro: "In dieser Übung baut ihr eine funktionierende Lösung für Challenge 4 aus und könnt danach:"
  goals:
    - "eine Datei mit Startmarke, 16-Bit-Längenfeld und Nutzdaten über die Lichtstrecke senden und unverändert empfangen"
    - "erklären, wie `send_bits` und `receive_bits` Bits in Farben übersetzen und warum der Rest des Programms davon nichts merkt"
    - "mit zwei Bits je Farbe und einer höheren Rate die Übertragung beschleunigen und an einer eigenen Datei prüfen, ab wann sie Fehler macht"
    - "die Startmarke durch die Präambel aus Challenge 3 ersetzen"
level: 1
duration: 60
topics: [transferring-information, representing-information]
modules: [dup]
project: lifi
relations:
  see_also: [lifi-challenge-4, lifi-challenge-4-slides, sampling-and-synchronization]
status: published
updated: 2026-12-21
---

In [[lifi-challenge-4|Challenge 4]] bringt ihr ganze Dateien über das Licht.
Damit ihr nicht vor einer leeren Vorlage sitzt, bekommt ihr hier eine
`packet.py`, die schon funktioniert: Sie sendet ein Bit je Farbe, und eine
Datei kommt Byte für Byte unverändert an, nur langsam. Ihr testet sie zuerst
in der Simulation und baut sie danach Schritt für Schritt aus, bis sie Text
und Bild in wenigen Minuten schafft. Zu den Aufgaben gibt es Tipps und
Lösungen zum Aufklappen.

## Die Absprache

Das Paket braucht drei Farben, dazu `off` für die Pause vor jeder Datei:

| Farbe | Bedeutung |
|---|---|
| `green` | Hier beginnt eine Datei. |
| `blue` | eine 0 |
| `white` | eine 1 |

Der Rahmen ist der aus Challenge 4: zuerst die Startmarke, dann die Länge der
Datei als 16 Bit, dann ihre Bytes mit je acht Bit. Eine Datei mit den beiden
Zeichen `HE` geht damit als 33 Farben über die Strecke:

| Start | Länge 2 | H | E |
|---|---|---|---|
| `green` | `0000 0000 0000 0010` | `0100 1000` | `0100 0101` |

Jede 0 ist Blau, jede 1 Weiß. Weil Grün in keiner Zahl vorkommt, verwechselt
der Empfänger die Startmarke nie mit Daten, und weil er die Länge kennt,
braucht er keine Endmarke.

## Die Datei

Die Datei ist die Vorlage `packet.py` aus Challenge 4 mit allen Lücken
gefüllt. Zwei Hilfsfunktionen sind dazugekommen: `send_colors` zeigt eine
Liste von Farben nach festen Zeitpunkten, und `receive_colors` liest so viele
Farben, wie verlangt, jede zu ihrem Zeitpunkt `timing["next_read"]`. Darauf
bauen `send_bits` und `receive_bits` auf, und die beiden kennen nur
`BITS_PER_SYMBOL` und `BITS_TO_COLOR`. Wer dort etwas ändert, ändert damit die
ganze Übertragung, ohne eine andere Funktion anzufassen.

`calibrate` und `receive_symbol` sind die aus der Übung
[[lifi-simple-protocol]]. Habt ihr eigene, die mit eurem Sensor besser
funktionieren, setzt ihr sie ein.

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

Die Länge und die Bytes gehen in zwei getrennten Aufrufen von `send_bits`
über die Strecke, und der Empfänger liest sie ebenso getrennt. Das hat einen
Grund: Passen 16 Bit nicht in ganze Farben, etwa bei drei Bit je Farbe, füllt
`send_bits` die letzte Farbe der Länge mit Nullen auf, und der Empfänger wirft
diese Bits wieder weg, bevor die Bytes beginnen.

## In der Simulation

1. Speichert die Datei als `simple_packet.py` in `my-code/challenge-4/`, wo
   `/update-semester` auch die Vorlage `packet.py` abgelegt hat. So bleibt `packet.py` frei für eure
   eigene Lösung.
2. Legt daneben eine Textdatei `notes.txt` an, in der nur `HELLO CLASS` steht,
   und startet `python simple_packet.py` (auf dem Mac `python3`). Die letzte
   Zeile schickt mit `simulate=True` und `files="notes.txt"` eure eigene Datei
   durch simulierte Geräte; solche Läufe zählen nie.

> [!EXPECTED]
> Nach der Kalibrierung und einer kurzen Pause erscheinen `start found` und
> `length: 11 bytes`. Nach etwa einer Minute stehen beide Fingerabdrücke da,
> mit `same` dahinter, und darunter `HELLO CLASS`. Die Zeile am Ende meldet
> `105 colours in 52.5 s`: eine Farbe Startmarke, 16 für die Länge und 88 für
> die elf Bytes.

3. Rechnet aus, wie lange der Text vom Kursserver mit rund 300 Byte und das
   Bild mit 151 Byte bei dieser Datei brauchen würden.

> [!SOLUTION]
> Der Text hat 2.400 Bit, mit Startmarke und Länge also 2.417 Farben, und
> bei zwei Farben pro Sekunde sind das gut 20 Minuten. Das Bild hat 1.208 Bit,
> zusammen 1.225 Farben und gut 10 Minuten. Das funktioniert, ist aber für
> eine Abnahme zu langsam; die nächsten Aufgaben machen es schneller.

## Zwei Bits je Farbe

4. Stellt das Paket auf zwei Bits je Farbe um. Dafür braucht ihr vier Farben
   für die Daten und weiter Grün für den Start. Nehmt dazu zwei Farben aus
   eurem Alphabet aus Challenge 1, die euer Sensor sicher von Blau, Weiß und
   Grün unterscheidet. Ändert nur `COLORS`, `BITS_PER_SYMBOL` und
   `BITS_TO_COLOR`.

> [!HINT]
> Bei zwei Bits je Farbe hat `BITS_TO_COLOR` vier Schlüssel, `"00"`, `"01"`,
> `"10"` und `"11"`, und jede der vier Datenfarben steht genau einmal darin.

> [!HINT]
> `send_bits` und `receive_bits` bleiben, wie sie sind: Sie schneiden die
> Bits schon in Stücke von `BITS_PER_SYMBOL` Bit und schlagen jedes Stück in
> der Tabelle nach.

> [!SOLUTION]
> Etwa mit Rot und Magenta als neuen Farben:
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

5. Testet wieder mit `notes.txt` in der Simulation und danach mit dem Bild,
   ebenfalls in der Simulation. Erhöht dafür `SYMBOL_RATE` auf 5 und ersetzt
   in der letzten Zeile `files="notes.txt"` durch `files="image"`.

> [!EXPECTED]
> `HELLO CLASS` braucht jetzt nur noch 53 Farben statt 105. Das Bild kommt nach gut
> zwei Minuten an, mit `length: 151 bytes`, gleichen Fingerabdrücken und
> der Meldung `a PNG picture`.

## Auf die Geräte

6. Steckt beide Geräte an einen Laptop, lasst `simulate=True` weg und
   schickt wieder `notes.txt`. Beginnt mit der Rate, die in Challenge 3
   sicher lief.
7. Erhöht `SYMBOL_RATE` in kleinen Schritten und schickt jedes Mal
   `notes.txt`. Notiert, ab welcher Rate der Fingerabdruck nicht mehr stimmt
   und wie die Datei in `received` dann aussieht.

> [!HINT]
> Das Fehlerbild verrät die Ursache. Ist die Datei viel zu lang oder zu kurz,
> oder wartet der Empfänger vergeblich, wurde die Länge falsch gelesen. Hat
> sie die richtige Länge, aber falsche Zeichen, verwechselt der Empfänger
> Farben oder liest an ihrer Kante.

> [!HINT]
> Der Sensor misst jeweils so lange, wie `INTEGRATION_TIME` sagt. Reicht die
> Messung über das Ende einer Farbe hinaus, mischt er zwei Farben, egal wie
> genau der Zeitpunkt stimmt, und das passiert schon, bevor die Messung so
> lang ist wie eine ganze Farbe. Mit zwei Geräten an einem Laptop kam bei
> Rate 5, also 200 ms je Farbe, mit den vorgegebenen 154 ms schon die Länge
> falsch an, mit `INTEGRATION_TIME = 24` und `GAIN = 60` dagegen eine Datei
> von 300 Byte unverändert. Wer die Rate erhöht, setzt also die
> Integrationszeit herunter, gleicht das schwächere Signal mit der
> Verstärkung aus und kalibriert neu; welche Werte erlaubt sind, steht in
> [[lifi-hardware-reference]].

## Eure eigene Startmarke

8. Ersetzt `START` durch eure Präambel aus Challenge 3, als Liste von
   Farbnamen. Achtet darauf, dass ihre erste Farbe in keiner Datenfarbe
   vorkommt, und testet wieder mit `notes.txt`.

> [!HINT]
> `receive_file` kann das schon: Es wartet auf die erste Farbe der Startmarke,
> liest dann den Rest im Takt und vergleicht ihn mit `START[1:]`. Stimmt er
> nicht, beginnt es von vorn.

> [!SOLUTION]
> Etwa so, wenn eure Präambel Grün, Blau, Grün war:
>
> ```python static
> START = ["green", "blue", "green"]
> ```
>
> Sonst ändert sich nichts. Die Startmarke kostet zwei Farben mehr je Datei,
> dafür wird ein einzelnes falsch gemessenes Grün nicht mehr zum Anfang einer
> Datei.

## Die Abnahme

9. Nehmt in der letzten Zeile `simulate=True` und `files=` heraus. Dann holt
   `run_test` Text und Bild vom Kursserver, mit der geheimen Pause davor, so
   wie bei der Abnahme.

> [!EXPECTED]
> Beide Dateien kommen mit gleichem Fingerabdruck an. Der Text erscheint im
> Terminal und das Bild als farbige Blöcke, und auf der Challenge-Tafel steht
> bei eurem Team, welche Dateien angekommen sind.

10. Die Kür: Schickt mit `files="sound"` die Glocke, 2.044 Byte. Rechnet
    vorher aus, wie lange das bei eurer Rate dauert.

## Zum Nachdenken

- Was macht euer Empfänger, wenn jemand mitten in der Datei die Hand in den
  Strahl hält? Wann merkt er es, und was steht dann in `received`?
- `receive_bits` macht aus einer unbekannten Farbe still lauter Nullen. Wäre
  es besser, laut abzubrechen? Was spricht dafür, was dagegen?
- Wie viele Farben braucht der Text bei einem, zwei und drei Bit je Farbe,
  und wie viel davon ist Rahmen?
- Bei drei Bit je Farbe füllt `send_bits` die Länge mit zwei Nullen auf. Was
  würde schiefgehen, wenn `send_file` Länge und Bytes in einem einzigen
  Aufruf von `send_bits` senden würde, der Empfänger sie aber getrennt liest?
