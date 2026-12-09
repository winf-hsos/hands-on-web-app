---
type: demo
code: 9780
title: "Thermal camera: who or what is there?"
summary: >-
  You watch the live image of a thermal camera, try the rule "enough warm
  pixels means a person" with a threshold of your own, and collect labeled
  thermal images from which a model can learn instead.
objectives:
  intro: "With this app you test a written rule on a thermal camera and collect data for a learned one, and afterwards you can:"
  goals:
    - "read a thermal image as a grid of 80 × 60 temperatures and find the warmest and coldest spots in it"
    - "set the threshold of the rule and show with a mug, a hand or a laptop where it decides wrongly"
    - "collect labeled thermal images of several classes so that each class has enough examples"
    - "download the images as a CSV and describe how a row of the table describes one image"
url: https://code.hands-on-computer-science.de/apps/thermal-image/
level: 1
duration: 30
topics: [learning-from-data, applying-ai]
modules: [aai]
areas: [ai]
relations:
  see_also: [rules-vs-learning, eliza]
status: published
updated: 2026-12-09
---

A thermal camera delivers a temperature for every pixel and nothing else.
The camera in this app is the Thermal Imaging Bricklet by Tinkerforge, which
sees 80 × 60 pixels about eight times a second. The app shows its image live
in the browser, so you can check right away whether a written rule recognizes
what is in front of the camera, and it collects the examples from which a
model can learn instead. The lesson [[rules-vs-learning]] explains why both
ways exist.

## What you need

The app runs in Chrome or Edge, since only they can talk to a device over
USB. Plug the Master Brick with the camera into your computer, open the app
with the button below and click "Connect device". If the page reports that
another program holds the device, it is almost always Brick Daemon; stop it
as the page describes, and the app connects by itself once the device is
free. Without a camera you can try everything with made-up images at
[code.hands-on-computer-science.de/apps/thermal-image/?demo](https://code.hands-on-computer-science.de/apps/thermal-image/?demo),
where a person, a mug, a hand and an empty desk take turns every six seconds.

## The rule

The first idea comes at once: if enough pixels are warmer than 30 °C,
someone is sitting in front of the camera. The app counts these pixels for
every image and marks them in green when you tick "Mark pixels above the
threshold". Change the threshold and watch the count while you sit in front
of the camera, hold a mug of tea into the picture, show only your hand or
turn the camera towards a laptop. A rule that needs a number such as "more
than 300 pixels" has to hold for all of these cases at once, and you will
find out quickly whether such a number exists.

## Data for learning

A learned model takes its rules from examples. Choose a label such as person,
mug, hand or empty, or type a label of your own, and press the space bar for
every image you want to keep. The app counts the images per label, so you
can see whether every class has enough of them; 20 to 30 per class are a
good start. Vary what you capture: different distances, positions and
people, since a model learns only what the examples show. The images stay in
your browser until you delete them, even after a reload, and a click on one
shows it large.

"Download CSV" saves all images as a table with one row per image. The first
column holds the label, the second the time of the capture, and the columns
`p0` to `p4799` hold the 4800 temperatures in °C, row by row from the top
left, 80 pixels per row. "Load CSV" brings such a file back into the app,
for example to continue on another computer or to combine the images of
several groups.
