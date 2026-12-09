---
title: "Wärmebildkamera: Wer oder was ist da?"
summary: >-
  Mit einer Wärmebildkamera schreibst du zuerst Regeln, die entscheiden, ob
  jemand da ist und was es ist, lässt dann k nächste Nachbarn dasselbe aus
  Bildern mit Label lernen, fragst ein Bild-Sprachmodell auf deinem eigenen
  Rechner und vergleichst alle drei an Testbildern.
objectives:
  intro: "In diesem Experiment probierst du drei Wege, eine Maschine entscheiden zu lassen, Regeln, Lernen aus eigenen Beispielen und das Fragen eines vortrainierten Sprachmodells, an denselben Wärmebildern aus, und danach kannst du:"
  goals:
    - "ein Wärmebild als Raster aus 80 × 60 Temperaturen lesen und mit wenigen Merkmalen beschreiben, etwa der Zahl der warmen Pixel"
    - "Regeln schreiben, die entscheiden, ob ein Lebewesen vor der Kamera ist, und an Beispielen zeigen, wo sie scheitern"
    - "erklären, warum Regeln, die Person, Hand, Tasse und leeren Tisch unterscheiden, mit jeder Klasse schwieriger werden"
    - "erklären, wie k nächste Nachbarn aus Beispielen mit Label entscheidet und warum Trainings- und Testbilder getrennt bleiben müssen"
    - "Regeln und k nächste Nachbarn an denselben Testbildern mit der Trefferquote und einer Konfusionsmatrix vergleichen"
    - "ein Bild-Sprachmodell in LM Studio mit einem Prompt nach Wärmebildern fragen und zeigen, wie der Prompt das Ergebnis verändert"
    - "eine Python-Funktion classify(pixels) lesen und ändern, die mit Regeln, mit k nächsten Nachbarn oder mit einem Sprachmodell entscheidet"
translation_of: en
based_on: 2026-12-09
---

Ein Bewegungsmelder, der das Licht einschaltet, muss nur eine Frage
beantworten: Ist jemand da? Eine Wärmebildkamera scheint dafür wie gemacht,
denn sie liefert für jedes Pixel eine Temperatur, und Menschen sind wärmer
als Wände, Tische und Stühle. In diesem Experiment baust du einen solchen
Melder aus Regeln, versuchst danach zu erkennen, was vor der Kamera ist, was
mit Regeln deutlich schwieriger wird, und lässt zuletzt ein einfaches
Lernverfahren übernehmen, das aus Beispielen statt aus Regeln entscheidet,
und fragst zuletzt ein Sprachmodell, das deine Kamera nie gesehen hat.
Hinter jedem Weg steht eine Python-Funktion `classify(pixels)`, die du lesen
und ändern kannst, sodass du die Idee und ihren Code nebeneinander siehst.
Warum es diese beiden Wege gibt, erklärt die Lektion [[rules-vs-learning]].

## Was du brauchst

- Die Anwendung hinter dem Knopf am Ende dieser Seite. Sie läuft in Chrome
  oder Edge, weil nur diese Browser über USB mit einem Gerät sprechen können.
  Unter „Schritt für Schritt“ führt sie dich mit diesem Text daneben durch
  das Experiment und zeigt nur die Fenster, die ein Schritt braucht, während
  „Alle Fenster“ alles auf einmal zeigt.
- Einen Master Brick mit dem Thermal Imaging Bricklet von Tinkerforge, das
  80 × 60 Pixel etwa achtmal pro Sekunde sieht. Steck ihn an deinen Rechner
  und klick in der Anwendung auf „Gerät verbinden“. Meldet die Seite, dass
  ein anderes Programm das Gerät belegt, ist es fast immer der Brick Daemon;
  stopp ihn so, wie die Seite es beschreibt, und die Anwendung verbindet sich
  von selbst, sobald das Gerät frei ist.
- Dinge, die du vor die Kamera hältst: eine Tasse heißen Tee oder Kaffee,
  deine Hand und etwas Warmes, das nicht lebt, etwa einen Laptop oder ein
  Handyladegerät.
- Für Schritt 4 [[lm-studio]] mit einem Modell, das Bilder liest, etwa
  Gemma 3 4B (etwa 3 GB).

Arbeitet zu zweit und plant 120 Minuten ein. Ohne Kamera kannst du alles mit
erfundenen Bildern ausprobieren, unter
[code.hands-on-computer-science.de/apps/thermal-image/?demo](https://code.hands-on-computer-science.de/apps/thermal-image/?demo),
wo sich Person, Tasse, Hand und leerer Tisch alle sechs Sekunden abwechseln.

## Das Bild als Zahlen

Die Anwendung zeigt das Livebild mit einer Farbskala von kalt (dunkel) bis
warm (hell), und das Fenster „Temperaturen“ zeigt die niedrigste, die
mittlere und die höchste Temperatur. Alles, was die Regeln in diesem Experiment betrachten können,
wird aus den 4800 Temperaturen eines Bildes berechnet, mit einer Schwelle,
die du unter dem Bild einstellst: Ein Pixel, das wärmer ist als die Schwelle,
gilt als warm.

| Merkmal | Was es misst |
|---|---|
| Pixel warm | wie viele der 4800 Pixel wärmer sind als die Schwelle |
| Maximum | die Temperatur des wärmsten Pixels in °C |
| Mittel | die mittlere Temperatur aller Pixel in °C |
| Breite warm | die Breite in Pixeln des Rechtecks um alle warmen Pixel |
| Höhe warm | die Höhe in Pixeln desselben Rechtecks |

Unter den Zahlen zeigt ein Histogramm, wie viele Pixel welche Temperatur
haben, ein Balken je halbes Grad. Balken unter der Schwelle sind grau,
Balken darüber grün, die grünen Balken sind also genau die warmen Pixel, und
die gestrichelte Linie ist die Schwelle. Der Hintergrund füllt den größten
Teil des Bildes, deshalb sind seine Balken weit höher als alle anderen;
„Höhe logarithmisch“ macht die kleinen sichtbar.

1. Verbinde die Kamera, setz dich davor und fahr mit der Maus über das Bild,
   um einzelne Temperaturen abzulesen. Such die wärmste Stelle deines
   Gesichts und vergleich sie mit der Temperatur deiner Hand und der Tasse.
2. Beobachte das Histogramm, während du dich vorbeugst, zurücklehnst und
   weggehst. Such die Balken, die zu dir gehören, und stell die Schwelle
   unter dem Bild so ein, dass die gestrichelte Linie sie vom Hintergrund
   trennt.

## Schritt 1: ein Bewegungsmelder aus Regeln

Die Regeltabelle beginnt mit dem Bewegungsmelder, an den alle zuerst denken:
Wenn genug Pixel warm sind, dann ist eine Person da, sonst ist der Tisch
leer. Wie viele genug sind, steht als „?“ offen, und bis du eine Zahl
einträgst, stimmt die Regel nie. „Regeln sagen“ im Fenster „Klassifikation“
zeigt, was die Tabelle für das aktuelle Bild entscheidet, und die Zeile, die
entschieden hat, leuchtet auf.

3. Kreuz „Pixel über der Schwelle markieren“ an und beobachte die Zahl der
   warmen Pixel, während du vor der Kamera sitzt, dich zurücklehnst und
   weggehst. Schreib auf, wie viele Pixel mit dir im Bild warm sind und wie
   viele ohne dich.
4. Trag in der Regel statt des „?“ eine Pixelzahl ein und ändere sie und die
   Schwelle unter dem Bild, bis der Melder für dich und für den leeren Tisch
   richtig antwortet.
5. Halt jetzt die Tasse ins Bild, zeig nur deine Hand und richte die Kamera
   auf den Laptop. Schreib die Fälle auf, in denen der Melder falsch
   antwortet.
6. Behebe so viele dieser Fälle wie möglich mit „+ und“, das einer Zeile eine
   Bedingung hinzufügt, oder mit „+ Zeile“, das eine Zeile hinzufügt. Die
   Zeilen werden von oben geprüft, und die erste, deren Bedingungen alle
   stimmen, entscheidet.
7. Stell die Regeln von „Tabelle“ auf „Code“ um. Die Anwendung zeigt deine
   Tabelle als Python-Funktion `classify(pixels)`, mit einem `if` für jede
   Zeile. Such darin deine Regel und die Zahl, die du gewählt hast.
8. Was hat deinen Melder getäuscht, und warum? Was hat eine Hand für die
   Kamera mit einer Person gemeinsam, und was eine Tasse Tee mit einer Hand?

> [!SOLUTION]
> Eine Tasse heißer Tee ist wärmer als jede Haut, deshalb hält eine Regel,
> die nur warme Pixel zählt, sie für eine Person, sobald genug von ihr im
> Bild ist, und eine Bedingung wie „Maximum unter 45 °C“ hilft dagegen. Ein
> Laptop oder ein Ladegerät wirkt genauso, nur weniger heiß. Eine Hand lebt,
> für einen Bewegungsmelder ist sie also eine richtige Antwort, aber sie
> bedeckt wenige Pixel, wenn sie weit weg ist, und viele, wenn sie dicht vor
> der Linse ist: Die Zahl der warmen Pixel misst den Abstand ebenso wie die
> Größe. Jede Bedingung, die du hinzufügst, repariert einen Fall und ist eine
> Vermutung über alle Fälle, die du noch nicht ausprobiert hast.

## Schritt 2: Was ist es?

Ein Melder muss nur „jemand“ von „niemand“ unterscheiden. Jetzt soll die
Tabelle sagen, was vor der Kamera ist: eine Person, eine Hand, eine Tasse
oder ein leerer Tisch. Um zu sehen, wie gut deine Regeln sind, nimmst du
zuerst Testbilder auf, die beiseite bleiben und nur zum Prüfen dienen.

9. Stell „Aufnehmen als“ auf „Test“, wähl das Label „Person“ und drück für
   jedes Bild, das du behalten willst, die Leertaste. Nimm von jeder der vier
   Klassen fünf Bilder auf und wechsle dabei ab: verschiedene Abstände,
   verschiedene Stellen im Bild, verschiedene Personen, die Tasse voll und
   halb leer.
10. Erweitere die Tabelle so, dass sie alle vier Labels geben kann. Die
    Auswertung unter den Regeln zeigt, wie viele Testbilder deine Regeln
    richtig erkannt haben, und eine Konfusionsmatrix, deren Zeilen die
    tatsächlichen Labels sind und deren Spalten die Labels, die die Regeln
    gegeben haben.
11. Verbessere die Regeln, bis du nicht mehr weiterkommst, und schreib die
    beste Trefferquote auf und die Paare von Klassen, die deine Regeln noch
    verwechseln.
12. Stell auf „Code“ um und schreib eine Regel, die die Tabelle nicht
    ausdrücken kann, etwa mit `or` oder mit einem Vergleich von `width` und
    `height`. Sobald du den Code änderst, entscheidet deine Funktion, die
    Tabelle ruht und die Auswertung verwendet deinen Code; „Zurück zur
    Tabelle“ verwirft ihn wieder.
13. Welche Paare waren am schwierigsten, und wie viele Bedingungen hast du
    gebraucht? Was würde mit deinen Regeln in einem anderen Raum, bei einem
    anderen Abstand oder mit einer anderen Person passieren?

> [!SOLUTION]
> Person und Hand sind meist das schwierigste Paar, weil beides Haut mit
> derselben Temperatur ist und sich vor allem in der Größe unterscheidet,
> die sich mit dem Abstand ändert. Jede neue Klasse braucht Bedingungen, die
> die Zeilen darüber nicht kaputt machen dürfen, deshalb wächst die Tabelle
> schneller als die Zahl der Klassen, und ihre Zahlen passen zu dem Raum,
> dem Abstand und den Personen, die du ausprobiert hast. Im Code kann eine
> Regel mehr sagen als in der Tabelle, etwa „oder“ oder „breiter als hoch“,
> aber jemand muss sie sich immer noch ausdenken. Auch die Trefferquote hat
> einen Haken: Du hast die Regeln verbessert, während du
> auf die Testbilder geschaut hast, deshalb ist sie besser, als sie bei
> Bildern wäre, die die Regeln noch nie gesehen haben.

## Schritt 3: aus Beispielen lernen

**k nächste Nachbarn** (kNN) ist eines der einfachsten Lernverfahren. Es
schreibt überhaupt keine Regel, sondern behält jedes Trainingsbild mit
seinem Label. Für ein neues Bild sucht es die k Trainingsbilder, die ihm am
ähnlichsten sind, und nimmt das Label, das unter ihnen am häufigsten ist. Um
zwei Bilder zu vergleichen, verkleinert die Anwendung beide auf 20 × 15
Pixel, jedes der Mittelwert eines Blocks von 4 × 4, und berechnet, wie weit
die Temperaturen im Mittel auseinanderliegen. Dieser Abstand in °C steht
unter jedem Nachbarn.

14. Stell „Aufnehmen als“ auf „Training“ und nimm von jeder Klasse 20 Bilder
    auf, so abwechslungsreich wie die Testbilder. Beobachte beim Aufnehmen
    „kNN sagt“ unter „Klassifikation“ und die nächsten Nachbarn.
15. Vergleiche Regeln und kNN in der Auswertung: Beide entscheiden über
    dieselben Testbilder.
16. Stell k auf 1, 3, 5 und 7 und beobachte die Trefferquote.
17. Such ein Testbild, das kNN falsch erkennt, klick es in der Galerie an,
    damit es links erscheint, und sieh dir seine nächsten Nachbarn an. Warum
    lagen sie näher als die Bilder der richtigen Klasse?
18. Stell kNN von „Nachbarn“ auf „Code“ um. Such die Zeile, in der die k
    nächsten Trainingsbilder ausgewählt werden, und die Zeile, in der sie
    abstimmen. Ändere `distance` so, dass sie statt der mittleren die größte
    Abweichung eines einzelnen Pixels zurückgibt, und vergleiche die
    Trefferquote.
19. Wo war kNN besser als deine Regeln, und wo nicht? Was musstest du für
    kNN leisten, was bei den Regeln nicht nötig war, und umgekehrt?

> [!SOLUTION]
> kNN braucht keine Vorstellung davon, was eine Hand von einer Person
> unterscheidet, nur genug Beispiele von beiden, und nach wenigen Minuten
> Aufnehmen kommt es oft weiter als die Regeln. Es kennt aber nur, was die
> Trainingsbilder zeigen: Es vergleicht Pixel für Pixel, deshalb sieht eine
> Person, die weiter seitlich sitzt als in allen Trainingsbildern, für kNN
> anders aus, und eine Klasse mit wenigen oder einseitigen Beispielen
> verliert. Mit k = 1 entscheidet ein einziges unglückliches Bild, während
> ein großes k einer Klasse mit vielen Bildern erlaubt, eine kleine zu
> überstimmen. Im Code ist kNN ein paar Zeilen ohne eine einzige Zahl über
> Hände oder Tassen: Alles, was es weiß, steht in der Liste `training`. Die
> Regeln brauchten dein Nachdenken, kNN deine Sorgfalt beim
> Sammeln der Daten, und bei kNN kannst du nicht mehr ablesen, warum es so
> entschieden hat, nur welche Bilder es ähnlich fand.

## Schritt 4: ein Sprachmodell fragen

Ein Bild-Sprachmodell hat aus einer riesigen Menge von Bildern mit Text
gelernt, und du fragst es mit Worten. Es hat deine Kamera, deinen Raum und
deine Tasse nie gesehen, und es bekommt von dir keine Trainingsbilder. Die
Anwendung schickt ihm das Wärmebild als Grafik in den Farben der Anwendung,
320 × 240 Pixel groß, zusammen mit einem Prompt, und nimmt das erste Label,
das die Antwort nennt. Das Modell läuft in LM Studio auf deinem eigenen
Rechner, kein Bild verlässt ihn.

20. Starte LM Studio, lade ein Modell herunter, das Bilder liest, etwa
    Gemma 3 4B, starte unter „Developer“ den Server und schalte in seinen
    Einstellungen „Enable CORS“ ein. Klick im Fenster „Sprachmodell“ auf
    „Modelle laden“ und wähl das Modell; fragt Chrome, ob die Seite auf Apps
    auf diesem Gerät zugreifen darf, erlaube es.
21. Lies den Prompt und sieh dir die Grafik darunter an, die das Modell
    bekommt. Zeig der Kamera dann eine Person, eine Hand, die Tasse und den
    leeren Tisch, klick jeweils unter „Klassifikation“ auf „Fragen“ und lies
    die ganze Antwort unter dem Urteil.
22. Klick in der Auswertung auf „Testbilder fragen“ und schreib die
    Trefferquote auf und die Klassen, die das Sprachmodell verwechselt.
23. Ändere den Prompt so, dass das Modell weniger Fehler macht, etwa indem
    er sagt, was jedes Label bedeutet, und frag die Testbilder noch einmal.
    Probier danach ein anderes Modell oder eine andere Farbskala für die
    Grafik.
24. Stell das Sprachmodell von „Einstellungen“ auf „Code“ um. Such die
    Zeile, die das Bild in eine Grafik verwandelt, die Anfrage an LM Studio
    und die Zeile, die das Label aus der Antwort nimmt, und leg das
    `classify` von kNN daneben.
25. Wo war das Sprachmodell besser als kNN, und wo nicht? Was brauchte es
    von dir, was kNN nicht brauchte, und umgekehrt? Wo steckt im Code
    jeweils das Wissen, das entscheidet?

> [!SOLUTION]
> Das Sprachmodell braucht keine Trainingsbilder, nur einen Prompt, und bei
> klaren Bildern liegt es oft sofort richtig, weil es Menschen, Hände und
> Tassen auf sehr vielen Bildern gesehen hat. Eine Grafik in Falschfarben ist
> für es aber ungewohnt, und das Ergebnis hängt davon ab, wie du fragst: Ein
> Label wie „leer“ sagt wenig, bis der Prompt es erklärt, und ein Satz im
> Prompt kann mehr verändern, als zehn neue Trainingsbilder bei kNN
> verändern würden. Es ist auch langsamer, ein Bruchteil einer Sekunde bis
> mehrere Sekunden je Bild statt eines Augenblicks. Im Code enthält sein
> `classify` keine Regel und kein Trainingsbild, nur eine Anfrage: Das
> Wissen steckt in den Parametern des Modells, etwa vier Milliarden bei
> Gemma 3 4B, die du weder lesen noch ändern kannst, während das Wissen von
> kNN deine Liste `training` ist. Der Haken aus Schritt 2 gilt auch hier,
> denn du hast den Prompt verbessert, während du auf die Testbilder geschaut
> hast.

## Die Bilder behalten

Die Bilder bleiben in deinem Browser, bis du sie löschst, auch nach einem
Neuladen, und ein Klick auf ein Bild zeigt es groß. „CSV herunterladen“
speichert alle Bilder als Tabelle mit einer Zeile je Bild: das Label in der
ersten Spalte, `train` oder `test` in der zweiten, den Zeitpunkt der
Aufnahme in der dritten und die 4800 Temperaturen in °C in den Spalten `p0`
bis `p4799`, Zeile für Zeile von oben links, 80 Pixel je Zeile. „CSV laden“
holt eine solche Datei zurück in die Anwendung, etwa um an einem anderen
Rechner weiterzumachen oder die Bilder mehrerer Gruppen zusammenzulegen.

## Diskussion

1. Ein Bewegungsmelder für das Licht im Hörsaal und eine Kamera, die
   Menschen von Haustieren unterscheidet: Welches der beiden würdest du mit
   Regeln bauen, welches mit Lernen, und warum?
2. Deine Regeln und dein kNN wurden an Bildern aus deinem Raum geprüft. Was
   müsstest du sammeln, damit sie auch in einem anderen Raum, im Sommer oder
   mit anderen Personen funktionieren?
3. kNN vergleicht die Bilder Pixel für Pixel. Was bräuchte ein Verfahren, um
   eine Person überall im Bild und in jedem Abstand zu erkennen?
4. Das Sprachmodell antwortet mit Worten, und ein anderer Prompt gibt eine
   andere Antwort. Was würdest du prüfen, bevor du es das Licht im Hörsaal
   schalten lässt?
