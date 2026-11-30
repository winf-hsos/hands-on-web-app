---
title: Wie ein Computer ein Programm ausführt
summary: >-
  Derselbe Laptop spielt Musik, setzt einen Flyer und führt dein
  Python-Programm aus, ohne dass sich darin ein einziger Draht ändert. Diese
  Lektion zeigt die Idee dahinter, von Turings Maschine auf dem Papier bis zum
  Bauplan, nach dem heute fast jeder Computer gebaut ist: ein Prozessor, der
  einen Befehl nach dem anderen aus einem Speicher holt, in dem Programm und
  Daten nebeneinander liegen.
objectives:
  intro: "Diese Lektion verfolgt ein winziges Programm durch einen Spielzeugrechner, vom Speicher in den Prozessor und zurück, und danach kannst du:"
  goals:
    - "Hardware und Software unterscheiden und erklären, warum ein Computer neue Aufgaben übernehmen kann, ohne umgebaut zu werden"
    - "eine Turing-Maschine mit Band, Kopf und Regeltabelle beschreiben und eine kleine Maschine von Hand ablaufen lassen"
    - "erklären, was die universelle Turing-Maschine zeigt: Ein Programm kann Daten sein, die eine andere Maschine liest"
    - "die Teile der Von-Neumann-Architektur nennen, Steuerwerk, Rechenwerk, Register, Speicher, Bus sowie Ein- und Ausgabe, und sagen, wofür jeder Teil da ist"
    - "den Zyklus aus Holen, Dekodieren und Ausführen für ein kurzes Programm durchgehen und nach jedem Befehl den Inhalt der Register und des Speichers angeben"
    - "erklären, warum dasselbe Byte im Speicher ein Befehl oder eine Zahl sein kann und was darüber entscheidet"
    - "beschreiben, was zwischen der Eingabe von `python blink.py` und dem ersten Befehl des Programms geschieht und warum das Programm dafür erst von der Festplatte in den Speicher kopiert wird"
translation_of: en
based_on: 2026-11-27
---

![Folien: Wie ein Computer ein Programm ausführt](item:how-a-computer-runs-a-program-slides)

Der Laptop vor dir spielt morgens Musik, setzt mittags einen Flyer und
führt abends das Python-Programm aus, das die LED deines LiFi-Geräts
schaltet. Kein einziger Draht ändert sich darin. Was sich ändert, ist das
Programm, und das ist eine bemerkenswerte Idee: eine Maschine, deren Aufgabe
nicht eingebaut ist, sondern ihr übergeben wird. Diese Lektion verfolgt die
Idee von einer Maschine auf dem Papier bis zu dem Bauplan, nach dem heute
fast jeder Computer gebaut ist, und am Ende läuft ein winziges Programm
durch einen Spielzeugrechner, ein Befehl nach dem anderen.

## Hardware und Software

**Hardware** ist alles an einem Computer, was du anfassen kannst: der
Prozessor, die Speicherchips, die Festplatte, die Tastatur, der Bildschirm,
die LED an deinem Gerät. **Software** sind die Programme, Listen von
Befehlen, die der Hardware sagen, was sie ausführen soll. Software lässt
sich kopieren, ändern und löschen, ohne die Maschine anzufassen, und
dieselbe Hardware kann beliebig viele Programme ausführen, nacheinander oder,
wie es scheint, alle gleichzeitig.

Diese Trennung gab es nicht immer. Ein Taschenrechner aus den Siebzigern
konnte nur rechnen, weil seine Aufgabe in seiner Verdrahtung steckte. ENIAC,
einer der ersten elektronischen Computer, 1945 fertiggestellt, wurde
programmiert, indem man Kabel steckte und Schalter stellte, und ihn für ein
neues Problem vorzubereiten, dauerte Tage. Der Schritt, der Computer zu dem
gemacht hat, was sie heute sind, bestand darin, das Programm nicht mehr in
die Maschine zu verdrahten, sondern in ihr zu speichern, im selben Speicher
wie die Daten, mit denen es arbeitet. Zwei Menschen haben diesen Schritt aus
sehr verschiedenen Richtungen vorbereitet: Alan Turing mit einer Maschine,
die es nur auf dem Papier gab, und John von Neumann mit dem Bauplan für eine,
die tatsächlich gebaut wurde.

## Turings Maschine

1936 fragte der britische Mathematiker Alan Turing, was es heißt, etwas
zu berechnen, indem man Regeln folgt, und er antwortete mit einer Maschine,
die so einfach ist, dass niemand bezweifeln kann, wie sie arbeitet. Eine
**Turing-Maschine** hat drei Teile:

- ein **Band**, in Zellen eingeteilt und so lang wie nötig, in jeder Zelle
  ein Zeichen wie `0`, `1` oder nichts,
- einen **Kopf**, der auf einer Zelle steht, ihr Zeichen liest, es
  überschreiben kann und dann eine Zelle nach links oder rechts rückt,
- eine **Regeltabelle**, die für den Zustand der Maschine und das Zeichen
  unter dem Kopf sagt, was geschrieben wird, wohin der Kopf rückt und welcher
  Zustand folgt.

Mehr nicht. Die Maschine unten addiert eins zu einer Binärzahl. Sie beginnt
im Zustand *Übertrag* auf der letzten Ziffer, und ihre Tabelle hat nur drei
Regeln: Unter einer `1` schreibt sie `0` und rückt nach links, weil die Eins
weitergetragen werden muss; unter einer `0` oder einer leeren Zelle schreibt
sie `1` und hält an, weil der Übertrag seinen Platz gefunden hat.

![Ein Band aus acht Zellen mit der Binärzahl 1011, links und rechts leere Zellen. Über der letzten Ziffer steht der Kopf, ein gelbes Dreieck. Daneben die Regeltabelle im Zustand Übertrag: lese 1, schreibe 0, rücke nach links und bleibe im Übertrag; lese 0, schreibe 1, Halt; lese leer, schreibe 1, Halt. Im letzten Zustand steht 1100 auf dem Band, und die Maschine hat angehalten.](figure:turing "Eine Turing-Maschine, die eins zu einer Binärzahl addiert. Jeder Schritt liest eine Zelle, schreibt sie und rückt den Kopf; nach drei Schritten ist aus 1011 die 1100 geworden, aus der Dezimalzahl 11 die 12.")

Spiel sie Schritt für Schritt ab. Die Maschine macht aus der letzten `1`
eine `0`, rückt nach links, macht dasselbe mit der nächsten `1`, findet eine
`0`, schreibt `1` und hält an: Aus der Binärzahl `1011`, der Dezimalzahl 11,
ist `1100` geworden, die Dezimalzahl 12. Der Kopf weiß dabei nie, was eine
Zahl ist; er folgt nur seiner Tabelle, Zelle für Zelle.

Turing behauptete, dass jede Rechnung, die ein Mensch ausführen kann, indem
er Regeln folgt, auch eine solche Maschine ausführen kann, mit genug Band und
Zeit. Ein Gegenbeispiel hat seitdem niemand gefunden: Alles, was dein Laptop
berechnet, könnte auch eine Turing-Maschine berechnen, nur unvorstellbar
langsam. Im selben Aufsatz zeigte Turing auch die Grenze der Idee. Manche
Fragen kann keine Maschine beantworten, etwa ob ein beliebiges Programm
jemals anhält, die Frage, die die Lektion zu
[[algorithms-and-programs|Algorithmen und Programmen]] mit der
Shampooflasche stellt, auf der *wiederholen* steht.

### Eine Maschine für jede Aufgabe

Die zweite Idee in Turings Aufsatz ist für diese Lektion noch wichtiger. Die
Regeltabelle einer Maschine lässt sich selbst als Reihe von Zeichen auf ein
Band schreiben. Turing beschrieb dann eine **universelle Maschine**, die eine
solche Beschreibung von ihrem Band liest und sich genau so verhält wie die
Maschine, die darin beschrieben ist. Eine Maschine, deren eigene Regeln sich
nie ändern, kann so die Aufgabe jeder anderen Maschine übernehmen, solange
sie die richtige Beschreibung bekommt.

Das ist die Idee der Software. Die Beschreibung auf dem Band ist ein
Programm, und die universelle Maschine ist ein Computer, der jedes Programm
ausführt, das man ihm gibt. Das Programm ist nicht mehr Teil der Maschine;
es sind Daten, die die Maschine liest.

## Die Von-Neumann-Architektur

Eine Turing-Maschine ist ein Gedankenexperiment: Niemand baut Computer mit
einem Band, weil ein Kopf, der Zelle für Zelle rückt, viel zu langsam ist.
Der Bauplan, dem echte Computer folgen, stammt von 1945, aus einem Bericht
über einen Computer namens EDVAC, den der Mathematiker John von Neumann aus
den Gesprächen des Teams aufschrieb, das ENIAC gebaut hatte. Der Entwurf
trägt deshalb seinen Namen, die **Von-Neumann-Architektur**, und er hat vier
Teile.

![Links ein großer Kasten mit der Aufschrift Prozessor, darin drei Kästen: Steuerwerk, Rechenwerk und Register. Rechts ein Kasten mit der Aufschrift Speicher und sechs nummerierten Zellen, in den oberen drei steht ein Befehl, in den unteren drei ein Wert. Dazwischen ein breites Band mit der Aufschrift Bus. Unten ein Kasten mit der Aufschrift Ein- und Ausgabe mit Tastatur, Bildschirm, Netz, Festplatte und LED.](figure:von-neumann "Die vier Teile der Von-Neumann-Architektur. Programm und Daten liegen im selben Speicher, und der Prozessor erreicht beide über denselben Bus.")

- Der **Prozessor**, auch CPU für *central processing unit*, führt die
  Befehle aus. Sein **Steuerwerk** holt den nächsten Befehl, findet heraus,
  was er bedeutet, und lenkt die anderen Teile. Sein **Rechenwerk** (ALU,
  *arithmetic logic unit*) rechnet und vergleicht, gebaut aus den
  [[logic-gates|Logikgattern]], die zwei Bits mit einem XOR und einem AND
  addieren. Seine **Register** sind eine Handvoll Speicherzellen im
  Prozessor selbst, sehr wenige, aber sehr schnell. Eines davon, der
  **Befehlszähler**, enthält die Adresse des nächsten Befehls.
- Der **Speicher** ist eine lange Reihe nummerierter Zellen. Die Nummer
  einer Zelle ist ihre **Adresse**, und jede Zelle fasst ein [[byte|Byte]]
  oder einige. Im Speicher liegen das Programm und seine Daten nebeneinander,
  und genau das macht die Architektur aus: das gespeicherte Programm von
  Turings universeller Maschine, in Elektronik gebaut.
- Der **Bus** ist das Bündel von Leitungen zwischen Prozessor und Speicher.
  Darüber schickt der Prozessor eine Adresse und bekommt zurück, was dort
  steht, oder er schickt einen Wert, der gespeichert werden soll.
- **Ein- und Ausgabe** verbinden den Computer mit der Welt: Tastatur,
  Bildschirm, Netz, die Festplatte, die Dateien aufbewahrt, und Sensor und
  LED deines Geräts.

Manche Computer halten Programm und Daten in zwei getrennten Speichern mit je
eigenem Bus, sodass der Prozessor den nächsten Befehl holen kann, während er
Daten liest. Viele kleine Mikrocontroller sind so gebaut. Dein Laptop und
dein Handy folgen aber von Neumanns Entwurf, und der Rest dieser Lektion
auch.

## Holen, dekodieren, ausführen

Der Prozessor führt ein Programm in einem Zyklus aus, den er wiederholt,
solange der Computer läuft, milliardenfach pro Sekunde:

1. **Holen:** Das Steuerwerk schickt die Adresse aus dem Befehlszähler über
   den Bus, bekommt den Befehl zurück, der dort steht, und legt ihn ins
   Befehlsregister. Der Befehlszähler steigt um eins und zeigt damit auf den
   nächsten Befehl.
2. **Dekodieren:** Das Steuerwerk findet heraus, was der Befehl sagt, welche
   Operation und welche Adresse.
3. **Ausführen:** Der Prozessor führt den Befehl aus. Er holt einen Wert aus
   dem Speicher, lässt das Rechenwerk damit rechnen oder speichert ein
   Ergebnis, und dann beginnt der Zyklus von vorn.

Wie der Zyklus arbeitet, zeigt ein Spielzeugrechner mit einem Speicher aus
acht Zellen zu je acht Bit. Sein Prozessor kennt vier Befehle, jeder ein Byte
lang: Die ersten vier Bits nennen die Operation, und die letzten vier Bits
nennen eine Adresse.

| Erste vier Bits | Befehl | Was der Prozessor ausführt |
|---|---|---|
| `0001` | `LOAD a` | kopiert den Wert aus Zelle a in den Akkumulator, ein Register für das aktuelle Ergebnis |
| `0010` | `ADD a` | addiert den Wert aus Zelle a zum Akkumulator, mit dem Rechenwerk |
| `0011` | `STORE a` | schreibt den Akkumulator in Zelle a |
| `0000` | `HALT` | hält an |

Das Programm in den Zellen 0 bis 3 addiert die beiden Zahlen in den Zellen 5
und 6 und speichert die Summe in Zelle 7. Spiel die Zeichnung ab, sie führt
je Schritt einen Befehl aus.

![Der Spielzeugrechner. Links der Prozessor mit den Registern Befehlszähler, Befehlsregister und Akkumulator und einer Zeile, die sagt, was das Steuerwerk gerade ausführt. Rechts der Speicher mit acht Zellen: 0 LOAD 5, 1 ADD 6, 2 STORE 7, 3 HALT, 4 leer, 5 die Dezimalzahl 5, 6 die Dezimalzahl 3, 7 leer. Dazwischen der Bus. Schritt für Schritt leuchtet die aktuelle Zelle gelb, der Befehl wandert ins Befehlsregister, der Akkumulator wird 5 und dann 8, und im letzten Schritt steht 8 in Zelle 7.](figure:cycle "Der Spielzeugrechner führt LOAD 5, ADD 6, STORE 7 und HALT aus. Jeder Schritt ist ein Zyklus aus Holen, Dekodieren und Ausführen; die Zelle, die der Prozessor liest oder schreibt, ist gelb.")

| Zyklus | Befehl in Zelle | Befehlszähler danach | Akkumulator danach | Zelle 7 danach |
|---|---|---|---|---|
| 1 | 0: `LOAD 5` | 1 | 5 | 0 |
| 2 | 1: `ADD 6` | 2 | 8 | 0 |
| 3 | 2: `STORE 7` | 3 | 8 | 8 |
| 4 | 3: `HALT` | 4 | 8 | 8 |

Akkumulator und Zelle 7 stehen hier als Dezimalzahlen; in der Zeichnung
erscheinen sie als die Bytes, die der Speicher wirklich enthält.

Drei Dinge fallen auf. Erstens entscheidet der Prozessor selbst nie etwas: Er
führt genau aus, was der nächste Befehl sagt, so wie eine Turing-Maschine
ihrer Tabelle folgt. Zweitens zählt der Befehlszähler immer nur um eins
weiter, und so läuft das Programm von oben nach unten; echte Prozessoren
haben auch Befehle, die den Befehlszähler auf eine andere Adresse setzen, und
zu solchen Sprüngen werden [[python-if-else|`if`]] und Schleifen am Ende.
Drittens ist jeder Schritt winzig. Zwei Zahlen zu addieren, hat drei Befehle
gebraucht, und eine einzige Zeile Python wird zu Dutzenden oder Hunderten
davon. Dass sich ein Computer trotzdem schnell anfühlt, liegt an seinem
Takt: Ein Prozessor mit 3 GHz tickt drei Milliarden Mal pro Sekunde, und
moderne Prozessoren schaffen auf jedem ihrer Kerne mehrere Befehle pro Takt.

### Dasselbe Byte, zwei Bedeutungen

Sieh dir die Zellen 3, 4 und 7 an, bevor das Programm läuft: In allen dreien
steht `0000 0000`. In Zelle 3 ist dieses Byte der Befehl `HALT`, in den
Zellen 4 und 7 ist dasselbe Byte die Dezimalzahl 0. In Zelle 5 steht
`0000 0101`, die Dezimalzahl 5, und in Zelle 0 steht `0001 0101`, der Befehl
`LOAD 5`; nichts im Speicher kennzeichnet das eine als Befehl und das andere
als Daten. **Was ein Byte bedeutet, hängt davon ab, wie der Prozessor es
verwendet:** Ein Byte, auf das der Befehlszähler zeigt, wird als Befehl
ausgeführt, und ein Byte, dessen Adresse ein Befehl nennt, wird als Wert
gelesen.

Darin liegen die Stärke des gespeicherten Programms und zugleich sein Risiko.
Weil ein Programm nur aus Bytes besteht, kann ein Programm ein anderes
schreiben oder ändern, und so wird ein Programm installiert, übersetzt oder
aktualisiert. Dieselbe Eigenschaft erlaubt es einem fehlerhaften oder
bösartigen Programm, den Prozessor Bytes ausführen zu lassen, die als Daten
gedacht waren, und den Speicher genau davor zu schützen, ist eine der
Aufgaben des Betriebssystems.

## Was geschieht, wenn du ein Programm startest

Dein Programm `blink.py` liegt als Datei auf der Festplatte. Die Festplatte
behält es, wenn der Strom weg ist, aber sie ist viel zu langsam, als dass
der Prozessor direkt von ihr arbeiten könnte. Der **Arbeitsspeicher**, oft
RAM genannt, ist um ein Vielfaches schneller, vergisst aber alles, sobald
der Strom weg ist. Deshalb wird jedes Programm von der Festplatte in den
Speicher kopiert, bevor es läuft.

| | Arbeitsspeicher (RAM) | Festplatte (SSD) |
|---|---|---|
| enthält | die Programme und Daten, die gerade in Gebrauch sind | Dateien, auch wenn nichts läuft |
| ohne Strom | vergisst alles | behält alles |
| Tempo für den Prozessor | schnell genug, um jeden Befehl daraus zu holen | dafür viel zu langsam |
| Größe in einem Laptop | einige Gigabyte | Hunderte Gigabyte oder mehr |

Wenn du in der [[command-line|Kommandozeile]] `python blink.py` eintippst,
lädt das Betriebssystem das Programm `python` von der Festplatte in den
Speicher und setzt den Befehlszähler auf seinen ersten Befehl. Von da an
führt der Prozessor `python` aus, und `python` öffnet deine Datei `blink.py`
und liest sie wie alle anderen Daten. Dein Programm ist also die Eingabe
eines anderen Programms, so wie die Beschreibung auf dem Band die Eingabe
von Turings universeller Maschine ist. Wie aus den Zeilen deiner Datei
Befehle werden, die der Prozessor ausführen kann, ist eine eigene
Geschichte, denn der Prozessor versteht nur seine eigenen kurzen Befehle wie
`LOAD`, `ADD` und `STORE` und keine einzige Zeile Python.

## Das Wichtigste

- Hardware ist, was du anfassen kannst, und Software sind die Programme, die
  ihr sagen, was sie ausführen soll; ein Computer bekommt eine neue Aufgabe,
  indem er ein neues Programm bekommt, nicht eine neue Verdrahtung.
- Eine Turing-Maschine liest und schreibt jeweils eine Zelle eines Bandes
  und folgt einer Regeltabelle, und mit genug Band und Zeit kann sie alles
  berechnen, was sich durch Befolgen von Regeln berechnen lässt.
- Die universelle Turing-Maschine liest die Beschreibung einer anderen
  Maschine von ihrem Band und verhält sich wie diese, und damit wird ein
  Programm zu Daten.
- Die Von-Neumann-Architektur besteht aus einem Prozessor mit Steuerwerk,
  Rechenwerk und Registern, einem Speicher, der Programm und Daten
  nebeneinander hält, einem Bus dazwischen sowie Ein- und Ausgabe.
- Der Prozessor wiederholt Holen, Dekodieren und Ausführen, und der
  Befehlszähler sagt, wo der nächste Befehl liegt.
- Dasselbe Byte kann ein Befehl oder eine Zahl sein, je nachdem, ob der
  Befehlszähler darauf zeigt oder ein Befehl es als Daten nennt.
- Ein Programm wird von der Festplatte in den Speicher kopiert, bevor es
  läuft, weil die Festplatte es aufbewahrt und der Speicher schnell genug
  ist, um es auszuführen.

![Quiz: Wie ein Computer ein Programm ausführt](item:how-a-computer-runs-a-program-quiz)
