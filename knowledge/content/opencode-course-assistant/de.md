---
type: info
code: 8846
title: "OpenCode: dein KI-Agent für den Kursordner"
summary: >-
  Was OpenCode ist, wie du ihn mit dem Kursordner einrichtest, was er über den
  Kurs weiß, wie du mit ihm arbeitest und welche Befehle er kennt.
level: 1
duration: 20
topics: [ai-agents-as-tools, reproducible-work]
modules: [pmg]
areas: [ds]
status: published
updated: 2026-12-16
---

[OpenCode](https://opencode.ai) ist ein KI-Agent, der auf deinem Laptop in
einem Ordner arbeitet. Anders als ein Chat im Browser liest er die Dateien
in diesem Ordner selbst, schreibt neue, führt R-Code aus und sieht sich das
Ergebnis an, bevor er antwortet. Im Kurs arbeitet er im **Kursordner**, und
dort liegt alles, was er über den Kurs wissen muss. Du schreibst deine
Analyse und deine Ausarbeitung in Positron; OpenCode läuft im Fenster
daneben und hilft dir dabei.

## Einrichten

Die ganze Einrichtung steht auch im Kursordner in
`course/material/software.md`. Hast du sie schon erledigt, springst du zu
„Deinen GWDG-Schlüssel hinterlegen“.

### 1. OpenCode installieren

Lade die Desktop-App von [opencode.ai/download](https://opencode.ai/download)
und installiere sie wie jedes andere Programm.

- **Windows:** den Windows-Installer herunterladen, ausführen und den
  Schritten folgen.
- **macOS:** *Apple Silicon*, wenn dein Mac einen M-Chip hat, sonst *Intel*.
  Das steht unter Apple-Menü → *Über diesen Mac* in der Zeile *Chip*. Die
  Datei öffnen und OpenCode in den Ordner *Programme* ziehen.

### 2. Den Kursordner holen

1. Öffne
   [github.com/winf-hsos/data-analytics-courses](https://github.com/winf-hsos/data-analytics-courses),
   klick auf den grünen Knopf **Code** und dann auf **Download ZIP**.
2. Entpacke die ZIP-Datei, unter Windows mit Rechtsklick → *Alle
   extrahieren*. Ein Doppelklick zeigt nur den Inhalt an und entpackt
   nichts, und darin kann weder der Agent noch R arbeiten.
3. Leg den Ordner dorthin, wo du ihn wiederfindest, etwa in *Dokumente*.
4. Leg die Umfragedaten aus ILIAS **unverändert** in den Unterordner `data/`.

### 3. Den Ordner in OpenCode öffnen

Starte OpenCode. Links steht die Liste **Projects**. Klick auf das
Ordnersymbol mit dem Plus (*Add project*), wähl den Kursordner und dann
**New session**. In das Eingabefeld tippst du

```text
/onboarding
```

Der Agent fragt nach deinem Modul und danach, was du mitbringst, prüft, ob
Positron, R und Quarto installiert sind, und installiert mit dir, was fehlt.
Vor jeder Installation sagt er, was er vorhat, und wartet auf dein OK.

Danach öffnest du **denselben Ordner** in Positron über *File → Open
Folder*. Im Explorer siehst du dann `my-code`, `data` und `course`.

### Deinen GWDG-Schlüssel hinterlegen

Unter dem Eingabefeld steht das Modell, das der Kursordner voreingestellt
hat: **Qwen3 Coder Next (Kursmodell)** von der GWDG, dem Rechenzentrum der
Hochschulen in Niedersachsen. Es braucht einen Schlüssel, den du dir selbst
und kostenlos mit deiner Hochschulkennung erzeugst; einen gemeinsamen
Kursschlüssel gibt es nicht mehr. Wie du ihn erzeugst und in OpenCode unter
**Settings**, **Providers**, **GWDG SAIA** einträgst, zeigt die Anleitung
[[opencode-gwdg-key]] Schritt für Schritt.

Bis der Schlüssel eingetragen ist, wählst du unter dem Eingabefeld eines der
freien Modelle von OpenCode, zu erkennen an *free* im Namen.

> [!IMPORTANT]
> Der Schlüssel ist wie ein Passwort: Wer ihn hat, arbeitet unter deinem
> Namen und verbraucht deine Limits. Schick ihn niemandem, leg ihn in keine
> Datei im Kursordner und kopiere ihn in keinen Chat, auch nicht in den mit
> OpenCode. Er gehört nur in das Feld unter *Providers*.

## Was der Agent über den Kurs weiß

Der Kursordner bringt seine eigenen Anweisungen mit, die OpenCode bei jedem
Start liest. Deshalb musst du ihm den Kurs nicht erklären:

| Datei im Kursordner | Was darin steht |
|---|---|
| `.opencode/course-assistant.md` | die Regeln, nach denen er arbeitet |
| `course/modules/praxis-mgf/NOW.md` | wo das Semester gerade steht und was noch nicht dran ist |
| `course/datasets/mds12-schoko-milch-codebook.md` | das Codebuch: zu jeder Frage der Umfrage Fragetext, Filter, Codes und die tatsächlich vorkommenden Werte |
| `course/material/` | Konventionen für R-Code, Fehlermeldungen, Software, dazu die Vorlagen für Abbildungen im Design der Mustergrafiken |
| `my-code/about-me.md` | was er sich über dich merkt: Modul, Betriebssystem, R-Erfahrung, Thema deiner Gruppe |

Er schreibt nur in `my-code/`, fragt, bevor er eine Datei ändert oder einen
Befehl ausführt, und schlägt dir vor, deinen KI-Einsatz in
`my-code/ai-log.md` festzuhalten. Ist der Stand von `NOW.md` älter als eine
Woche, schlägt er `/update-semester` vor.

## Die Befehle

Ein Befehl beginnt mit einem Schrägstrich und startet einen festen Ablauf.

| Befehl | Was er tut |
|---|---|
| `/onboarding` | der erste Start: Modul festlegen, kennenlernen, R, Positron, Pakete und Daten prüfen |
| `/update-semester` | holt neues Material, Vorlagen und Pakete in den Kursordner; `my-code/` und `data/` bleiben unberührt |
| `/paper` | legt die Vorlage für eure Ausarbeitung an: fragt nach Titel, Thema, Forschungsfrage und Autoren, legt ein Quarto-Dokument in `my-code/paper/` an und rendert es einmal als PDF |
| `/research-question` | Rückmeldung zu eurer Forschungsfrage nach der Lektion [Was ist eine Forschungsfrage?](/ds/de/items/research-questions/): Einordnung, Prüfung, die Spalten im Codebuch und ein Urteil, bei Bedarf mit zwei geschärften Fassungen |
| `/paper-feedback` | Rückmeldung zum Aufbau eures Berichts nach der Lektion [Aufbau eines wissenschaftlichen Papers](/ds/de/items/paper-structure/), für den ganzen Bericht oder nur einen Abschnitt |
| `/chart` | baut eine Abbildung zu einem Befund aus der Umfrage im Design der Mustergrafiken von Herrn Enneking: fragt, was sie zeigen soll, prüft am Codebuch, ob der gewünschte Grafiktyp zu den Daten passt, und setzt sie in euren Bericht |
| `/slides` | legt neben dem Bericht eure Präsentation an, nach der [Minto-Pyramide](/ds/de/items/minto-pyramid/) und im Theme der Hochschule; Abbildungen kommen mit dem Code aus dem Bericht, siehe [Präsentationen mit Quarto](/ds/de/items/quarto-presentations/) |
| `/self-study` | begleitet das Selbststudium in R: Stand feststellen, nächstes Kapitel, Hilfe in Stufen |
| `/final-check` | die Abnahme des Selbststudiums: Selbsttest ausführen und ein kurzes Gespräch über deinen Code |

Fehlt dir ein Befehl, den die Lehrenden angesagt haben, holst du ihn mit
`/update-semester`.

## So arbeitest du mit ihm

Schreib in das Eingabefeld, was du erreichen willst, und sag dazu, worauf es
ankommt: welche Variable, welche Gruppe, welche Abbildung. Mit `@` und einem
Dateinamen hängst du eine Datei an, und ein Bildschirmfoto ziehst du einfach
ins Eingabefeld. Ein paar Beispiele für den Anfang:

- „Welche Fragen im Codebuch gehören zu unserem Spezialthema, und welche
  davon wurden allen gestellt?“
- „Hier ist unsere Forschungsfrage: … Welche Variablen beantworten sie, und
  was fehlt?“
- „Erklär mir diese Fehlermeldung aus Positron.“
- „Lies `@my-code/paper/paper.qmd` und sag mir, wo eine Zahl im Text von
  Hand steht statt aus dem Code.“

Bevor OpenCode eine Datei ändert oder einen Befehl ausführt, fragt er nach.
Lies, was er vorhat, bevor du zustimmst, und führ Code, den er schreibt,
selbst Zeile für Zeile aus. Für das, was in eurer Ausarbeitung steht, steht
ihr gerade und nicht der Agent; deshalb musst du jeden Schritt verstehen,
den du übernimmst.

### Rückmeldung zu Forschungsfrage und Bericht

Zwei Befehle geben euch eine Rückmeldung nach den Maßstäben der Lektionen,
ohne etwas für euch auszurechnen oder umzuschreiben. Beide Abläufe greifen
auch ohne Befehl, wenn ihr einfach fragt.

**`/research-question`** nehmt ihr, sobald ihr eine erste Fassung eurer
Frage habt, und schreibt sie direkt hinter den Befehl:

```text
/research-question Kaufen Veganer häufiger Haferdrink als Menschen, die alles essen?
```

Der Agent sagt zuerst, ob der Text schon eine Frage ist oder noch ein Thema.
Dann prüft er die zwei Bedingungen, die Art der Frage und die vier Fallen,
sucht für jeden Teil der Frage die Spalte im Codebuch mit Filter und
Fallzahl und urteilt in einem Wort: beantwortbar, anpassen oder verwerfen.
Bei den letzten beiden schlägt er zwei geschärfte Fassungen vor, zwischen
denen ihr wählt. Ausgerechnet wird dabei nichts, denn es geht darum, ob die
Frage trägt, nicht um ihre Antwort. Die genannten Spalten schlagt ihr danach
selbst im Codebuch nach.

**`/paper-feedback`** nehmt ihr, sobald im Bericht etwas steht. Ohne Zusatz
sieht der Agent den ganzen Bericht an, mit einem Abschnittsnamen nur diesen
Teil:

```text
/paper-feedback Ergebnisse
```

Zurück kommen ein Gesamteindruck, je Abschnitt höchstens drei Punkte mit der
Stelle, um die es geht, eine Liste, welcher Satz wohin wandern sollte, und
der eine nächste Schritt. Besonders achtet er auf Deutungen im Ergebnisteil,
etwa ein „wahrscheinlich, weil“, das in die Diskussion gehört. Er schreibt
nur um, wenn ihr darum bittet, und er gibt keine Note.

### Abbildungen und Präsentation

**`/chart`** nehmt ihr für jede Abbildung im Bericht. Sagt dazu, was man
sehen soll und welche Fragen der Umfrage dazugehören:

```text
/chart Frauen essen seltener Fleisch als Männer, Fragen V041 und Q004
```

Der Agent schlägt jede Spalte im Codebuch nach und prüft, ob Aussage,
Grafiktyp und Daten zusammenpassen. Wünscht ihr etwas, das die Daten nicht
hergeben, etwa einen Boxplot aus Altersgruppen, sagt er, warum es nicht
geht, und schlägt vor, was passt. Danach baut er die Abbildung aus einer
Vorlage im Design der Mustergrafiken, mit Signifikanzsternen nur dort, wo
die Vorlage einen Test vorsieht, setzt sie in den Ergebnisteil und rendert
den Bericht. Den Text dazu schreibt ihr selbst; welcher Test zu eurer Frage
passt, klärt ihr mit Herrn Enneking.

**`/slides`** legt eure Präsentation als `my-code/paper/presentation.qmd`
neben den Bericht. Die Abbildungen zeichnet sie mit demselben Code wie der
Bericht, sodass eine Zahl, die sich ändert, an beiden Stellen stimmt.

## Wenn etwas nicht läuft

Frag zuerst den Agenten: Kopier die Fehlermeldung hinein oder zieh ein
Bildschirmfoto ins Eingabefeld. Antwortet das Kursmodell nicht, etwa weil
der Schlüssel fehlt oder dein Limit für heute erreicht ist, wähl unter dem
Eingabefeld eines der freien Modelle von OpenCode. Lässt sich
etwas nicht lösen, zeig es in der Sitzung.
