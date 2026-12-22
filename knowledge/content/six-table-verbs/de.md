---
title: "Sechs Verben formen eine Tabelle um: von select bis summarize"
summary: >-
  Eine animierte Tabelle mit Getränken beantwortet in sechs Schritten eine
  Frage, nämlich wo Milch am günstigsten ist: `select()`, `filter()`,
  `mutate()`, `arrange()`, `group_by()` und `summarize()`. Jedes Verb ist eine
  Bewegung derselben Zeilen und Spalten, und zusammen ergeben sie eine
  Pipeline.
translation_of: en
based_on: 2026-12-22
---

Gesprochen und untertitelt ist das Video auf Deutsch, die Beschriftungen im
Bild sind englisch.

Das Video beginnt mit einer Tabelle von zehn Getränken aus drei Läden, mit den
Spalten `id`, `shop`, `type`, `pack`, `liters` und `price`, und fragt, wo Milch
am günstigsten ist. Die Daten sind für das Video erfunden.

1. `select(shop, type, liters, price)` behält vier Spalten, während `id` und
   `pack` wegklappen und die übrigen zusammenrücken.
2. `filter(type == "milk")` prüft jede Zeile. Die sechs Milchzeilen bleiben,
   die vier anderen gleiten hinaus.
3. Der kleinste Preis, 0,55 Euro, sieht nach dem besten Angebot aus, aber in
   der Packung steckt nur ein Viertelliter. Deshalb teilt
   `mutate(per_liter = price / liters)` den Preis durch die Liter und hängt
   eine neue Spalte an, aus der Balken wachsen.
4. `arrange(per_liter)` sortiert die Zeilen, und das vermeintliche Schnäppchen
   rutscht mit 2,20 Euro je Liter von ganz oben nach ganz unten.
5. `group_by(shop)` bewegt nichts. Die Zeilen nehmen nur die Farbe ihres Ladens
   an, denn R merkt sich jetzt, welche von ihnen zusammengehören.
6. `summarize(mean_price = mean(per_liter))` faltet jede Gruppe zu einer
   einzigen Zeile mit ihrem Mittelwert zusammen: 1,00 Euro im Hofladen (`farm`),
   1,20 im Supermarkt (`market`) und 2,00 am Bahnhof (`station`). Am
   günstigsten ist der Hofladen.

Jeder Schritt nimmt eine Tabelle und gibt wieder eine zurück. Deshalb reiht das
Video alle sieben Tabellen zu einer Kette auf und zeigt darunter die Pipeline:

```r static
drinks |>
  select(shop, type, liters, price) |>
  filter(type == "milk") |>
  mutate(per_liter = price / liters) |>
  arrange(per_liter) |>
  group_by(shop) |>
  summarize(mean_price = mean(per_liter))
```

Am Schluss streicht das Video `group_by(shop)` durch und fragt, wie viele
Zeilen `summarize()` jetzt zurückgibt. Es ist nur eine, mit dem Mittelwert
aller sechs Zeilen, 1,40 Euro je Liter.

Die Lektion [[data-transformation-basics]] führt die sechs Operationen ein und
nennt ihre Namen in anderen Werkzeugen.
