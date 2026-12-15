---
title: Communicating with the Minto pyramid
summary: >-
  Why the answer belongs at the start of a presentation, how Barbara Minto's
  pyramid orders key message, arguments and evidence, how you build it from the
  bottom up out of your own results, and how it turns into a scientific
  presentation with assertions as slide titles.
objectives:
  intro: "In this lesson you learn to present the results of a research project starting from the answer, and afterwards you can:"
  goals:
    - "explain why an audience follows a presentation better when the answer comes first"
    - "build a pyramid of key message, arguments and evidence and check its levels as question and answer"
    - "distinguish inductive and deductive groups and form groups without overlap and without gaps"
    - "derive group statements and a key message from individual findings, bottom up"
    - "write an introduction of situation, problem, question and answer"
    - "phrase slide titles as assertions and check a presentation with the title test"
    - "keep result, interpretation, recommendation and limitations apart in a presentation"
translation_of: de
based_on: 2026-12-15
---

![Slides: Communicating with the Minto pyramid](item:minto-pyramid-slides)

A case study ends with a presentation, and most groups tell their work in the
order in which it came about: first the data set, then the method, then one
table after another, and the result comes on the second-to-last slide. That
is honest, but for a long time the audience does not know what to look out
for. This lesson shows the other order, which Barbara Minto described as a
pyramid: the answer first, then the reasons, arranged so that every slide has
a fixed place. The survey on milk and chocolate ([[milk-chocolate-survey]])
serves as the example throughout. The slides are in German; this page tells
the same story.

![The book behind the lesson](item:minto-pyramid-principle)

## Why the answer comes first

A small everyday example shows the difference. An email to the group first
says that Lena has lectures until 4 pm on Wednesday, that Tom works on
Tuesdays and Wednesdays and that the group room is booked on Wednesday but
free on Thursday; only the last sentence proposes holding the dress rehearsal
on Thursday at 2 pm. Whoever reads it has to keep everything in mind without
knowing what for. If the request comes first, every following sentence becomes
a reason that you read with a question in mind: does it fit? This holds even
more for a presentation than for an email, because an audience cannot leaf
back.

Look for advice on presenting and you often find a seemingly scientific
justification: only 10 % of a message reaches us rationally and 90 %
emotionally, 95 % of our purchase decisions are made unconsciously, and words
account for only 7 %, the voice for 38 % and the body for 55 %. None of these
numbers holds. No study can be found for the 90 %, the 95 % is an estimate
from a marketing book, and the 7-38-55 rule comes from experiments by Albert
Mehrabian in which people heard single words expressing a feeling; it does not
transfer to talks. Such numbers are a good example of what does not belong on
a slide in this module: a number without a source you can look up.

What research actually shows is summarized in a review by Jennifer Lerner and
colleagues: emotions shape judgments and decisions pervasively and in
predictable ways, but together with reasoning and not in its place (Lerner,
Li, Valdesolo & Kassam, 2015, *Annual Review of Psychology* 66, 799–823). More
useful for a presentation is the elaboration likelihood model by Richard Petty
and John Cacioppo (1986, *Advances in Experimental Social Psychology* 19,
123–205). According to it, an audience scrutinizes arguments when two things
come together: the motivation to engage with the matter and the ability to
follow it. If one is missing, people go by surface cues, such as how confident
the speaker seems. The two tools of this lesson work exactly there: the
introduction creates motivation because it asks a question whose answer the
audience wants to hear, and the pyramid creates ability because every result
gets its place.

## The pyramid

At the very top stands a single statement, the **key message**: the answer to
the question the audience is listening for. Below it are the **arguments**,
usually three, that support it, and below each argument its **evidence**, in
empirical work numbers, tables and figures. The pyramid can be read in both
directions: read from the top, every statement is justified; read from the
bottom, every level sums up the level below it.

### Vertically: a dialogue of question and answer

Minto describes the relation between the levels as a dialogue. Every
statement raises a question in the audience, and the level below answers
exactly this question. For a **finding**, the question is "Why?" or "How do
you know?": below "Environmentally conscious people more often prefer organic
food" the numbers answer. For a **recommendation**, it is "How?": below
"Target organic advertising at environmentally conscious people" the steps
that put it into practice answer. If something below a statement answers no
question about it, it belongs elsewhere or not in the presentation at all.

### Horizontally: independent reasons or a chain

Statements stand side by side in one of two ways. In an **inductive** group
each reason holds on its own, and together they make the statement above
plausible: the rehearsal belongs on Thursday because everyone has time,
because the room is free and because one day of buffer remains before the
presentation on Friday. If one reason falls away, the others still stand. In
a **deductive** group the statements form a chain in which each follows from
the one before: the rehearsal must be before Friday, two of us have no time on
Wednesday, so Thursday remains. Here one false link breaks everything, and
the audience has to keep every step in mind. For the level below the key
message Minto therefore recommends the inductive group, and for research
results it almost always fits, because each result is a reason of its own.
In Minto's sense the words only describe how statements stand side by side,
not, as in research methods, generalizing from cases or deriving hypotheses.

### No overlap and no gap

The groups on one level should exclude each other and together cover
everything the question needs; this is called **MECE** (mutually exclusive,
collectively exhaustive). A group "young people" next to a group
"environmentally conscious people" leaves open where the young
environmentally conscious belong. Asking about differences between people and
then talking only about age leaves a gap, and that is exactly what you will
be asked about in the discussion.

### Three, at most four

You often read that a person can keep seven things in mind at once. The
number goes back to an article by George Miller (1956). Nelson Cowan later
reviewed the studies and arrives at about four units that working memory holds
at the same time (Cowan, 2001, *Behavioral and Brain Sciences* 24, 87–114).
This gives the rule for the pyramid: three, at most four statements on the
first level. It also explains why grouping helps: seven single findings
become three groups, and an audience can remember three things.

## Building from the bottom up: an example

Only someone who already knows the answer can start at the top. After an
analysis, though, you first have many single results, so you build the
pyramid from the bottom. The example asks the survey a question a group might
ask: **What distinguishes people who prefer organic food when shopping from
the rest?** Counted as preferring organic is whoever agrees with +1 or +2 to
the statement "When shopping for groceries, I prefer organic products"
(column `prefers_organic`, scale from −2 to +2); that is 38 % of the 2,798
respondents who answered the question.

**First: collect.** Every finding becomes a short sentence with its number,
still without order. The table shows the share preferring organic food in
single groups; you can recompute every number with `count()` and `mean()`.

| Group | Prefer organic | Respondents |
|---|---:|---:|
| very environmentally conscious (`eco_conscious` +2) | 68 % | 434 |
| not environmentally conscious at all (`eco_conscious` −2) | 12 % | 112 |
| vegetarian or vegan (`diet`) | 64 % | 170 |
| omnivore (`diet`) | 30 % | 1,819 |
| 18 to 29 years (`age`) | 44 % | 424 |
| 60 years and older (`age`) | 32 % | 765 |
| women (`gender`) | 39 % | 1,478 |
| men (`gender`) | 37 % | 1,320 |
| city (`town_size`) | 40 % | 1,038 |
| village (`town_size`) | 34 % | 386 |

**Second: group.** The findings fall into three groups that do not overlap:
what has to do with **attitude**, what with **diet** and what with the
**person** (age, gender, place of residence).

**Third: one statement per group.** The more environmentally conscious, the
more likely organic: across the five levels the share rises from 12 through
19, 22 and 47 to 68 %. People who eat no meat prefer organic food about twice
as often as those who eat everything (64 versus 30 %). Age, gender and place
of residence shift the share by at most 12 percentage points.

**Fourth: condense.** The three statements become the key message: **People
who prefer organic food differ above all in attitude and diet, less in age,
gender or place of residence.** Only now do you know your answer, and only now
can you tell the presentation from the top. Two caveats belong with it: what
was measured is a preference the respondents state themselves, not an
observed purchase, and in the report each comparison comes with a test of
whether the difference could be due to chance. Here the point is only the
order of the findings.

## The introduction: situation, problem, question, answer

Many presentations open with a polite phrase: the speakers are pleased to
present their results and announce that they will first show how they went
about it. That costs the first minute, when the audience pays most attention.
Minto instead proposes an introduction in four parts that leads the audience
to the question and gives the answer right away:

| Part | What it says | in the example |
|---|---|---|
| Situation | what everyone knows or readily believes | Organic products are sold in almost every supermarket today. |
| Problem | what is open about it, in research the research gap | 38 % of respondents prefer them when shopping, but how they differ from the rest is open. |
| Question | the research question | What distinguishes people who prefer organic food from the rest? |
| Answer | the key message | Above all attitude and diet, less age, gender or place of residence. |

Minto calls the problem the "complication"; for research, "problem" or
"research gap" fits better. After four sentences the audience knows what it is
about and what came out, and wants to know whether it holds.

## From report to presentation

A research report follows the structure introduction, method, results,
discussion ([[paper-structure]]), and the answer to the research question
stands in the discussion, at the end. That works because readers can leaf back
and look things up. In the presentation the answer moves to the front, right
after the question. This gives the following order of slides:

1. **Situation:** the context of your study.
2. **Problem and research question:** what is open and which question you
   asked because of it.
3. **Key message:** the answer, which you already wrote in the first paragraph
   of your discussion.
4. **Method, briefly:** only now, as the answer to the question the audience
   asks after the key message: "Why should we believe you?" Who was surveyed,
   how many, which question you analyzed and how you compared.
5. **One slide per argument:** a result with its evidence, a number or a
   figure; in 30 minutes this often becomes several slides, and each carries an
   assertion as its title.
6. **Limitations:** what your data cannot show.

So you do not have to work out anything new for the presentation; you reorder.
The `/slides` command in the course folder sets up your presentation in Quarto
in exactly this order and takes the key message from the discussion of your
report; you add the slide on limitations yourself.

## Slide titles are assertions

The title of a slide is where the audience looks first. If it shows a topic
("Method", "Result 1: environmental awareness", "Conclusion"), the audience
knows what is being talked about but not what came out. If it shows an
assertion, the title already carries the result:

| Topic as title | Assertion as title |
|---|---|
| Method | We surveyed 2,798 people online |
| Result 1: environmental awareness | The more environmentally conscious, the more likely organic |
| Result 2: diet | Without meat, twice as often organic |
| Result 3: person | Age, gender, place of residence: at most 12 points |
| Conclusion | Attitude and diet distinguish who prefers organic food |

In the presentation the key message from the last row comes first, right after
the question. This leads to the **title test**, which you can apply to any
presentation: read only the titles one after another. If the whole story
stands there, the presentation holds; if only an outline stands there, the
work on the assertions is still missing.

Below such a title the space belongs to the evidence, for example a figure
with the share preferring organic food for each level of environmental
awareness, and not to bullet points that repeat the title. That this form
works has been studied: Joanna Garner and Michael Alley compared slides with
a sentence as title and visual evidence against common slides with a topic
and bullet points. With sentence and evidence the students understood the
material better, held fewer misconceptions and found the talk less demanding.
Richard Mayer describes the underlying principle as signaling: people learn
better when the structure of the material is made visible (Mayer, *Multimedia
Learning*, 2nd ed., 2009), and a title that states the point makes it visible.

![The paper on assertions as slide titles](item:garner-alley-assertion-evidence)

## Result, interpretation, recommendation and limitations

Three things are often mixed up in presentations. The **result** is what the
data show: 68 % of the very environmentally conscious prefer organic food, but
only 12 % of those who do not call themselves environmentally conscious at
all. The **interpretation** is what you read into it, for example that organic
food is a matter of conviction for many; it is plausible, but the data do not
prove it. The **recommendation** says what someone should do as a
consequence, for example that providers link their organic advertising to
environmental topics. All of these may appear in a presentation, but at every
point the audience must recognize which of them it is dealing with.

The **limitations** of your work are stated openly. In the example these are
self-reports from an online survey, and a survey shows associations, not
causes: whether environmental awareness leads to buying organic or both have a
common cause cannot be said from these data. Limitations do not weaken the
pyramid but show how far it reaches, and whoever names them first will not
have them held against them in the discussion.

## Takeaways

- The answer comes first, because the audience can then place every further
  slide as a reason.
- The pyramid has a key message at the top, three, at most four arguments
  below it and its evidence below each argument.
- Every level answers the question the level above raises, and the groups on
  one level do not overlap and leave no gap.
- You build from the bottom up: collect findings, group them, write a
  statement per group and condense them into the key message.
- The introduction leads through situation, problem and question to the
  answer; the method follows briefly afterwards.
- Slide titles are assertions, and whoever reads only the titles learns the
  whole story.
- Result, interpretation and recommendation stay apart, and the limitations
  are stated openly.

## Sources

- Minto, B. (2009). *The Pyramid Principle: Logic in Writing and Thinking* (3rd ed.). Pearson.
- Lerner, J. S., Li, Y., Valdesolo, P., & Kassam, K. S. (2015). Emotion and decision making. *Annual Review of Psychology, 66*, 799–823.
- Petty, R. E., & Cacioppo, J. T. (1986). The elaboration likelihood model of persuasion. *Advances in Experimental Social Psychology, 19*, 123–205.
- Miller, G. A. (1956). The magical number seven, plus or minus two. *Psychological Review, 63*, 81–97.
- Cowan, N. (2001). The magical number 4 in short-term memory. *Behavioral and Brain Sciences, 24*, 87–114.
- Garner, J. K., & Alley, M. (2013). How the design of presentation slides affects audience comprehension: A case for the assertion–evidence approach. *International Journal of Engineering Education, 29*(6), 1564–1579.
- Mayer, R. E. (2009). *Multimedia Learning* (2nd ed.). Cambridge University Press.
