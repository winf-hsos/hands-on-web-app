---
type: info
code: 5154
title: Posit Assistant in Positron mit eigenem GWDG-Schlüssel
summary: >-
  Statt GitHub Copilot kann der KI-Assistent in Positron auch die
  Sprachmodelle der GWDG nutzen: Du trägst die GWDG einmal als eigenen
  Anbieter ein, gibst deinen Schlüssel dazu und wählst im Chat das Modell.
level: 1
duration: 10
topics: [reproducible-work, ai-agents-as-tools]
relations:
  see_also: [eda-software, opencode-gwdg-key, positron]
modules: [ea]
areas: [ds]
status: published
updated: 2026-12-13
---

> [!NOTE]
> Die Schlüssel der GWDG laufen Ende 2026 aus. Wie du auf das KI-Gateway der
> Hochschule umstellst, steht auf der Seite [[hsos-ai-gateway]].

Posit Assistant, der KI-Assistent in [[positron|Positron]], braucht einen
Anbieter, der das Sprachmodell stellt. Die Seite [[eda-software]] verbindet
ihn mit GitHub Copilot. Hier verbindest du ihn stattdessen mit der GWDG, dem
Rechenzentrum für die Wissenschaft in Göttingen, das offene Sprachmodelle auf
eigenen Servern betreibt. Das kostet nichts, braucht kein GitHub-Konto und
funktioniert mit demselben Schlüssel, den du vielleicht schon für OpenCode
hast.

Du brauchst Positron in der Version **2026.11 oder neuer**, eingerichtet wie
auf der Seite [[eda-software]] beschrieben, und einen Schlüssel der GWDG. Die
Einrichtung dauert etwa zehn Minuten.

## 1. Einen Schlüssel holen

Wie du mit deiner Hochschulkennung einen Schlüssel erzeugst, steht im ersten
Abschnitt der Seite [[opencode-gwdg-key]]. Hast du dort schon einen für
OpenCode erzeugt, kannst du ihn hier wiederverwenden; ein zweiter Schlüssel,
etwa mit dem Namen `Positron`, hat den Vorteil, dass sich die Limits nicht
teilen und du ihn einzeln widerrufen kannst.

> [!IMPORTANT]
> Der Schlüssel ist wie ein Passwort: Schick ihn niemandem, schreib ihn in
> keine Datei und füg ihn in keinen Chat ein, auch nicht in den des
> Assistenten. Sein einziger Platz ist das Schlüsselfeld in Schritt 2.

## 2. Die GWDG als Anbieter eintragen

Positron kennt viele Anbieter von selbst, die GWDG aber nicht. Du trägst sie
deshalb einmal als eigenen Anbieter ein, der so spricht wie die Schnittstelle
von OpenAI.

1. Öffne die Befehlspalette mit **Strg+Umschalt+P** (am Mac
   **Cmd+Umschalt+P**), tipp `Posit Assistant: Configure AI Providers` und
   drück Enter.
2. Klick auf **Add provider or engine** und dann ganz unten in der Gruppe
   *Model providers* auf **Add custom provider…**.
3. Gib als **Provider name** `GWDG SAIA` ein. Den Namen siehst du später in
   der Modellauswahl, ändern lässt er sich danach nicht mehr.
4. Wähl als **Provider type** den Typ für OpenAI-kompatible Anbieter
   (*OpenAI-compatible*).
5. Trag als **Base URL** genau diese Adresse ein:

   ```text
   https://chat-ai.academiccloud.de/v1
   ```

6. Füg deinen Schlüssel in das Feld für den **API key** ein und klick auf
   **Add provider**.

Positron speichert die Einstellungen in der Datei `~/.posit/ai/providers.json`
in deinem Benutzerordner, den Schlüssel aber getrennt davon in einem eigenen
Speicher für Zugangsdaten. Du gibst ihn also nur einmal ein, und er landet in
keiner Datei deines Projekts.

> [!EXPECTED]
> In der Liste der Anbieter steht jetzt *GWDG SAIA* als verbunden.

## 3. Ein Modell wählen und ausprobieren

Öffne den Chat über die Befehlspalette mit `View: Show Posit Assistant`. Klick
unten im Chat auf das Modell und wähl unter *GWDG SAIA* das Modell **Qwen3
Coder Next**. Es ist für die Arbeit mit Code gebaut, antwortet schnell und
kann Werkzeuge aufrufen, was der Assistent braucht, um Dateien zu lesen oder
Code auszuführen.

Frag als Erstes, welches Modell gerade antwortet und was in deiner Tabelle
steht, etwa `autos` von der Seite [[eda-software]].

> [!EXPECTED]
> Nach ein paar Sekunden erscheint die Antwort, und unten im Chat steht
> *Qwen3 Coder Next*.

Vorschläge direkt beim Tippen, die graue Ergänzung der Zeile, gibt es mit der
GWDG nicht; die liefern nur GitHub Copilot und Posit AI Pass. Mit der GWDG
hast du den Chat, und das ist der Teil, auf den es beim Auswerten ankommt.

## Limits

Die GWDG begrenzt jeden Schlüssel, für neue Konten auf eine Anfrage je
Sekunde, 400 je Stunde und 800 am Tag. Der Assistent schickt bei jedem
Schritt eine Anfrage, also auch dann, wenn er eine Datei liest oder Code
ausführt. Für das Arbeiten in einer Sitzung reicht das gut. Meldet der
Assistent den Fehler **429** (*Too Many Requests*), ist ein Limit erreicht:
Warte eine Minute und frag noch einmal.

## Was deinen Laptop verlässt

Der Assistent schickt der GWDG nicht nur deine Frage, sondern auch den
Zusammenhang: die geöffneten Dateien, markierten Code, den Aufbau deines
Projekts, Angaben zu den geladenen Daten wie die Namen und Typen der
Variablen, deine Grafiken und was zuletzt in der Konsole stand. Für die
Modelle, die sie selbst betreibt, speichert die GWDG weder deine Anfragen
noch die Antworten; zur Abrechnung behält sie Datum, deine Kennung und die
Länge jeder Anfrage. Einzelheiten stehen in ihrer
[Datenschutzerklärung](https://docs.hpc.gwdg.de/services/ai-services/chat-ai/data-privacy/index.html).

Für die öffentlichen Datensätze dieser Plattform ist das kein Problem.
Arbeitest du mit Daten, in denen Personen zu erkennen sind, schalt den
Assistenten wie auf der Seite [[eda-software]] beschrieben ab, bevor du sie
lädst.

## Wenn es nicht funktioniert

- **„Add custom provider…“ fehlt:** Dein Positron ist älter als 2026.11.
  Welche Version du hast, zeigt *Help* → *About*. Lad die neue Version von
  [positron.posit.co/download](https://positron.posit.co/download.html) und
  installier sie über die alte.
- **Der Schlüssel wird abgelehnt:** Er ist nicht vollständig kopiert. Öffne
  `Posit Assistant: Configure AI Providers` noch einmal, klick bei *GWDG SAIA*
  auf **Edit** und füg den Schlüssel neu ein.
- **Keine Modelle in der Auswahl:** Prüf die Adresse aus Schritt 2; sie endet
  auf `/v1`, ohne Schrägstrich dahinter. Name und Typ lassen sich nicht
  bearbeiten; ist dort etwas falsch, lösch den Anbieter über das Menü **⋯**
  in seiner Zeile mit **Delete provider** und leg ihn neu an.
- **Fehler 429:** siehe *Limits* oben.
