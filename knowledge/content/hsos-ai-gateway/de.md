---
type: guide
code: 9896
title: Vom GWDG-Schlüssel zum KI-Gateway der Hochschule
summary: >-
  Die Schlüssel der GWDG laufen zum Jahresende aus. Mit deiner
  Hochschulkennung holst du dir einen Schlüssel für das KI-Gateway der
  Hochschule Osnabrück und stellst OpenCode und Positron in wenigen Minuten
  darauf um.
choices:
  - id: tool
    question: Womit arbeitest du?
    multiple: true
    options:
      opencode: OpenCode
      positron: Positron mit dem Posit Assistant
  - id: os
    question: Welches Betriebssystem hat dein Laptop?
    options:
      windows: Windows
      mac: macOS
level: 1
duration: 15
topics: [ai-agents, ai-agents-as-tools]
relations:
  see_also: [opencode-gwdg-key, positron-gwdg-key, opencode]
modules: [aai, dup, pmg, ea]
areas: [ai, cs, ds]
status: published
updated: 2026-12-20
---

Bisher haben OpenCode und der Posit Assistant in Positron ihre Sprachmodelle
von der GWDG bezogen, mit einem Schlüssel, den du dir selbst erzeugt hast.
Dieser Weg endet mit dem Jahr 2026. An seine Stelle tritt das **KI-Gateway
der Hochschule Osnabrück**: Dort holst du dir mit deiner Hochschulkennung
einen eigenen Schlüssel und erreichst damit zwei offene Sprachmodelle, die
die Universität Osnabrück für die Lehre betreibt. Stell bitte möglichst bald
um, damit im Januar nichts stehen bleibt.

Das Gateway ist noch im Pilotbetrieb. Ein Schlüssel ist persönlich, und
deshalb holt sich jede und jeder einen eigenen.

| | bisher (GWDG) | neu (Hochschule) |
|---|---|---|
| Schlüssel holen | [saia.gwdg.de/keys](https://saia.gwdg.de/keys) | [profile.hs-osnabrueck.de/litellm](https://profile.hs-osnabrueck.de/litellm) |
| Adresse für die Programme | `https://chat-ai.academiccloud.de/v1` | `https://litellm.hs-osnabrueck.de/v1` |
| Modelle | Qwen3 Coder Next und andere | Gemma 4 26B und Qwen 3.8 27B |

## Einen Schlüssel holen

1. Öffne [profile.hs-osnabrueck.de/litellm](https://profile.hs-osnabrueck.de/litellm)
   und melde dich mit deiner Hochschulkennung an. Du landest auf der Seite
   **KI-Gateway** in deinem Profil.
2. Hast du dort noch keinen Schlüssel, erzeuge einen. Kopiere ihn sofort mit
   dem Kopiersymbol daneben: Danach zeigt die Seite nur noch Anfang und Ende,
   etwa `sk-...7TXA`.

> [!EXPECTED]
> Unter *Ihr API-Key* steht dein Schlüssel mit dem Vermerk *aktiv*, daneben
> das Budget, die beiden Modelle `Qwen/Qwen3.8-27B-FP8` und
> `RedHatAI/gemma-4-26B-A4B-it-FP8-dynamic` und das Datum, an dem er abläuft.

> [!IMPORTANT]
> Der Schlüssel ist wie ein Passwort: Wer ihn hat, arbeitet unter deinem Namen
> und verbraucht dein Budget. Schick ihn niemandem, leg ihn in keine Datei
> deines Projekts und füge ihn in keinen Chat ein, auch nicht in den mit
> OpenCode oder dem Posit Assistant. Sein einziger Platz ist das Schlüsselfeld
> in den Einstellungen von OpenCode oder Positron. Ist er in falsche Hände
> geraten, lösch ihn auf der Seite mit **Löschen** und erzeuge einen neuen.

Der Schlüssel läuft nach rund drei Monaten ab; das Datum steht unter
*Läuft ab*. Mit **Verlängern** schiebst du es hinaus, ohne dass du ihn in
deinen Programmen neu eingeben musst.

## OpenCode: die Einstellungsdatei ändern {when tool=opencode}

OpenCode kennt das Gateway der Hochschule nicht von sich aus, und deshalb
stellst du es ihm in der Einstellungsdatei `opencode.jsonc` vor, so wie
vorher die GWDG.

> [!WHEN os=windows]
> Öffne die Datei in PowerShell mit
>
> ```powershell
> notepad "$HOME\.config\opencode\opencode.jsonc"
> ```

> [!WHEN os=mac]
> Öffne die Datei im Terminal mit
>
> ```bash
> open -e ~/.config/opencode/opencode.jsonc
> ```

Gibt es die Datei noch nicht, lege sie an wie auf der Seite
[[opencode-gwdg-key]] in Schritt 2 beschrieben. Ersetze dann ihren ganzen
Inhalt durch diesen Text, speichere die Datei und schließe den Editor:

> [!WHEN os=windows]
> ```json
> {
>   "$schema": "https://opencode.ai/config.json",
>   "shell": "powershell",
>   "providers": {
>     "hsos": {
>       "name": "HS Osnabrück",
>       "package": "@opencode/ai/providers/openai-compatible",
>       "settings": {
>         "baseURL": "https://litellm.hs-osnabrueck.de/v1"
>       },
>       "models": {
>         "RedHatAI/gemma-4-26B-A4B-it-FP8-dynamic": { "name": "Gemma 4 26B" },
>         "Qwen/Qwen3.8-27B-FP8": { "name": "Qwen 3.8 27B" }
>       }
>     }
>   }
> }
> ```
>
> Die Zeile mit `shell` sorgt dafür, dass OpenCode seine Befehle in
> PowerShell ausführt.

> [!WHEN os=mac]
> ```json
> {
>   "$schema": "https://opencode.ai/config.json",
>   "providers": {
>     "hsos": {
>       "name": "HS Osnabrück",
>       "package": "@opencode/ai/providers/openai-compatible",
>       "settings": {
>         "baseURL": "https://litellm.hs-osnabrueck.de/v1"
>       },
>       "models": {
>         "RedHatAI/gemma-4-26B-A4B-it-FP8-dynamic": { "name": "Gemma 4 26B" },
>         "Qwen/Qwen3.8-27B-FP8": { "name": "Qwen 3.8 27B" }
>       }
>     }
>   }
> }
> ```

Der Block `saia` für die GWDG fällt dabei weg, denn ihre Schlüssel gelten ab
Januar nicht mehr. Hast du in der Datei noch andere Einstellungen, ersetzt du
nur den Block `"saia": { … }` durch den Block `"hsos": { … }` und lässt den
Rest stehen.

## OpenCode: den Schlüssel eingeben {when tool=opencode}

Beende OpenCode und starte es neu.

> [!WHEN os=windows]
> Öffne die *Einstellungen* mit **Strg + ,** und wähle **Anbieter**.

> [!WHEN os=mac]
> Öffne die *Einstellungen* mit **Cmd + ,** und wähle **Anbieter**.

1. Klicke unten auf der Seite auf **Mehr Anbieter anzeigen**.
2. Tippe `osnabrück` in das Suchfeld und wähle unter *Dienste*
   **HS Osnabrück**.
3. Füge den Schlüssel aus dem ersten Schritt in das Feld für den
   API-Schlüssel ein und klicke auf **Weiter**.

OpenCode bewahrt den Schlüssel in einer eigenen Datei auf deinem Laptop auf,
außerhalb jedes Projekts, und so gibst du ihn nur einmal ein. Steht unter
*Verbundene Anbieter* noch *GWDG SAIA*, kannst du ihn dort trennen.

## OpenCode: ein Modell wählen {when tool=opencode}

Öffne ein Projekt, beginne eine neue Sitzung und klicke auf das Modell unter
dem Eingabefeld. Tippe `osnabrück`, damit nur die Modelle der Hochschule zu
sehen sind, und wähle **Gemma 4 26B**. Stell dann eine erste Frage, etwa
welches Modell antwortet und was es in diesem Ordner tun kann.

> [!EXPECTED]
> Nach ein paar Sekunden erscheint die Antwort, und unter dem Eingabefeld
> steht *HS Osnabrück / Gemma 4 26B*.

## Positron umstellen {when tool=positron}

Du legst das Gateway im Posit Assistant als neuen Anbieter an, weil sich Name
und Adresse eines Anbieters nachträglich nicht ändern lassen.

1. > [!WHEN os=windows]
   > Öffne die Befehlspalette mit **Strg+Umschalt+P**, tippe
   > `Posit Assistant: Configure AI Providers` und drück Enter.

   > [!WHEN os=mac]
   > Öffne die Befehlspalette mit **Cmd+Umschalt+P**, tippe
   > `Posit Assistant: Configure AI Providers` und drück Enter.
2. Klick auf **Add provider or engine** und dann ganz unten in der Gruppe
   *Model providers* auf **Add custom provider…**.
3. Gib als **Provider name** `HS Osnabrück` ein und wähl als
   **Provider type** den Typ für OpenAI-kompatible Anbieter
   (*OpenAI-compatible*).
4. Trag als **Base URL** genau diese Adresse ein:

   ```text
   https://litellm.hs-osnabrueck.de/v1
   ```

5. Füg den Schlüssel aus dem ersten Schritt in das Feld für den **API key**
   ein und klick auf **Add provider**.
6. Lösch den alten Anbieter *GWDG SAIA* über das Menü **⋯** in seiner Zeile
   mit **Delete provider**.

Öffne dann den Chat mit `View: Show Posit Assistant`, klick unten auf das
Modell und wähl unter *HS Osnabrück* das Modell
`RedHatAI/gemma-4-26B-A4B-it-FP8-dynamic`. Positron zeigt die Modelle mit
ihren vollen Namen, so wie sie das Gateway meldet.

> [!EXPECTED]
> Fragst du, welches Modell antwortet, kommt nach ein paar Sekunden die
> Antwort, und unten im Chat steht das gewählte Modell.

## Gut zu wissen

### Welches Modell?

Nimm **Gemma 4 26B**, wenn ein Experiment kein anderes nennt: Es antwortet
derzeit deutlich schneller. **Qwen 3.8 27B** ist das stärkere Modell, arbeitet
im Moment aber langsam. Die Hochschule will es in den nächsten Wochen auf
Qwen 4 umstellen und auf mehr Rechner verteilen; dann bekommt es einen neuen
Namen.

> [!WHEN tool=opencode]
> In OpenCode trägst du den neuen Namen dann in der Einstellungsdatei nach.

Modelle von OpenAI oder Anthropic erreichst du über das Gateway nicht.

### Budget

Jeder Schlüssel hat ein Tagesbudget, das die Seite **KI-Gateway** in Prozent
anzeigt und das sich jede Nacht um 1 Uhr zurücksetzt. Es ist großzügig
bemessen, und für deine Arbeit in einer Sitzung reicht es gut. Ein Agent
schickt allerdings für jeden Schritt eine Anfrage, etwa wenn er eine Datei
liest oder ein Programm ausführt; lass ihn deshalb nicht stundenlang ohne
Aufgabe laufen. Ist das Budget aufgebraucht, lehnt das Gateway weitere
Anfragen bis zum nächsten Morgen ab.

### Was deinen Laptop verlässt

Jede Anfrage geht an das Gateway der Hochschule und von dort an die
Sprachmodelle, die auf Servern der Universität Osnabrück laufen, nicht bei
einem kommerziellen Anbieter. Mit der Anfrage gehen deine Nachrichten und
alles, was der Agent oder der Assistent in deinem Ordner gelesen hat. Die
Hochschule sieht, wie viel jeder Schlüssel nutzt. Für die öffentlichen
Datensätze dieser Plattform ist das kein Problem; Daten, in denen Personen zu
erkennen sind, gehören auch hier nicht in den Chat.

## Wenn es nicht klappt

- **Fehler 401 oder „Authentication Error“:** Der Schlüssel fehlt, ist
  unvollständig kopiert oder abgelaufen. Sieh auf der Seite **KI-Gateway**
  nach, ob er *aktiv* ist, und gib ihn neu ein.
- > [!WHEN tool=opencode os=windows]
  > **„HS Osnabrück“ erscheint in OpenCode nicht:** Prüfe, ob die Datei
  > `opencode.jsonc` heißt und nicht `opencode.jsonc.txt` und ob sie im
  > Ordner `.config\opencode` in deinem Benutzerordner liegt. Ein fehlendes
  > Komma oder eine fehlende Klammer hindert OpenCode daran, sie zu lesen.
  > Beende OpenCode danach und starte es neu.
- > [!WHEN tool=opencode os=mac]
  > **„HS Osnabrück“ erscheint in OpenCode nicht:** Prüfe, ob die Datei
  > `opencode.jsonc` heißt und im Ordner `~/.config/opencode` liegt. Ein
  > fehlendes Komma oder eine fehlende Klammer hindert OpenCode daran, sie zu
  > lesen. Beende OpenCode danach und starte es neu.
- **Das Modell wird nicht gefunden:** Der Name muss genau so lauten wie unter
  *Modelle* auf der Seite **KI-Gateway**, mit Groß- und Kleinschreibung.
  Steht dort inzwischen ein neuer Name, trag ihn ein.
- **Die Antwort dauert sehr lange:** Wechsle auf Gemma 4 26B.
- **Fehler 429 oder ein Hinweis auf das Budget:** Das Tagesbudget ist
  aufgebraucht; am nächsten Morgen geht es weiter.
