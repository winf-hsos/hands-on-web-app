---
title: "Warum Mittelwerte schwanken: Stichproben und Standardfehler"
summary: >-
  Eine animierte Erklärung, warum jede Umfrage einen etwas anderen Mittelwert
  liefert, wie sich die Mittelwerte vieler Umfragen zu einem Hügel stapeln,
  dessen Breite der Standardfehler ist, und was ein Balken von zwei
  Standardfehlern nach jeder Seite aussagt.
translation_of: en
based_on: 2026-12-22
---

Gesprochen und untertitelt ist das Video auf Deutsch, die Beschriftungen im
Bild sind englisch.

Das Video lässt 25 zufällig ausgewählte Menschen eine Milchmarke von −2 bis +2
bewerten. Jeder Mensch ist ein Punkt, und die 25 Antworten verschmelzen zu
einem einzigen Punkt, ihrem Mittelwert. 25 andere Menschen ergeben einen
anderen Mittelwert, der auf derselben Skala woanders landet. Die Bewertungen
sind für das Video simuliert.

Wiederholt man die Umfrage immer wieder, stapeln sich die Mittelwerte zu einem
Hügel, in dessen Mitte der Mittelwert aller Menschen liegt. Die Breite des
Hügels zeigt, wie weit eine einzelne Umfrage typischerweise danebenliegt, und
das ist der Standardfehler. Mit 100 statt 25 Menschen je Umfrage rücken
dieselben Punkte zu einem halb so breiten Hügel zusammen, viermal so viele
Menschen halbieren also den Standardfehler.

In Wirklichkeit gibt es nur eine Umfrage, und den Hügel sieht niemand. Deshalb
zeigt ein Balken um den Mittelwert, zwei Standardfehler nach jeder Seite, wie
genau er ist. Das Video stapelt hundert solche Balken: 95 treffen den
Mittelwert aller Menschen, und 5 verfehlen ihn, was ungefähr der Faustregel
entspricht.

Am Schluss fragt das Video, wie viele Menschen nötig sind, damit der Balken für
100 Menschen nur noch halb so lang ist. Die Antwort lautet viermal so viele,
also 400.

Die Lektion [[showing-uncertainty]] berechnet den Standardfehler in R und
zeichnet die Balken mit ggplot2.
