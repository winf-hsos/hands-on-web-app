---
title: "Quiz: Wie ein Computer ein Programm ausführt"
summary: >-
  Zwölf Fragen zu Hardware und Software, zur Turing-Maschine, zur
  Von-Neumann-Architektur und zum Zyklus aus Holen, Dekodieren und Ausführen,
  jede Antwort mit ihrer Begründung. Die Fragen stammen aus dem Pool des Moduls
  und haben das Format seiner Klausur.
translation_of: en
based_on: 2026-11-27
---

## Derselbe Laptop spielt morgens Musik, setzt mittags einen Flyer und führt abends dein Programm für die LED aus. Was ändert sich dabei im Laptop? {#crp-001}

- [ ] Das Betriebssystem schaltet die Leitungen zwischen Prozessor und Speicher für jede Aufgabe neu.
  > Kein Draht ändert sich. Leitungen umzustecken, war die Arbeitsweise von ENIAC, und genau das macht ein gespeichertes Programm überflüssig.
- [x] Im Speicher liegt ein anderes Programm, das der Prozessor Befehl für Befehl ausführt.
  > Richtig: Die Hardware bleibt dieselbe, nur die Software wechselt. Ein Computer bekommt eine neue Aufgabe, indem er ein neues Programm bekommt.
- [ ] Der Prozessor wechselt in einen von mehreren eingebauten Teilen, die je für eine Aufgabe gebaut sind.
  > Ein Prozessor hat keine Abteilung für Musik und eine für Flyer. Er führt immer dieselben kleinen Befehle aus, und das Programm legt fest, welche.
- [ ] Nichts, denn alle drei Aufgaben sind Teil eines einzigen Programms, das ab Werk eingebaut ist.
  > Programme lassen sich installieren, ändern und löschen, ohne die Maschine anzufassen. Dein Programm für die LED kann ab Werk gar nicht eingebaut sein.

## ENIAC, 1945 fertiggestellt, wurde mit Kabeln und Schaltern programmiert. Was unterscheidet einen Rechner mit gespeichertem Programm, wie das Manchester Baby von 1948, davon? {#crp-002}

- [ ] Er rechnet schneller, weil seine Leitungen kürzer sind und die Signale weniger Weg haben.
  > Die Geschwindigkeit ist nicht der Kern. Entscheidend ist, wo das Programm steht: im Speicher statt in der Verkabelung.
- [x] Das Programm liegt im selben Speicher wie die Daten und lässt sich ohne neue Verkabelung austauschen.
  > Richtig: Das ist die Idee des gespeicherten Programms. Statt Tage mit Kabeln zu verbringen, lädt man ein anderes Programm in den Speicher.
- [ ] Er braucht kein Programm mehr, weil er die Aufgabe aus den eingegebenen Daten selbst erkennt.
  > Auch ein Rechner mit gespeichertem Programm entscheidet nichts selbst. Er führt genau aus, was der nächste Befehl sagt.
- [ ] Sein Programm steht fest auf einem Band, von dem der Kopf Zelle für Zelle liest.
  > Das Band gehört zu Turings Maschine auf dem Papier. Echte Rechner legen das Programm in nummerierte Speicherzellen, auf die der Prozessor direkt zugreift.

## Die Turing-Maschine aus der Lektion addiert eins: Im Zustand Übertrag liest sie eine Zelle und folgt der Tabelle (1 gelesen: 0 schreiben, nach links; 0 gelesen: 1 schreiben, anhalten; leer gelesen: 1 schreiben, anhalten). Sie startet auf der letzten Ziffer der Binärzahl 1001. Was steht auf dem Band, wenn sie anhält? {#crp-003}

- [x] die Binärzahl 1010
  > Richtig: Die letzte 1 wird zu 0, der Kopf rückt nach links, findet eine 0, schreibt 1 und hält an. Aus der Dezimalzahl 9 wird die Dezimalzahl 10.
- [ ] die Binärzahl 1000
  > Hier fehlt der zweite Schritt. Nach dem Überschreiben der letzten 1 rückt der Kopf nach links und schreibt dort noch eine 1, bevor er anhält.
- [ ] die Binärzahl 1011
  > Das wäre 1001 plus 2. Die Maschine schreibt bei einer gelesenen 1 eine 0, sie lässt die letzte Ziffer also nicht stehen.
- [ ] die Binärzahl 10010
  > Die Maschine hält an der ersten 0 an, die sie findet. Eine neue Stelle vorne braucht sie nur, wenn jede Ziffer eine 1 ist.

## Die Turing-Maschine aus der Lektion addiert eins: Im Zustand Übertrag liest sie eine Zelle und folgt der Tabelle (1 gelesen: 0 schreiben, nach links; 0 gelesen: 1 schreiben, anhalten; leer gelesen: 1 schreiben, anhalten). Sie startet auf der letzten Ziffer der Binärzahl 111, links davon ist das Band leer. Was steht danach auf dem Band, und wie viele Zellen hat der Kopf beschrieben? {#crp-004}

- [ ] die Binärzahl 1000, drei Zellen beschrieben
  > Das Ergebnis stimmt, aber die Zählung nicht: Neben den drei Einsen, die zu 0 werden, beschreibt der Kopf auch die leere Zelle mit einer 1.
- [x] die Binärzahl 1000, vier Zellen beschrieben
  > Richtig: Drei Einsen werden von rechts nach links zu 0, dann liest der Kopf eine leere Zelle, schreibt 1 und hält an. Aus der Dezimalzahl 7 wird 8.
- [ ] die Binärzahl 000, drei Zellen beschrieben
  > Die Maschine hält nicht an der leeren Zelle an, ohne etwas zu schreiben. Für leer gelesen steht in der Tabelle: 1 schreiben, dann anhalten.
- [ ] die Binärzahl 110, eine Zelle beschrieben
  > Das wäre eins weniger statt eins mehr. Bei einer 1 schreibt die Maschine 0 und rückt weiter nach links, statt anzuhalten.

## Was ist der Kern von Turings universeller Maschine U? {#crp-005}

- [ ] U besitzt für jede denkbare Aufgabe eine eigene Regeltabelle und wählt die passende aus.
  > Unendlich viele Tabellen kann keine Maschine enthalten. U hat eine einzige Tabelle, die sich nie ändert.
- [x] U liest die Beschreibung einer anderen Maschine vom Band und verhält sich wie diese, ohne ihre eigenen Regeln zu ändern.
  > Richtig: Die Beschreibung ist ein Programm, das als Daten auf dem Band steht. Das ist die Idee der Software.
- [ ] U ist so schnell, dass sie jede andere Turing-Maschine in einem einzigen Schritt nachrechnet.
  > U braucht sogar mehr Schritte als die beschriebene Maschine, weil sie deren Tabelle erst lesen muss. Es geht um das Prinzip, nicht um Tempo.
- [ ] U kann für jedes Programm entscheiden, ob es anhält, und führt nur Programme aus, die anhalten.
  > Genau das kann keine Maschine. Turing zeigte im selben Aufsatz, dass es kein solches Entscheidungsverfahren gibt.

## Welche Aussage über das Halteproblem trifft zu? {#crp-006}

- [x] Es gibt kein Programm, das für jedes beliebige Programm entscheidet, ob es irgendwann anhält.
  > Richtig: Das zeigte Turing 1936. Für einzelne Programme sieht man es oft, für beliebige Programme geht es grundsätzlich nicht.
- [ ] Heutige Rechner sind dafür zu langsam, schnellere Rechner werden es eines Tages entscheiden.
  > Die Grenze hat nichts mit Tempo zu tun. Sie gilt für jede Maschine, die nach Regeln rechnet, egal wie schnell.
- [ ] Ein Programm, das länger als eine feste Zeitgrenze läuft, hält mit Sicherheit nie an.
  > Ein Programm kann sehr lange rechnen und trotzdem anhalten. Eine Zeitgrenze sagt nur, dass es noch nicht angehalten hat.
- [ ] Nur Programme mit Schleifen können endlos laufen, also genügt es, nach Schleifen zu suchen.
  > Fast jedes nützliche Programm hat Schleifen, und die meisten davon enden. Ob eine Schleife endet, ist genau die Frage, die sich allgemein nicht entscheiden lässt.

## Welche Teile und Merkmale gehören zur von-Neumann-Architektur? (Mehrere richtige Antworten möglich.) {#crp-007}

- [x] ein Prozessor mit Steuerwerk, Rechenwerk und Registern
  > Richtig: Der Prozessor führt die Befehle aus, und diese drei Teile arbeiten darin zusammen.
- [x] ein Speicher, in dem Programm und Daten nebeneinander in nummerierten Zellen liegen
  > Richtig: Das ist der Kern des Entwurfs, Turings gespeichertes Programm in Elektronik gebaut.
- [x] ein Bus, über den der Prozessor Adressen schickt und Inhalte zurückbekommt
  > Richtig: Der Bus verbindet Prozessor, Speicher sowie Ein- und Ausgabe.
- [ ] ein eigener Speicher nur für das Programm, getrennt vom Speicher der Daten
  > Zwei getrennte Speicher kennzeichnen die Harvard-Architektur mancher Mikrocontroller. Bei von Neumann teilen sich Programm und Daten einen Speicher.
- [ ] eine Festplatte, von der der Prozessor die Befehle direkt ausführt
  > Die Festplatte gehört zur Ein- und Ausgabe und ist viel zu langsam. Ein Programm wird erst in den Speicher geladen und von dort ausgeführt.

## Was enthält der Befehlszähler (program counter) eines Prozessors? {#crp-008}

- [ ] die Zahl der Befehle, die seit dem Start ausgeführt wurden
  > Der Name führt in die Irre: Der Befehlszähler zählt nicht mit, sondern zeigt auf eine Stelle im Speicher.
- [x] die Adresse der Speicherzelle mit dem nächsten Befehl
  > Richtig: Beim Holen schickt das Steuerwerk diese Adresse über den Bus, danach steigt der Zähler um eins.
- [ ] das Ergebnis der letzten Rechnung des Rechenwerks
  > Das aktuelle Ergebnis steht im Akkumulator, einem anderen Register.
- [ ] den Befehl, den der Prozessor gerade ausführt
  > Der aktuelle Befehl steht im Befehlsregister. Der Befehlszähler zeigt schon auf den nächsten.

## Ein Prozessor wiederholt Holen, Dekodieren und Ausführen. Was geschieht im Schritt Holen? {#crp-009}

- [ ] Das Rechenwerk berechnet das Ergebnis und legt es im Akkumulator ab.
  > Das ist Ausführen, der dritte Schritt. Beim Holen weiß der Prozessor noch gar nicht, was zu rechnen ist.
- [x] Der Befehl an der Adresse im Befehlszähler kommt ins Befehlsregister, und der Zähler steigt um eins.
  > Richtig: Das Steuerwerk schickt die Adresse über den Bus, bekommt den Befehl zurück, und der Befehlszähler zeigt danach auf den nächsten Befehl.
- [ ] Das Steuerwerk findet heraus, welche Operation und welche Adresse der Befehl meint.
  > Das ist Dekodieren, der zweite Schritt. Dafür muss der Befehl schon im Befehlsregister liegen.
- [ ] Das Betriebssystem lädt das ganze Programm von der Festplatte in die Register.
  > Programme werden beim Start in den Speicher geladen, nicht in die Register, und das geschieht einmal, nicht in jedem Zyklus.

## Der Spielzeugrechner aus der Lektion (0001 LOAD, 0010 ADD, 0011 STORE, 0000 HALT; die letzten vier Bits sind eine Adresse) startet mit dem Befehlszähler auf 0. Im Speicher stehen: Zelle 0: 0001 0110, Zelle 1: 0010 0101, Zelle 2: 0011 0111, Zelle 3: 0000 0000, Zelle 5: 0000 0100, Zelle 6: 0000 0010, Zelle 7: 0000 0000. Was steht in Zelle 7, wenn der Prozessor anhält? {#crp-010}

- [x] die Binärzahl 0000 0110
  > Richtig: LOAD 6 holt die Dezimalzahl 2 in den Akkumulator, ADD 5 addiert die Dezimalzahl 4, STORE 7 schreibt die Dezimalzahl 6 in Zelle 7, dann folgt HALT.
- [ ] die Binärzahl 0000 0100
  > Das ist nur der Inhalt von Zelle 5. Der Akkumulator enthält nach ADD die Summe beider Zahlen, und die wird gespeichert.
- [ ] die Binärzahl 0000 0010
  > Das ist der Wert nach LOAD 6. Danach folgt noch ADD 5, bevor STORE 7 den Akkumulator schreibt.
- [ ] die Binärzahl 0000 0000
  > Zelle 7 bleibt nicht leer: Der dritte Befehl 0011 0111 heißt STORE 7 und schreibt den Akkumulator genau dorthin.

## Im Speicher des Spielzeugrechners steht das Byte 0011 0111. Welche Aussage trifft zu? {#crp-011}

- [ ] Es ist ein Befehl, denn ein zusätzliches Bit im Speicher kennzeichnet Befehle.
  > Im Speicher gibt es keine solche Kennzeichnung. Programm und Daten sind dort gleich aussehende Bytes.
- [x] Als Befehl heißt es STORE 7, als Zahl ist es die Dezimalzahl 55; es kommt darauf an, wie der Prozessor es verwendet.
  > Richtig: 0011 heißt STORE, 0111 ist die Adresse 7, und als Zahl ergibt sich 32 + 16 + 4 + 2 + 1 = 55. Zeigt der Befehlszähler darauf, wird es ausgeführt.
- [ ] Als Befehl heißt es STORE 7, als Zahl ist es die Dezimalzahl 37.
  > Der Befehl stimmt, die Zahl nicht. Die Binärzahl 0011 0111 hat Einsen an den Stellen 32, 16, 4, 2 und 1, das ergibt die Dezimalzahl 55.
- [ ] Es ist immer eine Zahl, denn Befehle bestehen aus Buchstaben wie STORE.
  > Wörter wie STORE sind nur Namen für Menschen. Der Prozessor sieht Bits, und 0011 ist für ihn die Operation, die wir STORE nennen.

## Du tippst python blink.py in die Kommandozeile. Was geschieht? {#crp-012}

- [ ] Der Prozessor liest blink.py Zeile für Zeile von der Festplatte und führt jede Zeile direkt aus.
  > Der Prozessor versteht keine Zeile Python, nur seine eigenen kurzen Befehle. Außerdem arbeitet er aus dem Speicher, nicht von der Festplatte.
- [x] Das Betriebssystem lädt das Programm python in den Speicher, und python liest blink.py dann als Daten.
  > Richtig: Dein Programm ist die Eingabe eines anderen Programms, so wie das Band die Eingabe von Turings universeller Maschine ist.
- [ ] Das Betriebssystem kopiert blink.py in die Register, wo der Prozessor sie als Befehle ausführt.
  > Register fassen nur eine Handvoll Werte. Und auch im Speicher wäre der Text von blink.py für den Prozessor keine Befehle, sondern Daten.
- [ ] Die Festplatte führt blink.py selbst aus und schickt dem Prozessor nur die Ergebnisse.
  > Die Festplatte speichert nur und rechnet nicht. Ausführen kann allein der Prozessor, und zwar Befehle aus dem Speicher.
