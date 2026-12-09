---
title: "Wärmebildkamera: Wer oder was ist da?"
summary: >-
  Du siehst das Livebild einer Wärmebildkamera, probierst die Regel „genug
  warme Pixel heißt Person“ mit einer eigenen Schwelle aus und sammelst
  Wärmebilder mit Label, aus denen stattdessen ein Modell lernen kann.
objectives:
  intro: "Mit dieser Anwendung prüfst du eine geschriebene Regel an einer Wärmebildkamera und sammelst Daten für eine gelernte, und danach kannst du:"
  goals:
    - "ein Wärmebild als Raster aus 80 × 60 Temperaturen lesen und darin die wärmsten und kältesten Stellen finden"
    - "die Schwelle der Regel einstellen und mit einer Tasse, einer Hand oder einem Laptop zeigen, wo sie falsch entscheidet"
    - "Wärmebilder mit Label für mehrere Klassen sammeln, sodass jede Klasse genug Beispiele hat"
    - "die Bilder als CSV herunterladen und beschreiben, wie eine Zeile der Tabelle ein Bild beschreibt"
translation_of: en
based_on: 2026-12-09
---

Eine Wärmebildkamera liefert für jedes Pixel eine Temperatur und sonst
nichts. Die Kamera in dieser Anwendung ist das Thermal Imaging Bricklet von
Tinkerforge, das 80 × 60 Pixel etwa achtmal pro Sekunde sieht. Die Anwendung
zeigt sein Bild live im Browser, sodass du sofort prüfen kannst, ob eine
geschriebene Regel erkennt, was vor der Kamera ist, und sie sammelt die
Beispiele, aus denen stattdessen ein Modell lernen kann. Warum es beide Wege
gibt, erklärt die Lektion [[rules-vs-learning]].

## Was du brauchst

Die Anwendung läuft in Chrome oder Edge, weil nur diese Browser über USB mit
einem Gerät sprechen können. Steck den Master Brick mit der Kamera an deinen
Rechner, öffne die Anwendung mit dem Knopf unten und klick auf „Gerät
verbinden“. Meldet die Seite, dass ein anderes Programm das Gerät belegt, ist
es fast immer der Brick Daemon; stopp ihn so, wie die Seite es beschreibt,
und die Anwendung verbindet sich von selbst, sobald das Gerät frei ist. Ohne
Kamera kannst du alles mit erfundenen Bildern ausprobieren, unter
[code.hands-on-computer-science.de/apps/thermal-image/?demo](https://code.hands-on-computer-science.de/apps/thermal-image/?demo),
wo sich Person, Tasse, Hand und leerer Tisch alle sechs Sekunden abwechseln.

## Die Regel

Die erste Idee kommt sofort: Sind genug Pixel wärmer als 30 °C, sitzt jemand
vor der Kamera. Die Anwendung zählt diese Pixel in jedem Bild und markiert
sie grün, wenn du „Pixel über der Schwelle markieren“ ankreuzt. Ändere die
Schwelle und beobachte die Zahl, während du vor der Kamera sitzt, eine Tasse
Tee ins Bild hältst, nur deine Hand zeigst oder die Kamera auf einen Laptop
richtest. Eine Regel, die eine Zahl wie „mehr als 300 Pixel“ braucht, muss
für alle diese Fälle zugleich stimmen, und du merkst schnell, ob es eine
solche Zahl gibt.

## Daten zum Lernen

Ein gelerntes Modell nimmt seine Regeln aus Beispielen. Wähl ein Label wie
Person, Tasse, Hand oder leer, oder tipp ein eigenes, und drück für jedes
Bild, das du behalten willst, die Leertaste. Die Anwendung zählt die Bilder
je Label, sodass du siehst, ob jede Klasse genug davon hat; 20 bis 30 je
Klasse sind ein guter Anfang. Nimm verschiedene Bilder auf, mit
unterschiedlichem Abstand, an anderen Stellen und mit anderen Personen, denn
ein Modell lernt nur, was die Beispiele zeigen. Die Bilder bleiben in deinem
Browser, bis du sie löschst, auch nach einem Neuladen, und ein Klick auf ein
Bild zeigt es groß.

„CSV herunterladen“ speichert alle Bilder als Tabelle mit einer Zeile je
Bild. Die erste Spalte enthält das Label, die zweite den Zeitpunkt der
Aufnahme, und die Spalten `p0` bis `p4799` enthalten die 4800 Temperaturen
in °C, Zeile für Zeile von oben links, 80 Pixel je Zeile. „CSV laden“ holt
eine solche Datei zurück in die Anwendung, etwa um an einem anderen Rechner
weiterzumachen oder die Bilder mehrerer Gruppen zusammenzulegen.
