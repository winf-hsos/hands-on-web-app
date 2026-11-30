---
title: Protokolle
summary: >-
  Bisher hat der Kursserver dem Empfänger gesagt, wann eine Nachricht beginnt
  und wie lang sie ist. Diese Lektion zeigt, was ein laufender Empfänger
  braucht, sobald diese Hilfe wegfällt: eine Präambel, die der Raum nicht
  nachahmen kann, ein Längenfeld oder eine Endmarke, einen Zustand, der sich
  merkt, ob er wartet oder liest, und eine Regel für den Fall, dass das Ende
  nie kommt. All das ist eine Absprache, und sie ist erst vollständig, wenn
  jemand, der dich nicht kennt, danach einen Empfänger bauen kann.
objectives:
  intro: "Am Beispiel einer Strecke, die Farben mit einer LED sendet und mit einem Sensor misst, zeigt dir diese Lektion, wie ein Empfänger Anfang und Ende einer Nachricht selbst findet, und danach kannst du:"
  goals:
    - "erklären, warum ein Strom von Messwerten ohne Rahmen nichts bedeutet, und die drei Fragen nennen, die ein Protokoll beantworten muss"
    - "erklären, was eine Präambel ist, warum sie aus aktiven Farben besteht und warum ein einzelnes Symbol nicht genügt"
    - "berechnen, welchen Anteil der gesendeten Symbole der Rahmen einnimmt, und begründen, warum kurze Nachrichten am meisten dafür zahlen"
    - "Längenfeld und Endmarke nach ihrem Preis vergleichen und erklären, warum ein Codebuch mit 27 Gruppen keinen Platz für eine Endmarke lässt"
    - "einen Empfänger mit einer Zustandsvariablen für Warten und Lesen in Python schreiben und erklären, warum er nach jeder Nachricht zurück ins Warten muss"
    - "erklären, warum ein Empfänger ohne Abbruchregel nach einer unterbrochenen Nachricht jede weitere verliert"
    - "eine Spezifikation daran prüfen, ob jemand, der dich nicht kennt, danach einen Empfänger bauen könnte"
    - "an einer HTTP-Anfrage zeigen, wo sie eine Endmarke und wo ein Längenfeld verwendet, und erklären, warum Ethernet, IP, TCP und HTTP jeweils einen eigenen Rahmen haben"
translation_of: en
based_on: 2026-11-30
---

![Folien: Protokolle](item:protocols-slides)

Ein Notruf über Seefunk beginnt immer mit dreimal „Mayday“. Das hat nichts
mit Ordnungsliebe zu tun: Der Kanal rauscht, und niemand weiß, wann ein Ruf
beginnt. Ein einzelnes Wort geht unter oder könnte Zufall sein, während drei
gleiche Wörter hintereinander ein Muster sind, das Rauschen nicht erzeugt.
Danach hat der Ruf eine feste Form: der Name des Schiffs, seine Position, was
passiert ist und welche Hilfe es braucht, so legen es die
[Regeln für den Seefunk](https://www.law.cornell.edu/cfr/text/47/80.314) fest. Seeleute haben das lange vor den Computern festgelegt, weil ohne Form
nichts ankommt, und genau das braucht dein Empfänger, sobald ihm niemand
mehr sagt, wann er hinhören soll.

## Bisher hat der Server „jetzt“ gesagt

In [[lifi-challenge-2|Challenge 2]] übernehmen der Kursserver und `run_test`
zwei Aufgaben für dich, die leicht zu übersehen sind. Sie starten `send_text` und
`receive_text` im selben Moment, sodass der Empfänger genau dann zu lesen
beginnt, wenn die erste Farbe kommt, und sie übergeben `receive_text` die Zahl
der Zeichen, sodass der Empfänger weiß, wann der Satz zu Ende ist. Den Takt
hält dein eigener Code, aber Anfang und Länge kommen von außen.

Beide Hilfen fallen jetzt weg. Der Empfänger läuft schon, bevor der Sender
anfängt, und niemand sagt ihm, wie lang die Nachricht ist. Er sieht ständig
Messwerte, denn der Raum ist nie dunkel.

![Eine Reihe aus siebzig schmalen Zellen. Die meisten sind unterschiedlich hell grau, das Licht des Raums, einige schwach rötlich. In der Mitte sind neun Zellen deutlich rot, grün und blau: die Nachricht. Über ihrer ersten und ihrer letzten Zelle steht ein gelbes Fragezeichen.](figure:stream "Was ein laufender Empfänger sieht: links und rechts der Raum, irgendwo in der Mitte die Nachricht. Nichts an den Messwerten selbst sagt, wo sie beginnt und wo sie aufhört.")

Um diesen Satz dreht sich die Lektion: Ein Strom von Messwerten ohne Rahmen
bedeutet nichts. Aus Messwerten wird erst eine Nachricht, wenn beide Seiten
wissen, wo sie beginnt, wo sie endet und was sie bedeutet. Diesen Rahmen
liefert kein Sensor, also müssen Sender und Empfänger ihn vereinbaren, und
die Vereinbarung muss drei Fragen beantworten. Wo beginnt eine Nachricht? Wo
endet sie? Und was macht der Empfänger, wenn etwas schiefgeht, etwa wenn ein
erwartetes Muster nie kommt? Die dritte Frage vergessen alle, weil sie im
Normalfall nie auffällt.

## Der Anfang: die Präambel

Probier es zuerst mit Menschen aus. Jede Farbe steht für einen Buchstaben,
Rot für M, Grün für E, Blau für A und Gelb für T, und ein Bildschirm zeigt
eine Farbe nach der anderen. In der ersten Runde steckt ein Wort aus vier
Buchstaben in fünfzehn Farben, die sich als `TAEMATEAMEATAME` lesen. `MATE`,
`TEAM`, `MEAT` und `TAME` passen alle, und nichts sagt, welches gesendet
wurde. In der zweiten Runde vereinbaren beide Seiten vorher, dass das Wort
nach Rot, Blau, Rot, Blau, Rot, Blau folgt, und jetzt finden alle sofort
dasselbe Wort, weil die vereinbarte Folge sagt, wo es beginnt.

Diese Folge heißt **Präambel**: ein vereinbartes Muster vor der Nachricht, das
keine Information trägt und nur sagt „ab hier“. Sie ersetzt den Server,
der bisher „jetzt“ gesagt hat.

![Dieselbe Reihe von Zellen. Vor der Nachricht wechseln sich jetzt sechs Zellen rot und blau ab, weiß umrahmt und mit Präambel beschriftet. Das gelbe Fragezeichen steht nur noch am Ende der Nachricht.](figure:preamble "Derselbe Strom mit dem vereinbarten Muster vor der Nachricht. Die Präambel trägt nichts, ihre ganze Aufgabe ist, erkennbar zu sein.")

Zwei Eigenschaften machen eine Präambel brauchbar: Beide Seiten haben sie
vereinbart, und im Rauschen kommt sie nicht vor. Daraus folgen zwei Dinge.
Das erste ist, dass eine Präambel aus aktiven Farben besteht und nicht aus
Hell und Dunkel. Eine ausgeschaltete LED sieht für den Sensor genauso aus wie
der Raum, also wäre ein Muster mit einem Aus-Anteil zur Hälfte Rauschen. Die
Vorlage von Challenge 2 zeigt dieselbe Falle von der anderen Seite: Ihr
Codebuch sendet ein Leerzeichen als fünfmal `off`, und ein Empfänger, dem
niemand mehr sagt, wann er hinhören soll, kann dieses Leerzeichen nicht vom
Raum unterscheiden. Das zweite ist, dass ein einzelnes Symbol nicht genügt.

![Zwei Reihen mit demselben Raumlicht. Oben ist das Anfangsmuster ein einzelnes Rot, und gelbe Marken zeigen vor dem echten Anfang auf drei schwach rötliche Zellen des Raums, jede mit Fehlstart beschriftet. Unten ist das Anfangsmuster dreimal Rot-Blau, und eine einzige gelbe Marke zeigt auf die echte Präambel.](figure:one-red "Dasselbe Rauschen zweimal. Ein einzelnes Rot entsteht im Raum immer wieder von selbst, sechs abwechselnde Symbole praktisch nie.")

Je länger das Muster, desto seltener ahmt der Zufall es nach. Wären die
Messwerte des Raums rein zufällig, zählte allein die Länge, denn jede
bestimmte Folge aus sechs Symbolen wäre gleich selten. Raumlicht ist aber
nicht zufällig: Es ändert sich langsam und bleibt lange auf einem Wert.
Sechsmal dieselbe Farbe oder sechsmal aus kann der Raum deshalb liefern, einen
ständigen Wechsel zwischen zwei aktiven Farben nicht. Wer gegen Fehlstarts
kämpft, ändert die Absprache und nicht die
Verstärkung oder die Integrationszeit des Sensors, denn die heben das
Rauschen genauso an wie das Signal.

## Wenn die Daten aussehen wie der Anfang

Jede Spezifikation muss eine Frage beantworten: Was geschieht, wenn die
Präambel zufällig mitten in einer Nachricht auftaucht?

![Eine Reihe von Zellen mit der weiß umrahmten Präambel vor der Nachricht. Weiter rechts, mitten in den Daten, erscheinen dieselben sechs abwechselnd roten und blauen Zellen noch einmal, gelb gestrichelt umrahmt und beschriftet mit mitten in den Daten und ein neuer Anfang?](figure:lookalike "Das vereinbarte Muster erscheint ein zweites Mal, mitten in den Daten. Ein Empfänger, der ständig danach sucht, hält das für einen neuen Anfang, verwirft, was er hatte, und beginnt mittendrin von vorn.")

Das Problem ist echt, und es gibt mehr als eine gute Antwort. Die Präambel zu
verlängern, gehört nicht dazu, denn das senkt die Wahrscheinlichkeit, ohne
das Problem zu beseitigen. Es hilft, nur während des Wartens nach dem Muster
zu suchen und es während des Lesens zu übergehen, oder ein Längenfeld zu
senden, damit der Empfänger zählt statt sucht, oder eine Farbe für den Rahmen
zu reservieren und aus den Daten zu streichen, sodass das Muster in den Daten
gar nicht vorkommen kann. Deine Spezifikation muss sich für eine Antwort
entscheiden und sie aufschreiben.

## Das Ende: Längenfeld oder Endmarke

In einer dritten Runde desselben Spiels dürfen die Wörter beliebig lang sein,
und zwei kommen direkt hintereinander, jedes nach der vereinbarten Folge. Das
erste ist leicht, denn es endet dort, wo die Folge wiederkommt. Das zweite
kann `TEA`, `TEAM` oder `TEAMEAT` sein, weil danach nichts ein Ende markiert.
Es gibt zwei Wege, es zu markieren.

![Zwei Reihen von Zellen, beide mit HI. Oben, beschriftet mit Längenfeld: sechs rote und blaue Zellen für die Präambel, drei Zellen mit Länge 2, rot rot blau mit den Ziffern 0 0 2 darin, darunter klein die Erklärung Rot 0, Grün 1, Blau 2, Ziffern zur Basis 3: 0 · 9 + 0 · 3 + 2 = 2; je drei für H und I; daneben zählt der Empfänger 2 Zeichen, Vorteil: der Text darf jede Farbe nutzen; Nachteil: das Feld muss fehlerfrei ankommen und zählt nur bis 26. Unten, beschriftet mit Endmarke: die Präambel, je drei Zellen für H und I und eine weiße Zelle mit Ende; daneben liest der Empfänger bis Weiß, Vorteil: Nachrichten beliebiger Länge; Nachteil: Weiß darf im Text nie vorkommen.](figure:framing "Zwei Wege, das Ende von HI zu markieren. Das Längenfeld sagt vorab, wie viele Zeichen folgen, die Endmarke kommt nach dem letzten.")

Ein **Längenfeld** sagt, wie viele Zeichen folgen, und der Empfänger zählt
mit. Wird das Feld falsch gelesen, schneidet er die ganze Nachricht an der
falschen Stelle ab, und die Größe des Felds setzt eine Grenze: Eine Gruppe
aus drei Symbolen in drei Farben hat 27 Werte und zählt damit bis 26 Zeichen.
Eine **Endmarke** ist ein vereinbartes Symbol nach dem letzten Zeichen, und
der Empfänger hört auf, sobald sie kommt. Ihr Preis ist dieselbe Frage wie bei
der Präambel, denn die Marke darf im Text nicht vorkommen.

Hier kommt das Codebuch aus Challenge 2 ins Spiel. Mit drei Farben und drei
Symbolen je Zeichen gibt es genau 3 · 3 · 3 = 27 Gruppen für die 27 Zeichen
von A bis Z und das Leerzeichen.

![Siebenundzwanzig kleine Gruppen aus drei farbigen Quadraten in drei Reihen zu neun, unter jeder ihr Zeichen: Leerzeichen, A, B und so weiter bis Z. Darunter in Gelb: 3 mal 3 mal 3 gleich 27 Gruppen für 27 Zeichen, keine bleibt für eine Endmarke übrig.](figure:groups "Ein Codebuch mit drei Farben und drei Symbolen je Zeichen. Jede Gruppe ist ein Zeichen, also ist auch jede Endmarke aus diesen Farben ein Zeichen.")

Jede Gruppe steht schon für ein Zeichen, also würde eine Endmarke aus diesen
drei Farben als Text gelesen. Es gibt zwei saubere Auswege. Der eine ist ein
**reserviertes Symbol**, eine vierte Farbe wie Weiß, die im Text nie
vorkommt und deshalb das Ende eindeutig markieren kann. Der andere ist ein
größeres Codebuch: Mit vier Farben gibt es 4 · 4 · 4 = 64 Gruppen, von denen
37 frei sind, und eine davon kann als Endmarke dienen. Beides kostet etwas,
entweder eine Farbe, die keinen Text trägt, oder Symbole, die das Codebuch
nicht nutzt.

Zwei Ideen klingen plausibel und funktionieren nicht. Wer sich darauf
verlässt, dass die nächste Präambel das Ende der vorigen Nachricht markiert,
scheitert an der letzten Nachricht, die nie endet. Und der Empfänger kann am
Inhalt nicht erkennen, dass ein Satz vollständig ist, weil er den Inhalt
nicht kennt. Das Ende muss aus der Absprache folgen, nicht aus dem Text.

## Warum ein Weiß am Ende genügt

Eine Präambel braucht sechs Symbole, ist ein einzelnes Weiß am Ende da nicht
viel zu leicht vorzutäuschen? Nein, weil die beiden Stellen verschieden sind.
Den Anfang sucht der Empfänger im Licht des Raums, und zwar die ganze Zeit,
die er wartet, also muss das Muster etwas sein, das der Raum nicht baut. Das
Ende kommt, während er liest, und dann liest er nur die Symbole des Senders in
dessen Takt. Weiß kommt im Text nie vor, also ist es dort eindeutig. Nur eine
Störung mitten in einer Nachricht könnte wie Weiß aussehen, und dann ist
diese Nachricht ohnehin kaputt.

## Was der Rahmen kostet

Der Rahmen ist nicht umsonst, und es lohnt sich, die Zahl auszurechnen. Nimm
ein Team, dessen Codebuch drei Farben und drei Symbole je Zeichen verwendet,
wie in der Abbildung der 27 Gruppen, mit einer Präambel aus sechs Symbolen und
einem Weiß als Endmarke.

![Zwei Reihen von Zellen. Die erste zeigt eine Präambel aus sechs roten und blauen Zellen, achtundvierzig farbige Zellen Text und eine weiße Zelle, beschriftet mit 16 Zeichen, 7 von 55 Symbolen tragen keinen Text, 13 Prozent. Die zweite zeigt dieselbe Präambel, sechs Zellen Text und die weiße Zelle, beschriftet mit 2 Zeichen, 7 von 13 Symbolen tragen keinen Text, 54 Prozent. Unter jeder Reihe benennen Klammern Präambel, Text und Ende.](figure:cost "Derselbe Rahmen um zwei Nachrichten. In beiden Fällen tragen sieben Symbole keinen Text, und es ändert sich nur, wie viel Text sie einrahmen.")

Der Satz `BUSY FROGS DANCE` hat 16 Zeichen, also 48 Symbole Text, und mit dem
Rahmen sendet der Sender 55 Symbole, von denen 7 nichts tragen: etwa 13 %. Um
`HI` stehen dieselben 7 Symbole neben nur 6 Symbolen Text, also 7 von 13,
etwa 54 %. Der Rahmen kostet je Nachricht dasselbe, egal wie lang sie ist,
und deshalb zahlen kurze Nachrichten am meisten dafür. Eine Tafel, die
Zeichen pro Sekunde zählt, sieht den Rahmen als Zeit, in der kein Zeichen
ankommt, und das spricht für wenige lange Nachrichten statt vieler kurzer.

## Ein Programm mit Gedächtnis

Dein Empfänger hat gerade ein Rot erkannt. Was soll er damit anfangen? Das
lässt sich aus dem Messwert allein nicht entscheiden. Solange der Empfänger
auf den Anfang wartet, ist das Rot entweder Raumlicht oder ein Teil der
Präambel, während er eine Nachricht liest, ist dasselbe Rot ein Symbol des
Texts. Derselbe Messwert verlangt je nach Vorgeschichte eine andere Reaktion,
also braucht der Empfänger ein Gedächtnis: einen **Zustand**, der festhält,
wo er gerade ist.

![Zwei Kästen, links wartet und rechts liest. Ein Pfeil von wartet nach liest ist mit Präambel vollständig beschriftet, ein gelber Pfeil zurück mit Endmarke: Nachricht ausgeben, leeren. Unter wartet: sucht die Präambel, verwirft jede andere Farbe; unter liest: behält jede Farbe als Text, bis zur Endmarke.](figure:states "Die zwei Zustände des Empfängers. Solange er wartet, wird alles verworfen, was nicht das Muster ist, und solange er liest, wird alles behalten, bis die Endmarke kommt.")

In Python ist ein Zustand nur eine Variable, mit einem Zweig je Zustand in
der Schleife. Der Empfänger unten geht davon aus, dass `receive_symbol()` bei
jedem Aufruf den Namen der nächsten Farbe zurückgibt, im Takt des Senders, so
wie es dein Empfänger aus Challenge 2 umsetzt; die Präambel ist dreimal
Rot-Blau, und Weiß ist als Endmarke reserviert.

```python
PREAMBLE = ["red", "blue", "red", "blue", "red", "blue"]
END = "white"

state = "waiting"
seen = []
message = []
while True:
    color = receive_symbol()
    if state == "waiting":
        seen = (seen + [color])[-6:]
        if seen == PREAMBLE:
            state = "reading"
    elif state == "reading":
        if color == END:
            print(message)
            state = "waiting"
            message = []
        else:
            message.append(color)
```

Im Zustand `waiting` hält die Liste `seen` die letzten sechs Farben, und die
einzige Prüfung ist, ob sie die Präambel sind. Im Zustand `reading` wird jede
Farbe angehängt, bis die Endmarke kommt, dann wird die Nachricht ausgegeben,
und der Empfänger geht zurück ins Warten. Dieser Rückweg ist wichtiger, als
er aussieht. Ohne die beiden Zeilen `state = "waiting"` und `message = []`
gibt der Empfänger die erste Nachricht aus und bleibt dann in `reading`: Er
hängt Präambel und Text der zweiten Nachricht an die erste an und gibt bei
der nächsten Endmarke alles als eine lange, falsche Nachricht aus. Das
Programm stürzt nicht ab und warnt nicht, deshalb zeigt sich der Fehler erst,
wenn zwei Nachrichten direkt hintereinander kommen.

## Wenn das Ende nie kommt

Jetzt die dritte der drei Fragen. Mitten in einer Nachricht hält jemand eine
Hand in den Strahl, der Rest kommt nie an, und die Endmarke bleibt aus.

![Zwei Reihen von Zellen. Oben, gesendet: Präambel, Daten und ein weißes Feld als Endmarke, gelb gestrichelt umrandet, nach einer Pause die nächste Nachricht. Unten, empfangen: dieselbe Nachricht, aber ab der Endmarke eine Lücke leerer Zellen, beschriftet mit Hand im Strahl, auch hier ist die Stelle der Endmarke gelb umrandet. Weiter rechts beginnt die nächste Nachricht mit ihrer Präambel, und eine gelbe Marke dort sagt nicht gesucht. Darunter ein Zustandsbalken: Nach der Präambel wechselt er von wartet zu einem langen gelben Kasten, liest, bis die Endmarke kommt, der bis zum rechten Rand reicht.](figure:no-end "Die Übertragung bricht ab. Der Empfänger bleibt im Zustand liest, und die nächste Nachricht beginnt vergeblich mit ihrer Präambel, weil er keine mehr sucht.")

Der naheliegende Gedanke ist, dass diese Nachricht verloren ist, was eben
Pech wäre, aber so kommt es nicht. Der Empfänger hängt in `reading` fest und
sucht die Präambel gar nicht mehr, weil er das nur im Warten macht, und so
verliert er nicht diese Nachricht, sondern jede weitere. Die Spezifikation
braucht deshalb eine Abbruchregel: Ist die Endmarke nach einer vereinbarten
Zeit oder Zahl von Symbolen nicht gekommen, verwirft der Empfänger, was er
hat, und geht zurück ins Warten. Gibt er Bruchstücke aus, muss er sie
kennzeichnen, denn eine halbe Nachricht, die als ganze durchgeht, ist
schlimmer als gar keine.

Die Wartezeit ist nicht das einzige Zeichen, an dem ein Empfänger merkt, dass
etwas schiefgegangen ist. Liest er mitten in einer Nachricht „aus“ oder das
Licht des Raums, obwohl der Sender nur aktive Farben schickt, ist der Strahl
unterbrochen. Taucht beim Lesen die Präambel auf, hat vermutlich eine neue
Nachricht begonnen, bevor die alte zu Ende war; das gilt allerdings nur, wenn
die Präambel in den Daten nicht vorkommen kann. Und eine Prüfung am Ende
deckt auf, was unterwegs verloren ging oder verfälscht wurde: Schickt der
Sender vor der Endmarke etwa die Zahl der Zeichen mit, vergleicht der
Empfänger sie mit dem, was angekommen ist. Welches Zeichen ihr auch nehmt, die
Abbruchregel bleibt dieselbe: verwerfen, kennzeichnen, zurück ins Warten.

## Eine Absprache, die jemand anderes umsetzen kann

Nichts an einem Protokoll versteht sich von selbst, und alles muss vor dem
ersten Symbol feststehen: die Symbole, der Anfang, das Ende, die Zeit und der
Fehlerfall. Ein **Protokoll** ist die vollständige Absprache darüber, wie zwei
Seiten Nachrichten austauschen, und seine Probe ist nicht, ob es zwischen
deinen eigenen beiden Geräten läuft, sondern ob jemand, der dich nicht kennt,
allein nach der Beschreibung einen Empfänger bauen kann.

![Eine Karte mit vier Zeilen: Symbole, Rot, Grün, Blau für Daten, Weiß für das Ende; Anfang, Rot Blau Rot Blau Rot Blau; Zeichen, je drei Symbole nach dem beigefügten Codebuch; Ende, ein Weiß. Darunter in Rot: fehlt, wie lange ein Symbol steht; fehlt, was geschieht, wenn das Ende nie kommt.](figure:spec "Eine Spezifikation, die vollständig aussieht. Zwei Zeilen fehlen, und ein Team, das nie mit dir gesprochen hat, scheitert an beiden.")

Die Probe besteht darin, alles zu streichen, was du weißt, aber nicht
aufgeschrieben hast, und zu prüfen, ob der Rest reicht. Die klassische Lücke
ist die Zeit: Symbole, Präambel, Codebuch und Endmarke sind alle da, aber
nicht, wie lange ein Symbol steht. Für dich ist das selbstverständlich,
während die Spezifikation für ein anderes Team nicht umsetzbar ist, weil es
ohne die Symboldauer nicht einmal die Präambel zuverlässig abtasten kann. Die
zweite Lücke ist der Fehlerfall. Ein vollständiges Beispiel erspart mehr
Missverständnisse als jede Menge Prosa, etwa `HI`, ausgeschrieben als alles,
was der Sender überträgt: Rot Blau Rot Blau Rot Blau, dann Rot Blau Blau für
H und Grün Rot Rot für I, dann Weiß. Und wenn der Empfänger eines anderen
Teams deine Nachrichten nicht versteht, während zwischen deinen eigenen
Geräten alles läuft, ist das zuerst ein Befund über dein Dokument.

Echte Netze laufen auf Dokumenten genau dieser Art. Das Transmission Control
Protocol, das den größten Teil des Verkehrs im Internet trägt, wurde 1981 als
RFC 793 aufgeschrieben, und es legt schriftlich dieselbe Art von Fragen fest,
die diese Lektion gestellt hat. Standards entstehen auf dieselbe Weise:
Mehrere funktionierende Lösungen werden verglichen, und eine wird gewählt,
damit alle dieselbe verwenden. Der Seecontainer wurde erst zum Welthandel, als
sich alle auf dieselben Maße einigten, nicht weil diese Maße die besten
waren, sondern weil es dieselben waren. Ein Standard ist eine Absprache
zwischen Menschen, keine technische Notwendigkeit.

## Protokolle, die ihr jeden Tag benutzt

Jedes Mal, wenn ein Browser eine Seite lädt oder ein Formular abschickt,
verwendet er das Hypertext Transfer Protocol (HTTP), und eine HTTP-Anfrage ist
ein Rahmen wie der, den ihr gebaut habt. Sie ist Text, Zeile für Zeile: zuerst
die Anfragezeile mit Methode, Pfad und Version, dann die Kopfzeilen, je Zeile
ein Name und ein Wert.

![Eine Karte mit einer HTTP-Anfrage in Festbreitenschrift: POST /messages HTTP/1.1, Host: example.org, Content-Type: text/plain; charset=utf-8, Content-Length: 2 in Gelb, dann eine Leerzeile mit gelb gestricheltem Rahmen, in der grau CR LF steht, dann HI und grau dahinter = 01001000 01001001. Rechts ist jeder Teil benannt: Anfragezeile, Methode, Pfad und Version; Kopfzeilen, je Zeile ein Name und ein Wert; Leerzeile in Gelb, Ende der Kopfzeilen: Endmarke; Rumpf in Gelb, genau 2 Bytes: ein Längenfeld.](figure:http "Eine HTTP-Anfrage. Eine Leerzeile beendet die Kopfzeilen, und Content-Length sagt, wie lang der Rumpf ist.")

HTTP verwendet beide Wege, das Ende zu markieren, jeweils dort, wo er passt.
Eine Leerzeile beendet die Kopfzeilen; das funktioniert als Endmarke, weil eine
Kopfzeile nie leer ist. Der Rumpf dagegen darf alles enthalten, auch
Leerzeilen, deshalb sagt die Kopfzeile `Content-Length` vorher, wie viele
Bytes folgen, und das ist ein Längenfeld.

Unterwegs wird jedes Zeichen zu Bytes, so wie euer Codebuch jedes Zeichen zu
Farben macht. Anfragezeile und Kopfzeilen sind ASCII, ein Codebuch mit acht
Stellen aus 0 und 1 je Zeichen, also wird jedes Zeichen ein Byte: `H` ist die
Dezimalzahl 72, also die Binärzahl `01001000`, und `I` die Dezimalzahl 73,
also `01001001`. Jede Zeile endet mit den zwei Bytes CR und LF, den
Dezimalzahlen 13 und 10, und die Leerzeile besteht aus nichts anderem; der
Server sucht also eigentlich nach den vier Bytes CR LF CR LF. Den Rumpf
kodiert, was `Content-Type` nennt, hier UTF-8, in dem die Buchstaben A bis Z
je ein Byte brauchen und ein Buchstabe wie `ä` zwei. `Content-Length` zählt
deshalb Bytes und nicht Zeichen. Das alles gilt für HTTP/1.1, das man noch
überall antrifft; HTTP/2 und HTTP/3 schicken statt Textzeilen binäre Rahmen
mit einem Längenfeld vorne.

![Vier Reihen, eine je Schicht. Ethernet: Präambel, Adressen, ein gestrichelter Teil, den es trägt, Prüfsumme. IP: Länge, Adressen und der getragene Teil. TCP: Bytenummern und der getragene Teil. HTTP: Anfragezeile und Kopfzeilen, Leerzeile, Rumpf. Linien führen vom getragenen Teil jeder Reihe auf die volle Breite der Reihe darunter.](figure:layers "Rahmen in Rahmen. Jede Schicht legt ihren eigenen Rahmen um das, was ihr die Schicht darüber übergibt.")

Die Anfrage reist nicht allein, sondern in mehreren Rahmen, einer im anderen.
Ethernet, im Kabel oder im WLAN, beginnt jeden Rahmen mit einer Präambel aus
sieben Bytes `10101010`, damit der Empfänger den Takt findet und weiß, dass
etwas beginnt, und beendet ihn mit einer Prüfsumme, einer Prüfung am Ende. IP
trägt das Paket durch das Internet, und sein Kopf enthält die Adressen und die
Gesamtlänge, ein Längenfeld. TCP nummeriert jedes Byte; der Empfänger
bestätigt, was angekommen ist, und was fehlt, schickt der Sender noch einmal,
und das ist die Antwort von TCP auf die Frage, was bei einem Fehler geschieht.
TCP liefert einen Strom von Bytes ohne Nachrichtengrenzen, deshalb braucht
HTTP darüber noch einmal einen eigenen Rahmen. Jede Schicht beantwortet die
drei Fragen dieser Lektion für sich.

## Das Wichtigste

- Ein laufender Empfänger sieht ständig Licht, und ein Strom von Messwerten
  ohne Rahmen bedeutet nichts; ein Protokoll beantwortet, wo eine Nachricht
  beginnt, wo sie endet und was geschieht, wenn etwas schiefgeht.
- Eine Präambel ist ein vereinbartes Muster aus aktiven Farben vor der
  Nachricht; sie trägt keine Information, und nur ein Muster aus mehreren
  Symbolen ist so selten, dass der Raum es nicht von selbst erzeugt.
- Der Rahmen kostet jede Nachricht dieselben Symbole, also zahlen kurze
  Nachrichten am meisten dafür.
- Ein Längenfeld begrenzt die Länge einer Nachricht und muss fehlerfrei
  ankommen, während eine Endmarke im Text nie vorkommen darf; ein Codebuch,
  das alle seine Gruppen nutzt, lässt nur Platz für ein reserviertes Symbol.
- Ein Empfänger braucht einen Zustand, weil derselbe Messwert beim Warten
  etwas anderes bedeutet als beim Lesen, und nach jeder Nachricht muss er
  zurück ins Warten.
- Ohne Abbruchregel kostet eine unterbrochene Nachricht jede Nachricht danach.
- Eine Spezifikation ist vollständig, wenn jemand, der dich nicht kennt,
  danach einen Empfänger bauen kann, mit Zeit und Fehlerfall.

![Quiz: Protokolle](item:protocols-quiz)
