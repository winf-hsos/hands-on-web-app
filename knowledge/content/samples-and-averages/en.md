---
type: video
code: 3555
title: "Why averages vary: samples and the standard error"
summary: >-
  An animated explanation of why every survey gives a slightly different
  average, how the averages of many surveys pile up into a hill whose width is
  the standard error, and what a bar of two standard errors to each side says.
file: media/samples-and-averages.mp4
level: 1
duration: 2
topics: [visualising-data, data-pitfalls]
modules: [ea]
areas: [ds]
status: published
updated: 2026-12-22
---

The video asks 25 randomly chosen people to rate a milk brand from −2 to +2.
Every person is a dot, and the 25 answers merge into one dot, their average.
Another 25 people give another average, which lands somewhere else on the same
scale. The ratings are simulated for the video.

When the survey is repeated again and again, the averages pile up into a hill,
and in its middle lies the average of everyone. The width of the hill shows how
far a single survey is typically off, and that is the standard error. With 100
instead of 25 people in every survey, the same dots move together into a hill
that is half as wide, so four times as many people halve the standard error.

In real life there is only one survey, and nobody sees the hill. A bar around
the average, two standard errors to each side, therefore shows how precise it
is. The video stacks a hundred such bars: 95 catch the average of everyone,
and 5 miss it, which is about what the rule promises.

At the end the video asks how many people it takes to make the bar for 100
people half as long. The answer is four times as many, so 400.

The lesson [[showing-uncertainty]] calculates the standard error in R and draws
the bars with ggplot2.
