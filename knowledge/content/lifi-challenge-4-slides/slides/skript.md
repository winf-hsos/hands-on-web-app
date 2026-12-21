# Skript: Challenge 4, das Paket

Der Text zu den Folien zum Nachlesen, in Folienreihenfolge.

## Das Ziel

Challenge 4 ist die letzte Stufe der Treppe, die mit Licht an und aus begann,
über mehrere Farben, einen Buchstaben und ein Wort führte und jetzt bei einer
ganzen Datei ankommt. Um diese Datei ging es im Projekt von Anfang an: Sie
soll Byte für Byte unverändert über euer Licht kommen.

Es sind drei Dateien vom Kursserver. Pflicht sind ein Text, eine kurze
Nachricht an die Klasse mit rund 300 Byte, und ein Bild mit 16 × 16 Pixeln
als PNG mit 151 Byte. Die Kür ist ein Ton, eine kurze Glocke als WAV mit
2.044 Byte. Die Dateien ändern sich in jedem Lauf ein wenig. Eine Datei
besteht nicht aus Großbuchstaben, denn jedes Byte kann jeden der 256 Werte
haben, und deshalb reicht ein Codebuch für Buchstaben nicht mehr.

Ihr sendet also Bits. Ein H ist das Byte 72, die Bits 0100 1000. Mit vier
Farben trägt jede Farbe zwei Bits; ihr schneidet die Bits in Paare, und die
Tabelle `BITS_TO_COLOR` sagt, welche Farbe für welches Paar steht. Mit zwei
Farben trägt eine Farbe ein Bit, mit vier zwei und mit acht drei.

## Der Rahmen

Jede Datei reist im selben Rahmen: zuerst eure Startmarke, die Präambel aus
Challenge 3, dann die Länge der Datei in Bytes als 16 Bit, beim Bild also
0000 0000 1001 0111 für 151, und dann die Bytes mit je acht Bit. Es gibt
keine Endmarke, keine Prüfsumme und kein Feld für den Dateityp, denn die
Länge sagt dem Empfänger, wo die Datei endet.

Im Programm `packet.py` liegen vier neue Funktionen in zwei Schichten über
dem, was ihr aus Challenge 3 habt. `send_bits` und `receive_bits` machen aus
Bits Farben und zurück, `send_file` und `receive_file` setzen den Rahmen um
die Datei. Jede Schicht lässt sich für sich testen.

## Der Takt

Wer nach jeder Farbe mit `time.sleep` wartet, wartet jedes Mal etwas zu lange.
Gemessen auf einem Windows-Laptop kam ein Sender bei 1.200 Farben mit 20 pro
Sekunde 958 Millisekunden zu spät an, mit festen Zeitpunkten nur 0,1
Millisekunden. Deshalb wartet der Sender mit `wait_until` bis zu einem
Zeitpunkt, der vom Start aus gerechnet ist, und der Empfänger liest jede
Farbe in ihrer Mitte, zum Zeitpunkt `timing["next_read"]`, den er danach um
eine Farbe weiterschiebt.

## Der Test

Für jede Datei horcht zuerst `receive_file`, der Sender beginnt nach einer
geheimen Pause, `send_file` sendet die Datei, `run_test` speichert das
Ergebnis im Ordner `received` und vergleicht die Fingerabdrücke. Ein
Fingerabdruck nach SHA-256 ändert sich vollständig, wenn auch nur ein Bit
kippt: Aus `HELLO CLASS` wird `HELLN CLASS`, und die 64 Hexadezimalziffern
haben nichts mehr gemeinsam. Gleiche Fingerabdrücke heißen deshalb, dass die
Datei unverändert ankam.

Der Text braucht mit vier Farben 1.200 Farben, dazu acht für die Länge und
eure Startmarke, bei 10 Farben pro Sekunde also gut zwei Minuten. Das Bild
braucht gut eine Minute, der Ton fast eine Viertelstunde.

Bestanden habt ihr, wenn Text und Bild in einem gewerteten Lauf unverändert
ankommen, egal wie schnell. Der Ton ist die Kür, es gibt keinen Wettbewerb und
keine Ligapunkte, und eigene Dateien sowie die Simulation zählen nie.

## Euer Einstieg

In der Übung „Ein einfaches Paket“ bekommt ihr eine `packet.py`, die schon
funktioniert: Grün ist die Startmarke, Blau eine 0, Weiß eine 1. Das einfache
Paket kommt an, aber langsam, und es schneller zu machen ist euer Teil.

Der Weg führt in fünf Schritten zur Abnahme: die Datei in der Simulation mit
einer kleinen eigenen Datei laufen lassen, auf zwei Bits je Farbe umstellen,
auf die Geräte gehen und die Rate schrittweise erhöhen, die eigene Startmarke
aus Challenge 3 einsetzen und zuletzt Text und Bild in einem gewerteten Lauf
übertragen.
