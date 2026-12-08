---
title: "Quiz: Regeln oder Lernen"
summary: >-
  Zehn Fragen zur Lektion über Regeln und Lernen, jede Antwort mit ihrer
  Begründung. Die Fragen stammen aus dem Pool des Moduls und haben das Format
  seiner Klausur.
translation_of: en
based_on: 2026-12-08
---

## Welches Problem lässt sich zuverlässig mit Regeln lösen, die ein Mensch aufschreibt? {#rl-001}

- [ ] Entscheiden, ob eine E-Mail Spam ist.
  > Jede Regel für Spam trifft auch echte Mails, etwa „free“ in einer Nachricht der Bank.
- [ ] Eine handgeschriebene Ziffer erkennen.
  > Schon eine um einen Pixel verschobene Ziffer passt nicht mehr zur Vorlage einer Regel.
- [x] Eine Temperatur von Grad Celsius in Grad Fahrenheit umrechnen.
  > Richtig: Die Formel f = c × 9 / 5 + 32 stimmt für jede Eingabe, ohne Ausnahme.
- [ ] Eine Katze auf einem Foto erkennen.
  > Eine zusammengerollte Katze zeigt weder spitze Ohren noch vier Beine; Regeln dafür scheitern an den Ausnahmen.

## Schach besteht nur aus einfachen Regeln. Warum kann ein Programm trotzdem nicht den besten Zug finden, indem es alle Zugfolgen bis zum Ende durchrechnet? {#rl-002}

- [ ] Die Regeln des Schachs sind zu kompliziert, um sie zu programmieren.
  > Die Regeln für einen Zug passen auf eine Seite; schwierig ist die Menge der Zugfolgen.
- [x] Jeder Zug vervielfacht die Möglichkeiten; es gibt etwa 10¹²⁰ mögliche Partien.
  > Richtig: Schon nach sechs Zügen sind es 119 Millionen Partien, und keine Rechenleistung reicht für alle.
- [ ] Ein Computer kann Schachstellungen nicht darstellen.
  > Eine Stellung ist leicht darzustellen, etwa als Tabelle mit 64 Feldern.
- [ ] Eine Schachpartie hat kein Ende, deshalb gibt es nichts zu berechnen.
  > Jede Partie endet nach den Regeln, etwa durch Matt, Patt oder Remis; es sind nur unvorstellbar viele.

## Wie wählte der Schachcomputer Deep Blue, der 1997 Garri Kasparow schlug, seine Züge? {#rl-003}

- [ ] Er hatte aus Millionen Partien gegen sich selbst gelernt.
  > So lernten erst spätere Programme wie AlphaZero; Deep Blue arbeitete mit Regeln.
- [ ] Er rechnete jede mögliche Partie bis zum Ende durch.
  > Das ist bei etwa 10¹²⁰ Partien unmöglich, auch mit 200 Millionen Stellungen pro Sekunde.
- [ ] Er wählte zufällig unter den erlaubten Zügen und nahm schlechte Züge zurück.
  > Im Schach lässt sich kein Zug zurücknehmen; Deep Blue bewertete die Züge, bevor es zog.
- [x] Er rechnete einige Züge voraus und bewertete die Stellungen mit Regeln, die Großmeister formuliert hatten.
  > Richtig: Gelernt hat Deep Blue nichts; es verband viel Rechenleistung mit Regeln von Menschen.

## Eine Regel sagt „Orange“, wenn mehr als 30 % der Pixel orange sind. Ein Basketball kommt auf 84 %, eine grüne Orange auf 0 %. Was zeigt das? {#rl-004}

- [x] Die Regel scheitert an Fällen, die beim Aufschreiben niemand vorhergesehen hat.
  > Richtig: Für solche Probleme findet niemand Regeln, die für alle Fälle funktionieren.
- [ ] Die Schwelle ist zu niedrig; mit 90 % stimmt die Regel für alle Bilder.
  > Mit 90 % würde der Ball zwar abgelehnt, aber die grüne und die geschälte Orange blieben unerkannt.
- [ ] Die Kamera misst die Farben falsch.
  > Die Anteile sind richtig gemessen; ein Basketball ist eben orange.
- [ ] Die Regel funktioniert; der Basketball ist eine seltene Ausnahme, die keine Rolle spielt.
  > Die Regel liegt bei drei von vier Bildern falsch, auch bei echten Orangen.

## Das Expertensystem MYCIN diagnostizierte Blutinfektionen in Studien so gut wie Fachärzte. Warum wurde es trotzdem nie in Kliniken eingesetzt? {#rl-005}

- [ ] Es hatte aus falschen Patientendaten gelernt.
  > MYCIN lernte nichts aus Daten; es arbeitete mit rund 600 Wenn-Dann-Regeln.
- [ ] Es brauchte für jede Diagnose mehrere Tage Rechenzeit.
  > Die Rechenzeit war nicht der Grund; das Problem waren Fälle, die nicht ins Schema passten.
- [x] Fälle außerhalb seiner Regeln brachten es an seine Grenzen, und jede Änderung brauchte Fachleute, die Regeln umschrieben.
  > Richtig: Regelsysteme scheiterten selten an der Logik, sondern an der Pflege; dazu kam die ungeklärte Haftung.
- [ ] Seine Regeln widersprachen sich, sodass es zufällige Antworten gab.
  > Ein Regelsystem antwortet bei gleicher Eingabe immer gleich; MYCIN war in Studien treffsicher.

## Was sind beim maschinellen Lernen die Trainingsdaten? {#rl-006}

- [ ] Die Regeln, die ein Mensch für das Modell aufgeschrieben hat.
  > Beim Lernen schreibt niemand die Regeln des Modells; sie entstehen aus den Beispielen.
- [x] Beispiele von Eingaben zusammen mit der jeweils richtigen Ausgabe, dem Label.
  > Richtig: Aus diesen Paaren macht der Lernalgorithmus das trainierte Modell.
- [ ] Die neuen Eingaben, für die das fertige Modell eine Vorhersage macht.
  > Das ist die Inferenz; die Trainingsdaten kommen davor und tragen die richtigen Antworten mit.
- [ ] Die Zahlen, die im trainierten Modell gespeichert sind.
  > Diese Zahlen sind das Ergebnis des Trainings, nicht seine Daten.

## Ein Spamfilter hat 100 Mails gezählt: 20 von 25 Spam-Mails und 5 von 75 normalen Mails enthalten „buy“. Eine neue Mail enthält „buy“, andere Wörter bleiben unbeachtet. Welcher Anteil solcher Mails ist Spam? {#rl-007}

- [ ] 0,25, denn 25 der 100 Mails sind Spam.
  > Das ist der Anteil von Spam unter allen Mails; die neue Mail enthält aber „buy“.
- [ ] 0,2, denn 20 von 100 Mails sind Spam mit „buy“.
  > Gefragt ist der Anteil unter den Mails mit „buy“, das sind nur 25 Mails.
- [ ] 0,067, denn 5 von 75 normalen Mails enthalten „buy“.
  > Das ist der Anteil von „buy“ unter den normalen Mails, nicht der Anteil von Spam.
- [x] 0,8, denn 20 der 25 Mails mit „buy“ sind Spam.
  > Richtig: 20 / (20 + 5) = 0,8, also 80 %.

## Was unterscheidet Training und Inferenz? {#rl-008}

- [x] Im Training entsteht das Modell einmal aus den Trainingsdaten, bei der Inferenz wird das fertige Modell auf neue Eingaben angewendet.
  > Richtig: Training kommt einmal vorab, Inferenz bei jeder neuen Eingabe.
- [ ] Bei der Inferenz lernt das Modell, im Training beantwortet es Fragen.
  > Es ist umgekehrt: Gelernt wird im Training, angewendet bei der Inferenz.
- [ ] Im Training schreibt ein Mensch Regeln, bei der Inferenz lernt das Modell aus Daten.
  > Beim maschinellen Lernen schreibt niemand die Regeln des Modells, und gelernt wird nur im Training.
- [ ] Es gibt keinen Unterschied; Inferenz ist ein anderes Wort für Training.
  > Die beiden Phasen sind getrennt; ein Sprachmodell lernt nicht aus jeder Frage, die man ihm stellt.

## Welches System gehört zur künstlichen Intelligenz, aber nicht zum maschinellen Lernen? {#rl-009}

- [ ] Ein Spamfilter, der Wörter in gekennzeichneten Mails zählt.
  > Der Filter lernt aus Beispielen mit Labels und ist damit maschinelles Lernen.
- [x] Ein Schachprogramm, das mit Regeln von Großmeistern spielt.
  > Richtig: Es löst eine Aufgabe, für die man sonst menschliche Intelligenz bräuchte, hat aber nichts aus Daten gelernt.
- [ ] Ein Chatmodell wie ChatGPT.
  > Ein Chatmodell ist KI, maschinelles Lernen und Deep Learning zugleich.
- [ ] Ein Bildmodell, das mit Teachable Machine aus eigenen Fotos trainiert wurde.
  > Dieses Modell lernt aus Beispielen und gehört damit zum maschinellen Lernen.

## Welche Schwäche hat ein gelerntes Modell typischerweise im Vergleich zu aufgeschriebenen Regeln? {#rl-010}

- [ ] Es scheitert an der ersten Ausnahme, die beim Aufschreiben niemand vorhergesehen hat.
  > Das ist die Schwäche von Regeln; gelernte Modelle kommen mit Ausnahmen besser zurecht.
- [ ] Für jede Änderung muss ein Experte seine Regeln von Hand umschreiben.
  > So erging es Expertensystemen wie XCON; ein gelerntes Modell lernt aus neuen Daten.
- [x] Es braucht viele Beispiele mit Labels und kann nicht sagen, warum es so entschieden hat.
  > Richtig: Ein gelerntes Modell ist schwer zu durchschauen, und ohne Daten gibt es kein Modell.
- [ ] Es funktioniert nur bei klar abgegrenzten Problemen ohne Unschärfe.
  > Genau dort sind Regeln stark; gelernte Modelle vertragen gerade unordentliche Daten.
