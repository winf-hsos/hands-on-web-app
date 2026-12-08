---
title: "ELIZA: ein Computerprogramm zur Untersuchung der Kommunikation in natürlicher Sprache"
summary: >-
  1966 beschreibt Joseph Weizenbaum ELIZA, ein Programm, das sich mit Menschen
  auf Englisch unterhält, allein mit Schlüsselwörtern und Regeln zum Umbauen
  ihrer Sätze, und fragt, warum es so viel mehr zu verstehen scheint, als es
  versteht.
translation_of: en
based_on: 2026-12-08
---

Joseph Weizenbaum schrieb ELIZA zwischen 1964 und 1966 am MIT und beschrieb
das Programm in diesem Paper. Es führt ein Gespräch auf Englisch, bei dem der
Mensch einen Satz eintippt und ELIZA antwortet, und es kommt dabei ohne
jedes Wissen über die Welt aus. ELIZA ist eines der ersten Chatprogramme und
bis heute das beste Beispiel dafür, wie weit aufgeschriebene Regeln bei
Sprache tragen und wo sie enden.

## Wie ELIZA arbeitet

ELIZA liest den Satz, den es bekommt, und sucht nach **Schlüsselwörtern**
wie „mother“, „always“ oder „I remember“. Jedes Schlüsselwort hat einen
Rang, damit das wichtigste gewinnt, wenn ein Satz mehrere enthält. Zu jedem
Schlüsselwort gehören **Zerlegungsregeln**, also Muster, die den Satz in
Teile schneiden, und **Zusammensetzungsregeln**, also Vorlagen, die aus
diesen Teilen eine Antwort bauen. Ein Muster wie „… you … me“ zerlegt
„I think you hate me“ in Stücke, und eine Vorlage wie „what makes you think
I … you“ setzt sie wieder zusammen zu „what makes you think I hate you“.
Wörter wie „I“ und „you“ werden dabei vertauscht, sodass die Antwort den
Menschen wieder anspricht.

Passt kein Schlüsselwort, greift ELIZA auf neutrale Floskeln wie „please go
on“ zurück oder holt etwas hervor, das der Mensch früher gesagt hat und das
Weizenbaums Programm genau dafür aufbewahrt. Schlüsselwörter und Regeln
stehen nicht im Programm selbst, sondern in einem **Skript**, einem
getrennten Datensatz, sodass dasselbe Programm mit verschiedenen Skripten
verschiedene Rollen spielen kann.

## Warum ein Psychotherapeut

Das bekannteste Skript, DOCTOR, lässt ELIZA einen Psychotherapeuten im Stil
von Carl Rogers spielen, der vor allem zurückgibt, was der Klient sagt, meist
als Frage. Weizenbaum wählte diese Rolle mit Absicht: Ein solcher Therapeut
darf „tell me more about your family“ antworten, ohne etwas über Familien zu
wissen, und niemand wundert sich. Die Rolle verdeckt die Lücken im Wissen des
Programms, und der Mensch auf der anderen Seite füllt sie mit eigener
Bedeutung.

## Was Weizenbaum zeigen wollte

Das Paper endet mit einer Warnung statt mit einem Triumph. Viele, die mit
ELIZA sprachen, waren überzeugt, dass es sie verstand, auch nachdem man
ihnen erklärt hatte, wie es funktioniert. Weizenbaum beschreibt das
Programm, um ihm den Zauber zu nehmen: Wer die Schlüsselwörter und Vorlagen
sieht, bei dem fällt der Eindruck von Verständnis in sich zusammen. Später
schrieb er ein ganzes Buch darüber, wie bereitwillig Menschen Maschinen
Verständnis zuschreiben, *Die Macht der Computer und die Ohnmacht der
Vernunft* (1976, deutsch 1977).

## Heute lesen

Das Paper ist kurz und ohne Vorwissen im Programmieren lesbar; die Beispiele
für Muster und Vorlagen genügen, um ihm zu folgen. Es lohnt sich, es neben
einem Gespräch mit einem heutigen Chatmodell zu lesen. Beide antworten in
flüssiger Sprache, kommen aber auf entgegengesetztem Weg dahin: ELIZA über
eine Liste von Schlüsselwörtern und Regeln, die ein Mensch aufgeschrieben
hat und die jeder einsehen kann, ein Chatmodell über Milliarden von Zahlen,
die aus Texten gelernt sind, die niemand geschrieben hat und niemand ablesen
kann. Die Lektion [[rules-vs-learning|Regeln oder Lernen]] stellt beides
nebeneinander, und in [[eliza|ELIZA mit änderbaren Regeln]] kannst du dich
selbst mit dem Skript DOCTOR unterhalten, sehen, welche Regel jede Antwort
erzeugt hat, und die Regeln ändern.
