---
type: experiment
code: 9780
title: "Thermal camera: who or what is there?"
summary: >-
  With a thermal camera you first write rules that decide whether someone is
  there and what it is, then let k nearest neighbors learn the same from
  labeled images, and compare both on test images.
objectives:
  intro: "In this experiment you try both ways of making a machine decide, rules and learning, on the same thermal images, and afterwards you can:"
  goals:
    - "read a thermal image as a grid of 80 × 60 temperatures and describe it with a few features, such as the number of warm pixels"
    - "write rules that decide whether a living being is in front of the camera, and show with examples where they fail"
    - "explain why rules that tell a person, a hand, a mug and an empty desk apart get harder with every class"
    - "explain how k nearest neighbors decides from labeled examples, and why training and test images must be kept apart"
    - "compare rules and k nearest neighbors on the same test images with the accuracy and a confusion matrix"
    - "read a Python function classify(pixels) that decides with rules or with k nearest neighbors, and change it"
url: https://code.hands-on-computer-science.de/apps/thermal-image/
level: 1
duration: 90
topics: [learning-from-data, applying-ai]
modules: [aai]
areas: [ai]
relations:
  see_also: [rules-vs-learning, eliza]
status: published
updated: 2026-12-09
---

A motion detector that switches on the light only has to answer one
question: is someone there? A thermal camera seems made for it, because it
delivers a temperature for every pixel, and people are warmer than walls,
desks and chairs. In this experiment you build such a detector from rules,
then try to tell what is in front of the camera, which is much harder with
rules, and finally let a simple learning method take over, which decides
from examples instead of rules. Behind each way there is a Python function
`classify(pixels)` that you can read and change, so you see the idea and its
code side by side. The lesson [[rules-vs-learning]] explains why there are
these two ways.

## What you need

- The app behind the button at the end of this page. It runs in Chrome or
  Edge, because only these browsers can talk to a device over USB.
- A Master Brick with the Thermal Imaging Bricklet by Tinkerforge, which
  sees 80 × 60 pixels about eight times a second. Plug it into your computer
  and click "Connect device" in the app. If the page says that another
  program holds the device, it is almost always the Brick Daemon; stop it as
  the page describes, and the app connects by itself once the device is free.
- Things to hold in front of the camera: a mug of hot tea or coffee, your
  hand, and something warm that is not alive, such as a laptop or a phone
  charger.

Work in pairs and plan 90 minutes. Without a camera you can try everything
with made-up images at
[code.hands-on-computer-science.de/apps/thermal-image/?demo](https://code.hands-on-computer-science.de/apps/thermal-image/?demo),
where a person, a mug, a hand and an empty desk take turns every six seconds.

## The image as numbers

The app shows the live image with a color scale from cold (dark) to warm
(light), and below it the lowest, the mean and the highest temperature.
Everything the rules in this experiment can look at is computed from the
4800 temperatures of an image, with a threshold you set below the image: a
pixel warmer than the threshold counts as warm.

| Feature | What it measures |
|---|---|
| warm pixels | how many of the 4800 pixels are warmer than the threshold |
| maximum | the temperature of the warmest pixel in °C |
| mean | the mean temperature of all pixels in °C |
| warm width | the width in pixels of the rectangle around all warm pixels |
| warm height | the height in pixels of the same rectangle |

Below the numbers, a histogram shows how many pixels have which
temperature, one bar per half degree. Bars below the threshold are grey and
bars above it green, so the green bars are exactly the warm pixels, and the
dashed line is the threshold. The background fills most of the image, so its
bars are far taller than all others; "Logarithmic height" makes the small
ones visible.

1. Connect the camera, sit in front of it and move the mouse over the image
   to read single temperatures. Find the warmest spot of your face, and
   compare it with the temperature of your hand and of the mug.
2. Watch the histogram while you lean in, lean back and leave. Find the bars
   that belong to you, and set the threshold below the image so that the
   dashed line separates them from the background.

## Step 1: a motion detector made of rules

The table of rules starts with the motion detector everyone thinks of first:
if enough pixels are warm, then a person is there, otherwise the desk is
empty. How many are enough is left open with a "?", and until you enter a
number the rule never holds. "Rules say" below the image shows what the
table decides for the current image, and the row that decided lights up.

3. Tick "Mark pixels above the threshold" and watch the number of warm
   pixels while you sit in front of the camera, lean back and leave. Write
   down how many pixels are warm with you in the image and how many without.
4. Enter a number of pixels in the rule instead of the "?", and change it and
   the threshold below the image until the detector answers right for you
   and for the empty desk.
5. Now hold the mug into the image, show only your hand and point the camera
   at the laptop. Write down the cases in which the detector answers wrong.
6. Fix as many of these cases as you can with "+ and", which adds a condition
   to a row, or with "+ row", which adds a row. The rows are tried from the
   top, and the first one whose conditions all hold decides.
7. Switch the rules from "Table" to "Code". The app shows your table as a
   Python function `classify(pixels)`, with an `if` for every row. Find your
   rule and the number you chose in it.
8. Which things fooled your detector, and why? What does a hand have in
   common with a person for the camera, and what does a mug of tea have in
   common with a hand?

> [!SOLUTION]
> A mug of hot tea is warmer than any skin, so a rule that only counts warm
> pixels takes it for a person as soon as enough of it is in the image, and
> a condition such as "maximum below 45 °C" helps against it. A laptop or a
> charger works the same way, only less hot. A hand is alive, so for a
> motion detector it is a right answer, but it covers few pixels when it is
> far away and many when it is close to the lens: the number of warm pixels
> measures distance as much as size. Every condition you add repairs one
> case and is a guess about all the cases you have not tried yet.

## Step 2: what is it?

A detector only has to tell "someone" from "no one". Now the table is to say
what is in front of the camera: a person, a hand, a mug or an empty desk. To
see how good your rules are, you first take test images, which stay aside
and are only used for checking.

9. Switch "Capture as" to "Test", pick the label "person" and press the space
   bar for every image you want to keep. Take five images of each of the four
   classes, and vary them: different distances, different places in the
   image, different people, the mug full and half empty.
10. Extend the table so that it can give all four labels. The evaluation
    below the rules shows how many test images your rules got right, and a
    confusion matrix whose rows are the actual labels and whose columns are
    the labels the rules gave.
11. Improve the rules until you no longer make progress, and write down the
    best accuracy and the pairs of classes that your rules still confuse.
12. Switch to "Code" and write a rule that the table cannot express, for
    instance with `or`, or by comparing `width` and `height`. As soon as you
    change the code, your function decides, the table rests and the
    evaluation uses your code; "Back to the table" discards it again.
13. Which pairs were the hardest, and how many conditions did you need? What
    would happen to your rules in another room, at another distance or with
    another person?

> [!SOLUTION]
> Person and hand are usually the hardest pair, because both are skin at the
> same temperature and differ mostly in size, which changes with the
> distance. Every new class needs conditions that must not break the rows
> above, so the table grows faster than the number of classes, and its
> numbers fit the room, the distance and the people you tried. In code a rule
> can say more than in the table, such as "or" or "wider than high", but
> someone still has to think of it. There is a catch in the accuracy as well: you improved the rules while looking at the
> test images, so the score is better than it would be on images the rules
> have never met.

## Step 3: learning from examples

**k nearest neighbors** (kNN) is one of the simplest learning methods. It
writes no rule at all, but keeps every training image with its label. For a
new image it looks for the k training images that are most similar and
takes the label most of them share. To compare two images, the app shrinks
both to 20 × 15 pixels, each the mean of a block of 4 × 4, and computes how
far the temperatures lie apart on average. This distance in °C is shown
under each neighbor.

14. Switch "Capture as" to "Training" and take 20 images of each class,
    varied in the same way as the test images. Watch "kNN says" and the
    nearest neighbors on the right while you capture.
15. Compare rules and kNN in the evaluation: both decide about the same test
    images.
16. Change k between 1, 3, 5 and 7 and watch the accuracy.
17. Find a test image that kNN gets wrong, click it in the gallery to show it
    on the left, and look at its nearest neighbors. Why were they closer than
    the images of the right class?
18. Switch kNN from "Neighbors" to "Code". Find the line in which the k
    nearest training images are chosen and the line in which they vote.
    Change `distance` so that it returns the largest deviation of a single
    pixel instead of the mean one, and compare the accuracy.
19. Where was kNN better than your rules, and where not? What did you have to
    do for kNN that you did not have to do for the rules, and the other way
    round?

> [!SOLUTION]
> kNN needs no idea of what distinguishes a hand from a person, only enough
> examples of both, and after a few minutes of capturing it often gets
> further than the rules. It only knows what the training images show,
> though: it compares pixel by pixel, so a person sitting further to the
> side than in all training images looks different to it, and a class with
> few or one-sided examples loses. With k = 1 a single unlucky image
> decides, while a large k lets a class with many images outvote a small
> one. In the code, kNN is a few lines without a single number about hands or
> mugs: everything it knows is in the list `training`. The rules needed your
> thinking, kNN needed your care in collecting
> the data, and with kNN you can no longer read off why it decided as it
> did, only which images it found similar.

## Keeping the images

The images stay in your browser until you delete them, also after a reload,
and a click on one shows it large. "Download CSV" saves all images as a
table with one row per image: the label in the first column, `train` or
`test` in the second, the time of capture in the third, and the 4800
temperatures in °C in the columns `p0` to `p4799`, row by row from the top
left, 80 pixels per row. "Load CSV" brings such a file back into the app,
for instance to continue on another computer or to combine the images of
several groups.

## Discussion

1. A motion detector for the light in a lecture hall and a camera that tells
   people from pets: which of the two would you build with rules, which with
   learning, and why?
2. Your rules and your kNN were tested on images from your room. What would
   you have to collect so that they also work in another room, in summer or
   with other people?
3. kNN compares the images pixel by pixel. What would a method need to
   recognize a person anywhere in the image and at any distance?
