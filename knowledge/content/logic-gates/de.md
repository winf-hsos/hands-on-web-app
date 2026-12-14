---
type: lesson
code: 2910
title: Logik und Arithmetik
summary: >-
  Die kleinsten Bausteine, aus denen ein Computer rechnet: Logikgatter, die
  aus einem oder zwei Bits nach einer festen Regel ein neues Bit machen, und
  wie aus ihnen ein Addierer wird, mit dem der Computer auch subtrahiert,
  multipliziert und teilt.
objectives:
  intro: "In dieser Lektion lernst du die Logikgatter kennen, mit denen ein Computer rechnet, und kannst danach:"
  goals:
    - "die Gatter NOT, AND, OR, XOR, NAND, NOR und XNOR an ihrer Regel unterscheiden und ihre Wahrheitstabellen lesen"
    - "erklären, dass ein Gatter eine Regel ist, die sich mit Relais, Röhren oder Transistoren bauen lässt"
    - "aus der schriftlichen Addition zweier Bits herleiten, warum ein Halbaddierer aus XOR und AND besteht"
    - "begründen, warum längere Zahlen einen Volladdierer brauchen, und erklären, wie acht davon zwei Bytes addieren"
    - "zeigen, wie Subtrahieren, Multiplizieren und Teilen auf das Addieren und das Verschieben von Bits zurückgehen"
level: 1
duration: 30
topics: [processing-information]
modules: [dup]
status: published
updated: 2026-12-14
---

![Folien: Logik und Arithmetik](item:logic-and-arithmetic-slides)

Ein Computer rechnet nicht mit Zahlen, sondern mit Bits, und jede Rechnung
lässt sich in sehr kleine Schritte zerlegen, die jeweils aus ein oder zwei Bits
ein neues Bit machen. Die Schaltungen, die diese Schritte ausführen, heißen
**Logikgatter**. Ein Gatter hat einen oder mehrere Eingänge und einen Ausgang,
und welches Bit am Ausgang erscheint, hängt allein davon ab, welche Bits an den
Eingängen anliegen.

## Die wichtigsten Gatter

| Gatter | Ausgang ist 1, wenn … |
|---|---|
| NOT | der Eingang 0 ist |
| AND | beide Eingänge 1 sind |
| OR | mindestens ein Eingang 1 ist |
| XOR | genau ein Eingang 1 ist |
| NAND | nicht beide Eingänge 1 sind |
| NOR | kein Eingang 1 ist |
| XNOR | beide Eingänge gleich sind |

NOT hat nur einen Eingang und kehrt ihn um. Die anderen haben zwei Eingänge,
und NAND, NOR und XNOR sind AND, OR und XOR mit einem NOT dahinter, worauf
auch das N im Namen hinweist. XOR fragt also „verschieden?“, und XNOR fragt
„gleich?“.

![Vier Gatter nebeneinander, jedes mit seinem Schaltsymbol, seinem Namen und seiner Wahrheitstabelle: AND gibt nur bei a = 1 und b = 1 eine 1, OR in jeder Zeile außer 0 und 0, XOR bei 0 und 1 sowie bei 1 und 0, NOT kehrt seinen einen Eingang um.](media/gates-toolbox.de.svg "Die Werkzeugkiste: AND, OR, XOR und NOT, jedes mit seiner Regel als Tabelle.")

## Alles auf einen Blick: die Wahrheitstabelle

Weil zwei Eingänge nur vier Kombinationen haben, lässt sich jedes Gatter
vollständig in einer Tabelle beschreiben. Sie heißt **Wahrheitstabelle**, und
hier stehen alle Gatter mit zwei Eingängen nebeneinander:

| A | B | AND | OR | XOR | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

Es lohnt sich, die Tabelle spaltenweise zu lesen: NAND ist Zeile für Zeile das
Gegenteil von AND, NOR das Gegenteil von OR und XNOR das Gegenteil von XOR.

Im Gatter-Labor legst du die Eingänge selbst um und siehst, welche Zeile der
Tabelle gerade gilt:

![Das Gatter-Labor](item:gate-lab)

## Woraus Gatter bestehen

Ein Gatter ist zunächst nur eine Regel, und gebaut werden kann es aus allem,
was zwei Zustände hat. Die ersten Rechenmaschinen benutzten Relais, also
Schalter, die von einem Elektromagneten bewegt werden, später Röhren und heute
Transistoren, von denen ein moderner Prozessor viele Milliarden enthält. Die
Regel bleibt dabei dieselbe, nur die Bauteile werden kleiner und schneller.

## Zwei Bits addieren: der Halbaddierer

Binärzahlen werden genauso schriftlich addiert wie Dezimalzahlen, Spalte für
Spalte von rechts, nur mit zwei Ziffern statt zehn. In einer Spalte mit zwei
Bits gibt es vier Fälle: 0 + 0 = 0, 0 + 1 = 1, 1 + 0 = 1 und 1 + 1 = 10, denn
eine Ziffer für zwei gibt es im Binärsystem nicht. Schreibt man jedes Ergebnis
mit zwei Stellen, also 00, 01, 01 und 10, heißt die rechte Stelle
**Summenbit** und die linke **Übertragsbit**; der Übertrag ist derselbe, den du
aus der schriftlichen Addition kennst.

Legt man die beiden Stellen getrennt in je eine Tabelle, kommt etwas Bekanntes
heraus. Die Summenbits sind genau die Tafel von XOR, denn die Summe ist 1, wenn
die beiden Bits verschieden sind. Die Übertragsbits sind genau die Tafel von
AND, denn ein Übertrag entsteht nur bei zwei Einsen. Diese Schaltung aus zwei
Gattern heißt **Halbaddierer**.

![Links ein XOR-Gatter oben und ein AND-Gatter unten, die beide die Eingänge a und b bekommen; das XOR liefert das Summenbit, das AND das Übertragsbit. Rechts die Tabelle: 0 und 0 ergeben Summe 0 und Übertrag 0, 0 und 1 sowie 1 und 0 ergeben Summe 1 und Übertrag 0, 1 und 1 ergeben Summe 0 und Übertrag 1.](media/half-adder.de.svg "Der Halbaddierer: XOR liefert das Summenbit, AND das Übertragsbit. Die letzte Zeile ist 1 + 1 = 10.")

## Längere Zahlen: der Volladdierer

„Halb“ heißt der Halbaddierer, weil er für längere Zahlen nicht reicht. In der
rechten Spalte treffen sich zwei Bits, ab der zweiten Spalte aber drei: die
beiden Ziffern und der Übertrag aus der Spalte rechts davon, und ein
Halbaddierer hat nur zwei Eingänge.

Der **Volladdierer** nimmt drei Bits, a, b und den Übertrag von rechts, und
gibt zwei aus, das Summenbit und den Übertrag nach links. Innen stecken zwei
Halbaddierer und ein OR. Der erste addiert a und b, der zweite addiert zu
dessen Summenbit den Übertrag von rechts, und sein Summenbit ist das Ergebnis.
Beide können einen Übertrag liefern, und das OR fasst sie zusammen. Dass nie
beide zugleich einen liefern, sieht man am ersten: Gibt er einen Übertrag, war
1 + 1 im Spiel, und sein Summenbit ist 0, sodass der zweite nur noch 0 plus
den Übertrag von rechts rechnet und keinen Übertrag mehr erzeugen kann. Zur
Probe 1 + 1 + 1: Der erste gibt Summe 0 und Übertrag 1, der zweite rechnet
0 + 1 und gibt Summe 1 ohne Übertrag, zusammen also die Binärzahl 11, die
Dezimalzahl 3.

![Ein großer Kasten mit drei Eingängen links, a, b und Übertrag, und zwei Ausgängen rechts, Summenbit und Übertrag. Innen ein erster Halbaddierer, der a und b bekommt, und ein zweiter, der dessen Summe und den Übertrag von rechts bekommt; die Summe des zweiten ist das Summenbit, die Überträge beider laufen in ein OR-Gatter, dessen Ausgang der Übertrag nach links ist.](media/full-adder.de.svg "Der Volladdierer: zwei Halbaddierer und ein OR, zusammen fünf Gatter.")

## Acht Volladdierer: der Byte-Addierer

Reiht man acht Volladdierer nebeneinander und führt den Übertrag jedes Blocks
in den Block links daneben, addiert die Schaltung zwei Bytes so, wie du
schriftlich addierst: von rechts nach links, mit Übertrag. Ganz rechts liegt
als Übertrag eine feste 0 an. Den Weg vom Halbaddierer über den Volladdierer
zu dieser Addiermaschine für acht Bit geht Charles Petzold in
[[petzold-code]], Kapitel 14 „Adding with Logic Gates“, S. 169–182, bei ihm
mit Schaltern und Lämpchen.

![Acht Kästen Volladdierer in einer Reihe; über jedem stehen die beiden Bits einer Spalte der Binärzahlen 1011 0010 und 0010 1000, unter jedem sein Summenbit, und zwischen den Kästen läuft der Übertrag nach links. Darunter dieselbe Rechnung schriftlich in denselben Spalten: 178 plus 40 gleich 218.](media/byte-adder.de.svg "Der Byte-Addierer rechnet die Dezimalzahlen 178 + 40 = 218. Der einzige Übertrag entsteht in der sechsten Spalte von rechts.")

## Subtrahieren ist Addieren

Für das Subtrahieren braucht der Computer keine neue Schaltung, nur eine
Vereinbarung, wie negative Zahlen aussehen. Zählt man mit vier Bit rückwärts,
kommt nach 0000 die 1111, so wie ein alter Kilometerzähler rückwärts von 0000
auf 9999 springt. Also steht 1111 für −1, 1110 für −2, 1101 für −3 und so
weiter.

Warum gerade 1111? Du liest die Bits über ihre Stellenwerte ab wie immer, mit
einer einzigen Änderung: Das erste Bit zählt nicht 8, sondern −8. Die anderen
Bits behalten ihre Wertigkeit 4, 2 und 1, und dann addierst du wie gewohnt.

| Bits | −8 | 4 | 2 | 1 | Rechnung | Wert |
|---|---|---|---|---|---|---|
| 0101 | 0 | 1 | 0 | 1 | 4 + 1 | 5 |
| 1111 | 1 | 1 | 1 | 1 | −8 + 4 + 2 + 1 | −1 |
| 1101 | 1 | 1 | 0 | 1 | −8 + 4 + 1 | −3 |
| 1001 | 1 | 0 | 0 | 1 | −8 + 1 | −7 |
| 1000 | 1 | 0 | 0 | 0 | −8 | −8 |
| 0111 | 0 | 1 | 1 | 1 | 4 + 2 + 1 | +7 |

1111 ist also −8 + 7 = −1. Eine 1 vorn macht eine Zahl immer negativ, denn
die drei anderen Bits schaffen zusammen höchstens 4 + 2 + 1 = 7 und gleichen
die −8 nie aus; deshalb zeigt das erste Bit das Vorzeichen. Die kleinste Zahl
ist 1000 = −8, die größte 0111 = +7. Das sind 16 Zahlen, genauso viele wie
von 0 bis 15. Ohne Vorzeichen gelesen ist 1111 eben 15; welche Lesart gilt,
entscheidet das Programm, nicht die Bits. Mit acht Bit zählt das erste Bit
−128, und der Bereich reicht von −128 bis +127.

Damit wird aus 5 − 3 die Addition 5 + (−3):

```text
  0101     5
+ 1101    −3
------
1 0010     2
```

Die fünfte Stelle passt nicht in vier Bit und fällt weg, übrig bleibt 0010,
die Dezimalzahl 2. Kommt etwas Negatives heraus, gilt dieselbe Regel: 5 − 7
ist 0101 + 1001, das ergibt 1110, vorn steht eine 1, und 1110 ist
−8 + 4 + 2 = −2.

Schneller als durch Rückwärtszählen kommst du so zu einer negativen Zahl: jedes
Bit kippen und eins addieren.

| | −8 | 4 | 2 | 1 | Rechnung | Wert |
|---|---|---|---|---|---|---|
| 3 | 0 | 0 | 1 | 1 | 2 + 1 | 3 |
| gekippt | 1 | 1 | 0 | 0 | −8 + 4 | −4 |
| plus eins | 1 | 1 | 0 | 1 | −8 + 4 + 1 | −3 |

Gekippt ist die 3 also −4, eins zu wenig, und plus eins ergibt −3. Dass das
gekippte Muster immer genau eins zu niedrig liegt, zeigt die Summe: 0011 +
1100 ergibt 1111, denn in jeder Spalte steht genau eine 1, und es entsteht kein
Übertrag. 1111 ist −1, also ist 3 + (−4) = −1, und −4 liegt eins unter −3. Mit
5 genauso: 0101 gekippt ist 1010, also −8 + 2 = −6, und 5 + (−6) = −1. Das
klappt mit jeder Zahl außer −8: gekippt 0111, plus eins wieder 1000, denn +8
passt nicht in vier Bit. Kippen kann NOT, addieren der Addierer. Das Verfahren
heißt **Zweierkomplement**.

## Multiplizieren, teilen und verschieben

Multiplizieren ist wiederholtes Addieren, und weil der Addierer immer zwei
Zahlen nimmt, rechnet er 13 × 3 in zwei Schritten: 13 + 13 = 26, dann
26 + 13 = 39. Teilen ist wiederholtes Subtrahieren: Für 13 ÷ 4 zieht er so
lange 4 ab, wie es geht, das ist dreimal, und es bleibt der Rest 1. Beides ist
eine Schleife, wie du sie aus Programmen kennst.

Mal zwei und durch zwei gehen noch einfacher, denn dafür rückt jedes Bit eine
Stelle weiter, so wie im Dezimalsystem eine angehängte 0 mal zehn bedeutet.
Dafür braucht es kein einziges Gatter, nur anders gelegte Leitungen: Jede
Leitung führt zur Stelle nebenan, an der freien Stelle kommt eine 0 hinein, und
das Bit am anderen Ende fällt heraus. Beim Teilen durch zwei ist dieses Bit der
Rest. Gatter kommen erst ins Spiel, wenn der Prozessor wählen soll, ob er
verschiebt oder nicht.

![Links oben die Binärzahl 0000 1101, darunter dieselben Bits eine Stelle nach links versetzt, 0001 1010, rechts eine neue 0; die Leitung des Bits ganz links endet mit der Beschriftung fällt heraus. Rechts dieselbe Zahl eine Stelle nach rechts versetzt, 0000 0110, links eine neue 0, und das Bit ganz rechts fällt als Rest heraus.](media/shift-wiring.de.svg "Verschieben als Verdrahtung: 13 × 2 = 26 und 13 ÷ 2 = 6, Rest 1.")

## Rechnen bei der Arbeit: ein Foto bearbeiten

Wozu das alles? Ein Graustufenfoto ist ein Raster aus Bytes, eines je Pixel,
0 für Schwarz und 255 für Weiß, und ein Farbfoto hat drei davon je Pixel. Ein
Filter ist dieselbe kleine Rechnung auf jedem dieser Bytes: Heller heißt, zu
jedem Byte 40 zu addieren, und das erledigt genau der Byte-Addierer von oben,
mit seinen Überträgen. Invertieren ist ein NOT auf jedem Bit, Schwarz-Weiß ein
Vergleich mit einer Schwelle, und zwei Bilder überblendet der Addierer, indem
er addiert und das Ergebnis durch Verschieben halbiert. Ein Bild aus
128 × 128 Pixeln braucht so 16.384 Additionen, die ein heutiger Chip in
deutlich unter einer Millisekunde schafft.

![Der Pixelfilter](item:pixel-filter)

## Ein Gatter für alles

Man braucht nicht alle Gatter, um einen Computer zu bauen. Aus NAND allein
lassen sich alle anderen zusammensetzen, und warum das so ist und was daraus
folgt, zeigt [[nand-gate|die Karte zum NAND-Gatter]].

Die Folien gehen über diese Lektion hinaus: Mit zwei NOR-Gattern, die sich
gegenseitig ihre Ausgänge zuführen, merkt sich eine Schaltung ein Bit, und
daraus werden Register und Arbeitsspeicher. Am Schluss bearbeiten sie ein
Bild Pixel für Pixel mit demselben Addierer und bilden mit XOR ein Prüfbit
und eine einfache Verschlüsselung.
