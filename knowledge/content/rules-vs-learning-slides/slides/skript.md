# Rules vs. Learning

Script to the slides *Rules vs. learning*, in their order. The deck asks which
problems a person can solve with rules written down, which are too big or too
messy for them, and how a program learns its rules from examples instead.
Page numbers refer to M. H. Überschär, *Basiswissen Künstliche Intelligenz*,
Springer 2026.

## Opening

A thermal camera delivers one temperature for every pixel and nothing else.
From that we want one decision: is someone sitting at the desk or not? The
first idea usually comes at once, such as "if enough pixels are warmer than
30 °C". The question of this session is when such a rule holds, when it
fails, and what to do instead.

## Rules

Almost every program fits one schema: something goes in, it is processed, and
something comes out. At first the processing is a black box; then the rules
come into it from outside, instructions a person wrote down. That is the
normal case of programming.

Some problems can be solved with a simple formula. Degrees Celsius become
degrees Fahrenheit with f = 9/5 · c + 32, which holds for every input, −40 °C
as well as 100 °C, and anyone can check why the result comes out. No examples
are needed.

Sorting a list needs more than a formula. A set of rules is an algorithm, and
selection sort fits into three lines of pseudocode: for each position from
left to right, find the smallest number from there on and swap it into that
position. The list 9, 5, 2, 1, 4, 7 is sorted after five passes, and the same
three lines sort any other list as well.

Rules are part of everyday life, too. In the app of a smart home you set up
automations of the form "if this happens, then do that": if the sun sets,
the outdoor lights go on; if the room reaches 21 °C, the heating goes off.
They work as long as the world is as clear-cut as the rule.

## Too many moves

Chess is described completely by rules, and a program that lists all legal
moves of a position is an exercise for a programming course. But knowing the
rules is not enough to play well: they say which moves are allowed, not which
one is good. The hard question is which move is best. Computing every sequence of moves to the end
does not work, because every move multiplies the possibilities: 20 games after
the first move of white, 400 after the answer of black, 119,060,324 after six
moves (OEIS A048987). On the slide the tree grows move by move while the count
beside it runs up, and for the second move the view zooms in on the first
answers. Claude Shannon estimated about 10¹²⁰ possible games
(p. 31), far too many for any computer.

Deep Blue, which beat world champion Garry Kasparov in 1997, therefore
searched only a few moves ahead and scored the positions at that limit with
rules written by grandmasters, at about 200 million positions per second
(p. 34); on the slide the made-up scores are green when good for us, yellow
when even and red when bad. For each of its moves it assumed that the opponent answers with the
reply that is worst for Deep Blue, and it played the move whose worst case was
best. Deep Blue learned nothing; it combined a great deal of computing power
with rules from people.

So far: some problems we can solve with rules a person writes down, and some
are too big for rules alone, so we need shortcuts.

## No rules in sight

Is an email spam? Every rule we try catches some spam and some real mail as
well, and on the slide the real emails land on a pile one after the other.
"Free" in the text also appears in a message from the bank, three
exclamation marks in a friend's congratulations, an unknown sender is every
new colleague. Each repair adds new gaps, and the book describes exactly this
pile of rules about suspicious wording (p. 51).

How do you decide whether an image shows an orange? A rule that counts orange
pixels and says "orange" above a share of 0.3 gets the first orange right,
with 96 % orange pixels. It misses a peeled orange (7 %), a green one (0 %),
one in a fruit bowl (10 %) and one in a black-and-white photo (0 %), and it
takes a basketball (83 %), a pumpkin (91 %) and a traffic cone (58 %) for
oranges.

Deutsche Post lets you write a postage code by hand on an envelope instead of
a stamp, and a machine has to read it. As a problem this is the same scheme
as at the start: an image of 28 × 28 pixels goes in, and one of ten classes,
the digits 0 to 9, comes out. A rule for the handwritten digit 3 that
compares pixels with a template (yellow on the slide, then laid faintly behind
the other two digits) fails as soon as the digit is shifted by one
pixel (22 % match) or written with a flat top (71 %), and thirty 3s from the
MNIST collection of real handwriting show how much more varied it is.

The book tells the same story with a cat (p. 54): pointed ears, four legs and
a tail, and a cat curled up into a ball shows none of them. What is effortless
for us is the hardest to put into rules, which is Moravec's paradox (p. 31).

Rules went a long way all the same. The expert system MYCIN diagnosed blood
infections in the 1970s with about 600 if-then rules such as "if the stain is
gram-positive, the shape is coccus and the cells grow in chains, then it is
streptococcus (0.7)" (shortened after Davis, Buchanan and Shortliffe 1977), as
accurately as
specialists, yet it was never used in a clinic, partly because every case
outside the rules needed an expert to change them (pp. 32, 49–50). XCON
configured computers at DEC, saved 25 million dollars a year and grew from
750 rules in 1980 to more than 2,500 in 1986, since every new product needed
new rules (p. 32). ELIZA (1966) chatted with about two dozen rules that looked
for keywords and turned a sentence into a question (p. 29); Weizenbaum
describes it in his paper in *Communications of the ACM* 9 (1). On the next
slide we talk with a shortened version of his DOCTOR script: under every
answer a line names the keyword, the pattern and the template that produced
it, and a rule added live, such as one for "my cat", changes the answers at
once. A modern chat model has no rule written down at all.

The third thesis: for some problems, nobody can write down rules that work.

## Learning from data

The schema turns around. For spam we do not know the rules, but we have many
emails for which the right answer is known. These pairs of input and correct
output are the training data, and a learning algorithm turns them into a
trained model that takes the place of the rules. Learning happens once,
beforehand (training); afterwards the model is applied to new inputs
(inference) and answers with a probability.

A spam filter can be trained by counting. Of 100 labeled emails, 25 are spam
and 75 are not; 20 of the spam emails contain "buy" and 15 contain "cheap",
against 5 and 10 of the others. For a new email with both words, and assuming
the two words occur independently, we expect 25 × 0.8 × 0.6 = 12 such emails
among spam and 75 × 0.067 × 0.133 ≈ 0.67 among the others, so about 95 % of
such emails are spam. The method is called a naive Bayes classifier, naive
because it treats the words as independent. The "rules" of this model are
nothing but numbers from a tally.

The fourth thesis: for some of these problems, a program can learn the rules
from data. The label is the right answer that comes with every training
example; learning with labels is called supervised learning.

## Rules and learning

Rules can be traced step by step, give the same output for the same input and
are exact where the problem is clear, but they break at exceptions and every
change needs an expert. Learned models cope with exceptions and messy data, get
better with more data and adapt, but they need labeled examples, cannot say
why they decided and answer with a probability (pp. 50–51).

In practice both work together (pp. 22, 52): a navigation app predicts
traffic with a learned model and finds the route with a classic algorithm, a
chatbot writes with a language model and a filter checks the answer. An AI
agent goes one step further: its language model is learned, but it acts
through tools, which are ordinary programs with fixed rules, and its skills
and commands are rules as well, written in language instead of code.

Artificial intelligence, machine learning and deep learning lie one inside the
other (p. 53). A chess program with written rules is AI but not machine
learning, a spam filter that counts words is machine learning but not deep
learning, and a chat model is all three.

## Key takeaway

A rule like "warm means a person" breaks at the first warm mug, while a
learned model takes its rules from examples.
