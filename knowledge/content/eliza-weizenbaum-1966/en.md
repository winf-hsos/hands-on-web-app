---
type: paper
code: 8401
title: "ELIZA: a computer program for the study of natural language communication"
summary: >-
  In 1966 Joseph Weizenbaum describes ELIZA, a program that talks with people
  in English using nothing but keywords and rules for rearranging their
  sentences, and asks why it seems to understand so much more than it does.
authors: [Joseph Weizenbaum]
year: 1966
doi: 10.1145/365153.365168
venue: Communications of the ACM 9 (1), pp. 36–45
level: 2
duration: 30
topics: [applying-ai]
relations:
  see_also: [eliza, rules-vs-learning, a-brief-history-of-ai]
modules: [aai]
areas: [ai]
status: published
updated: 2026-12-08
---

Joseph Weizenbaum wrote ELIZA at MIT between 1964 and 1966 and described it
in this paper. The program holds a conversation in English in which the
person types a sentence and ELIZA answers, and it does so without knowing
anything about the world. It is one of the first chat programs and still the
best example of how far rules written by a person can go in language, and
where they end.

## How ELIZA works

ELIZA reads the sentence it receives and looks for **keywords**, such as
"mother", "always" or "I remember". Every keyword has a rank, so that the
most important one wins when a sentence contains several. Each keyword
comes with **decomposition rules**, patterns that cut the sentence into
parts, and with **reassembly rules**, templates that build an answer from
those parts. A pattern like "… you … me" splits "I think you hate me" into
pieces, and a template like "what makes you think I … you" puts them back
together as "what makes you think I hate you". Words such as "I" and "you"
are swapped on the way, so that the answer speaks back to the person.

If no keyword fits, ELIZA falls back on neutral phrases like "please go on"
or brings up something the person said earlier, which Weizenbaum's program
keeps for this purpose. The keywords and rules are not part of the program
itself but live in a **script**, a separate set of data, so that the same
program can play different roles with different scripts.

## Why a psychotherapist

The best known script, DOCTOR, has ELIZA play a psychotherapist in the style
of Carl Rogers, who mostly reflects what the client says back as a question.
Weizenbaum chose this role on purpose: a therapist of this kind may answer
"tell me more about your family" without knowing anything about families,
and nobody finds that strange. The role covers the gaps in the program's
knowledge, and the person on the other side fills them with meaning of
their own.

## What Weizenbaum wanted to show

The paper ends with a warning rather than a triumph. Many people who talked
with ELIZA were convinced that it understood them, even after they had been
told how it worked. Weizenbaum describes the program to take the magic out
of it: once you see the keywords and the templates, the impression of
understanding falls apart. He later wrote a whole book, *Computer Power and
Human Reason* (1976), about how readily people attribute understanding to
machines.

## Reading it today

The paper is short and readable without any background in programming;
the examples of patterns and templates are enough to follow it. It is worth
reading next to a conversation with a modern chat model. Both answer in
fluent language, but they get there in opposite ways: ELIZA through a
list of keywords and rules that a person wrote down and anyone can inspect, a
chat model through billions of numbers learned from text, which nobody
wrote and nobody can read off. The lesson
[[rules-vs-learning|Rules vs. learning]] puts the two side by side, and in
[[eliza|ELIZA with editable rules]] you can talk with the DOCTOR script
yourself, see which rule produced each answer and change the rules.
