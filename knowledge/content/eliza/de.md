---
title: ELIZA mit änderbaren Regeln
summary: >-
  Du unterhältst dich mit Weizenbaums ELIZA von 1966, siehst unter jeder
  Antwort, welches Schlüsselwort, welches Muster und welche Vorlage sie
  erzeugt haben, und änderst oder erweiterst die Regeln ihres Skripts, bis
  sie so antwortet, wie du willst.
objectives:
  intro: "An diesem Demonstrator unterhältst du dich mit ELIZA und änderst ihre Regeln selbst und kannst danach:"
  goals:
    - "erklären, wie ELIZA aus einem Schlüsselwort, einem Muster und einer Vorlage eine Antwort baut"
    - "eine Antwort von ELIZA auf die Zeile des Skripts zurückführen, die sie erzeugt hat"
    - "eine eigene Regel mit Schlüsselwort, Muster und Vorlage schreiben"
    - "an einem eigenen Satz zeigen, wo von Hand geschriebene Regeln versagen"
translation_of: en
based_on: 2026-12-08
---

**Ziel:** Du findest heraus, wie weit ein Gespräch trägt, das auf nichts als
aufgeschriebenen Regeln beruht, und du siehst, dass sich jede Antwort von
ELIZA auf eine Zeile ihres Skripts zurückführen lässt.

**So geht es:** Schreib einen Satz auf Englisch und schick ihn ab, oder
klick einen der Sätze unter dem Eingabefeld an. ELIZA antwortet mit dem
Skript DOCTOR, in dem sie eine Psychotherapeutin spielt, und unter jeder
Antwort sagt eine kleine Zeile, wie sie darauf kam: welche Schlüsselwörter
sie gefunden hat, welches davon mit seinem Rang gewonnen hat, welches Muster
deinen Satz in nummerierte Teile geschnitten hat und welche Vorlage daraus
die Antwort gebaut hat. Ein Klick auf ein Muster oder eine Vorlage markiert
ihre Zeile im Skript unter dem Gespräch.

Das Skript ist reiner Text, und jede Änderung gilt sofort. Ist eine Zeile
falsch, nennt die Seite sie, und ELIZA antwortet weiter mit der letzten
Fassung, die funktioniert hat. Deine Änderungen bleiben in diesem Browser,
und „Zurück zum Original“ holt das Skript DOCTOR zurück. Die Tabelle unter
„So ist ein Skript aufgebaut“ zeigt jede Art von Zeile.

## Was du ausprobieren kannst

1. Frag ELIZA nach etwas, für das sie keine Regel hat, etwa nach dem Wetter,
   und lies, was die Zeile unter ihrer Antwort sagt.
2. Schreib ein eigenes Schlüsselwort, etwa `key: cat 20` mit dem Muster
   `decomp: * my cat *` und einer Vorlage wie `reasmb: What do you feel when your cat (4)?`,
   und erzähl ihr dann etwas über deine Katze.
3. Gib einem der vorhandenen Schlüsselwörter einen höheren Rang und such
   einen Satz, dessen Antwort sich dadurch ändert.
4. Schreib einen Satz, an dem der Tausch der Pronomen scheitert, sodass die
   Antwort falsch klingt, und finde im Skript heraus, warum.

## Wie nah es am Original ist

Der Mechanismus folgt Weizenbaums Aufsatz
[[eliza-weizenbaum-1966|ELIZA: ein Computerprogramm zur Untersuchung der Kommunikation in natürlicher Sprache]]:
Schlüsselwörter mit Rang, Muster, in denen jedes Element ein nummerierter
Teil ist, Vorlagen, die der Reihe nach drankommen, getauschte Pronomen in
den Teilen, ein Gedächtnis für Sätze mit „my“ und neutrale Sätze, wenn
nichts passt. Das Skript DOCTOR hier ist eine gekürzte Fassung seines
Skripts. Die Schreibweise mit `key:`, `decomp:` und `reasmb:` folgt den
späteren Nachbauten von ELIZA, weil sie leichter zu lesen ist als die
Listenschreibweise des Originals, und Weizenbaums ELIZA lief auf einem
Großrechner am MIT, nicht im Browser.

Die Lektion [[rules-vs-learning]] ordnet ELIZA unter die Programme ein,
deren Verarbeitung ein Mensch als Regeln aufgeschrieben hat.

```eliza
```
