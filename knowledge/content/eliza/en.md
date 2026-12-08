---
type: demo
code: 5332
title: ELIZA with editable rules
summary: >-
  You talk with Weizenbaum's ELIZA from 1966, see under every answer which
  keyword, pattern and template produced it, and change or extend the rules
  of her script until she answers the way you want.
objectives:
  intro: "With this demo you talk with ELIZA and change her rules yourself, and afterwards you can:"
  goals:
    - "explain how ELIZA builds an answer from a keyword, a pattern and a template"
    - "trace an answer of ELIZA back to the line of the script that produced it"
    - "write a rule of your own with a keyword, a pattern and a template"
    - "show with a sentence of your own where rules written by hand break down"
level: 1
duration: 20
topics: [applying-ai]
modules: [aai]
areas: [ai]
relations:
  see_also: [eliza-weizenbaum-1966, rules-vs-learning]
status: published
updated: 2026-12-08
---

**Goal:** You find out how far a conversation goes that rests on nothing but
rules a person wrote down, and you see that every answer of ELIZA can be
traced back to one line of her script.

**How to use it:** Type a sentence in English and send it, or click one of
the sentences below the input. ELIZA answers with the DOCTOR script, in
which she plays a psychotherapist, and under every answer a small line says
how she came to it: the keywords she found, the one that won by its rank,
the pattern that cut your sentence into numbered parts and the template
that built the answer from them. A click on a pattern or a template selects
its line in the script below the conversation.

The script is plain text, and every change applies at once. If a line is
wrong, the page names it, and ELIZA keeps answering with the last version
that worked. Your changes stay in this browser, and "Back to the original"
brings back the DOCTOR script. The table under "How a script is built"
lists every kind of line.

## What you can try

1. Ask ELIZA about something she has no rule for, such as the weather, and
   look at what the line under her answer says.
2. Write a keyword of your own, say `key: cat 20` with the pattern
   `decomp: * my cat *` and a template such as `reasmb: What do you feel when your cat (4)?`,
   and then tell her something about your cat.
3. Give one of the existing keywords a higher rank and look for a sentence
   whose answer changes because of it.
4. Write a sentence that makes the pronoun swap fail, so that the answer
   sounds wrong, and find out in the script why.

## How close it is to the original

The mechanism follows Weizenbaum's paper
[[eliza-weizenbaum-1966|ELIZA: a computer program for the study of natural language communication]]:
keywords with a rank, patterns in which every element is a numbered part,
templates that take turns, pronouns swapped in the parts, a memory for
sentences with "my" and neutral phrases when nothing fits. The DOCTOR
script here is a shortened version of his. The notation with `key:`,
`decomp:` and `reasmb:` follows the later reimplementations of ELIZA,
because it is easier to read than the list syntax of the original, and
Weizenbaum's ELIZA ran on a mainframe at MIT, not in a browser.

The lesson [[rules-vs-learning]] places ELIZA among the programs whose
processing a person wrote down as rules.

```eliza
```
