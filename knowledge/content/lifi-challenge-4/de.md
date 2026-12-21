---
type: challenge
code: 3439
title: "Challenge 4: Das Paket"
summary: >-
  Ein Text, ein kleines Bild und als Kür ein kurzer Ton kommen Byte für Byte unverändert über eure Lichtstrecke an, gerahmt von Startmarke und Längenfeld, und ihr Fingerabdruck beweist es.
objectives:
  intro: "Mit dieser Challenge überträgst du ganze Dateien und kannst danach:"
  goals:
    - "Bytes in Bits und Bits in Farben übersetzen und auf der anderen Seite zurück"
    - "eine Datei mit Startmarke und Längenfeld rahmen, sodass der Empfänger ihr Ende aus der Länge kennt"
    - "nach festen Zeitpunkten senden und in der Mitte eines Symbols lesen, statt Pausen aneinanderzureihen"
    - "ausrechnen, wie lange eine Datei bei eurem Alphabet und eurer Rate unterwegs ist"
    - "an einem Fingerabdruck (SHA-256) zeigen, dass eine Datei unverändert angekommen ist"
level: 1
topics: [transferring-information, representing-information]
modules: [dup]
project: lifi
status: draft
updated: 2026-12-21
---

Im Finale geht es nicht mehr um Text, sondern um Bytes. Euer Codebuch aus
Challenge 2 kannte nur Großbuchstaben und das Leerzeichen, eine Datei dagegen
kann jeden der 256 Werte eines [[byte|Bytes]] enthalten, und ein einziges
falsches Bit macht aus einem Bild einen Haufen Datenmüll. Deshalb sendet ihr
jetzt keine Zeichen mehr, sondern Bits, und überlasst es euren Farben, wie
viele davon in ein Symbol passen.

**Ziel:** Drei vorgegebene Dateien kommen unverändert an. Pflicht sind ein
**Text**, eine kurze Nachricht an die Klasse mit etwa 300 Byte, und ein
**Bild** mit 16 × 16 Pixeln in vier Farben als PNG, etwa 140 Byte groß. Die
Kür ist ein **Ton**, ein kurzer Glockenton von etwa einer Viertelsekunde als
WAV mit 8 kHz, 8 Bit und einem Kanal, höchstens 2 KiB groß. Wie lange die
Übertragung dauert, spielt keine Rolle.

**Neu ist** dreierlei. Ihr übersetzt Bytes in Bits und Bits in Farben und
zurück. Jede Datei bekommt einen festen Rahmen aus eurer Startmarke und einem
Längenfeld, sodass der Empfänger weiß, wann sie zu Ende ist. Und weil eine
Datei Hunderte bis Tausende Symbole lang ist, sendet ihr nach festen
Zeitpunkten, statt nach jedem Symbol eine Pause einzulegen, denn sonst laufen
Sender und Empfänger auf dem Weg auseinander.

**Drei Aufgaben:** Zuerst bringt ihr Bits über die Strecke, dann rahmt ihr
eine ganze Datei, und zuletzt geht ihr mit festem Takt auf die Geräte und
übertragt Text und Bild. Zu jeder Aufgabe gibt es Tipps zum Aufklappen.

## Eine Datei für alles

Ihr arbeitet wieder in genau einer Datei, `packet.py`. Sie ist euer
`listener.py` aus Challenge 3, eine Ebene höher: Alphabet, Sensor und
Startmarke übernehmt ihr, das Codebuch für Buchstaben fällt weg.

| Teil | Was hineinkommt |
|---|---|
| `COLORS`, `GAIN`, `INTEGRATION_TIME`, `SYMBOL_RATE` | euer Alphabet, die Einstellungen des Sensors und eure Rate aus `listener.py` |
| `calibrate`, `send_symbol`, `receive_symbol` | eure Funktionen aus Challenge 3 |
| die Startmarke | eure Präambel aus Challenge 3 |
| `bytes_to_bits`, `bits_to_bytes`, `number_to_bits`, `bits_to_number` | mitgegeben: machen aus Bytes und Zahlen Listen aus Nullen und Einsen und zurück; ihr ändert sie nicht |
| `send_bits(bits)` | neu: sendet eine Liste aus Nullen und Einsen als Farben |
| `receive_bits(count)` | neu: liest so viele Bits, wie verlangt, und gibt sie als Liste zurück |
| `send_file(data)` | neu: sendet Startmarke, Längenfeld und die Bytes der Datei |
| `receive_file()` | neu: wartet auf die Startmarke, liest die Länge und dann genau so viele Bytes und gibt sie zurück |
| `run_test(...)` | die letzte Zeile; sie startet den Test, und ihr ändert sie nicht |

`CODEBOOK`, `LENGTH`, `encode_letter`, `decode_letter`, `send_text`,
`send_message` und `receive_message` braucht ihr nicht mehr. An ihre Stelle
treten zwei Schichten: unten `send_bits` und `receive_bits`, die nur Bits und
Farben kennen, und darüber `send_file` und `receive_file`, die nur Bits und
den Rahmen kennen. Die Vorlage holt ihr wie die früheren mit
`/update-semester` in euren Kursordner, und dieselbe Datei läuft mit beiden
Geräten an einem Laptop oder mit je einem Gerät an zwei Laptops.

## Der Rahmen

Jede Datei reist im selben Rahmen, und der ist für alle Teams gleich bis auf
die Startmarke, die jedes Team aus Challenge 3 mitbringt:

| Startmarke | Länge | Nutzdaten |
|---|---|---|
| eure Präambel aus Challenge 3 | 16 Bit: die Zahl der Bytes der Datei | die Bytes der Datei, je 8 Bit |

Mehr gehört nicht dazu: kein Feld für den Dateityp, keine Prüfsumme und keine
Endmarke. Das Ende ergibt sich aus der Länge, denn wer weiß, dass 140 Byte
kommen, liest 1.120 Bit und hört auf. Den Dateityp erkennt `run_test` beim
Speichern selbst am Inhalt, und ob die Datei heil ankam, prüft es mit ihrem
Fingerabdruck, ohne dafür ein einziges Bit über das Licht zu schicken.

In 16 Bit passt jede Zahl von 0 bis 65.535, also weit mehr als die 2.048 Byte
einer Datei von 2 KiB. Wie ein Längenfeld funktioniert und warum es eine
Endmarke ersetzen kann, erklärt die Lektion [[protocols]].

## Feste Zeitpunkte statt Pausen

Bisher hat euer Sender nach jedem Symbol `time.sleep(1 / SYMBOL_RATE)`
gewartet. Das geht bei einem Wort gut, bei einer Datei nicht mehr, weil jedes
`sleep` ein wenig länger dauert als verlangt und sich die kleinen Verspätungen
addieren. Gemessen auf einem Windows-Laptop kamen 1.200 Symbole bei 20 pro
Sekunde mit `sleep` um 958 Millisekunden zu spät an, also 19 Symbole, während
derselbe Sender mit festen Zeitpunkten nur 0,1 Millisekunden abwich.

Dafür gibt es `wait_until(moment)` im Kursmodul [[lifi-hardware]]. Es wartet
bis zu einem Zeitpunkt auf der Uhr `time.perf_counter()`, statt eine Dauer
lang zu warten. Beim Senden rechnet ihr jeden Zeitpunkt vom Start aus, sodass
eine Verspätung nie in das nächste Symbol hineinreicht:

```python
start = time.perf_counter()
for i, name in enumerate(names):
    send_symbol(name)
    wait_until(start + (i + 1) / SYMBOL_RATE)
```

Beim Empfangen gilt dasselbe ab dem Moment, in dem ihr die Startmarke erkannt
habt: Das Symbol mit der Nummer `i` danach lest ihr zur Zeit
`beginning + (i + 0.5) / SYMBOL_RATE`, also in seiner Mitte, wo die Farbe am
sichersten steht. Warum die Mitte zählt und was passiert, wenn zwei Uhren
verschieden schnell laufen, erklärt die Lektion
[[sampling-and-synchronization]].

## Den Test starten

```text
python packet.py
```

Auf dem Mac heißt der Befehl `python3`. Zu Beginn fragt das Kursmodul wie in
Challenge 3, welches Gerät sendet. Nach der Kalibrierung ruft `run_test` auf
der sendenden Seite euer `send_file` mit den Bytes einer Abnahmedatei auf und
auf der empfangenden Seite euer `receive_file`. Was `receive_file`
zurückgibt, speichert `run_test` als Datei, erkennt dabei am Inhalt, ob es ein
PNG, ein WAV oder ein Text ist, und vergleicht den Fingerabdruck mit dem der
gesendeten Datei: mit beiden Geräten an einem Laptop direkt, mit zwei Laptops
über den Kursserver. Am Ende stehen das Ergebnis des Vergleichs und die Dauer
der Übertragung da, und der Lauf erscheint in eurem
[[lifi-cockpit|Team-Cockpit]].

Zum Üben dürft ihr auch eigene Dateien bis 2 KiB schicken. Solche Läufe zählen
nie, und mit einer kurzen Textdatei, die ihr lesen könnt, seht ihr am
schnellsten, ob ein Fehler am Anfang, in der Mitte oder am Ende steckt.

## Der Fingerabdruck

Ein Fingerabdruck, hier nach dem Verfahren SHA-256, ist eine Kette aus 64
Hexadezimalziffern, die aus allen Bytes einer Datei berechnet wird. Zwei
gleiche Dateien haben denselben Fingerabdruck, und schon ein einziges
gekipptes Bit ergibt einen völlig anderen. Deshalb genügt es, die beiden
Fingerabdrücke zu vergleichen, statt die Dateien Byte für Byte
nebeneinanderzulegen, und das übernimmt `run_test`. Dass der Empfänger am Ende
das Bild anzeigt, ist die Show, der Beweis ist der Fingerabdruck.

## Aufgabe 1: Bits über die Strecke

Schreibt `send_bits(bits)` und `receive_bits(count)` so, dass eine Liste aus
Nullen und Einsen unverändert auf der anderen Seite ankommt. Wie viele Bits in
ein Symbol passen, hängt von eurem Alphabet ab: Bei zwei Farben trägt jedes
Symbol ein Bit, bei vier Farben zwei, bei acht Farben drei. `send_bits`
schneidet die Liste also in Stücke dieser Größe und sendet für jedes Stück
eine Farbe, und `receive_bits` macht aus jeder gelesenen Farbe wieder ihr
Stück Bits.

**Datei:** `packet.py`

> [!HINT]
> Legt fest, welche Farbe für welches Stück Bits steht, etwa bei vier Farben `00`, `01`, `10` und `11`, und schreibt es als Tabelle in die Datei, so wie früher das Codebuch. Sender und Empfänger brauchen dieselbe Tabelle.

> [!HINT]
> Geht die Zahl der Bits nicht in Stücken auf, etwa 2.400 Bit bei drei Bit je Symbol, füllt der Sender das letzte Stück mit Nullen auf, und der Empfänger wirft die überzähligen Bits weg. Er weiß ja, wie viele er lesen soll.

> [!HINT]
> Prüft eure Übersetzung zuerst ohne Licht: Was `bytes_to_bits` aus einem Text macht, muss nach euren beiden Tabellen und `bits_to_bytes` wieder genau derselbe Text sein. Das testet ihr in Sekunden mit ein paar Zeilen Python, ohne Gerät.

## Aufgabe 2: Die Datei rahmen

Schreibt `send_file(data)` und `receive_file()`. Der Sender schickt die
Startmarke, dann die Länge der Datei als 16 Bit und dann ihre Bytes, und der
Empfänger wartet auf die Startmarke, liest 16 Bit, macht daraus mit
`bits_to_number` die Länge und liest danach genau so viele Bytes. Für das
Warten auf die Startmarke übernehmt ihr eure Logik aus `receive_message` von
Challenge 3.

**Datei:** `packet.py`

> [!HINT]
> In Challenge 3 musstet ihr fürchten, dass eure Startmarke mitten in einer Nachricht auftaucht. Hier nicht mehr: Hat der Empfänger die Startmarke gefunden, sucht er nicht weiter, sondern liest so viele Bits, wie die Länge sagt, und was in den Daten steht, kann ihn nicht mehr verwirren.

> [!HINT]
> Das Längenfeld ist die empfindlichste Stelle des Rahmens. Liest der Empfänger dort ein Bit falsch, erwartet er viel zu viele Bytes und wartet vergeblich, oder er hört zu früh auf. Gebt die gelesene Länge zum Testen aus, dann seht ihr sofort, ob es am Rahmen oder an den Daten liegt.

## Aufgabe 3: Im Takt auf die Geräte

Stellt `send_bits` und `receive_bits` auf feste Zeitpunkte mit `wait_until`
um, wie oben gezeigt, und übertragt zuerst den Text, dann das Bild. Erst wenn
beide ankommen, nehmt ihr euch den Ton vor.

**Datei:** `packet.py`

> [!HINT]
> Rechnet vorher aus, wie lange eine Datei braucht. Der Text mit 300 Byte sind 2.400 Bit, bei vier Farben also 1.200 Symbole, dazu 8 Symbole Längenfeld und eure Startmarke; bei 10 Symbolen pro Sekunde sind das gut zwei Minuten. Das Bild braucht bei denselben Werten knapp eine Minute, der Ton mit 2 KiB fast eine Viertelstunde.

> [!HINT]
> Der Sensor braucht für jede Messung so lange, wie `INTEGRATION_TIME` sagt. Ist sie länger als ein Symbol, mittelt er über zwei Farben, egal wie genau ihr den Zeitpunkt trefft. Wer die Rate erhöht, muss die Integrationszeit mitnehmen und danach neu kalibrieren.

> [!HINT]
> Auf zwei Laptops gehen die Uhren nie ganz gleich. Bei einer Abweichung von 50 Millionstel, wie sie bei Laptops vorkommt, verschieben sich Sender und Empfänger über die 8.192 Symbole, die der Ton bei vier Farben braucht, um etwa 0,4 Symbol. Wer die Kür auf zwei Laptops angeht, misst deshalb vorher, wie weit seine Uhren auseinanderlaufen, etwa mit einem langen bekannten Muster, und liest so, dass die Verschiebung nicht aus der Mitte herausführt.

## Abnahme

Wie bisher lasst ihr den Test am eigenen Platz laufen, und Nicolas zeigt
euren Lauf live am Beamer. **Bestanden** habt ihr, wenn Text und Bild
unverändert ankommen, also beide Fingerabdrücke übereinstimmen, egal wie
langsam. Der Ton ist die Kür. Abgenommen wird Challenge 4 nach Challenge 3.

Einen Wettbewerb gibt es diesmal nicht. Die Dauer steht nach jedem Lauf da,
damit ihr seht, was eure Strecke schafft, sie wird aber nicht gewertet, und
ein langsamer Lauf, der heil ankommt, zählt genauso wie ein schneller.

## Stolpersteine und mehr

**Typische Stolpersteine:** Code, der stillschweigend Text erwartet und an
einem Byte scheitert, das kein Buchstabe ist. Ein Sender, der die Bits eines
Bytes in anderer Reihenfolge sendet, als der Empfänger sie zusammensetzt;
wer auf beiden Seiten die mitgegebenen Funktionen benutzt, entgeht dem. Ein
Empfänger, der nach der Startmarke den Zeitpunkt `beginning` zu früh oder zu
spät setzt und dadurch an der Kante zwischen zwei Symbolen liest. Und ein
Aufbau, der den Weg zum Testtisch nicht übersteht.

**Für Schnelle:** Übertragt den Ton, auf zwei Laptops, mit der Drift im
Griff. Der Rückweg ist erlaubt: Dreht ihr eines der Geräte um, kann der
Empfänger dem Sender antworten, etwa um ein kaputtes Stück neu anzufordern.
Oder verschlüsselt die Nutzdaten, denn Licht ist öffentlich, und jedes
Nachbarteam kann seinen Sensor neben euren stellen.
