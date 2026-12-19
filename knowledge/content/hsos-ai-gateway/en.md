---
title: From the GWDG key to the university's AI gateway
summary: >-
  The GWDG keys expire at the end of the year. With your university account
  you get a key for the AI gateway of Hochschule Osnabrück and switch
  OpenCode and Positron over to it in a few minutes.
choices:
  - id: tool
    question: What do you work with?
    multiple: true
    options:
      opencode: OpenCode
      positron: Positron with the Posit Assistant
  - id: os
    question: Which operating system does your laptop run?
    options:
      windows: Windows
      mac: macOS
translation_of: de
based_on: 2026-12-20
---

So far, OpenCode and the Posit Assistant in Positron got their language models
from the GWDG, with a key you created yourself. That route ends with the year
2026. It is replaced by the **AI gateway of Hochschule Osnabrück**: there you
get a key of your own with your university account and reach two open
language models that Osnabrück University runs for teaching. Please switch as
soon as you can, so that nothing stops working in January.

The gateway is still in a pilot phase. A key is personal, which is why every
student gets their own.

| | so far (GWDG) | new (university) |
|---|---|---|
| Get a key | [saia.gwdg.de/keys](https://saia.gwdg.de/keys) | [profile.hs-osnabrueck.de/litellm](https://profile.hs-osnabrueck.de/litellm) |
| Address for the programs | `https://chat-ai.academiccloud.de/v1` | `https://litellm.hs-osnabrueck.de/v1` |
| Models | Qwen3 Coder Next and others | Gemma 4 26B and Qwen 3.8 27B |

## Get a key

1. Open [profile.hs-osnabrueck.de/litellm](https://profile.hs-osnabrueck.de/litellm)
   and sign in with your university account. You land on the page
   **KI-Gateway** in your profile; the page is in German.
2. If you have no key there yet, create one. Copy it right away with the copy
   icon next to it: afterwards the page shows only its beginning and end, such
   as `sk-...7TXA`.

> [!EXPECTED]
> Under *Ihr API-Key* you see your key marked *aktiv*, next to it the budget,
> the two models `Qwen/Qwen3.8-27B-FP8` and
> `RedHatAI/gemma-4-26B-A4B-it-FP8-dynamic`, and the date it expires.

> [!IMPORTANT]
> The key is like a password: whoever has it works under your name and uses up
> your budget. Send it to nobody, put it in no file of your project and paste
> it into no chat, not even the one with OpenCode or the Posit Assistant. Its
> only place is the key field in the settings of OpenCode or Positron. If it
> has fallen into the wrong hands, delete it on the page with **Löschen** and
> create a new one.

The key expires after about three months; the date is shown under
*Läuft ab*. **Verlängern** extends it, and you don't have to enter it again in
your programs.

## OpenCode: change the settings file {when tool=opencode}

OpenCode doesn't know the university's gateway by itself, so you introduce it
in the settings file `opencode.jsonc`, just as you did with the GWDG before.

> [!WHEN os=windows]
> Open the file in PowerShell with
>
> ```powershell
> notepad "$HOME\.config\opencode\opencode.jsonc"
> ```

> [!WHEN os=mac]
> Open the file in the Terminal with
>
> ```bash
> open -e ~/.config/opencode/opencode.jsonc
> ```

If the file doesn't exist yet, create it as described in step 2 of the page
[[opencode-gwdg-key]]. Then replace its whole content with this text, save the
file and close the editor:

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
> The `shell` line makes OpenCode run its commands in PowerShell.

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

The `saia` block for the GWDG is gone, because its keys no longer work from
January. If the file holds other settings of yours, replace only the block
`"saia": { … }` with the block `"hsos": { … }` and leave the rest as it is.

## OpenCode: enter the key {when tool=opencode}

Quit OpenCode and start it again.

> [!WHEN os=windows]
> Open the *Settings* with **Ctrl + ,** and choose **Providers**.

> [!WHEN os=mac]
> Open the *Settings* with **Cmd + ,** and choose **Providers**.

1. Click **Show more providers** at the bottom of the page.
2. Type `osnabrück` into the search field and choose **HS Osnabrück** under
   *Services*.
3. Paste the key from the first step into the field for the API key and click
   **Continue**.

OpenCode keeps the key in a file of its own on your laptop, outside every
project, so you enter it only once. If *GWDG SAIA* is still listed under
*Connected providers*, you can disconnect it there.

## OpenCode: choose a model {when tool=opencode}

Open a project, start a new session and click the model below the input
field. Type `osnabrück` so that only the university's models are shown and
choose **Gemma 4 26B**. Then ask a first question, for example which model is
answering and what it can do in this folder.

> [!EXPECTED]
> After a few seconds the answer appears, and below the input field it says
> *HS Osnabrück / Gemma 4 26B*.

## Switch Positron {when tool=positron}

You add the gateway to the Posit Assistant as a new provider, because the name
and address of a provider can't be changed afterwards.

1. > [!WHEN os=windows]
   > Open the command palette with **Ctrl+Shift+P**, type
   > `Posit Assistant: Configure AI Providers` and press Enter.

   > [!WHEN os=mac]
   > Open the command palette with **Cmd+Shift+P**, type
   > `Posit Assistant: Configure AI Providers` and press Enter.
2. Click **Add provider or engine** and then, at the very bottom of the group
   *Model providers*, **Add custom provider…**.
3. Enter `HS Osnabrück` as the **Provider name** and choose the type for
   OpenAI-compatible providers (*OpenAI-compatible*) as the **Provider type**.
4. Enter exactly this address as the **Base URL**:

   ```text
   https://litellm.hs-osnabrueck.de/v1
   ```

5. Paste the key from the first step into the field for the **API key** and
   click **Add provider**.
6. Delete the old provider *GWDG SAIA* through the **⋯** menu in its row with
   **Delete provider**.

Then open the chat with `View: Show Posit Assistant`, click the model at the
bottom and choose `RedHatAI/gemma-4-26B-A4B-it-FP8-dynamic` under
*HS Osnabrück*. Positron shows the models with their full names, as the
gateway reports them.

> [!EXPECTED]
> When you ask which model is answering, the answer arrives after a few
> seconds, and the chosen model is shown at the bottom of the chat.

## Good to know

### Which model?

Take **Gemma 4 26B** unless an experiment names another one: it currently
answers much faster. **Qwen 3.8 27B** is the stronger model but works slowly
at the moment. The university plans to move it to Qwen 4 on more hardware in
the coming weeks; it will then get a new name.

> [!WHEN tool=opencode]
> In OpenCode you then add the new name to the settings file.

Models from OpenAI or Anthropic can't be reached through the gateway.

### Budget

Every key has a daily budget, which the page **KI-Gateway** shows as a
percentage and which resets every night at 1 a.m. It is generous and easily
enough for your work in a session. An agent, however, sends a request for
every step, for example when it reads a file or runs a program, so don't leave
it running for hours without a task. Once the budget is used up, the gateway
refuses further requests until the next morning.

### What leaves your laptop

Every request goes to the university's gateway and from there to the language
models running on servers of Osnabrück University, not at a commercial
provider. With the request go your messages and everything the agent or the
assistant has read in your folder. The university can see how much each key
is used. For the public datasets of this platform that is no problem; data in
which people can be identified doesn't belong in the chat here either.

## If it doesn't work

- **Error 401 or "Authentication Error":** the key is missing, incompletely
  copied or expired. Check on the page **KI-Gateway** that it is *aktiv*, and
  enter it again.
- > [!WHEN tool=opencode os=windows]
  > **"HS Osnabrück" doesn't appear in OpenCode:** check that the file is
  > named `opencode.jsonc` and not `opencode.jsonc.txt` and that it is in the
  > folder `.config\opencode` in your user folder. A missing comma or bracket
  > keeps OpenCode from reading it. Quit OpenCode afterwards and start it
  > again.
- > [!WHEN tool=opencode os=mac]
  > **"HS Osnabrück" doesn't appear in OpenCode:** check that the file is
  > named `opencode.jsonc` and is in the folder `~/.config/opencode`. A
  > missing comma or bracket keeps OpenCode from reading it. Quit OpenCode
  > afterwards and start it again.
- **The model is not found:** the name must match exactly the one under
  *Modelle* on the page **KI-Gateway**, including upper and lower case. If a
  new name is listed there by now, enter it.
- **The answer takes very long:** switch to Gemma 4 26B.
- **Error 429 or a message about the budget:** the daily budget is used up;
  it continues the next morning.
