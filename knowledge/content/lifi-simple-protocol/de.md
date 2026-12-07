---
type: exercise
code: 6305
title: "Ein einfaches Protokoll: Start, Daten, Ende"
summary: >-
  Gemeinsam die Vorlage von Challenge 3 Schritt für Schritt zu einem ersten
  Protokoll ausbauen, das funktioniert: Grün markiert den Anfang einer
  Nachricht, Rot ihr Ende, und dazwischen tragen Blau und Weiß die Buchstaben
  als Binärzahlen. Zum Schluss als Zugabe dieselbe Nachricht mit einem
  Längenfeld statt der Endmarke.
objectives:
  intro: "In dieser Übung baut ihr ein erstes vollständiges Protokoll in die Vorlage `listener.py` ein und könnt danach:"
  goals:
    - "eine Nachricht mit einer Startfarbe und einer Endfarbe rahmen und begründen, warum keine der beiden in den Daten vorkommen darf"
    - "einen Empfänger schreiben, der zuerst auf den Anfang wartet und danach im Takt des Senders liest, bis das Ende kommt"
    - "erklären, warum der Empfänger nach dem Startzeichen anderthalb Farben wartet, bevor er zum ersten Mal liest"
    - "das Protokoll erst in der Simulation und dann auf den Geräten testen"
    - "Endmarke und Längenfeld nach ihrem Preis in Farben vergleichen"
level: 1
duration: 60
topics: [transferring-information, solving-problems]
modules: [dup]
project: lifi
relations:
  see_also: [protocols, lifi-challenge-3, sampling-and-synchronization]
status: draft
updated: 2026-12-07
---

In [[lifi-challenge-3|Challenge 3]] findet euer Empfänger Anfang und Ende
einer Nachricht allein am Licht. Bevor ihr euer eigenes Protokoll entwerft,
baut ihr hier gemeinsam das einfachste, das funktioniert, mit möglichst
wenigen Änderungen an der Vorlage `listener.py`. Nach jedem Schritt läuft die
Datei, und ihr seht in der Simulation, was sie schon kann.

## Die Absprache

Das Protokoll braucht vier Farben, und jede hat genau eine Aufgabe:

| Farbe | Bedeutung |
|---|---|
| `green` | Hier beginnt eine Nachricht. |
| `blue` | eine 0 in einem Buchstaben |
| `white` | eine 1 in einem Buchstaben |
| `red` | Hier endet die Nachricht. |

Jeder Buchstabe besteht wie in der Vorlage aus fünf Farben, also aus einer
fünfstelligen Binärzahl: A ist die Binärzahl 00001 und wird zu Blau, Blau,
Blau, Blau, Weiß. Die Nachricht `HI` geht damit als zwölf Farben über die
Strecke:

| Start | H | I | Ende |
|---|---|---|---|
| `green` | `blue white blue blue blue` | `blue white blue blue white` | `red` |

Weil Grün und Rot in keinem Buchstaben vorkommen, verwechselt der Empfänger
sie nie mit Daten. Er darf deshalb nach jeder einzelnen Farbe prüfen, ob die
Nachricht zu Ende ist, und muss nicht wissen, wie lang sie ist.

## Schritt 1: Eine neue Datei aus der Vorlage

Kopiert die Vorlage `listener.py` aus [[lifi-challenge-3|Challenge 3]] in
euren Projektordner und nennt die Kopie `simple_listener.py`. So bleibt
`listener.py` frei für euer eigenes Protokoll.

## Schritt 2: Das Alphabet und die beiden Marken

Ersetzt `COLORS` durch die fünf Farben des Protokolls und schreibt die
beiden Marken als eigene Namen darunter, damit der Code später `START` und
`END` sagt statt `"green"` und `"red"`. `off` steht weiter im Alphabet,
obwohl keine Nachricht es sendet: In der Pause vor jeder Nachricht ist die
LED aus, und der Empfänger muss diese Pause als `off` erkennen, statt sie für
eine der vier anderen Farben zu halten.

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

Habt ihr in Challenge 1 eigene Farbwerte gefunden, die euer Sensor besser
unterscheidet, nehmt sie, aber behaltet die Namen.

## Schritt 3: Blau statt Aus im Codebuch

Das `CODEBOOK` der Vorlage schreibt jeden Buchstaben schon als Binärzahl aus
`off` und `white`. Ersetzt darin jedes `"off"` durch `"blue"`, am
einfachsten mit Suchen und Ersetzen, aber nur innerhalb des `CODEBOOK`.
`LENGTH` bleibt 5.

```python static
CODEBOOK = {
    " ": ["blue",  "blue",  "blue",  "blue",  "blue"],
    "A": ["blue",  "blue",  "blue",  "blue",  "white"],
    "B": ["blue",  "blue",  "blue",  "white", "blue"],
    # ... and so on until Z
}
LENGTH = 5
```

Mit Blau leuchtet die LED während der ganzen Nachricht, auch beim
Leerzeichen, das vorher fünfmal Aus war, und Aus bleibt der Pause
vorbehalten: Sieht der Empfänger Aus, läuft gerade keine Nachricht.

## Schritt 4: Die Bausteine aus Challenge 2

Die Vorlage erwartet an fünf Stellen eure Funktionen aus Challenge 2:
`calibrate`, `receive_symbol`, `encode_letter`, `send_text` und
`decode_letter`. Wer sie hat, kopiert sie hinein. Wer noch keine
verlässlichen hat, nimmt diese hier, die mit jedem Alphabet funktionieren:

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

`receive_symbol` vergleicht die Messung mit jeder Farbe aus der Kalibrierung
und nimmt die nächstgelegene, und `send_text` rechnet für jede Farbe aus,
wann sie beginnt, statt kurze Pausen aneinanderzureihen, deren kleine Fehler
sich aufaddieren würden.

## Schritt 5: Der Sender rahmt die Nachricht

In `send_message` steht der Aufruf von `send_text` schon da. Davor kommt die
Startfarbe und danach die Endfarbe, jede so lange wie eine Farbe der Daten:

```python static
def send_message(text):
    """Start colour, the letters, end colour."""
    send_symbol(START)
    time.sleep(1 / SYMBOL_RATE)
    send_text(text)
    send_symbol(END)
    time.sleep(1 / SYMBOL_RATE)
```

Das zweite `time.sleep` ist nötig, weil `run_test` die LED ausschaltet,
sobald `send_message` zurückkehrt; ohne die Pause wäre Rot nur einen
Augenblick zu sehen.

## Schritt 6: Der Empfänger wartet auf den Anfang

`receive_message` läuft schon, bevor der Sender beginnt. Sein erster Teil ist
eine Schleife, die immer wieder misst, bis Grün erscheint. Sie misst dabei
viel öfter als einmal je Farbe, damit sie den Anfang möglichst früh bemerkt.
Für den ersten Test meldet sie nur, dass sie ihn gefunden hat, und gibt einen
leeren Text zurück:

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

Testet das ohne Gerät in der Simulation, mit einer einzigen Nachricht. Dafür
bekommt die letzte Zeile zwei Angaben dazu:

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text="HI")
```

Startet die Datei mit `python simple_listener.py` (auf dem Mac `python3`).
Erscheint nach der Kalibrierung und einer kurzen Pause `start found`, hat der
Empfänger den Anfang erkannt. Dass danach `HI` gesendet und nichts empfangen
wurde, ist richtig, denn gelesen wird erst im nächsten Schritt.

## Schritt 7: Der Empfänger liest bis zum Ende

Jetzt ersetzt ihr das `return text` am Ende durch den zweiten Teil: Der
Empfänger liest im Takt des Senders eine Farbe nach der anderen, hört bei Rot
auf und macht aus je fünf Farben einen Buchstaben.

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

Warum anderthalb Farben? Der Sensor misst über eine kurze Zeit und meldet
erst danach, sodass der Empfänger jede Farbe um dieselbe kleine Verspätung
sieht, auch Grün. Rechnet er vom Bemerken des Grüns eine ganze Farbe weiter,
steht er deshalb, mit derselben Verspätung, am Anfang der ersten Datenfarbe,
und eine halbe Farbe mehr bringt ihn in ihre Mitte, die beste Stelle zum
Messen ([[sampling-and-synchronization]]). Von dort geht es in Schritten von
einer Farbe weiter, und wie beim Senden zählt `next_read` die Zeit vom Start
an, damit sich nichts aufaddiert.

Testet zuerst wieder mit `text="HI"`, dann mit drei unterschiedlich langen
Nachrichten hintereinander:

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True,
         simulate=True, text=["HI", "BIG CALM SMILE OLD", "HELLO"])
```

Kommen alle drei ohne Fehler an, trägt das Protokoll im Prinzip.

## Schritt 8: Auf die Geräte

Steckt beide Geräte an einen Laptop und lasst `simulate=True` weg, behaltet
aber `text=`. Kommt euer eigener Text an, lasst auch `text=` weg: Dann holt
`run_test` drei Nachrichten vom Kursserver, mit der geheimen Pause davor, so
wie im echten Test.

Erst wenn ein Lauf fehlerfrei durchkommt, erhöht ihr `SYMBOL_RATE`, zuerst
auf 3, dann auf 4, und ändert dabei sonst nichts. Ab welcher Rate kommen die
ersten Fehler, und sind es einzelne falsche Buchstaben oder verrutscht ab
einer Stelle alles?

## Die ganze Datei

Wer unterwegs den Anschluss verloren hat, findet hier `simple_listener.py`
mit allen Schritten bis Schritt 7, so wie sie in der Simulation fehlerfrei
läuft. Für die Geräte nehmt ihr in der letzten Zeile `simulate=True` und
später `text=` heraus.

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

## Zugabe: Ein Längenfeld statt der Endmarke

Statt das Ende zu markieren, kann der Sender auch vorher sagen, wie viele
Buchstaben kommen. Dieses **Längenfeld** steht direkt nach dem Start und ist
genauso aufgebaut wie ein Buchstabe, fünf Farben als Binärzahl, Blau für 0
und Weiß für 1. Die Nachricht `HI` hat zwei Zeichen, und die Dezimalzahl 2 ist
die Binärzahl 00010. Fünf Stellen reichen bis zur Dezimalzahl 31, und die
längste Nachricht vom Server hat 29 Zeichen.

| Start | Länge 2 | H | I |
|---|---|---|---|
| `green` | `blue blue blue white blue` | `blue white blue blue blue` | `blue white blue blue white` |

Speichert dafür eine Kopie als `length_listener.py`. Zwei neue Funktionen
übersetzen die Länge in Farben und zurück; `format(n, "05b")` schreibt eine
Zahl als fünfstellige Binärzahl, und `int(digits, 2)` liest sie wieder:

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

Der Sender schickt die Länge nach dem Start und braucht kein Rot mehr:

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

Der Empfänger wartet wie bisher und liest im selben Takt. Neu ist nur, dass
die ersten fünf Farben keinen Buchstaben ergeben, sondern die Länge, und dass
er aufhört, sobald er so viele Buchstaben hat:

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

Testet es wie in Schritt 7, erst in der Simulation, dann auf den Geräten, und
vergleicht beide Fassungen: Die Endmarke kostet je Nachricht eine Farbe, das
Längenfeld fünf. Dafür braucht das Längenfeld keine eigene Farbe für das Ende,
sodass Rot frei wird, etwa für ein größeres Alphabet.

## Zum Nachdenken

- Was macht euer Empfänger, wenn jemand während einer Nachricht die Hand in
  den Strahl hält und Rot nie ankommt? Was geschieht in derselben Lage mit
  dem Längenfeld, und was, wenn dort eine einzige Farbe der Länge falsch
  gemessen wird?
- Ein einzelnes Grün genügt hier als Anfang. Wann wäre es zu wenig, und was
  würde eine längere Präambel kosten?
- Die Nachricht `HI` braucht mit Endmarke zwölf Farben, davon zwei für den
  Rahmen. Wie groß ist der Anteil des Rahmens bei `BIG CALM SMILE OLD`, und
  wie groß mit Längenfeld?
- Was müsste ein anderes Team von diesem Protokoll wissen, um einen Empfänger
  dafür zu bauen? Prüft es an der Vorlage `protocol-template.md` aus
  Challenge 3.
