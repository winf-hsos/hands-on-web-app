---
type: info
code: 4721
title: Quarto-Theme der Hochschule Osnabrück
summary: >-
  Das Theme hsos.scss für Präsentationen in Quarto im Design der Hochschule
  Osnabrück: was es einstellt, wo du es herunterlädst und wie du es von Hand in
  deine Präsentation einbindest.
level: 1
duration: 10
topics: [communicating-results, reproducible-work]
modules: [pmg]
areas: [ds]
relations:
  see_also: [quarto-presentations]
status: published
updated: 2026-12-15
---

Eine Präsentation in Quarto sieht ohne weitere Angaben aus wie jede andere:
schwarze Schrift auf Weiß, zentrierte Titel, keine Farbe der Hochschule. Das
Theme `hsos.scss` legt das Design der Hochschule Osnabrück darüber. Es ist eine
kleine Textdatei, die neben deiner Präsentation liegt, und eine Zeile im Kopf
bindet sie ein. Wie die Präsentation selbst aufgebaut ist, zeigt
[[quarto-presentations]].

![Die Titelfolie einer Beispielpräsentation: der Titel in Hochschulblau links, darunter Untertitel, Gruppe, Hochschule und Datum in Grau, oben rechts das Logo der Hochschule Osnabrück.](media/title-slide.de.png "Die Titelfolie mit dem Theme und dem Logo oben rechts.")

## Herunterladen

- [Das Theme herunterladen](media/hsos-quarto-theme.zip): ein Ordner mit
  `hsos.scss` und dem Logo `hsos-logo.png`.

Im Kurs brauchst du den Download meist nicht, denn der Befehl `/slides` des
[[opencode-course-assistant]] legt beide Dateien zusammen mit der Vorlage
`presentation.qmd` neben deinen Bericht. Den Download nimmst du, wenn du ohne
den Assistenten arbeitest oder das Theme in einem anderen Projekt verwenden
willst.

## Einbinden

1. Entpacke den Ordner und lege `hsos.scss` und `hsos-logo.png` in denselben
   Ordner wie deine Präsentation, also neben `presentation.qmd`.
2. Trag im Kopf der Präsentation das Format `revealjs` mit dem Theme ein:

   ```yaml
   ---
   title: "Ab zwei Euro wird Milch zu teuer"
   subtitle: "Preisschwellen in einer Online-Befragung"
   author:
     - "Gruppe 4"
   institute: "Hochschule Osnabrück"
   date: today
   format:
     revealjs:
       theme: [default, hsos.scss]
       slide-number: true
       embed-resources: true
       title-slide-attributes:
         data-background-image: hsos-logo.png
         data-background-size: 22%
         data-background-position: 94% 8%
   ---
   ```

3. Rendere die Präsentation, in Positron mit **Preview** oder im Terminal mit
   `quarto render presentation.qmd`.

Die Zeile `theme: [default, hsos.scss]` nimmt das Standarddesign von Quarto
und legt das der Hochschule darüber. Die vier Zeilen unter
`title-slide-attributes` setzen das Logo oben rechts auf die Titelfolie, und
nur dorthin; die übrigen Folien bleiben frei. `embed-resources: true` packt
Theme, Logo, Bilder und Schriften in eine einzige HTML-Datei, die ohne
Internet läuft. Liegt `hsos.scss` in einem anderen Ordner als die
Präsentation, schreibst du den Pfad dorthin, etwa
`theme: [default, ../theme/hsos.scss]`.

## Was das Theme einstellt

| Element | Aussehen |
|---|---|
| Schrift | Arial, Text in fast Schwarz auf Weiß |
| Folientitel (`##`) | links, fett, mit einer blauen Linie darunter |
| Titelfolie | Titel groß in Hochschulblau, Untertitel, Namen und Datum in Grau |
| Abschnittsfolien (`#`) | Überschrift in Hochschulblau |
| Fußzeile und Foliennummer | klein und grau |
| Links | dunkles Blau |

Hochschulblau ist `#009ee3`. Dieselbe Farbe kannst du in deinen Abbildungen
verwenden, etwa mit `geom_col(fill = "#009ee3")`, dann passen Folie und
Abbildung zusammen.

## Drei Folienarten für die Pyramide

Das Theme kennt drei eigene Klassen, gedacht für den Aufbau nach der
[[minto-pyramid]].

`{.question}` hinter dem Titel setzt den ersten Absatz der Folie als
Forschungsfrage in einen grauen Kasten mit blauem Balken:

```markdown
## Unsere Forschungsfrage {.question}

Ab welchem Preis ist ein Liter Milch für Käuferinnen und Käufer zu teuer,
und wovon hängt diese Schwelle ab?
```

![Eine Folie mit dem Titel Unsere Forschungsfrage, darunter die Frage kursiv in einem hellgrauen Kasten mit blauem Balken am linken Rand.](media/question-slide.de.png "Die Forschungsfrage mit {.question}.")

`{.key-message}` stellt den ersten Absatz groß und fett mit blauem Balken
heraus, gedacht für die Kernaussage; die Punkte darunter sind die Argumente:

```markdown
## Für die meisten ist Milch ab zwei Euro zu teuer, aber Marke und Alter verschieben die Grenze {.key-message}

Für die meisten ist Milch ab zwei Euro zu teuer, aber Marke und Alter
verschieben die Grenze.

- Zwei Euro sind für zwei Drittel die Grenze
- Für die Pflanzenmarke alpro akzeptieren mehr einen höheren Preis
- Je jünger, desto eher darf Milch mehr als zwei Euro kosten
```

![Eine Folie mit der Kernaussage groß und fett, links ein blauer Balken, darunter drei Stichpunkte.](media/key-message-slide.de.png "Die Kernaussage mit {.key-message}.")

`{.source}` setzt eine Quellenangabe klein und grau unter eine Abbildung:

```markdown
[Daten: Online-Befragung, n = 591]{.source}
```

So sieht eine Argumentfolie mit dem Theme aus, der Titel als Aussage und die
Abbildung darunter in Hochschulblau:

![Eine Folie mit dem Titel Für 66 % ist ein Liter spätestens bei zwei Euro zu teuer und einer blauen Linie darunter, darunter ein Histogramm in Hochschulblau mit einer gestrichelten Linie bei zwei Euro.](media/argument-slide.de.png "Eine Argumentfolie mit dem Theme.")

## Anpassen

An `hsos.scss` musst du nichts ändern. Willst du es trotzdem, findest du
oben in der Datei die Variablen, etwa `$hsos-blue` für die Farbe oder
`$presentation-font-size-root` für die Grundgröße der Schrift. Wie ein Theme
aufgebaut ist, erklärt die Quarto-Dokumentation unter
[Reveal Themes](https://quarto.org/docs/presentations/revealjs/themes.html).
