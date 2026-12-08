---
title: MNIST, handgeschriebene Ziffern
summary: >-
  Die 10.000 handgeschriebenen Ziffern des MNIST-Testdatensatzes, jede ein
  Graustufenbild aus 28 mal 28 Pixeln mit der Ziffer, die es zeigt, seit
  Jahrzehnten der Standardtest für Programme, die Handschrift lesen.
translation_of: en
based_on: 2026-12-08
---

Yann LeCun, Corinna Cortes und Christopher Burges haben MNIST in den
1990er-Jahren aus zwei Sammlungen des US-amerikanischen National Institute
of Standards and Technology (NIST) zusammengestellt: Ziffern, die
Angestellte der Volkszählungsbehörde geschrieben hatten, und Ziffern von
Schülerinnen und Schülern. Sie schnitten jede Ziffer aus, skalierten sie in
ein Feld von 20 mal 20 Pixeln und setzten sie in die Mitte eines Bildes von
28 mal 28 Pixeln. Die ganze Sammlung umfasst 70.000 Ziffern, 60.000 zum
Trainieren und 10.000 zum Testen, und wer die Testziffern geschrieben hat,
hat keine der Trainingsziffern geschrieben. Ein Programm, das die
Testziffern erkennt, hat diese Handschrift also nie zuvor gesehen.

![Zehn Reihen aus je zwölf kleinen schwarzen Quadraten mit je einer weißen handgeschriebenen Ziffer; die erste Reihe zeigt zwölf verschiedene Nullen, die letzte zwölf verschiedene Neunen. Manche sind schräg, manche dick, manche dünn, manche offen und manche geschlossen.](media/digits.png "Zwölf Ziffern je Reihe aus dem Testdatensatz: Jede Ziffer hat viele Formen, und keine Schablone deckt sie alle ab.")

Die Lektion [[rules-vs-learning]] zeigt an MNIST, warum von Hand
geschriebene Regeln beim Lesen von Ziffern scheitern: Allein der
Testdatensatz enthält 1.010 Dreien, schräge, dicke, dünne, offene,
geschlossene und solche mit Schnörkeln. Ein Programm, das aus Beispielen
lernt, erkennt auf demselben Testdatensatz über 99 % richtig.

Die Datei hier enthält die 10.000 Testziffern, mit gzip von 18 MB auf 2 MB
gepackt; `read_csv()` in R und `pd.read_csv()` in Python lesen sie so, wie
sie ist, ohne dass du sie vorher entpackst. Die 60.000 Trainingsziffern
ergäben eine CSV-Datei von rund 110 MB. Für ein erstes eigenes Modell genügen
die Testziffern: Teile sie in einen Teil zum Lernen und einen zum Prüfen.

## Die Spalten

Jede Zeile ist ein Bild. Die erste Spalte sagt, welche Ziffer es zeigt, und
die 784 Spalten danach enthalten die 28 × 28 Pixel, Zeile für Zeile von
oben links nach unten rechts.

| Spalte | Inhalt |
|---|---|
| `label` | die Ziffer, die das Bild zeigt, 0 bis 9 |
| `pixel1` … `pixel784` | Helligkeit eines Pixels, von 0 (Hintergrund) bis 255 (volle Tinte) |

Das Pixel in Zeile *z* und Spalte *s*, beide von 1 bis 28 gezählt, steht in
der Spalte `pixel` gefolgt von 28 × (*z* − 1) + *s*. Das Pixel oben links ist
also `pixel1`, das letzte Pixel der ersten Zeile `pixel28` und das erste der
zweiten Zeile `pixel29`. Die meisten Werte sind 0, weil die Ziffer nur einen
kleinen Teil ihres Bildes bedeckt.

Die zehn Ziffern kommen im Testdatensatz nicht gleich oft vor:

| Ziffer | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Bilder | 980 | 1.135 | 1.032 | 1.010 | 982 | 892 | 958 | 1.028 | 974 | 1.009 |

## Eine Ziffer zeichnen

Um eine Zeile wieder als Bild zu sehen, legst du ihre 784 Werte zurück in
ein Raster aus 28 Zeilen. Die Zeilen unten zeichnen das erste Bild der
Datei, eine 7; `image()` zeichnet das Raster von unten nach oben, deshalb
werden die Zeilen vorher umgedreht.

```r static
library(readr)

mnist_test <- read_csv("mnist_test.csv.gz")

digit <- matrix(unlist(mnist_test[1, -1]), nrow = 28, byrow = TRUE)
image(t(digit[28:1, ]), col = gray.colors(256, start = 0, end = 1), axes = FALSE)
```

## Quelle

Die Ziffern stammen von der MNIST-Seite von Yann LeCun, Corinna Cortes und
Christopher J. C. Burges, die sie unter der Lizenz CC BY-SA 3.0
veröffentlicht; die Datei hier überführt ihren Testdatensatz aus dem
ursprünglichen Binärformat in eine CSV-Datei, ohne einen Wert zu ändern.
Beschrieben ist der Datensatz auch in LeCun, Bottou, Bengio und
Haffner (1998), „Gradient-based learning applied to document recognition“,
Proceedings of the IEEE 86 (11), S. 2278–2324.
