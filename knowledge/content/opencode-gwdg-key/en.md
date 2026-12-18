---
type: info
code: 7350
title: OpenCode with your own GWDG key
summary: >-
  With your university account you create a free key at the GWDG, introduce
  the GWDG to OpenCode in its settings file and enter the key in the app.
  Afterwards OpenCode works with language models that run on the servers of
  the GWDG.
level: 1
duration: 15
topics: [ai-agents]
relations:
  see_also: [opencode, from-chat-to-agent, lm-studio]
modules: [aai, dup, pmg]
areas: [ai, cs, ds]
status: published
updated: 2026-12-02
---

> [!NOTE]
> The GWDG keys expire at the end of 2026. How to switch to the university's
> AI gateway is described on the page [[hsos-ai-gateway]].

[[opencode|OpenCode]] brings no language model of its own, so it needs a
provider. The GWDG, a computing center for science in Göttingen, runs open
language models on its own servers, and with your university account you can
create a key for them yourself, free of charge. Every student creates their
own key, because a key is personal and the limits apply per key.

You need the desktop app of OpenCode, installed as described on the page
[[opencode]], and your university login. The whole setup takes about a quarter
of an hour.

## 1. Create a key

1. Open [saia.gwdg.de/keys](https://saia.gwdg.de/keys) and sign in through
   *Academic Cloud* with your university account.
2. Click **Create new key** on the left.

![The page SAIA API keys at the GWDG: on the left the button Create new key, on the right the list Current keys with one key named OpenCode, its secret hidden behind dots and an eye and a clipboard icon next to it](media/gwdg-keys.en.jpg)

3. Give the key a name, such as `OpenCode`. The description is optional.
   Leave *Expires* at **Never** and click **Create key**.

![The form Create a new API key with the fields Name and Description, the choices for Expires from Never to Pick a date, and the button Create key](media/gwdg-new-key.en.jpg)

> [!EXPECTED]
> The key is listed under *Current keys* with the status *Active*. Its value
> is hidden behind dots; the eye shows it and the clipboard icon next to it
> copies it.

> [!IMPORTANT]
> The key is like a password: whoever has it works under your name and uses
> up your limits. Send it to nobody, put it into no file and paste it into no
> chat, not even the one with OpenCode; its only place is the key field in
> step 3. If it has fallen into the wrong hands, click the icon with the two
> arrows next to it: the key gets a new value and the old one stops working.

A few rules of the page: you can hold up to ten keys at once and create up to
ten new ones per day, and a key cannot be deleted, only revoked.

## 2. Tell OpenCode about the GWDG

OpenCode knows many providers by itself, but not the GWDG, so you introduce
it once in the settings file `opencode.jsonc`. The file lies in the folder
`.config/opencode` in your home folder, outside of every project.

**On Windows,** open PowerShell and create the folder:

```powershell
New-Item -ItemType Directory -Force "$HOME\.config\opencode"
```

and then open the file in Notepad:

```powershell
notepad "$HOME\.config\opencode\opencode.jsonc"
```

If Notepad asks whether it should create the file, click *Yes*.

**On a Mac,** open the Terminal and create the folder and the file:

```bash
mkdir -p ~/.config/opencode && touch ~/.config/opencode/opencode.jsonc
```

and then open the file in TextEdit:

```bash
open -e ~/.config/opencode/opencode.jsonc
```

If the file is new or empty, paste this text into it, save with Ctrl + S or
Cmd + S and close the editor:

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

The line with `shell` makes OpenCode run its commands in PowerShell on
Windows; on a Mac, leave it out. If the file already holds settings, add only
the missing lines inside the outer braces, with a comma after the line before
each of them. The key does not go into this file; you enter it in OpenCode in
the next step.

## 3. Enter the key in OpenCode

Quit OpenCode and start it again. Then open *Settings* (Ctrl + , or Cmd + ,)
and choose **Providers**. *GWDG SAIA* is already listed under *Connected
providers*, marked *Config*, but it still needs your key.

1. Click **Show more providers** at the bottom of the page.
2. Type `gwdg` into the search field and choose **GWDG SAIA** under
   *Services*.

![The dialog Integrations of OpenCode, searched for gwdg, with GWDG SAIA under Services](media/opencode-connect-list.en.jpg)

3. Copy the key on the GWDG page with the clipboard icon, paste it into the
   field *GWDG SAIA API key* and click **Continue**.

![The dialog Connect GWDG SAIA with the empty field GWDG SAIA API key and the button Continue](media/opencode-connect-key.en.jpg)

OpenCode keeps the key in a file of its own on your laptop, outside of every
project, so you enter it only once.

## 4. Choose a model and try it

In the same settings, choose **Models**.

![The settings page Models with the group GWDG SAIA and its three models GLM 5.3 Flash, Qwen 3.6 35B A3B and Qwen3 Coder Next, each switched on](media/opencode-models.en.jpg)

> [!EXPECTED]
> Under *Models* the group *GWDG SAIA* holds three models, each switched on.

Open a project, start a new session and click the model below the input
field. Type `gwdg` to see only the models of the GWDG and choose **Qwen3
Coder Next**.

![The model picker of OpenCode, filtered by gwdg, with Qwen3 Coder Next ticked; below it the input field shows GWDG SAIA / Qwen3 Coder Next](media/opencode-model-picker.en.jpg)

Then ask a first question, such as which model is answering.

![A session in OpenCode: the question which model are you and what can you do in this folder, and the answer from Qwen3 Coder Next](media/opencode-first-answer.en.jpg)

> [!EXPECTED]
> After a few seconds the answer appears, and below the input field it says
> *GWDG SAIA / Qwen3 Coder Next*.

**Which model?** Take Qwen3 Coder Next unless an experiment names another
one: it is built for working with code and files, answers quickly and calls
tools reliably. All three models can call tools, so all three work as an
agent. Models from OpenAI or Anthropic cannot be reached with this key.

## Limits

The GWDG limits every key, and at the time of writing the limits were ten
requests in ten seconds, 400 per hour and 800 per day. An agent sends one
request for every step it takes, such as reading a file or running a program,
so a task from an experiment costs between ten and sixty requests. That is
plenty for a session of your own, and it is the reason why a key shared by a
whole course would not be enough.

If OpenCode reports the error **429** (*Too Many Requests*), the agent has
reached a limit. Wait a minute and type `continue`.

## What leaves your laptop

Every request goes to the GWDG: your messages, the system prompt and
everything the agent has read in your folder. For the models it runs itself,
the GWDG stores neither the requests nor the answers. For accounting, it keeps
the date, your user ID and the length of each request for one year; the
details are in its
[privacy notice](https://docs.hpc.gwdg.de/services/ai-services/chat-ai/data-privacy/index.html).

## When it does not work

- **Invalid API key:** the key was not copied completely. Open the dialog from
  step 3 once more, paste the key again and click *Continue*.
- **GWDG SAIA does not show up:** check that the file is called
  `opencode.jsonc`, not `opencode.jsonc.txt`, and that it lies in the folder
  `.config\opencode` in your home folder. A missing comma or brace keeps
  OpenCode from reading it; compare it with the text above. Then quit OpenCode
  and start it again.
- **Error 429:** see *Limits* above.
