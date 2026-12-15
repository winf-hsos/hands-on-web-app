---
title: "Addieren mit Logikgattern: von Punkten zum Byte-Addierer"
summary: >-
  Eine animierte Erklärung der binären Addition mit Punkten, die liegen
  bleiben oder springen, und wie aus den beiden Fragen dahinter ein XOR- und
  ein AND-Gatter werden, dann ein Halbaddierer, ein Volladdierer und acht
  Volladdierer, die zwei Bytes addieren.
translation_of: en
based_on: 2026-12-15
---

Gesprochen und untertitelt ist das Video auf Deutsch, die Beschriftungen im
Bild sind englisch.

Das Video addiert zwei Binärzahlen mit Punkten: Ein Punkt steht für eine Eins,
ein leerer Platz für eine Null. In jeder Spalte fallen die Punkte beider
Zahlen auf einen Platz, wo ein einzelner Punkt liegen bleibt, während zwei
Punkte verschmelzen und eine Spalte nach links springen. Was liegen bleibt,
ist das Summenbit, und was springt, ist das Übertragsbit, sodass die
Dezimalzahlen 2 + 3 die Binärzahl 0101 ergeben, also 5.

Für eine Spalte muss eine Maschine nur zwei Fragen beantworten. Liegt dort
genau ein Punkt, bleibt ein Punkt liegen, und das ist das XOR-Gatter; liegen
dort zwei Punkte, springt einer, und das ist das AND-Gatter. Nebeneinander
bilden die beiden Gatter einen Halbaddierer.

Er ist nur halb, weil auch ein Übertrag von rechts in der Spalte landen kann,
und dann treffen sich drei Punkte. Deshalb bildet die Spalte zweimal ein
Paar, erst a mit b und dann das, was übrig bleibt, mit dem Übertrag. Nur eines
der beiden Paare kann überhaupt einen Übertrag erzeugen, also reicht ihn ein
OR-Gatter weiter, und zwei Halbaddierer und ein OR ergeben einen Volladdierer
aus fünf Gattern.

Am Schluss stehen acht Volladdierer in einer Reihe, und die Überträge wandern
von rechts nach links, während sie die Dezimalzahlen 107 + 45 = 152 addieren,
mit insgesamt vierzig Gattern.

Die Lektion [[logic-gates]] geht denselben Weg vom Halbaddierer über den
Volladdierer zum Byte-Addierer, mit Wahrheitstabellen und den Schaltungen als
Zeichnungen.
