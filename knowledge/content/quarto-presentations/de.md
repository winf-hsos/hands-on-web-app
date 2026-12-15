---
type: lesson
code: 5283
title: Präsentationen mit Quarto
summary: >-
  Warum eine Präsentation aus derselben Quelle kommen sollte wie der Bericht,
  wie sie in Quarto aufgebaut ist und wie Abbildungen per embed aus dem
  Bericht und Zahlen per Inline-R auf die Folien kommen, an einer
  Beispielpräsentation zur Milch-Umfrage im Design der Hochschule.
objectives:
  intro: "In dieser Lektion lernst du, eine Präsentation in Quarto aus demselben Projekt zu bauen wie deinen Bericht, und kannst danach:"
  goals:
    - "erklären, warum Zahlen und Abbildungen auf Folien berechnet statt kopiert werden sollten"
    - "den Kopf einer Präsentation mit dem Format revealjs und dem Theme der Hochschule lesen und anpassen"
    - "Folien mit # und ## gliedern und Folientitel als Aussagen schreiben"
    - "Pausen, schrittweise Listen, Spalten, Sprechernotizen und kleinere Schrift auf Folien einsetzen"
    - "Abbildungen in R-Chunks für die Folien zeichnen, per embed aus dem Bericht übernehmen und Zahlen per Inline-R berechnen"
    - "eine Abbildung mit größerer Schrift und im Format der Folie auch aus der letzten Reihe lesbar machen"
    - "eine Präsentation mit Sprecheransicht halten, als PDF drucken und als eine Datei abgeben"
level: 1
duration: 45
topics: [communicating-results, reproducible-work]
modules: [pmg]
areas: [ds]
relations:
  requires: [quarto-first-steps]
  see_also: [quarto-theme-hsos, minto-pyramid, text-for-ai, milk-survey-compact]
status: published
updated: 2026-12-15
---

![Folien: Präsentationen mit Quarto](item:quarto-presentations-slides)

Kurz vor einer Präsentation ändert sich oft noch etwas an der Analyse: Nach
einer Rückmeldung fällt ein Filter anders aus, eine Teilgruppe kommt dazu,
und der Bericht wird neu gerendert. Folien, auf die Abbildungen kopiert und
Zahlen abgetippt wurden, ziehen dabei nicht mit, und am Ende zeigt eine Folie
eine andere Zahl als der Bericht. Diese Lektion zeigt, wie du deine
Präsentation in Quarto aus demselben Projekt baust wie den Bericht, sodass
jede Zahl und jede Abbildung beim Rendern frisch aus den Daten kommt. Sie
setzt voraus, dass du deinen Bericht in Quarto schreibst
([[quarto-first-steps]]); wie die Folien inhaltlich aufgebaut sind, zeigt
[[minto-pyramid]].

## Eine Quelle, zwei Ausgaben

Dein Bericht `paper.qmd` liest die Umfragedaten, rechnet und wird über Typst
zu einem PDF. Die Präsentation ist eine zweite Quarto-Datei im selben Ordner,
`presentation.qmd`, die mit dem Format `revealjs` zu einer HTML-Datei wird,
die in jedem Browser läuft. Sie kopiert nichts aus dem Bericht: Abbildungen
holt sie mit `embed` direkt aus `paper.qmd`, und Zahlen berechnet sie mit
Inline-R aus denselben Daten. Es gibt also eine Analyse und zwei Ausgaben.

Der Unterschied zeigt sich, sobald sich etwas ändert. In der
Beispielpräsentation unten ist für 66 % der Befragten ein Liter Milch
spätestens bei zwei Euro zu teuer. Wer statt der Antworten bis fünf Euro nur
die bis vier Euro auswertet, kommt auf 67 %. Der neu gerenderte Bericht sagt
dann 67 %, eine Folie mit abgetippter Zahl sagt weiter 66 %, und eine Folie,
die selbst rechnet, sagt nach dem nächsten Rendern ebenfalls 67 %.

## Folien als Text

Eine Präsentation in Quarto ist eine Textdatei, und das hat dieselben
Vorteile wie beim Bericht, die [[text-for-ai]] beschreibt: Ein KI-Agent wie
der [[opencode-course-assistant]] kann sie lesen, umbauen und prüfen.
Besonders nützlich ist der Titeltest aus [[minto-pyramid]]. Jeder Folientitel
ist eine Zeile, die mit `##` beginnt; der Agent listet sie dir in Sekunden
der Reihe nach auf und sagt, wo die Geschichte reißt. Er kann einen Titel als
Aussage neu formulieren, eine Folie verschieben oder nachsehen, ob jede Zahl
berechnet ist.

Das hat einen Preis. Du kannst nicht wie in PowerPoint einen Kasten an jede
beliebige Stelle ziehen, einige Kürzel musst du lernen, und eine Änderung
siehst du erst nach dem Rendern, auch wenn die Vorschau in [[positron]] nur
ein paar Sekunden braucht. Den Aufwand für die Gestaltung nimmt dir das
fertige Theme der Hochschule ab, in dem Farben, Schrift, Logo und Fußzeile
schon stehen.

## Die Beispielpräsentation

Alles Weitere zeigt diese Lektion an einer Beispielpräsentation zur
Milch-Umfrage. Sie beantwortet die Frage, ab welchem Preis ein Liter Milch zu
teuer ist und wovon das abhängt, ist nach der Minto-Pyramide aufgebaut und
nutzt genau die Vorlage aus dem Kursordner im Design der Hochschule. Daneben
liegt ein kleiner Bericht nach der Vorlage von `/paper`, aus dem die
Präsentation ihre Abbildungen holt.

- [Die Präsentation im Browser ansehen](media/milch-praesentation.html), eine
  einzige Datei; mit **S** öffnest du die Sprecheransicht.
- [Den ganzen Ordner herunterladen](media/milch-praesentation.zip) mit
  Bericht, Präsentation, Theme und Daten, schon gerendert.

Der Ordner ist so aufgebaut wie euer Kursordner:

```text
milch-praesentation/
  data/milk_survey_compact.csv
  my-code/paper/
    paper.qmd             der Bericht
    sections/             seine Abschnitte
    references.bib
    presentation.qmd      die Präsentation
    hsos.scss             das Theme der Hochschule
    hsos-logo.png
```

Entpacke ihn, öffne `milch-praesentation` als Ordner in Positron und rendere
`my-code/paper/presentation.qmd` mit **Preview**. Du brauchst dafür dasselbe
wie für deinen Bericht, also R mit dem Paket tidyverse und Quarto. Die Daten
sind der Auszug [[milk-survey-compact]] der Umfrage.

## Der Kopf

Der Kopf der Präsentation sieht aus wie der des Berichts, mit einem
Unterschied: Das Format heißt `revealjs` statt `typst`.

```yaml
---
title: "Ab zwei Euro wird Milch zu teuer"
subtitle: "Preisschwellen in einer Online-Befragung"
author:
  - "Gruppe 4"
institute: "Hochschule Osnabrück"
date: today
date-format: "D. MMMM YYYY"
lang: de
format:
  revealjs:
    theme: [default, hsos.scss]
    footer: "Praxis der Markt- und Gesellschaftsforschung · WiSe 2026/27"
    slide-number: true
    embed-resources: true
    title-slide-attributes:
      data-background-image: hsos-logo.png
      data-background-size: 22%
      data-background-position: 94% 8%
execute:
  echo: false
  warning: false
  message: false
knitr:
  opts_knit:
    root.dir: "../.."
---
```

Das Theme der Hochschule steckt in der Zeile `theme: [default, hsos.scss]`:
Quarto nimmt sein Standarddesign und legt Farben, Schrift und Abstände aus
`hsos.scss` darüber, die neben der Präsentation liegt. Diese Datei musst du
nicht anfassen; woher sie kommt und wie du sie von Hand einbindest, steht in
[[quarto-theme-hsos]]. Die vier Zeilen unter `title-slide-attributes` setzen
das Logo der Hochschule oben rechts auf die Titelfolie, und nur dorthin.
`embed-resources: true` packt Bilder, Schriften und Theme in
eine einzige HTML-Datei, und `root.dir: "../.."` sorgt wie im Bericht dafür,
dass der Code im Kursordner läuft und Datenpfade mit `data/` beginnen. Ändern
musst du nur Titel, Untertitel und die Namen der Gruppe.

## Folien und Titel

Eine Überschrift mit einem `#` macht eine Abschnittsfolie, eine mit `##`
beginnt eine neue Folie, und alles bis zur nächsten Überschrift steht auf
dieser Folie.

```markdown
# Ergebnisse

## Für `r share_two` % ist ein Liter spätestens bei zwei Euro zu teuer
```

Der Titel ist die wichtigste Zeile einer Folie. Er ist eine Aussage, also ein
ganzer Satz mit dem Ergebnis, und kein Thema wie „Ergebnisse nach Marke“.
Dass ein Publikum Folien mit solchen Titeln besser versteht, haben Joanna
Garner und Michael Alley untersucht ([[garner-alley-assertion-evidence]]).
Die Titel nimmst du aus deiner Pyramide.

Die Vorlage kennt zwei eigene Folienarten: `{.question}` hinter dem Titel
setzt die Forschungsfrage in einen grauen Kasten, und `{.key-message}` stellt
den ersten Absatz der Folie groß und mit blauem Balken heraus, gedacht für
die Kernaussage.

## Fünf Auszeichnungen für Folien

| Du schreibst | Es wirkt |
|---|---|
| `. . .` | eine Pause: was folgt, erscheint erst auf Klick |
| `::: {.incremental}` | eine Liste, die Punkt für Punkt erscheint |
| `:::: {.columns}` | zwei Spalten nebeneinander, jede in `::: {.column}` |
| `::: notes` | Sprechernotizen, nur in der Sprecheransicht zu sehen |
| `## Titel {.smaller}` | kleinere Schrift, wenn eine Folie voll ist |

So sehen Spalten und Notizen in der Beispielpräsentation aus:

```markdown
## `r nrow(answers)` Befragte haben genannt, ab welchem Preis ihnen Milch zu teuer wäre

:::: {.columns}

::: {.column width="55%"}
- Online-Befragung von Prof. Enneking
- Preisexperiment: zufällig Weihenstephan oder alpro gezeigt
:::

::: {.column width="45%"}
- Antworten über 5 Euro ausgeschlossen
- Maß: Anteil, der mehr als 2 Euro akzeptiert
:::

::::

::: notes
Warum man uns glauben kann, in zwei Spalten: links die Daten, rechts das
Vorgehen.
:::
```

Drei Doppelpunkte öffnen einen Block, und drei Doppelpunkte schließen ihn.
Für die Spalten außen herum nimmst du vier, damit klar bleibt, welcher Block
welchen enthält. Jede der fünf Auszeichnungen kommt in der
Beispielpräsentation einmal vor, dort kannst du nachsehen, wie sie
geschrieben wird.

## Zahlen per Inline-R

Eine Zahl auf einer Folie tippst du nie ab, sondern berechnest sie wie im
Bericht mit `` `r …` ``. Damit die Titel lesbar bleiben, rechnest du die
Zahlen einmal im Setup-Block der Präsentation aus und setzt im Titel nur den
Namen ein:

```r
#| label: setup
#| include: false
library(tidyverse)
theme_set(theme_minimal(base_size = 20))

survey <- read_csv("data/milk_survey_compact.csv", show_col_types = FALSE)

prices <- survey |>
  filter(price_too_expensive <= 5) |>
  mutate(above_two = price_too_expensive > 2)

share_two <- round(100 * mean(!prices$above_two))
```

Die Präsentation lädt ihre Daten selbst, so wie jedes Quarto-Dokument; die
Variablen aus `paper.qmd` kennt sie nicht. Filter und Berechnungen müssen
deshalb dieselben sein wie im Bericht, am einfachsten, indem du die Zeilen
aus dessen Setup-Block übernimmst. Weil `echo: false` im Kopf steht,
erscheint kein Code auf den Folien, sondern nur das Ergebnis.

## Abbildungen aus einem R-Chunk

Der übliche Weg zu einer Abbildung auf einer Folie ist ein R-Chunk in der
Präsentation selbst. Er enthält denselben ggplot-Code wie der Chunk im
Bericht; du übernimmst ihn von dort und passt ihn nur für die Folie an:

````markdown
# Ergebnisse

## Für `r share_two` % ist ein Liter spätestens bei zwei Euro zu teuer

```{r}
#| fig-width: 10
#| fig-height: 5
prices |>
  ggplot() +
  aes(x = price_too_expensive) +
  geom_histogram(binwidth = 0.25, boundary = 0, fill = "#009ee3") +
  geom_vline(xintercept = 2, linetype = "dashed") +
  labs(x = "Preis in Euro", y = "Befragte")
```
````

Zwei Einstellungen machen die Abbildung aus der letzten Reihe lesbar. Im
Setup-Block vergrößert `theme_set(theme_minimal(base_size = 20))` alle
Schrift in jeder Abbildung der Präsentation, und `fig-width` und `fig-height`
passen die Abbildung an das breite Format der Folie an. Eine Kopie ist das
nicht: Die Abbildung wird bei jedem Rendern aus den Daten neu gezeichnet,
genau wie die im Bericht. Weniger Elemente helfen zusätzlich, und die Aussage
steht im Folientitel, nicht in der Legende.

## Abbildungen aus dem Bericht per embed

`embed` holt eine Abbildung aus dem Bericht, ohne dass auf der Folie Code
steht. Dazu schreibst du den Namen des Berichts, ein `#` und die Marke des
Chunks, der die Abbildung zeichnet:

```markdown
## Für alpro akzeptieren `r share_alpro` % mehr als zwei Euro, für Weihenstephan `r share_weihenstephan` %

{{< embed paper.qmd#fig-brand >}}
```

Jede Abbildung und Tabelle in deinem Bericht hat schon eine solche Marke,
weil der Bericht sie für den Querverweis braucht. `embed` funktioniert auch,
wenn der Ergebnisteil wie in der Vorlage in `sections/_results.qmd` steht und
mit `include` eingebunden ist; die Marke genügt. Beim Rendern rechnet Quarto
den Bericht durch und übernimmt die Abbildung samt Beschriftung. Gibt es die
Marke nicht, bricht das Rendern mit einer Meldung wie
`ERROR: The cell fig-brands does not exist in notebook` ab, und du siehst im
Bericht nach, wie die Marke wirklich heißt.

Die Abbildung behält Größe und Schrift aus dem Bericht. Auf einer Seite ist
das richtig, auf dem Beamer sind die Beschriftungen für die hinteren Reihen
aber oft zu klein. Nimm `embed` für eine Abbildung, die ohnehin gut lesbar
ist, oder für eine schnelle erste Fassung, und zeichne eine Abbildung, die ein
Argument trägt, in einem eigenen Chunk.

## Vortragen und abgeben

In Positron siehst du die Präsentation mit **Preview**, oder du öffnest
`presentation.html` im Browser. Dort helfen vier Tasten:

| Taste | Wirkung |
|---|---|
| **S** | Sprecheransicht mit Notizen, nächster Folie und Uhr, in einem eigenen Fenster |
| **F** | Vollbild |
| **E** | Druckansicht; über „Drucken“ und „Als PDF speichern“ wird daraus ein PDF |
| **O** | Übersicht über alle Folien, praktisch bei Rückfragen |

Weil `embed-resources: true` gesetzt ist, steckt alles in `presentation.html`.
Du kannst die Datei per Mail schicken oder auf einem USB-Stick mitbringen,
und sie läuft ohne Internet.

Vor der Abgabe lohnt ein letzter Durchgang: Erzählen die Titel allein die
Geschichte? Kommt jede Zahl aus Inline-R? Ist jede Abbildung im Vollbild aus
ein paar Metern lesbar? Hat jede Folie eine Notiz? Rendert die Präsentation
ohne Warnung? Und liegt neben der HTML-Datei ein PDF für alle, die
ausdrucken wollen?

## In der Quarto-Dokumentation

Was hier steht, ist ein kleiner Teil dessen, was Quarto mit Folien kann. Die
offizielle Dokumentation (auf Englisch) erklärt jedes Thema ausführlich:

- [Revealjs](https://quarto.org/docs/presentations/revealjs/): Folien,
  Spalten, schrittweise Listen und Notizen.
- [Presenting Slides](https://quarto.org/docs/presentations/revealjs/presenting.html):
  Sprecheransicht, Übersicht und Drucken als PDF.
- [Advanced Reveal](https://quarto.org/docs/presentations/revealjs/advanced.html):
  Fragmente, Übergänge und Hintergründe.
- [Reveal Themes](https://quarto.org/docs/presentations/revealjs/themes.html):
  Themes und eigenes SCSS, wie in [[quarto-theme-hsos]].
- [Embedding from Other Documents](https://quarto.org/docs/authoring/notebook-embed.html):
  `embed` im Detail.
- [Revealjs Options](https://quarto.org/docs/reference/formats/presentations/revealjs.html):
  jede Option, die du im Kopf setzen kannst.

## Zum Mitnehmen

- Bericht und Präsentation kommen aus demselben Projekt, und beim Rendern
  kommen Zahlen und Abbildungen frisch aus den Daten.
- Das Format `revealjs` und das Theme `hsos.scss` stehen im Kopf; das Theme
  musst du nicht anfassen.
- `#` macht eine Abschnittsfolie und `##` eine Folie, deren Titel eine
  Aussage ist.
- Pausen, schrittweise Listen, Spalten, Notizen und kleinere Schrift sind
  fünf kurze Auszeichnungen.
- `` `r …` `` berechnet eine Zahl, und ein R-Chunk auf der Folie zeichnet eine
  Abbildung, die man auch aus der letzten Reihe lesen kann.
- `{{< embed paper.qmd#fig-… >}}` holt eine Abbildung aus dem Bericht, in der
  Größe des Berichts.
- **S** öffnet die Sprecheransicht und **E** die Druckansicht, und abgegeben
  wird eine einzige HTML-Datei mit einem PDF daneben.

## Quellen

- Garner, J. K. & Alley, M. (2013). How the design of presentation slides affects audience comprehension: A case for the assertion–evidence approach. *International Journal of Engineering Education, 29*(6), 1564–1579.
- Quarto: [Presentations](https://quarto.org/docs/presentations/), die Dokumentation zu Präsentationen, mit den oben genannten Seiten.
