---
type: lesson
code: 4187
title: Rules vs. learning
summary: >-
  Some problems a person can solve with rules written down, some are too big
  for rules alone, and for some nobody finds rules that work; for those, a
  program learns its rules from examples instead.
objectives:
  intro: "This lesson shows you where written rules carry a program and where learning from data takes over, and afterwards you can:"
  goals:
    - "describe a program as input, processing and output, and explain what it means that the processing follows rules a person wrote down"
    - "explain with chess why knowing the easy rules of a problem is not enough to find a good move, and how Deep Blue got around this"
    - "show with examples such as spam, oranges and handwritten digits why rules fail at exceptions, and why expert systems failed at maintenance"
    - "explain how machine learning turns the schema around, and distinguish training data, learning algorithm, trained model, training and inference"
    - "compute by hand how a spam filter that counts words decides about a new email"
    - "weigh the strengths and weaknesses of rules and of learned models, and sort systems into AI, machine learning and deep learning"
level: 1
duration: 25
topics: [learning-from-data, applying-ai]
datasets: [mnist]
relations:
  see_also: [a-brief-history-of-ai, a-language-model-by-counting, the-bitter-lesson]
modules: [aai]
areas: [ai]
status: published
updated: 2026-12-08
---

![Slides: Rules vs. learning](item:rules-vs-learning-slides)

A thermal camera delivers a temperature for every pixel and nothing else.
Suppose a program is to decide from such an image whether someone is sitting
at the desk. The first idea comes at once: if enough pixels are warmer than
30 °C, someone is there. That rule works until a mug of tea, a warm laptop or
a single hand comes into the picture. This lesson follows the slides above
and asks when written rules carry a program and when a program has to learn
its rules from examples instead:

- Which problems can a person solve by writing rules down?
- Why can a problem consist of easy rules and still be too big for them?
- Why do rules fail for spam, images and handwriting?
- How does a program learn its rules from data, and what are training and inference?
- What do you get from rules and from learning, and how do the terms AI, machine learning and deep learning fit together?

Many of the examples come from the textbook for this lesson, which tells the
history of rules and learning in more detail; the page numbers below refer to
it.

![The textbook for this lesson](item:basiswissen-ki)

## Problems a person can solve with rules

Almost every program fits one schema: something goes in, it is processed, and
something comes out. Looked at from outside, the processing is a black box;
inside, it consists of **rules**, instructions a person wrote down.

![An input on the left, an arrow into a box labeled rules, an arrow to an output on the right. Below the box: written down by a person.](media/schema.en.svg "The processing follows rules that a person wrote down.")

Some problems can be solved with a simple formula. Degrees Celsius become
degrees Fahrenheit with `f = 9/5 · c + 32`, which holds for every input,
−40 °C as well as 100 °C, and anyone can check why a result comes out. Nobody
needs examples for it.

A set of rules that solves a problem step by step is an **algorithm**.
Selection sort is one, and written as pseudocode, half program and half
plain language, it takes three lines:

```text
for each position, from left to right:
    find the smallest number from here on
    swap it with the number at this position
```

The list 9, 5, 2, 1, 4, 7 is sorted after five passes, and the same three
lines sort every other list as well. Rules like these are part of everyday
life, too: in the app of a smart home you set up automations such as "if the
sun sets, turn on the outdoor lights" or "if the room reaches 21 °C, turn the
heating off". They work as long as the world is as clear-cut as the rule.

## Too big for rules alone

Chess is made of rules entirely: how each piece moves, what check and mate
are. A program that lists all legal moves of a position is a programming
exercise, but knowing the rules does not make a good player: they say which
moves are allowed, not which one is good. The hard question is which of these
moves is best, and the obvious
answer, to compute every sequence of moves to the end of the game, fails
because every move multiplies the possibilities.

![A tree starting from one point: 20 lines lead to the 20 first moves, from each of them 20 lines to the replies, then bands for the deeper moves. On the right, the number of possible games after each move: 1, 20, 400, 8,902, 197,281, 4,865,609 and 119,060,324.](media/chess-games.en.svg "The number of possible games after each move of either side, counted exactly (OEIS A048987).")

After six moves, three on each side, there are already 119 million possible
games. Claude Shannon estimated the number of possible games of chess at
about 10¹²⁰ (Überschär 2026, p. 31), more than any computer could ever go
through one by one.

Deep Blue, the IBM computer that beat world champion Garry Kasparov in 1997,
got around this with a shortcut. It searched only a few moves ahead and scored
the positions at that limit with rules written by grandmasters, which judged
things like material and the safety of the king. Special chips let it score
about 200 million positions per second (Überschär 2026, p. 34).

![A small game tree: from the root three moves, each with three replies. The replies are scored +0.5, −1.0, +0.8 under the left move, +0.6, +0.4, +1.2 under the middle move and +2.0, −3.0, +0.1 under the right move. Scores of 1 and more are green, scores from 0 to 1 yellow and negative scores red. Each move carries the worst score of its replies, −1.0, +0.4 and −3.0, and the path to the middle move is highlighted.](media/deep-blue.en.svg "For each move, assume the reply that is worst for you, then play the move whose worst case is best; the scores are made up.")

The tree above shows the idea on a tiny scale with made-up scores. For each
of its moves, the program assumes that the opponent answers with the reply
that is worst for it, and then plays the move whose worst case is best. The
right move looks tempting because of its +2.0, but the opponent would answer
it with −3.0. Deep Blue learned nothing; it combined an enormous amount of
computing power with rules from people. So the rules of a problem can be easy
while the problem is still too big for them alone, and then people write
shortcuts as further rules.

## No rules in sight

Is an email spam? Every rule that comes to mind catches some spam and some
real mail as well:

| Rule | Breaks at |
|---|---|
| "free" in the text → spam | your bank: "free transfers from today on" |
| three "!" or more → spam | a friend: "you passed!!! congrats!!!" |
| unknown sender → spam | the first email of a new colleague |

Every repair adds exceptions, every exception opens new gaps, and the people
who send spam write "fr3e" tomorrow. The textbook describes exactly this pile
of rules about suspicious wording that nobody can keep track of (Überschär
2026, p. 51).

Images fare no better. A rule for "is there an orange in the image?" could
count the orange pixels and say "orange" when more than 30 % of the object is
orange. Measured on the eight pictures from the slides, with orange meaning a
hue between 15° and 45° and saturation and brightness of at least 50 %, the
rule gets only the first one right. It misses oranges that are peeled, unripe,
hidden in a bowl or photographed in black and white, and it takes orange
things for oranges:

| Picture | Orange pixels | The rule says | Right? |
|---|---:|---|---|
| an orange | 96 % | orange | yes |
| a peeled orange | 7 % | no orange | no |
| a green orange | 0 % | no orange | no |
| an orange in a fruit bowl | 10 % | no orange | no |
| an orange in black and white | 0 % | no orange | no |
| a basketball | 83 % | orange | no |
| a pumpkin | 91 % | orange | no |
| a traffic cone | 58 % | orange | no |

Handwriting is the next case. Deutsche Post lets you buy postage on your
phone and write a short code by hand on the envelope instead of a stamp, and
in the sorting center a machine has to read that code. A rule for the
handwritten digit 3 that compares an image pixel by pixel with a template does
no better than the orange rule. Here a match is the number of white pixels both
images share, divided by the number of pixels that are white in either.

![Three grids of 7 by 9 pixels, each showing a 3: the template in color, the same 3 shifted one pixel to the right, and a 3 with a flat top. Behind the other two, the template is drawn faintly, so you see which pixels hit it and which miss. Below them 100 % match with the answer 3 and a check mark, 22 % match with the answer no 3 and a cross, and 71 % match with the answer no 3 and a cross. Below all: rule: if at least 80 % of the pixels match the template, it is a 3.](media/digit-three.en.svg "All three images show a 3, but the template rule recognizes only the template itself.")

Real handwriting is far messier than these three grids. The [[mnist|MNIST collection]]
of 70,000 handwritten digits, for decades the standard test for reading
digits, contains a thousand 3s in its test set alone: slanted, thick, thin,
open, closed and with flourishes. No template covers them all. The test set
is here as a file of 10,000 digits, and its page explains the columns and
shows how to draw a single digit in R:

![The MNIST data set](item:mnist)

The textbook tells the same story with a cat (Überschär 2026, p. 54). A rule
might say that a cat has pointed ears, four legs and a tail, and a cat curled
up into a ball shows none of them, while every child still recognizes it at
once. What is effortless for people is often the hardest thing to put into
rules; this observation is known as Moravec's paradox (Überschär 2026, p. 31).

### Rules went a long way all the same

In the 1970s and 1980s, **expert systems** were the most successful kind of
AI, and they consisted of rules. MYCIN from Stanford diagnosed blood
infections with about 600 if-then rules, such as "if the stain is
gram-positive, the shape is coccus and the cells grow in chains, then the
organism is streptococcus, with certainty 0.7" (shortened after Davis,
Buchanan and Shortliffe 1977), and was as accurate as specialists in
studies, yet it was never used in a clinic. A new pathogen or a patient who
did not fit the pattern brought it to its limits, and every change needed
expensive experts (Überschär 2026, pp. 32, 49–50). XCON configured computers
at the Digital Equipment Corporation and saved it 25 million dollars a year,
but it grew from 750 rules in 1980 to more than 2,500 in 1986, since every new
product needed new rules (Überschär 2026, p. 32). Systems of rules rarely fail
at their logic; they fail at keeping up with a world full of exceptions.

The same holds for language. ELIZA, written by Joseph Weizenbaum in 1966,
played a psychotherapist with about two dozen rules: it looked for keywords
such as "brother" and answered with a matching phrase, or it turned the
sentence into a question (Überschär 2026, p. 29). Weizenbaum's own paper
describes how the keywords and templates work and is short enough to read in
one sitting:

![The paper on ELIZA](item:eliza-weizenbaum-1966)

In [[eliza|ELIZA with editable rules]] you can talk with a shortened
version of Weizenbaum's script, see under every answer which keyword,
pattern and template produced it, and write rules of your own.

A modern chat model has no rule of this kind written down at all.

## Learning the rules from data

For spam, nobody knows the rules, but there is something else: many emails
for which the right answer is known, because someone marked them as spam or
not. **Machine learning** turns the schema around. Instead of rules, it takes
examples of inputs together with their correct outputs, the **training data**;
the correct output of an example is its **label**. A **learning algorithm**
turns the training data into a **trained model**, and the trained model takes
the place of the rules.

![Above, the schema from before: input, a box, output; the box now reads trained model and is highlighted. Below, a second row: inputs and outputs, an arrow into a box labeled learning algorithm, an arrow to trained model. A highlighted line leads from this trained model up into the box above. Caption between the rows: the trained model takes the place of the rules.](media/learning-schema.en.svg "Machine learning makes the rules from examples with the right answers.")

The learning algorithm itself is an ordinary program made of rules; what is
learned are the rules of the model. Because the examples come with labels
here, this kind of machine learning is called **supervised learning**.
Learning happens once and in advance, in the **training**. Afterwards the
finished model is only applied to new inputs, which is called **inference** or
prediction, and its answer is usually a probability rather than a plain yes
or no.

![Two rows. Training: emails with labels, an arrow into the learning algorithm, an arrow to the trained model. Inference: a new email, an arrow into the trained model, an arrow to spam: 95 %.](media/training-and-inference.en.svg "Training happens once; inference happens for every new input.")

## A spam filter by counting

The simplest learned spam filter only counts. Take 100 emails that already
carry a label, 25 spam and 75 not, and count in how many of each kind the
words "buy" and "cheap" appear. The numbers are made up:

| 100 emails with labels | spam | no spam |
|---|---:|---:|
| emails | 25 | 75 |
| contain "buy" | 20 = 0.8 | 5 ≈ 0.067 |
| contain "cheap" | 15 = 0.6 | 10 ≈ 0.133 |

That is the whole training. Now a new email arrives that contains both words.
Among the 25 spam emails, 80 % contain "buy"; assuming that "cheap" appears
independently of "buy", 60 % of those contain "cheap" as well, so we expect
25 × 0.8 × 0.6 = 12 spam emails with both words. Among the 75 other emails we
expect 75 × 0.067 × 0.133 ≈ 0.67. Of all emails with both words, about
12 / (12 + 0.67) ≈ 0.95, or 95 %, are spam, and that is what the filter
answers.

This method is called a **naive Bayes classifier**. It is naive because of
the assumption that the words occur independently of each other, which is
not true, since "buy" and "cheap" often appear together; it works
surprisingly well all the same. The "rules" of this model are nothing but
numbers from a tally. A very simple language model can be built in the same
way by counting which word follows which, as in [[a-language-model-by-counting]];
real chat models are neural networks that learn their numbers from data in a
different way.

## What you get and what you give up

The textbook compares the two approaches like this (Überschär 2026,
pp. 50–51):

| | Rules | Learning |
|---|---|---|
| strong at | every step can be traced; the same input always gives the same output; exact where the problem is clearly defined | copes with exceptions and messy data; gets better with more data; adapts when the world changes |
| weak at | breaks at the first exception the rules did not foresee; every change needs an expert | needs many labeled examples; cannot say why it decided; answers with a probability, and biased training data give a biased model |

In practice, the question today is rarely "rules or learning?" but how to
combine both (Überschär 2026, pp. 22, 52). A navigation app predicts traffic
jams with models learned from millions of phone signals, and a classic
algorithm finds the fastest route with these predictions. A chatbot writes
its answer with a language model, and a filter checks the answer before it
appears. Self-driving cars combine learned perception with planned driving.
An [[ai-agents|AI agent]] goes one step further: its language model is
learned, but it acts through tools, which are ordinary programs with fixed
rules, and its skills and commands are rules as well, written down by a
person in language instead of code ([[tools-skills-commands|tools, skills and commands]]).

![Two rows. A navigation app: traffic forecast, learned from data, then route search, written rules, then your route. A chatbot: language model, learned from data, then safety filter, written rules, then the answer you see. An AI agent: language model, learned from data, then tools and skills, written rules, then the task done.](media/hybrids.en.svg "In many systems a learned model and written rules work one after the other.")

## AI, machine learning and deep learning

The terms of this lesson lie one inside the other, like nesting dolls
(Überschär 2026, p. 53). **Artificial intelligence** is the whole field: every
system that solves tasks for which one would otherwise need human
intelligence, whether with rules or learned. **Machine learning** is the part
of it that learns its rules from data. **Deep learning** is the part of
machine learning that uses deep neural networks, very many simple computing
units in many layers; how such networks learn is a topic of its own.

![Three nested frames: artificial intelligence, inside it machine learning, inside that deep learning. In the outer ring stands chess program with written rules, in the middle ring spam filter that counts words, in the innermost frame chat model with billions of numbers.](media/nested-terms.en.svg "A chess program with written rules is AI but not machine learning, and a chat model is all three.")

A chess program with rules written by grandmasters, such as Deep Blue, is AI
but not machine learning. A spam filter that counts words is machine learning
but not deep learning. A chat model is all three, since it is a deep neural
network with billions of numbers, all of them learned from data. Why the
learning methods won out in the long run is the subject of
[[the-bitter-lesson]].

Back to the thermal camera from the beginning: a rule like "warm means a
person" breaks at the first warm mug, while a learned model takes its rules
from examples, such as thermal images with a person, a mug, a hand or an empty
desk. With [[thermal-image]] you try the rule on a real thermal camera and
collect such images yourself.

![Quiz: Rules vs. learning](item:rules-vs-learning-quiz)

## Further reading

- Michael H. Überschär: *Basiswissen Künstliche Intelligenz*, Springer 2026, the sections on the two worlds of AI and on the terms AI, machine learning and deep learning (pp. 48–53), and chapter 2 on the history from Turing to ChatGPT (pp. 25–45).
- Claude E. Shannon: [Programming a Computer for Playing Chess](https://doi.org/10.1080/14786445008521796), *Philosophical Magazine* 41 (314), 1950, with the estimate of 10¹²⁰ possible games.
- [OEIS A048987](https://oeis.org/A048987): the number of possible chess games after each move, counted exactly.
- Joseph Weizenbaum: [[eliza-weizenbaum-1966|ELIZA – a computer program for the study of natural language communication between man and machine]], *Communications of the ACM* 9 (1), 1966.
- [Teachable Machine](https://teachablemachine.withgoogle.com/): train an image model in the browser from a few dozen photos of your own and watch it classify new ones.
