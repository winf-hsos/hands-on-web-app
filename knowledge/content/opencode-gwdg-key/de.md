---
title: OpenCode mit eigenem GWDG-Schlüssel
summary: >-
  Mit deiner Hochschulkennung erzeugst du bei der GWDG einen kostenlosen
  Schlüssel, machst OpenCode in seiner Einstellungsdatei die GWDG bekannt und
  gibst den Schlüssel in der App ein. Danach arbeitet OpenCode mit
  Sprachmodellen, die auf den Servern der GWDG laufen.
translation_of: en
based_on: 2026-12-02
---

> [!NOTE]
> Die Schlüssel der GWDG laufen Ende 2026 aus. Wie du auf das KI-Gateway der
> Hochschule umstellst, steht auf der Seite [[hsos-ai-gateway]].

[[opencode|OpenCode]] bringt kein eigenes Sprachmodell mit und braucht deshalb
einen Anbieter. Die GWDG, ein Rechenzentrum für die Wissenschaft in Göttingen,
betreibt offene Sprachmodelle auf eigenen Servern, und mit deiner
Hochschulkennung kannst du dir dafür selbst einen Schlüssel erzeugen,
kostenlos. Jede und jeder erzeugt einen eigenen Schlüssel, weil ein Schlüssel
persönlich ist und die Limits je Schlüssel gelten.

Du brauchst die Desktop-App von OpenCode, installiert wie auf der Seite
[[opencode]] beschrieben, und deine Hochschulkennung. Die ganze Einrichtung
dauert etwa eine Viertelstunde.

## 1. Einen Schlüssel erzeugen

1. Öffne [saia.gwdg.de/keys](https://saia.gwdg.de/keys) und melde dich über
   *Academic Cloud* mit deiner Hochschulkennung an.
2. Klicke links auf **Neuen Schlüssel erstellen**.

![Die Seite SAIA-API-Schlüssel der GWDG: links der Knopf Neuen Schlüssel erstellen, rechts die Liste Aktuelle Schlüssel mit einem Schlüssel namens OpenCode, dessen Wert hinter Punkten verborgen ist, daneben ein Auge und ein Kopiersymbol](media/gwdg-keys.de.jpg)

3. Gib dem Schlüssel einen Namen, etwa `OpenCode`. Die Beschreibung ist
   freiwillig. Lass *Läuft ab* auf **Nie** und klicke auf **Schlüssel
   erstellen**.

![Das Formular Neuen API-Schlüssel erstellen mit den Feldern Name und Beschreibung, der Auswahl für Läuft ab von Nie bis Datum wählen und dem Knopf Schlüssel erstellen](media/gwdg-new-key.de.jpg)

> [!EXPECTED]
> Der Schlüssel steht unter *Aktuelle Schlüssel* mit dem Status *Aktiv*. Sein
> Wert ist hinter Punkten verborgen; das Auge zeigt ihn, und das Kopiersymbol
> daneben kopiert ihn.

> [!IMPORTANT]
> Der Schlüssel ist wie ein Passwort: Wer ihn hat, arbeitet unter deinem Namen
> und verbraucht deine Limits. Schick ihn niemandem, leg ihn in keine Datei
> und füge ihn in keinen Chat ein, auch nicht in den mit OpenCode; sein
> einziger Platz ist das Schlüsselfeld in Schritt 3. Ist er in falsche Hände
> geraten, klicke auf das Symbol mit den zwei Pfeilen daneben: Der Schlüssel
> bekommt einen neuen Wert, und der alte gilt nicht mehr.

Ein paar Regeln der Seite: Du kannst bis zu zehn Schlüssel gleichzeitig haben
und bis zu zehn neue am Tag erzeugen, und ein Schlüssel lässt sich nicht
löschen, nur widerrufen.

## 2. OpenCode die GWDG bekannt machen

OpenCode kennt viele Anbieter von sich aus, die GWDG aber nicht, und deshalb
stellst du sie ihm einmal in der Einstellungsdatei `opencode.jsonc` vor. Die
Datei liegt im Ordner `.config/opencode` in deinem Benutzerordner, außerhalb
jedes Projekts.

**Unter Windows** öffnest du PowerShell und legst den Ordner an:

```powershell
New-Item -ItemType Directory -Force "$HOME\.config\opencode"
```

und öffnest dann die Datei im Editor:

```powershell
notepad "$HOME\.config\opencode\opencode.jsonc"
```

Fragt der Editor, ob er die Datei anlegen soll, klicke auf *Ja*.

**Auf dem Mac** öffnest du das Terminal und legst Ordner und Datei an:

```bash
mkdir -p ~/.config/opencode && touch ~/.config/opencode/opencode.jsonc
```

und öffnest dann die Datei in TextEdit:

```bash
open -e ~/.config/opencode/opencode.jsonc
```

Ist die Datei neu oder leer, füge diesen Text ein, speichere mit Strg + S oder
Cmd + S und schließe den Editor:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "shell": "powershell",
  "providers": {
    "saia": {
      "name": "GWDG SAIA",
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "https://chat-ai.academiccloud.de/v1"
      },
      "models": {
        "qwen3-coder-next": { "name": "Qwen3 Coder Next" },
        "qwen3.6-35b-a3b": { "name": "Qwen 3.6 35B A3B" },
        "glm-5.3-flash": { "name": "GLM 5.3 Flash" }
      }
    }
  }
}
```

Die Zeile mit `shell` sorgt dafür, dass OpenCode unter Windows seine Befehle
in PowerShell ausführt; auf dem Mac lässt du sie weg. Steht in der Datei schon
etwas, ergänzt du nur die fehlenden Zeilen innerhalb der äußeren geschweiften
Klammern, mit einem Komma nach der Zeile davor. Der Schlüssel kommt nicht in
diese Datei; du gibst ihn im nächsten Schritt in OpenCode ein.

## 3. Den Schlüssel in OpenCode eingeben

Beende OpenCode und starte es neu. Öffne dann die *Einstellungen* (Strg + ,
oder Cmd + ,) und wähle **Anbieter**. *GWDG SAIA* steht schon unter
*Verbundene Anbieter*, markiert mit *Konfiguration*, braucht aber noch deinen
Schlüssel.

1. Klicke unten auf der Seite auf **Mehr Anbieter anzeigen**.
2. Tippe `gwdg` in das Suchfeld und wähle unter *Dienste* **GWDG SAIA**.

![Der Dialog Integrationen von OpenCode, gesucht nach gwdg, mit GWDG SAIA unter Dienste](media/opencode-connect-list.de.jpg)

3. Kopiere den Schlüssel auf der Seite der GWDG mit dem Kopiersymbol, füge ihn
   in das Feld *API-Schlüssel für GWDG SAIA* ein und klicke auf **Weiter**.

![Der Dialog Verbinden GWDG SAIA mit dem leeren Feld API-Schlüssel für GWDG SAIA und dem Knopf Weiter](media/opencode-connect-key.de.jpg)

OpenCode bewahrt den Schlüssel in einer eigenen Datei auf deinem Laptop auf,
außerhalb jedes Projekts, und so gibst du ihn nur einmal ein.

## 4. Ein Modell wählen und ausprobieren

Wähle in denselben Einstellungen **Modelle**.

![Die Einstellungsseite Modelle mit der Gruppe GWDG SAIA und ihren drei Modellen GLM 5.3 Flash, Qwen 3.6 35B A3B und Qwen3 Coder Next, alle eingeschaltet](media/opencode-models.de.jpg)

> [!EXPECTED]
> Unter *Modelle* enthält die Gruppe *GWDG SAIA* drei Modelle, alle
> eingeschaltet.

Öffne ein Projekt, beginne eine neue Sitzung und klicke auf das Modell unter
dem Eingabefeld. Tippe `gwdg`, damit nur die Modelle der GWDG zu sehen sind,
und wähle **Qwen3 Coder Next**.

![Die Modellauswahl von OpenCode, gefiltert nach gwdg, mit Haken bei Qwen3 Coder Next; darunter zeigt das Eingabefeld GWDG SAIA / Qwen3 Coder Next](media/opencode-model-picker.de.jpg)

Stell dann eine erste Frage, etwa welches Modell antwortet.

![Eine Sitzung in OpenCode: die Frage, welches Modell antwortet und was es in diesem Ordner tun kann, und die Antwort von Qwen3 Coder Next](media/opencode-first-answer.de.jpg)

> [!EXPECTED]
> Nach ein paar Sekunden erscheint die Antwort, und unter dem Eingabefeld steht
> *GWDG SAIA / Qwen3 Coder Next*.

**Welches Modell?** Nimm Qwen3 Coder Next, wenn ein Experiment kein anderes
nennt: Es ist für die Arbeit mit Code und Dateien gebaut, antwortet schnell
und ruft Werkzeuge zuverlässig auf. Alle drei Modelle können Werkzeuge
aufrufen und taugen damit als Agent. Modelle von OpenAI oder Anthropic
erreichst du mit diesem Schlüssel nicht.

## Limits

Die GWDG begrenzt jeden Schlüssel, und beim Schreiben dieser Seite lagen die
Grenzen bei zehn Anfragen in zehn Sekunden, 400 je Stunde und 800 am Tag. Ein
Agent schickt für jeden Schritt eine Anfrage, etwa wenn er eine Datei liest
oder ein Programm ausführt, und so kostet eine Aufgabe aus einem Experiment
zehn bis sechzig Anfragen. Für deine eigene Sitzung reicht das reichlich, und
genau deshalb würde ein Schlüssel für einen ganzen Kurs nicht reichen.

Meldet OpenCode den Fehler **429** (*Too Many Requests*), hat der Agent eine
Grenze erreicht. Warte eine Minute und tippe `continue`.

## Was deinen Laptop verlässt

Jede Anfrage geht an die GWDG: deine Nachrichten, der Systemprompt und alles,
was der Agent in deinem Ordner gelesen hat. Bei den Modellen, die sie selbst
betreibt, speichert die GWDG weder die Anfragen noch die Antworten. Für die
Abrechnung hält sie Datum, Nutzerkennung und Länge jeder Anfrage ein Jahr lang
fest; Einzelheiten stehen in ihrer
[Datenschutzerklärung](https://docs.hpc.gwdg.de/services/ai-services/chat-ai/data-privacy/index.html).

## Wenn es nicht klappt

- **Invalid API key:** Der Schlüssel wurde nicht vollständig kopiert. Öffne
  den Dialog aus Schritt 3 noch einmal, füge den Schlüssel neu ein und klicke
  auf *Weiter*.
- **GWDG SAIA erscheint nicht:** Prüfe, ob die Datei `opencode.jsonc` heißt
  und nicht `opencode.jsonc.txt` und ob sie im Ordner `.config\opencode` in
  deinem Benutzerordner liegt. Ein fehlendes Komma oder eine fehlende Klammer
  hindert OpenCode daran, sie zu lesen; vergleiche sie mit dem Text oben.
  Beende OpenCode danach und starte es neu.
- **Fehler 429:** siehe *Limits* oben.
