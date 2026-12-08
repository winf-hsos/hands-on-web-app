---
type: quiz
code: 7701
title: "Quiz: Rules vs. learning"
summary: >-
  Ten questions on the lesson Rules vs. learning, each answer with its reason.
  The questions come from the pool of the module and are in the format of its
  exam.
level: 1
duration: 15
topics: [learning-from-data, applying-ai]
relations:
  checks: [rules-vs-learning]
modules: [aai]
areas: [ai]
questions: [rl-001, rl-002, rl-003, rl-004, rl-005, rl-006, rl-007, rl-008, rl-009, rl-010]
status: draft
updated: 2026-12-08
---

## Which problem can be solved reliably with rules that a person writes down? {#rl-001}

- [ ] Deciding whether an email is spam.
  > Every rule for spam also hits real mail, such as “free” in a message from the bank.
- [ ] Recognizing a handwritten digit.
  > Even a digit shifted by one pixel no longer fits the template of a rule.
- [x] Converting a temperature from degrees Celsius to degrees Fahrenheit.
  > Correct: the formula f = c × 9 / 5 + 32 holds for every input, without exception.
- [ ] Recognizing a cat in a photo.
  > A cat curled up shows neither pointed ears nor four legs; rules for it fail at the exceptions.

## Chess consists only of simple rules. Why can a program still not find the best move by computing every sequence of moves to the end? {#rl-002}

- [ ] The rules of chess are too complicated to program.
  > The rules for one move fit on a page; the hard part is the number of move sequences.
- [x] Every move multiplies the possibilities; there are about 10¹²⁰ possible games.
  > Correct: after six moves there are already 119 million games, and no computing power is enough for all of them.
- [ ] A computer cannot represent chess positions.
  > A position is easy to represent, for instance as a table of 64 squares.
- [ ] A game of chess has no end, so there is nothing to compute.
  > Every game ends by the rules, through mate, stalemate or a draw; there are just unimaginably many of them.

## How did the chess computer Deep Blue, which beat Garry Kasparov in 1997, choose its moves? {#rl-003}

- [ ] It had learned from millions of games against itself.
  > Only later programs such as AlphaZero learned this way; Deep Blue worked with rules.
- [ ] It computed every possible game to the end.
  > With about 10¹²⁰ games that is impossible, even at 200 million positions per second.
- [ ] It chose at random among the legal moves and took back bad moves.
  > In chess no move can be taken back; Deep Blue scored the moves before it played.
- [x] It searched a few moves ahead and scored the positions with rules that grandmasters had formulated.
  > Correct: Deep Blue learned nothing; it combined a lot of computing power with rules from people.

## A rule says “orange” when more than 30 % of the pixels are orange. A basketball reaches 84 %, a green orange 0 %. What does this show? {#rl-004}

- [x] The rule fails at cases nobody foresaw when it was written down.
  > Correct: for such problems nobody finds rules that work for every case.
- [ ] The threshold is too low; with 90 % the rule is right for every image.
  > With 90 % the ball would be rejected, but the green and the peeled orange would still not be recognized.
- [ ] The camera measures the colors wrongly.
  > The shares are measured correctly; a basketball simply is orange.
- [ ] The rule works; the basketball is a rare exception that does not matter.
  > The rule is wrong for three of four images, including real oranges.

## In studies, the expert system MYCIN diagnosed blood infections as well as specialists. Why was it never used in clinics all the same? {#rl-005}

- [ ] It had learned from wrong patient data.
  > MYCIN learned nothing from data; it worked with about 600 if-then rules.
- [ ] It needed several days of computing for each diagnosis.
  > Computing time was not the reason; the problem were cases that did not fit the pattern.
- [x] Cases outside its rules brought it to its limits, and every change needed experts to rewrite rules.
  > Correct: rule systems rarely failed at their logic but at maintenance; on top came the open question of liability.
- [ ] Its rules contradicted each other, so it gave random answers.
  > A rule system always answers the same for the same input; MYCIN was accurate in studies.

## In machine learning, what are the training data? {#rl-006}

- [ ] The rules a person wrote down for the model.
  > In learning, nobody writes the rules of the model; they come from the examples.
- [x] Examples of inputs together with the correct output for each, the label.
  > Correct: from these pairs, the learning algorithm makes the trained model.
- [ ] The new inputs for which the finished model makes a prediction.
  > That is inference; the training data come before and carry the right answers.
- [ ] The numbers stored in the trained model.
  > These numbers are the result of training, not its data.

## A spam filter counted 100 emails: 20 of 25 spam emails and 5 of 75 normal emails contain “buy”. A new email contains “buy”, and other words are ignored. What share of such emails is spam? {#rl-007}

- [ ] 0.25, since 25 of the 100 emails are spam.
  > That is the share of spam among all emails, but the new email contains “buy”.
- [ ] 0.2, since 20 of 100 emails are spam with “buy”.
  > The question asks for the share among the emails with “buy”, which are only 25 emails.
- [ ] 0.067, since 5 of 75 normal emails contain “buy”.
  > That is the share of “buy” among the normal emails, not the share of spam.
- [x] 0.8, since 20 of the 25 emails with “buy” are spam.
  > Correct: 20 / (20 + 5) = 0.8, or 80 %.

## What is the difference between training and inference? {#rl-008}

- [x] In training the model is built once from the training data; in inference the finished model is applied to new inputs.
  > Correct: training comes once in advance, inference with every new input.
- [ ] In inference the model learns; in training it answers questions.
  > It is the other way round: learning happens in training, applying in inference.
- [ ] In training a person writes rules; in inference the model learns from data.
  > In machine learning nobody writes the rules of the model, and learning only happens in training.
- [ ] There is no difference; inference is another word for training.
  > The two phases are separate; a language model does not learn from every question it is asked.

## Which system belongs to artificial intelligence but not to machine learning? {#rl-009}

- [ ] A spam filter that counts words in labeled emails.
  > The filter learns from labeled examples and is therefore machine learning.
- [x] A chess program that plays with rules from grandmasters.
  > Correct: it solves a task that would otherwise need human intelligence, but it learned nothing from data.
- [ ] A chat model such as ChatGPT.
  > A chat model is AI, machine learning and deep learning at the same time.
- [ ] An image model trained with Teachable Machine from your own photos.
  > This model learns from examples and therefore belongs to machine learning.

## Which weakness does a learned model typically have compared with rules written down? {#rl-010}

- [ ] It fails at the first exception that nobody foresaw when writing it down.
  > That is the weakness of rules; learned models cope better with exceptions.
- [ ] For every change, an expert has to rewrite its rules by hand.
  > That is what happened to expert systems such as XCON; a learned model learns from new data.
- [x] It needs many labeled examples and cannot say why it decided as it did.
  > Correct: a learned model is hard to see through, and without data there is no model.
- [ ] It only works for clearly defined problems without vagueness.
  > That is exactly where rules are strong; learned models are the ones that cope with messy data.
