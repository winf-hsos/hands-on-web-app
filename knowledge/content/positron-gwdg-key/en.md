---
title: Posit Assistant in Positron with your own GWDG key
summary: >-
  Instead of GitHub Copilot, the AI assistant in Positron can also use the
  language models of the GWDG: you add the GWDG once as a provider of your
  own, give it your key and choose the model in the chat.
translation_of: de
based_on: 2026-12-13
---

> [!NOTE]
> The GWDG keys expire at the end of 2026. How to switch to the university's
> AI gateway is described on the page [[hsos-ai-gateway]].

Posit Assistant, the AI assistant in [[positron|Positron]], needs a provider
that supplies the language model. The page [[eda-software]] connects it to
GitHub Copilot. Here you connect it to the GWDG instead, the computing center
for science in Göttingen, which runs open language models on its own
servers. It costs nothing, needs no GitHub account and works with the same
key you may already have for OpenCode.

You need Positron in version **2026.11 or newer**, set up as described on the
page [[eda-software]], and a key from the GWDG. The setup takes about ten
minutes.

## 1. Get a key

How you create a key with your university account is described in the first
section of the page [[opencode-gwdg-key]]. If you already created one there
for OpenCode, you can reuse it here; a second key, named `Positron` for
instance, has the advantage that the limits are not shared and you can
revoke it on its own.

> [!IMPORTANT]
> The key is like a password: send it to nobody, put it into no file and
> paste it into no chat, not even the one with the assistant. Its only place
> is the key field in step 2.

## 2. Add the GWDG as a provider

Positron knows many providers by itself, but not the GWDG. So you add it once
as a provider of your own that speaks like the interface of OpenAI.

1. Open the command palette with **Ctrl+Shift+P** (on a Mac
   **Cmd+Shift+P**), type `Posit Assistant: Configure AI Providers` and press
   Enter.
2. Click **Add provider or engine** and then, at the bottom of the group
   *Model providers*, **Add custom provider…**.
3. Enter `GWDG SAIA` as the **Provider name**. You will see the name in the
   model picker later, and it cannot be changed afterwards.
4. As the **Provider type**, choose the type for OpenAI-compatible providers
   (*OpenAI-compatible*).
5. Enter exactly this address as the **Base URL**:

   ```text
   https://chat-ai.academiccloud.de/v1
   ```

6. Paste your key into the field for the **API key** and click **Add
   provider**.

Positron keeps the settings in the file `~/.posit/ai/providers.json` in your
home folder, but the key separately in a store of its own for credentials. So
you enter it only once, and it ends up in no file of your project.

> [!EXPECTED]
> The list of providers now shows *GWDG SAIA* as connected.

## 3. Choose a model and try it

Open the chat via the command palette with `View: Show Posit Assistant`.
Click the model at the bottom of the chat and choose **Qwen3 Coder Next**
under *GWDG SAIA*. It is built for working with code, answers quickly and can
call tools, which the assistant needs to read files or run code.

As a first question, ask which model is answering and what is in your table,
such as `my_cars` from the page [[eda-software]].

> [!EXPECTED]
> After a few seconds the answer appears, and the bottom of the chat says
> *Qwen3 Coder Next*.

Suggestions while you type, the grey completion of the line, do not come with
the GWDG; only GitHub Copilot and Posit AI Pass provide them. With the GWDG you
have the chat, and that is the part that matters when you analyze data.

## Limits

The GWDG limits every key, for new accounts to one request per second, 400
per hour and 800 per day. The assistant sends a request for every step, also
when it reads a file or runs code. For working through a session that is
plenty. If the assistant reports the error **429** (*Too Many Requests*), a
limit has been reached: wait a minute and ask again.

## What leaves your laptop

The assistant sends the GWDG not only your question but also the context:
the open files, selected code, the structure of your project, information
about the loaded data such as the names and types of the variables, your
plots and what recently happened in the console. For the models it runs
itself, the GWDG stores neither your requests nor the answers; for
accounting, it keeps the date, your user ID and the length of each request.
The details are in its
[privacy notice](https://docs.hpc.gwdg.de/services/ai-services/chat-ai/data-privacy/index.html).

For the public data sets of this platform that is no problem. If you work
with data in which people can be identified, switch the assistant off as
described on the page [[eda-software]] before you load them.

## When it does not work

- **"Add custom provider…" is missing:** your Positron is older than
  2026.11. *Help* → *About* shows which version you have. Download the new
  version from
  [positron.posit.co/download](https://positron.posit.co/download.html) and
  install it over the old one.
- **The key is rejected:** it was not copied completely. Open
  `Posit Assistant: Configure AI Providers` once more, click **Edit** next to
  *GWDG SAIA* and paste the key again.
- **No models in the picker:** check the address from step 2; it ends with
  `/v1`, without a slash after it. Name and type cannot be edited; if one of
  them is wrong, delete the provider with **Delete provider** in the **⋯**
  menu of its row and add it again.
- **Error 429:** see *Limits* above.
