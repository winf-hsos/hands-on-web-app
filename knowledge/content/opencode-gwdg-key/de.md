---
title: OpenCode mit eigenem GWDG-Schlüssel
summary: >-
  Mit deiner Hochschulkennung erzeugst du bei der GWDG einen kostenlosen
  Schlüssel, legst ihn in eine Datei auf deinem Laptop und sagst OpenCode, wo
  er liegt. Danach arbeitet OpenCode mit Sprachmodellen, die auf den Servern
  der GWDG laufen.
translation_of: en
based_on: 2026-12-02
---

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
> und verbraucht deine Limits. Schick ihn niemandem, leg ihn in keinen
> Projektordner und füge ihn in keinen Chat ein, auch nicht in den mit
> OpenCode. Ist er in falsche Hände geraten, klicke auf das Symbol mit den zwei
> Pfeilen daneben: Der Schlüssel bekommt einen neuen Wert, und der alte gilt
> nicht mehr.

Ein paar Regeln der Seite: Du kannst bis zu zehn Schlüssel gleichzeitig haben
und bis zu zehn neue am Tag erzeugen, und ein Schlüssel lässt sich nicht
löschen, nur widerrufen.

## 2. Den Schlüssel in eine Datei legen

OpenCode liest den Schlüssel aus einer kleinen Textdatei in seinem
Einstellungsordner, außerhalb jedes Projekts. Kopiere den Schlüssel vorher mit
dem Kopiersymbol.

**Unter Windows** öffnest du PowerShell und legst den Ordner an:

```powershell
New-Item -ItemType Directory -Force "$HOME\.config\opencode"
```

und öffnest dann die Datei im Editor:

```powershell
notepad "$HOME\.config\opencode\saia-key.txt"
```

Der Editor fragt, ob er die Datei anlegen soll; klicke auf *Ja*. Füge den
Schlüssel ein, speichere mit Strg + S und schließe den Editor.

**Auf dem Mac** öffnest du das Terminal und legst Ordner und leere Datei an:

```bash
mkdir -p ~/.config/opencode && touch ~/.config/opencode/saia-key.txt
```

und öffnest dann die Datei in TextEdit:

```bash
open -e ~/.config/opencode/saia-key.txt
```

TextEdit öffnet die leere Datei. Füge den Schlüssel ein, speichere mit Cmd + S
und schließe TextEdit.

> [!EXPECTED]
> Die Datei `saia-key.txt` enthält den Schlüssel und sonst nichts. Ein
> Zeilenumbruch dahinter schadet nicht.

## 3. OpenCode die GWDG bekannt machen

Welche Anbieter es gibt, liest OpenCode aus seiner Einstellungsdatei
`opencode.jsonc` im selben Ordner. Öffne sie unter Windows mit

```powershell
notepad "$HOME\.config\opencode\opencode.jsonc"
```

und auf dem Mac, indem du sie zuerst anlegst, falls es sie noch nicht gibt:

```bash
touch ~/.config/opencode/opencode.jsonc
```

und dann in TextEdit öffnest:

```bash
open -e ~/.config/opencode/opencode.jsonc
```

Ist die Datei neu oder leer, füge diesen Text ein, speichere und schließe sie:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "providers": {
    "saia": {
      "name": "GWDG SAIA",
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "https://chat-ai.academiccloud.de/v1",
        "apiKey": "{file:~/.config/opencode/saia-key.txt}"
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

Steht in der Datei schon etwas, ergänzt du nur den Block `"providers"`
innerhalb der äußeren geschweiften Klammern, mit einem Komma nach der Zeile
davor. Die Zeile mit `apiKey` sagt OpenCode, dass der Schlüssel in deiner
Datei steht, und so taucht der Schlüssel selbst in dieser Datei nie auf.

## 4. Ein Modell wählen und ausprobieren

Beende OpenCode und starte es neu. Öffne dann die *Einstellungen* (Strg + ,
oder Cmd + ,) und sieh dir **Anbieter** und **Modelle** an.

![Die Liste Verbundene Anbieter in den Einstellungen von OpenCode, darunter GWDG SAIA](media/opencode-providers.de.jpg)

![Die Einstellungsseite Modelle mit der Gruppe GWDG SAIA und ihren drei Modellen GLM 5.3 Flash, Qwen 3.6 35B A3B und Qwen3 Coder Next, alle eingeschaltet](media/opencode-models.de.jpg)

> [!EXPECTED]
> *GWDG SAIA* steht unter *Verbundene Anbieter*, und unter *Modelle* enthält
> die Gruppe *GWDG SAIA* drei Modelle.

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

- **Invalid API key:** Die Datei `saia-key.txt` enthält nicht den Schlüssel.
  Öffne sie noch einmal, lösche alles und füge den Schlüssel neu ein.
- **GWDG SAIA erscheint nicht:** Prüfe, ob die Datei `opencode.jsonc` heißt
  und nicht `opencode.jsonc.txt` und ob sie im Ordner `.config\opencode` in
  deinem Benutzerordner liegt. Ein fehlendes Komma oder eine fehlende Klammer
  hindert OpenCode daran, sie zu lesen; vergleiche sie mit dem Text oben.
  Beende OpenCode danach und starte es neu.
- **Fehler 429:** siehe *Limits* oben.
