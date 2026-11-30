---
title: "Quiz: Protokolle"
summary: >-
  Fragen zur Präambel und warum sie länger sein muss als ein Symbol, zu dem,
  was der Rahmen kostet, zu Längenfeld und Endmarke, zu den Zuständen des
  Empfängers und dem Rückweg ins Warten, zu dem Fall, dass das Ende nie kommt,
  und dazu, was eine Spezifikation vollständig macht. Jede Antwort kommt mit
  ihrer Begründung.
translation_of: en
based_on: 2026-11-30
---

## In Challenge 2 startet run_test die Funktionen send_text und receive_text(n_chars). Welche zwei Dinge hat es dem Empfänger damit abgenommen, die er ab jetzt selbst erkennen muss? {#pr-017}

- [ ] Den Takt der Symbole und das Codebuch für die Zeichen.
  > Takt und Codebuch stecken schon in eurem eigenen Code, in SYMBOL_RATE und CODEBOOK. Von außen kamen der Anfang und die Länge.
- [x] Den Anfang, weil beide gleichzeitig starten, und die Länge über n_chars.
  > Richtig. Ab jetzt läuft der Empfänger, bevor der Sender anfängt, und niemand sagt ihm die Länge, also muss beides im Licht selbst stehen.
- [ ] Die Kalibrierung des Sensors und die Fehlerkorrektur.
  > run_test kalibriert nichts und korrigiert keine Fehler. Es startet beide Seiten gleichzeitig und übergibt die Zahl der Zeichen.
- [ ] Die Wahl der Farben und die Helligkeit der LED.
  > Farben und Helligkeit legt der Sender fest. run_test regelt nur, wann es losgeht und wie viele Zeichen kommen.

## Was gehört zu einem Protokoll, also zu der Absprache, die zwei Seiten vor der ersten Übertragung treffen müssen? (Mehrere richtige Antworten möglich.) {#pr-001}

- [x] Die Bedeutung der Symbole: welche Farbengruppe für welches Zeichen steht.
  > Richtig, das ist der Teil, an den jeder zuerst denkt. Er ist aber nur einer von mehreren.
- [x] Woran der Empfänger den Anfang und das Ende einer Nachricht erkennt.
  > Richtig: Ohne Regel für Anfang und Ende weiß ein laufender Empfänger nicht, welche Messwerte gemeint sind und welche nur den Raum zeigen.
- [x] Wie beide Seiten reagieren, wenn etwas schiefgeht, etwa wenn die Endmarke ausbleibt.
  > Richtig: Eine Absprache, die nur den Normalfall regelt, lässt den Empfänger im Fehlerfall raten, und dann verhält sich jede Umsetzung anders.
- [ ] Die Messwerte, die der Sensor beim Empfänger für jede Farbe liefert.
  > Die Messwerte hängen von Abstand, Raumlicht und Gerät ab und lassen sich nicht vereinbaren. Vereinbart wird, was der Sender sendet und wie der Empfänger es deutet; die Zahlen findet jeder Empfänger durch seine eigene Kalibrierung.
- [ ] Die Programmiersprache, in der Sender und Empfänger geschrieben sind.
  > Ein Protokoll beschreibt, was auf der Strecke geschieht, nicht den Code dahinter. Genau deshalb kann ein anderes Team einen eigenen Empfänger dafür bauen, in welcher Sprache auch immer.

## Im Experiment „The Listener“ steht jede Farbe für einen Buchstaben. Im ersten Durchgang steckt ein Wort aus vier Buchstaben in fünfzehn Farben, und MATE, TEAM, MEAT und TAME passen alle. Im zweiten Durchgang ist vorher vereinbart, dass das Wort nach Rot, Blau, Rot, Blau, Rot, Blau folgt, und alle finden dasselbe Wort. Was ist diese vereinbarte Folge? {#pr-002}

- [ ] Ein Codebuch, denn Rot-Blau steht jetzt für ein bestimmtes Wort.
  > Rot-Blau dreimal steht für kein Zeichen und trägt keine Information. Es sagt nur, dass ab hier die Nachricht kommt.
- [x] Eine Präambel: ein vereinbartes, auffälliges Muster, das den Anfang markiert, aber selbst nichts mitteilt.
  > Richtig. Die Präambel ersetzt das Startsignal, das bisher der Server gegeben hat, und sie funktioniert, weil sie vereinbart ist und im Rauschen nicht vorkommt.
- [ ] Eine Endmarke, denn nach dem Muster weiß der Saal, dass die vorige Nachricht vorbei ist.
  > Die Folge steht vor dem Wort, nicht dahinter. Wo ein Wort aufhört, sagt sie nicht; dafür braucht es eine eigene Regel.
- [ ] Eine höhere Symbolrate, weil der Saal die Farben jetzt schneller erkennt.
  > Das Tempo bleibt gleich. Neu ist nur die vereinbarte Folge vor dem Wort, und daran erkennt der Saal den Anfang.

## Vier Teams schlagen ein Anfangsmuster vor. Der Empfänger läuft bereits in einem beleuchteten Raum und sieht dauernd Messwerte. Welches Muster erkennt er am zuverlässigsten als Anfang? {#pr-003}

- [ ] Grün, Grün, Grün, Grün, Grün, Grün
  > Ein gleichbleibendes Grün kann der Raum lange liefern, etwa eine grünliche Lampe. Erst der Wechsel zwischen aktiven Farben macht ein Muster auffällig.
- [ ] aus, aus, aus, aus, aus, aus
  > Eine ausgeschaltete LED sieht für den Sensor aus wie der Raum. Der Empfänger kann dieses Muster nicht vom Nichtsenden unterscheiden.
- [x] Rot, Blau, Rot, Blau, Rot, Blau
  > Richtig: lang, regelmäßig und aus aktiven Farben. Eine solche Folge baut der Zufall im Raumlicht praktisch nie.
- [ ] Rot, Grün, Rot
  > Drei Symbole sind besser als eines, aber eine so kurze Folge baut das Raumlicht ab und zu von selbst. Je länger und regelmäßiger das Muster, desto seltener baut es der Zufall.

## Euer Empfänger meldet immer wieder „Nachricht beginnt“, obwohl der Sender noch gar nicht läuft. Als Anfangsmuster benutzt ihr ein einzelnes Grün. Welche Änderung behebt das Problem an der Wurzel? {#pr-004}

- [ ] Die Verstärkung des Sensors erhöhen, damit das Grün des Senders deutlicher wird.
  > Die Verstärkung hebt das Grün des Raums genauso an wie das des Senders. Am Verhältnis von Signal und Rauschen ändert sie nichts.
- [x] Ein längeres, regelmäßiges Anfangsmuster aus mehreren aktiven Farben vereinbaren.
  > Richtig: Das Problem liegt in der Absprache, nicht im Sensor. Ein einzelnes Grün baut der Raum von selbst, eine Folge wie dreimal Rot-Blau praktisch nie.
- [ ] Den Sensor neu kalibrieren, damit er Raumlicht als aus erkennt.
  > Kalibrieren verschiebt die Grenzen zwischen den Farben, aber ein grünlicher Ausschlag des Raums bleibt ein grünlicher Ausschlag. Ein einzelnes Symbol als Anfang bleibt anfällig.
- [ ] Langsamer senden, damit jedes Grün länger zu sehen ist.
  > Die Fehlstarts kommen, bevor der Sender überhaupt läuft. Ein langsamerer Sender ändert nichts daran, was der Raum von selbst erzeugt.

## Euer Rahmen: Präambel aus sechs Symbolen, dann die Nachricht, dann eine Endmarke aus einem Symbol. Ihr sendet mit drei Farben und drei Symbolen je Zeichen. Ihr übertragt eine Nachricht aus 5 Zeichen. Wie viel Prozent der gesendeten Symbole tragen keinen Text? {#pr-014}

- [ ] Rund 7 %, denn sieben der Symbole gehen für den Rahmen drauf.
  > Sieben ist die Anzahl, nicht der Anteil. Ein Prozentwert entsteht erst, wenn man die sieben ins Verhältnis zu allem Gesendeten setzt.
- [ ] Rund 47 %, denn sieben Rahmensymbole kommen zu 15 Textsymbolen dazu.
  > Die 15 stimmen, der Bezug nicht. Sieben von 15 ist der Aufschlag auf den Text; gefragt ist der Anteil an den gesendeten Symbolen, und gesendet werden 22.
- [x] Rund 32 %: 15 Text- und 7 Rahmensymbole sind 22, davon 7 ohne Text.
  > Richtig. Der Rahmen kostet jede Nachricht dieselben sieben Symbole, egal wie lang sie ist: Bei 16 Zeichen sind es 7 von 55, rund 13 %. Kurze Nachrichten zahlen also am meisten.
- [ ] Das lässt sich ohne die Symbolrate des Senders nicht sagen.
  > Die Symbolrate braucht man für die Dauer, nicht für den Anteil. Ob zwei oder zwanzig Symbole pro Sekunde, sieben von 22 tragen keinen Text.

## Eure Spezifikation soll beantworten: „Was passiert, wenn das Anfangsmuster zufällig auch mitten in einer Nachricht steht?“ Warum ist diese Frage wichtig? {#pr-005}

- [ ] Sie ist unwichtig, weil eine Präambel aus sechs Symbolen in echten Daten praktisch nie vorkommt.
  > Selten heißt nicht nie. Bei vielen und langen Nachrichten taucht jede Folge irgendwann auch in den Daten auf.
- [x] Ein Empfänger, der immer sucht, hielte es für einen neuen Anfang und verwürfe die laufende Nachricht.
  > Richtig. Darauf gibt es mehrere gute Antworten, etwa nur im Warten nach dem Muster suchen oder ein Längenfeld zählen, und die Spezifikation muss sagen, welche gilt.
- [ ] Weil der Sender das Muster dann ein zweites Mal senden muss, damit der Empfänger es findet.
  > Der Sender sendet die Präambel einmal vor der Nachricht. Das Problem entsteht beim Empfänger, der dieselbe Folge in den Daten falsch deutet.
- [ ] Weil der Sensor dieselbe Farbe dann doppelt misst und die Werte verfälscht.
  > Der Sensor misst jedes Symbol einmal, egal was es bedeutet. Die Frage betrifft die Deutung der Symbole, nicht die Messung.

## Eure Präambel ist dreimal Rot-Blau im Wechsel. Beim Testen fällt auf: Steht diese Folge zufällig mitten in den Daten, hält der Empfänger sie für einen neuen Anfang, verwirft das bisher Gelesene und fängt mittendrin neu an. Welche Maßnahmen beseitigen das Problem zuverlässig? (Mehrere richtige Antworten möglich.) {#pr-013}

- [x] Nur im Zustand des Wartens nach der Präambel suchen, im Lesen nicht.
  > Richtig: Im Lesen ist jedes Symbol Text, auch eine Folge, die wie die Präambel aussieht. Der Zustand entscheidet über die Deutung.
- [x] Ein Längenfeld senden und Zeichen zählen, statt nach Mustern zu suchen.
  > Richtig: Wer zählt, sucht nicht, und dann stört eine Folge in den Daten nicht mehr.
- [x] Eine Farbe für den Rahmen reservieren und sie aus den Daten streichen.
  > Richtig: Kommt das Rahmensymbol im Text nie vor, kann der Text den Rahmen auch nicht nachbilden. Der Preis ist ein kleineres oder längeres Codebuch.
- [ ] Die Präambel auf zwölf Symbole verlängern.
  > Eine längere Präambel senkt nur die Wahrscheinlichkeit. Bei genug Daten taucht auch sie irgendwann auf, also ist das keine zuverlässige Lösung.
- [ ] Schneller senden, damit weniger Zeit für Zufallsfolgen bleibt.
  > Die Folge steht in den Daten selbst, nicht im Rauschen. Am Tempo hängt sie nicht.

## Der Sender schickt zwei Nachrichten direkt hintereinander, ohne Pause. Woran kann der Empfänger erkennen, wo die erste aufhört? (Mehrere richtige Antworten möglich.) {#pr-006}

- [x] An einem Längenfeld nach der Präambel, das sagt, wie viele Zeichen folgen.
  > Richtig: Der Empfänger zählt mit und weiß, wann die Nachricht vorbei ist. Dafür muss das Längenfeld fehlerfrei ankommen.
- [x] An einer Endmarke, einem vereinbarten Symbol, das im Text nie vorkommt.
  > Richtig: Der Empfänger liest, bis sie kommt. Der Preis ist, dass dieses Symbol im Text nicht vorkommen darf.
- [ ] An der Präambel der nächsten Nachricht, die das Ende der vorigen anzeigt.
  > Dann endet die letzte Nachricht nie, denn nach ihr kommt keine Präambel mehr.
- [ ] Daran, dass der Satz inhaltlich vollständig ist.
  > Der Empfänger kennt den Inhalt nicht. Er sieht Symbole und kann nicht wissen, ob nach „HELLO“ noch „ WORLD“ kommt.

## Euer Codebuch bildet die 27 Zeichen A bis Z und das Leerzeichen mit drei Farben auf je drei Symbole ab. Warum könnt ihr daraus keine Endmarke bilden? {#pr-016}

- [x] Drei Farben auf drei Stellen ergeben 3 · 3 · 3 = 27 Gruppen, und alle sind schon Zeichen; jede Endmarke aus diesen Farben wäre Text.
  > Richtig. Auswege sind ein reserviertes Symbol, etwa Weiß als vierte Farbe, oder ein größeres Codebuch: Vier Farben auf drei Stellen ergeben 64 Gruppen, von denen 37 frei sind.
- [ ] Drei Farben auf drei Stellen ergeben nur 9 Gruppen, also reicht es nicht einmal für das Alphabet.
  > Neun wäre drei mal drei, also zwei Stellen. Bei drei Stellen kommt noch ein Faktor drei hinzu, und es sind 27.
- [ ] Eine Endmarke muss aus genau einem Symbol bestehen, und ein einzelnes Rot, Grün oder Blau ist zu kurz.
  > Eine Endmarke darf beliebig lang sein. Das Problem ist nicht ihre Länge, sondern dass jede Gruppe aus diesen Farben schon ein Zeichen ist.
- [ ] Man kann sie bilden, sie muss nur doppelt gesendet werden.
  > Auch zwei Gruppen hintereinander können im Text vorkommen, etwa bei einem Doppelbuchstaben. Ein doppelt gesendetes Zeichen bleibt Text.

## Beide Teams senden mit Rot, Grün und Blau, drei Symbole je Zeichen. Team A beendet jede Nachricht mit dem Symbol Weiß, das im Text nie vorkommt. Team B sendet nach der Präambel ein Längenfeld aus einer Gruppe von drei Symbolen, die die Zahl der Zeichen angibt. Welche Aussage trifft zu? {#pr-007}

- [ ] Team B kann beliebig lange Nachrichten senden, Team A ist dagegen auf eine Höchstlänge begrenzt.
  > Umgekehrt: Eine Gruppe aus drei Symbolen in drei Farben hat 27 Werte und zählt bis 26 Zeichen. Team A liest einfach, bis Weiß kommt, und ist in der Länge frei.
- [x] A: beliebig lang, aber eine vierte Farbe nötig; B: drei Farben genügen, aber höchstens 26 Zeichen.
  > Richtig: Beide Verfahren funktionieren, und jedes hat sein Preisschild. Dazu kommt bei B, dass ein falsch gelesenes Längenfeld die ganze Nachricht falsch abschneidet. Keines ist das richtige; man wählt eines und schreibt es auf.
- [ ] Beide Verfahren sind gleichwertig, weil beide genau ein zusätzliches Symbol je Nachricht kosten.
  > Das Längenfeld kostet hier drei Symbole, die Endmarke eines. Vor allem unterscheiden sie sich darin, was sie begrenzen und was schiefgehen kann.
- [ ] Team A könnte die Endmarke auch aus Rot, Grün und Blau bilden und bräuchte dann gar kein Weiß.
  > Mit drei Farben und drei Symbolen je Zeichen gibt es 27 Gruppen, und alle sind schon Zeichen. Jede Endmarke aus diesen Farben wäre Text.

## Euer Empfänger erkennt gerade das Symbol Rot. Warum genügt diese Messung allein nicht, um zu entscheiden, was das Programm damit anfangen soll? {#pr-009}

- [ ] Weil Rot zu ungenau gemessen wird und erst über mehrere Messungen gemittelt werden muss.
  > Auch ein sauber gemessenes Rot bedeutet je nach Lage Verschiedenes. Das Problem ist die Deutung, nicht die Genauigkeit.
- [x] Weil dasselbe Rot im Warten Raumlicht oder Präambel ist, im Lesen aber Text.
  > Richtig: Derselbe Messwert verlangt je nach Vorgeschichte eine andere Reaktion, also braucht der Empfänger ein Gedächtnis, eine Variable für den Zustand.
- [ ] Weil Rot im Codebuch in mehreren Zeichen vorkommt und daher mehrdeutig ist.
  > Ein einzelnes Rot ist im Codebuch mit drei Symbolen je Zeichen nur ein Drittel eines Zeichens. Die Frage, ob es überhaupt zum Text gehört, beantwortet das Codebuch aber nicht.
- [ ] Weil das Programm dafür erst die Symbolrate des Senders kennen muss.
  > Die Symbolrate bestimmt, wann gemessen wird. Was ein gemessenes Rot bedeutet, hängt davon ab, ob der Empfänger wartet oder liest.

## In diesem Empfänger fehlen nach print(message) die Zeilen state = "waiting" und message = []. Zwei Nachrichten kommen direkt hintereinander, jede mit Präambel und Endmarke. Was gibt der Empfänger aus? {#pr-008}

```python static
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
        else:
            message.append(color)
```

- [ ] Beide Nachrichten, jede für sich, so wie sie gesendet wurden.
  > Dafür müsste der Empfänger nach der ersten Endmarke zurück ins Warten. Ohne die Zeile state = "waiting" bleibt er im Lesen.
- [x] Die erste, später die erste noch einmal, mit Präambel und zweiter Nachricht dahinter.
  > Richtig: Er bleibt in reading und leert message nie. Die Präambel der zweiten Nachricht hält er für Text, und bei der zweiten Endmarke gibt er alles Gesammelte aus. Kein Absturz und keine Warnung.
- [ ] Nur die erste Nachricht, denn die zweite übergeht er vollständig.
  > Er übergeht die zweite nicht, denn im Zustand reading hängt er jedes Symbol an, das nicht Weiß ist. Die zweite Endmarke löst eine weitere Ausgabe aus.
- [ ] Nach der ersten nichts mehr, weil das Programm beim zweiten print mit einer Fehlermeldung abbricht.
  > Zweimal print ist kein Fehler. Das Programm läuft stumm weiter, und genau das macht diesen Fehler so unangenehm.

## Euer Empfänger hat die Präambel erkannt und liest. Mitten in der Nachricht hält jemand eine Hand in den Strahl, und der Rest kommt nie an, auch die Endmarke nicht. Eure Spezifikation sagt zum Fehlerfall nichts. Was passiert mit den nächsten Nachrichten, und was muss die Spezifikation festlegen? {#pr-015}

- [ ] Nur diese eine Nachricht geht verloren; die nächste beginnt mit ihrer Präambel und wird normal gelesen.
  > Das ist der naheliegende Gedanke, aber der Empfänger steht noch auf reading und sucht die Präambel gar nicht mehr. Er hängt die nächste Nachricht samt Präambel an die kaputte an.
- [x] Er bleibt im Lesen und übergeht jede weitere Präambel; nötig ist eine Abbruchregel nach Zeit oder Symbolzahl.
  > Richtig: Er verliert nicht diese eine Nachricht, sondern jede weitere. Wer Bruchstücke ausgibt, kennzeichnet sie, denn eine halbe Nachricht, die als ganze durchgeht, ist schlimmer als keine.
- [ ] Das Programm bricht ab, weil die Endmarke fehlt, und muss von Hand neu gestartet werden.
  > Nichts bricht ab. Die Schleife liest weiter Symbole und hängt sie an, ohne jede Warnung.
- [ ] Nichts muss festgelegt werden, weil der Sender eine Nachricht, die nicht ankam, ohnehin wiederholt.
  > Davon weiß der Sender nichts, er sieht den Empfänger nicht. Und selbst eine Wiederholung käme bei einem Empfänger an, der im Lesen feststeckt.

## Ein Team gibt diese Spezifikation ab: „Symbole: Rot, Grün, Blau für Daten, Weiß für das Ende. Anfang: Rot Blau Rot Blau Rot Blau. Zeichen: je drei Symbole nach dem beigefügten Codebuch. Ende: einmal Weiß.“ Was fehlt, damit ein anderes Team danach überhaupt einen Empfänger bauen kann? {#pr-010}

- [x] Wie lange ein Symbol dauert.
  > Richtig: Ohne Symboldauer kann ein fremdes Team nicht einmal die Präambel zuverlässig abtasten. Für das eigene Team ist sie selbstverständlich, und deshalb fehlt sie so oft. Daneben fehlt noch die Regel für den Fehlerfall.
- [ ] In welcher Programmiersprache der Empfänger geschrieben ist.
  > Die Sprache gehört nicht ins Protokoll. Ein anderes Team kann den Empfänger in jeder Sprache bauen, wenn es weiß, was auf der Strecke geschieht.
- [ ] Welche Messwerte der Sensor für Rot, Grün und Blau liefert.
  > Messwerte hängen von Gerät, Abstand und Raumlicht ab. Jedes Team findet sie durch die eigene Kalibrierung, sie lassen sich nicht vereinbaren.
- [ ] Nichts, die Spezifikation ist vollständig.
  > Sie sieht vollständig aus, aber ein fremdes Team weiß nicht, wie schnell die Symbole kommen, und nicht, was geschehen soll, wenn die Endmarke ausbleibt.

## Ein anderes Team baut allein nach eurer Spezifikation einen Empfänger, und er versteht eure Nachrichten nicht. Zwischen euren eigenen Geräten läuft alles. Was zeigt das zuerst? {#pr-011}

- [ ] Dass das andere Team einen Fehler im Code hat.
  > Möglich, aber nicht der erste Verdacht. Läuft es nur zwischen den eigenen Geräten, steckt fast immer etwas in eurem Kopf, das nicht im Dokument steht.
- [x] Dass eure Spezifikation etwas auslässt, das ihr wisst, aber nicht aufgeschrieben habt.
  > Richtig: Ein Protokoll ist eine Absprache, die jemand anderes umsetzen kann. Die Probe ist nicht das eigene Gerätepaar, sondern das fremde Team. Ein vollständiges Beispiel in der Spezifikation klärt die meisten Missverständnisse.
- [ ] Dass die Geräte der Teams verschieden kalibriert sind und das Protokoll daran nichts ändern kann.
  > Kalibrierung ist Sache jedes Empfängers und gehört unter den Rahmen. Wenn eure Nachrichten bei euch ankommen, liegt das Problem eher in der Absprache als in den Messwerten.
- [ ] Dass Protokolle nur zwischen Geräten desselben Herstellers funktionieren.
  > Gerade das Gegenteil ist der Sinn eines Protokolls: Geräte, die sich nie begegnet sind, verstehen sich, weil beide derselben Absprache folgen.

## Seecontainer haben weltweit dieselben Maße, und erst dadurch wurde aus ihnen Welthandel. Was zeigt dieses Beispiel darüber, wie Standards entstehen? {#pr-012}

- [ ] Standards ergeben sich aus der Technik: Es gibt immer genau eine beste Lösung, und die setzt sich durch.
  > Die Maße der Container waren nicht die besten, sondern dieselben. Der Wert eines Standards liegt darin, dass sich alle daran halten.
- [x] Ein Standard ist eine Absprache zwischen Menschen, die meist aus dem Vergleich funktionierender Lösungen entsteht.
  > Richtig. Auch das Transmission Control Protocol wurde 1981 als Dokument festgeschrieben, RFC 793, und regelt schriftlich dieselbe Art von Fragen wie eure Spezifikation.
- [ ] Standards werden von einer Behörde vorgeschrieben, bevor es die ersten Lösungen gibt.
  > Standards entstehen selten am Reißbrett. Meist gibt es erst mehrere funktionierende Lösungen, und dann einigt man sich.
- [ ] Ein Standard legt auch fest, wie jedes Gerät intern gebaut sein muss.
  > Ein Standard regelt die Schnittstelle, nicht das Innere. Beim Container sind es Maße und Ecken, bei eurem Protokoll der Rahmen; Farben, Tempo und Kalibrierung bleiben eure Sache.
