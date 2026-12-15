---
type: exercise
code: 3849
title: "Übung: Die Präsentation aus dem eigenen Bericht"
summary: >-
  Der Kursassistent legt mit /slides die Präsentation neben euren Bericht; ihr
  setzt die Folientitel aus eurer Pyramide ein, zeichnet Abbildungen in
  R-Chunks mit dem Code aus dem Bericht, schreibt Notizen, rendert, probiert die Sprecheransicht aus und
  druckt ein PDF.
objectives:
  intro: "In dieser Übung legt ihr als Gruppe die Präsentation an, die ihr bis zum Referat weiterbaut, und könnt danach:"
  goals:
    - "mit dem Kursassistenten die Vorlage der Präsentation neben dem Bericht anlegen und rendern"
    - "die Folientitel aus eurer Pyramide als Aussagen in die Präsentation übernehmen"
    - "eine Abbildung in einem R-Chunk mit dem Code aus dem Bericht auf eine Folie bringen und eine Zahl per Inline-R berechnen"
    - "Sprechernotizen schreiben und in der Sprecheransicht nutzen"
    - "die Präsentation als PDF drucken und als eine HTML-Datei weitergeben"
level: 1
duration: 40
topics: [communicating-results, reproducible-work, ai-agents-as-tools]
modules: [pmg]
areas: [ds]
relations:
  requires: [quarto-presentations, minto-pyramid-exercise]
  see_also: [opencode-course-assistant, quarto-paper-exercise]
status: published
updated: 2026-12-15
---

In der Übung [[minto-pyramid-exercise]] ist eure Pyramide entstanden, mit
einer Kernaussage, drei bis vier Aussagen darunter und einer Liste von
Folientiteln. In dieser Übung wird daraus eine Präsentation in Quarto, die
neben eurem Bericht liegt und ihre Abbildungen und Zahlen aus derselben
Analyse holt, so wie es die Lektion [[quarto-presentations]] zeigt. Ihr
arbeitet als Gruppe an einem Laptop; am Ende bekommen die anderen eine Kopie.

Legt eure Pyramide und die Liste der Folientitel offen daneben. Euer Bericht
muss rendern; wenn nicht, bringt ihn zuerst mit dem Kursassistenten in
Ordnung.

## Teil 1: Die Präsentation anlegen (10 Minuten)

1. Ruft im Kursassistenten ([[opencode-course-assistant]]) `/slides` auf. Er
   fragt, ob ihr eure Pyramide schon habt: Antwortet mit ja und schickt ihm
   eure Kernaussage, die Aussagen darunter und eure Liste der Folientitel.
2. Lest mit, was er tut. Er legt neben `paper.qmd` die Dateien
   `presentation.qmd`, `hsos.scss` und das Logo `hsos-logo.png` an, liest
   euren Bericht und füllt die Folien. Schaut nach, dass die drei Dateien wirklich in
   `my-code/paper/` liegen.
3. Öffnet `presentation.qmd` in Positron und rendert sie mit **Preview**. Seht
   euch die Folien einmal von vorn bis hinten an.

## Teil 2: Titel und Belege (15 Minuten)

4. Vergleicht jeden Folientitel mit eurer Liste aus der Pyramide. Ist es
   genau euer Satz? Wo der Assistent einen Titel selbst formuliert hat, steht
   in der Notiz der Folie „Vorschlag des Assistenten, bitte prüfen“: Prüft
   ihn gegen euren Bericht und ersetzt ihn, wenn er nicht stimmt.
5. Prüft auf jeder Argumentfolie den R-Chunk der Abbildung. Er zeichnet mit
   demselben Code wie der passende Chunk in `sections/_results.qmd`, und die
   Abbildung muss genau das belegen, was im Titel steht. Eine Tabelle kommt
   per `embed` aus dem Bericht; die Marke hinter dem `#` muss es dort geben.
6. Sucht euch eine Zahl, die in einem Titel oder Stichpunkt steht, und seht
   nach, ob sie mit `` `r …` `` berechnet ist. Steht sie als Ziffer da,
   lasst sie vom Assistenten durch Inline-R ersetzen und vergleicht nach dem
   Rendern mit dem Bericht.
7. Steht noch ein Platzhalter in [eckigen Klammern] auf einer Folie, füllt
   ihn aus eurem Bericht oder notiert, welcher Teil des Berichts dafür noch
   fehlt.

## Teil 3: Notizen und Lesbarkeit (5 Minuten)

8. Schreibt für eure Kernaussagefolie und für eine Argumentfolie eine Notiz
   in `::: notes`, in ganzen Sätzen, so wie ihr es dem Publikum sagen wollt.
9. Schaltet mit **F** auf Vollbild und tretet ein paar Schritte zurück. Ist
   eine Abbildung zu klein, schreibt euch die Folie auf; größer wird sie über
   `fig-width` und `fig-height` im Chunk oder mit weniger Elementen, wie es
   die Lektion im Abschnitt „Abbildungen aus einem R-Chunk“ zeigt.

## Teil 4: Rendern, vortragen, drucken (10 Minuten)

10. Rendert die Präsentation erneut und öffnet `presentation.html` im
    Browser. Drückt **S**: Die Sprecheransicht öffnet sich in einem eigenen
    Fenster mit euren Notizen, der nächsten Folie und einer Uhr.
11. Eine Person trägt den Einstieg vor, also Situation, Problem,
    Forschungsfrage und Kernaussage, mit der Sprecheransicht, und die anderen
    hören zu. Passen Folie, Notiz und Gesagtes zusammen?
12. Drückt im Browser **E** für die Druckansicht und speichert über „Drucken“
    und „Als PDF speichern“ ein PDF. Blättert es durch: Ist jede Folie
    vollständig auf einer Seite?
13. Gebt `presentation.qmd`, `hsos.scss` und das Logo an die anderen
    in der Gruppe weiter, damit sie sie in ihr eigenes `my-code/paper/`
    kopieren. Sprecht ab, wer welche Folien weiterbaut.

Wenn ihr am Ende noch Zeit habt, lasst den Kursassistenten den Titeltest
machen:

```text
Lies in my-code/paper/presentation.qmd nur die Zeilen, die mit ## beginnen,
und gib sie der Reihe nach aus. Sag uns in drei Sätzen, was unsere
Präsentation herausgefunden hat, und nenn jeden Titel, der nur ein Thema
nennt statt einer Aussage. Ändere nichts an der Datei.
```

## Was ihr am Ende habt

1. eine Präsentation `presentation.qmd` neben eurem Bericht, deren Titel eure
   Pyramide erzählen,
2. mindestens eine Abbildung, die ein R-Chunk mit dem Code aus dem Bericht
   zeichnet, und eine Zahl, die Inline-R berechnet,
3. Notizen auf mindestens zwei Folien,
4. eine gerenderte `presentation.html` und ein PDF daraus,
5. eine Liste der Folien, deren Abbildungen ihr für die letzte Reihe noch
   größer oder schlichter zeichnen wollt.
