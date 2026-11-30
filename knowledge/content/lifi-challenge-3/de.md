---
type: challenge
code: 9258
title: "Challenge 3: Der Lauscher"
summary: >-
  Der Empfänger lauscht, bis eine Nachricht beginnt, und findet Anfang und Ende einer Nachricht unbekannter Länge allein am Licht, nach einem Protokoll, das auch ein anderes Team versteht.
objectives:
  intro: "Mit dieser Challenge entwirfst du ein Protokoll und kannst danach:"
  goals:
    - "eine Nachricht mit einer Präambel und einer Endmarke oder einem Längenfeld rahmen"
    - "einen Empfänger bauen, der in einem Strom von Farben den Anfang einer Nachricht erkennt und ihr Ende findet"
    - "die Erkennung von Anfang und Ende ohne Gerät testen, an selbst geschriebenen Listen von Farben und in der Simulation"
    - "ein Protokoll so aufschreiben, dass ein anderes Team danach einen Empfänger bauen kann"
level: 1
topics: [transferring-information, solving-problems]
modules: [dup]
project: lifi
status: published
updated: 2026-11-30
---

Stellt euch ein Radio vor, das den ganzen Tag läuft. Meistens rauscht es nur,
und dann spricht jemand: Ihr merkt sofort, dass etwas begonnen hat, folgt den
Worten und wisst, wann der Satz zu Ende ist. Genau das muss euer Empfänger
jetzt lernen. In Challenge 2 hat ihm `run_test` gesagt, wann es losgeht und
wie viele Zeichen kommen, und jetzt sagt ihm niemand mehr etwas, sodass das
Licht allein ausdrücken muss, wo eine Nachricht beginnt und wo sie endet.

**Ziel:** Drei Nachrichten hintereinander fehlerfrei und so schnell wie
möglich übertragen, wobei euer Empfänger Anfang und Ende jeder Nachricht
selbst findet. Eine Nachricht besteht aus einem bis fünf echten Wörtern in
Großbuchstaben mit Leerzeichen dazwischen, etwa `BIG CALM SMILE OLD` oder nur
`HELLO`, bei jedem Lauf neu vom Kursserver.

**Neu ist,** dass niemand mehr sagt, wann und wie lang. Der Empfänger läuft
schon, bevor der Sender anfängt, und der Sender beginnt nach einer Pause, die
nur er kennt. Wie lang die Nachricht ist, erfährt der Empfänger auch nicht,
also muss er ihr Ende ebenfalls am Licht erkennen. Wie ihr Anfang und Ende
markiert, entscheidet ihr selbst, und genau darin liegt die eigentliche Arbeit
dieser Challenge. Was ihr dafür braucht, also Präambel, Endmarke, Längenfeld
und einen Empfänger mit Gedächtnis, erklärt die Lektion [[protocols]].

**Drei Aufgaben:** Zuerst bringt ihr euren Empfänger dazu, den Anfang einer
Nachricht zu finden, dann ihr Ende, sodass drei Nachrichten hintereinander
ankommen, und zuletzt geht ihr damit auf die Geräte und erhöht das Tempo.
Danach beschreibt ihr euer Protokoll für ein anderes Team, dessen Empfänger
eure Nachrichten lesen soll. Zu jeder Aufgabe gibt es Tipps zum Aufklappen;
eine Musterlösung gibt es frühestens nach dem Wettbewerb.

## Eine Datei für alles

Ihr arbeitet wieder in genau einer Datei, `listener.py`. Sie ist euer
`word.py` aus Challenge 2, eine Ebene höher, und das meiste davon übernehmt
ihr unverändert.

| Teil | Was hineinkommt |
|---|---|
| `COLORS`, `GAIN`, `INTEGRATION_TIME`, `SYMBOL_RATE` | euer Alphabet, die Einstellungen des Sensors und eure Rate aus `word.py` |
| `CODEBOOK`, `LENGTH` | euer Codebuch aus `word.py` |
| `calibrate`, `send_symbol`, `receive_symbol`, `encode_letter`, `send_text`, `decode_letter` | eure Funktionen aus Challenge 2 |
| `send_message(text)` | neu: markiert den Anfang, sendet die Zeichen mit eurem `send_text` und markiert das Ende; der Aufruf von `send_text` steht schon da, die beiden Marken schreibt ihr |
| `receive_message()` | neu: bekommt keine Länge, wartet, bis eine Nachricht beginnt, liest sie bis zu ihrem Ende und gibt den Text zurück |
| `run_test(...)` | die letzte Zeile; sie startet den Test, und ihr ändert sie nicht |

Auf der Seite des Senders bleibt euer `send_text` genau, wie es war, und wird
nur eingerahmt: etwas vor dem ersten Zeichen, etwas nach dem letzten. Auf der
Seite des Empfängers fällt `receive_text` weg, weil es wissen muss, wie viele
Zeichen kommen, und genau das erfährt der Empfänger nicht mehr. Seine Schleife
wandert in `receive_message`, das nach jedem Zeichen prüfen muss, ob die
Nachricht zu Ende ist.

Erst `listen=True` in der letzten Zeile macht aus `run_test` den Test für
Challenge 3. Das kann das Kursmodul ab Version 0.10.0 ([[lifi-hardware]]),
und ältere Fassungen holt ihr mit demselben `pip install` wie bei der
Installation neu. So sieht die Vorlage aus; alles, was dort mit einem `TODO`
aus `word.py` stammt, ersetzt ihr durch eure Fassung, und in `send_message`
und `receive_message` fehlt euer neuer Code:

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

## Den Test starten

```text
python listener.py
```

Auf dem Mac heißt der Befehl `python3`. Wie in Challenge 2 läuft dieselbe
Datei mit beiden Geräten an einem Laptop oder mit je einem Gerät an zwei
Laptops; zu Beginn fragt das Kursmodul, welches Gerät sendet, und beide
Laptops brauchen WLAN.

Ein Lauf hat vier Teile. Zuerst kommt wie bisher die Kalibrierung, bei der
`run_test` jede Farbe aus `COLORS` einmal zeigt und euer `calibrate` aufruft.
Danach kommen drei Nachrichten. Für jede startet auf dem empfangenden Gerät
`receive_message`, und das sendende Gerät ruft `send_message` nach seiner
geheimen Pause auf: vor der ersten Nachricht zwischen 3 und 15 Sekunden, vor
jeder weiteren zwischen 2 und 6 Sekunden. Während der Pause ist die LED aus,
und der Empfänger sieht, wie „aus“ auf eurem Sensor aussieht, dazu das Licht
des Raums. Sobald `send_message` zurückkehrt, geht die LED aus.

Hat der Empfänger 15 Sekunden nach dem Ende des Senders noch nicht
zurückgegeben, bricht der Lauf an dieser Stelle ab. So endet ein Lauf, dessen
Empfänger das Ende nicht erkennt, denn er würde sonst ewig warten; der Lauf
wird gespeichert, kann aber nicht zählen.

Am Ende zeigen beide Seiten jede Nachricht, wie sie gesendet und wie sie
empfangen wurde, mit jedem falschen Zeichen in Rot, und das Tempo des Laufs.
Darunter steht, worauf die Fehler hindeuten: Fehlt der Anfang, hat der
Empfänger zu spät zu lesen begonnen; steht am Ende zu viel, hat er das Ende
verpasst; kam eine Nachricht gar nicht an, ist `receive_message` nie
zurückgekehrt. Der Lauf erscheint in eurem [[lifi-cockpit|Team-Cockpit]].

### Testen ohne Warten

Drei Angaben in der letzten Zeile machen das Testen schneller, und keiner
dieser Läufe zählt jemals:

- `messages=1` schickt nur eine Nachricht statt drei.
- `text="HELLO WORLD"` schickt euren eigenen Text statt der Wörter vom Server,
  mit beiden Geräten an einem Laptop; eine Liste wie
  `text=["HI", "HELLO WORLD"]` schickt mehrere Nachrichten nacheinander. Jedes
  Zeichen darin muss in eurem `CODEBOOK` stehen.
- `simulate=True` führt den ganzen Test ohne Gerät aus. Eine simulierte LED
  leuchtet in einen simulierten Sensor in eurem Programm, mit etwas Raumlicht
  und ein wenig Rauschen, sodass ihr eure Logik für Anfang und Ende in
  Sekunden statt in Minuten ausprobiert.

Die Simulation sagt euch, ob eure Idee im Prinzip trägt, aber nicht, wie sich
eure echten Geräte verhalten, denn das zeigt nur das Messen. Sobald eine
Nachricht in der Simulation ankommt, geht ihr zurück an die Geräte.

## Aufgabe 1: Den Anfang finden

Legt fest, womit eine Nachricht beginnt, und bringt euren Empfänger dazu, es
zu erkennen. `send_message` sendet vor dem Text ein vereinbartes Muster, eine
**Präambel**, und `receive_message` liest ständig mit, verwirft alles, was
nicht dazu passt, und beginnt erst nach der Präambel, Zeichen zu sammeln.
Fangt mit der Rate und dem Codebuch an, die in Challenge 2 funktioniert
haben, und mit einer einzigen Nachricht in der Simulation, also mit
`simulate=True, messages=1` in der letzten Zeile. Fürs Erste darf der
Empfänger nach so vielen Zeichen aufhören, wie euer Testtext hat; das Ende
ist Aufgabe 2.

**Datei:** `listener.py`, die Funktionen `send_message` und `receive_message`;
in der Vorlage:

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
> Eine Präambel besteht aus aktiven Farben und nicht aus Aus, denn eine ausgeschaltete LED sieht für den Sensor genauso aus wie der Raum, und der Raum ist während der Pause vor jeder Nachricht alles, was der Empfänger sieht.

> [!HINT]
> Ein einzelnes Symbol als Anfang taugt nicht, weil der Raum es immer wieder von selbst erzeugt. Ein ständiger Wechsel zwischen zwei aktiven Farben kommt im Raumlicht dagegen praktisch nie vor.

> [!HINT]
> Trennt die Frage „welche Farben sende ich?“ von der Frage „wie finde ich eine Nachricht in einem Strom von Farben?“. Sammelt `receive_message` die Farben mit `receive_symbol` und entscheidet eine eigene Funktion, ob die Farben bis hierher einen Anfang enthalten, dann testet ihr diese Funktion mit Listen von Farbnamen, die ihr von Hand schreibt, ohne Gerät und ohne zu warten.

> [!HINT]
> Solange er wartet, kennt der Empfänger den Takt des Senders nicht, und misst er nur einmal je Farbe, landet die Messung leicht genau auf einem Farbwechsel. Messt im Warten deshalb öfter als einmal je Farbe und richtet den Lesetakt am ersten Wechsel der Präambel aus; die Lektion [[sampling-and-synchronization]] erklärt, warum die Mitte einer Farbe die beste Stelle ist.

## Aufgabe 2: Das Ende finden

Jetzt kommt das Ende dazu: `send_message` markiert es nach dem letzten
Zeichen, und `receive_message` hört auf zu lesen, sobald es kommt, und gibt
den Text zurück. Dafür gibt es zwei Wege, eine **Endmarke** nach dem letzten
Zeichen oder ein **Längenfeld** nach der Präambel, das sagt, wie viele Zeichen
folgen. Hört erst auf, wenn drei Nachrichten hintereinander ankommen, in der
Simulation ohne `messages=1` und mit unterschiedlich langen eigenen Texten wie
`text=["HI", "BIG CALM SMILE OLD", "HELLO"]`.

**Datei:** `listener.py`, dieselben beiden Funktionen `send_message` und
`receive_message`.

> [!HINT]
> Eine Endmarke darf im Text nicht vorkommen. Steht in eurem Codebuch jede mögliche Gruppe schon für ein Zeichen, wie bei drei Farben und drei Stellen mit 27 Gruppen für 27 Zeichen, würde jede Endmarke aus diesen Farben als Text gelesen. Dann hilft eine Farbe, die nur das Ende markiert, oder ein größeres Codebuch mit freien Gruppen.

> [!HINT]
> Was passiert, wenn eure Präambel zufällig mitten in einer Nachricht auftaucht? Sucht der Empfänger nur, solange er wartet, und übergeht er das Muster, während er liest, stört es nicht; ihr müsst euch aber für eine Antwort entscheiden und sie aufschreiben.

> [!HINT]
> Dunkelheit taugt nicht als Ende: In der Vorlage ist das Leerzeichen fünfmal `off`, und ein Empfänger, der Aus für das Ende hält, schneidet die Nachricht beim ersten Leerzeichen ab. Auch die nächste Präambel taugt nicht, denn nach der letzten Nachricht kommt keine mehr.

> [!HINT]
> Kommt das Ende nie, etwa weil jemand eine Hand in den Strahl hält, hängt ein Empfänger ohne Abbruchregel fest. Legt fest, nach wie vielen Zeichen oder Sekunden ohne Ende er aufgibt und zurückgibt, was er hat, statt auf die 15 Sekunden von `run_test` zu warten.

## Aufgabe 3: Auf die Geräte und schneller

Läuft es in der Simulation, geht ihr an die Geräte: zuerst mit eurem eigenen
Text, dann mit den Nachrichten vom Server, bis ein Lauf mit drei Nachrichten
fehlerfrei ankommt. Erst danach erhöht ihr das Tempo, also `SYMBOL_RATE`, die
Zahl eurer Farben oder die Länge eurer Marken. Notiert dabei, wie lang eure
Marken sind und bei welchen Raten es noch funktioniert; diese Messreihe
braucht ihr wieder, wenn ein anderes Team euer Protokoll umsetzen soll.

| `SYMBOL_RATE` | Präambel (Farben) | Ende (Farben) | Ergebnis |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |

> [!HINT]
> Eine lange Präambel macht euren Empfänger sicherer und euren Lauf langsamer, denn die Uhr zählt die Marken mit. Wie viel der Rahmen kostet, rechnet die Lektion [[protocols]] vor: Er kostet je Nachricht dasselbe, und kurze Nachrichten zahlen am meisten dafür.

> [!HINT]
> Ändert immer nur eine Sache, also die Rate, das Alphabet oder eine Marke. Wer mehreres zugleich verstellt, weiß danach nicht, was den Fehler verursacht hat.

## Zwei Teams, ein Protokoll

Auf den ersten Schritt folgt ein zweiter, der Interop-Test: Euer Empfänger
liest die Nachrichten des Senders eines anderen Teams, und dessen Empfänger
liest eure. Dafür schreibt jedes Team sein Verfahren in die Vorlage
`protocol-template.md` und gibt sie dem anderen Team. Wann die Paare gebildet
werden, sagt Nicolas.

Die Vorlage fragt genau nach dem, was man beim Beschreiben des eigenen
Protokolls vergisst: in welcher Reihenfolge die Farben in `COLORS` stehen,
was geschieht, wenn die Präambel zufällig in der Nachricht vorkommt, welche
Zeichen überhaupt erlaubt sind und woran das Ende erkannt wird. Am
nützlichsten ist Abschnitt 8, das vollständige Beispiel, denn wer euren Text
nicht versteht, versteht meist das Beispiel. Die Probe ist dieselbe wie in
der Lektion [[protocols]]: Streicht in Gedanken alles, was ihr wisst, aber
nicht aufgeschrieben habt, und prüft, ob der Rest reicht.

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

**Den Empfänger für das andere Team bauen.** Kopiert eure `listener.py` in
eine neue Datei im selben Ordner, benannt nach dem anderen Team, etwa
`listener_team_07.py`. Darin übernehmt ihr aus dessen Spezifikation
`COLORS`, und zwar dieselben Farben in derselben Reihenfolge, weil die
Kalibrierung nach der Reihenfolge geht, dazu `SYMBOL_RATE`, `CODEBOOK` und
`LENGTH`, und schreibt `receive_message` mit allem, was das Verfahren des
anderen Teams braucht. Eure eigene `listener.py` bleibt, wie sie ist, denn
sie ist der Sender, den das andere Team liest.

**Vor dem Interop-Lauf testen.** In die neue Datei kommt auch ein
`send_message` nach der Spezifikation des anderen Teams. Dann läuft die Datei
für sich wie gewohnt, ohne `partner=`, also mit `simulate=True`, mit `text=`
oder mit beiden Geräten an einem Laptop. Liest euer Empfänger eure eigene
Fassung des fremden Senders, habt ihr die Spezifikation verstanden. Scheitert
der Interop-Lauf trotzdem, zeigt der Unterschied zwischen eurem
`send_message` und dem des anderen Teams, wo die Spezifikation unklar war.

**Den Interop-Test starten.** Er braucht zwei Laptops mit je einem Gerät, und
beide brauchen WLAN. Jede Seite trägt in die letzte Zeile den Namen des
jeweils anderen Teams ein, so wie er auf der
[Challenge-Tafel](https://lifi.hsos.uber.space/challenges) steht; das kann
das Kursmodul ab Version 0.11.0 ([[lifi-hardware]]):

```python static
run_test(send_message, receive_message, calibrate, symbols=COLORS, codebook=CODEBOOK,
         gain=GAIN, integration_time=INTEGRATION_TIME, listen=True, partner="team-07")
```

Das sendende Team startet seine eigene `listener.py` und antwortet `s`, das
empfangende Team startet die nachgebaute Datei und antwortet `r`. Der
Kursserver paart die beiden Laptops, und der Test läuft wie gewohnt mit
Kalibrierung, drei Nachrichten vom Server und geheimer Pause. Danach tauscht
ihr die Rollen, sodass das andere Team sendet und eures empfängt. `text=` und
`simulate=True` gehen mit `partner=` nicht, dafür ist der Test davor da.

Kommen alle drei Nachrichten eines Laufs ohne Fehler an, hakt die
Challenge-Tafel unter Challenge 3 von selbst „read another team“ beim
empfangenden und „was read“ beim sendenden Team ab. Die Interop-Läufe stehen
im Cockpit beider Teams und zählen weder für die Rangfolge noch für den Haken
von Challenge 3. Kommt eine Nachricht falsch an, kann der Fehler in der
Spezifikation ebenso stecken wie im Code: Vergleicht Abschnitt 8 mit dem, was
der Empfänger gelesen hat, und sprecht mit dem anderen Team.

Aufheben müsst ihr sonst nichts, es hilft aber: eure Messreihe aus Aufgabe 3
und eine Liste der Fehler, die euch unterwegs begegnet sind. Beides gehört
nur eurem Team, während die Spezifikation an ein anderes geht.

## Abnahme und Wertung

Wie bisher lasst ihr den Test am eigenen Platz laufen, und Nicolas zeigt
euren Lauf live am Beamer. Während euer Empfänger lauscht, kann er den Sender
sofort starten lassen, damit niemand die lange Pause abwartet. Bestanden habt
ihr, wenn alle drei Nachrichten eines Laufs ohne einen einzigen Fehler
ankommen, Anfang und Ende allein von eurem Empfänger gefunden, bei
beliebigem Tempo; Nicolas bestätigt dann die Abnahme.

Die geheime Pause zählt nicht. Die Uhr läuft, sobald der Sender beginnt, und
hält an, wenn `send_message` zurückkehrt, also gehören eure Marken für Anfang
und Ende zur Zeit. Auf der
[Challenge-Tafel](https://lifi.hsos.uber.space/challenges) stehen wie in
Challenge 2 die Zeichen pro Sekunde, also die Zeichen der drei Nachrichten
geteilt durch diese Zeit, und nach ihnen richtet sich die Rangfolge. Daneben
stehen die Bit pro Sekunde, gerechnet aus allen gesendeten Farben, die Marken
eingeschlossen:

> Bit pro Sekunde = gesendete Farben / gemessene Zeit · log2(Zahl der Farben)

Ein Beispiel: Ein Team mit vier Farben und drei Farben je Zeichen sendet drei
Nachrichten mit zusammen 40 Zeichen, also 120 Farben Text, und rahmt jede mit
einer Präambel aus sechs Farben und einer Endmarke aus drei. Das sind 27
Farben Rahmen und 147 Farben insgesamt. Braucht es dafür 30 Sekunden,
überträgt es 40 / 30 ≈ 1,3 Zeichen und 147 / 30 · log2 4 ≈ 9,8 Bit pro
Sekunde, und ohne Rahmen wäre es bei derselben Rate nach knapp 25 Sekunden
fertig gewesen. Die schnellsten Teams nach Zeichen pro Sekunde zeigen ihren
Lauf im Wettbewerb vor allen.

## Stolpersteine und mehr

**Typische Stolpersteine:** Der Empfänger hält das Licht des Raums für eine
Präambel und beginnt zu früh, oder er misst im Warten genau auf den
Farbwechseln und erkennt die Präambel nie. Ein Empfänger, der Dunkelheit für
das Ende hält, schneidet die Nachricht am ersten Leerzeichen ab, wenn das
Codebuch es als lauter Aus sendet. Der Empfänger erkennt das Ende nicht, und der Lauf
bricht nach 15 Sekunden ab. Erkennt er es erst lange nach dem letzten
Zeichen, etwa nach mehreren Sekunden Dunkelheit, wird der Lauf dadurch nicht
langsamer, weil die Uhr beim Sender stoppt, aber er kommt der Grenze von 15
Sekunden nahe. Und eine Variable außerhalb von `receive_message`, die den Stand
der vorigen Nachricht behält, mischt ihn in die nächste.

**Für Schnelle:** Macht die Marken so kurz, wie es eure Messungen erlauben,
und vergleicht Endmarke und Längenfeld nach ihrem Preis in Farben. Ein
Empfänger, der einen Fehler bemerkt und zurück ins Warten geht, statt
festzuhängen, rettet bei einer gestörten Nachricht wenigstens die folgenden.
