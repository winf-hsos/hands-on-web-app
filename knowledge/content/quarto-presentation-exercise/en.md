---
title: "Exercise: The presentation from your own report"
summary: >-
  The course assistant puts the presentation next to your report with
  /slides; you insert the slide titles from your pyramid, draw figures in
  R chunks with the code from the report, write notes, render, try out the speaker view and
  print a PDF.
objectives:
  intro: "In this exercise your group creates the presentation that you keep building until the talk, and afterwards you can:"
  goals:
    - "create the presentation template next to the report with the course assistant and render it"
    - "take the slide titles from your pyramid into the presentation as statements"
    - "put a figure on a slide in an R chunk with the code from the report and compute a number via inline R"
    - "write speaker notes and use them in the speaker view"
    - "print the presentation as a PDF and pass it on as one HTML file"
translation_of: de
based_on: 2026-12-15
---

In the exercise [[minto-pyramid-exercise]] you built your pyramid, with a key
message, three to four statements below it and a list of slide titles. In
this exercise it becomes a presentation in Quarto that lies next to your
report and takes its figures and numbers from the same analysis, as the
lesson [[quarto-presentations]] shows. You work as a group on one laptop; at
the end the others get a copy.

Keep your pyramid and the list of slide titles open next to you. Your report
must render; if it does not, fix it with the course assistant first.

## Part 1: Create the presentation (10 minutes)

1. Run `/slides` in the course assistant ([[opencode-course-assistant]]). It
   asks whether you already have your pyramid: answer yes and send it your
   key message, the statements below it and your list of slide titles.
2. Follow what it does. It creates the files `presentation.qmd`, `hsos.scss`
   and the logo `hsos-logo.png` next to `paper.qmd`, reads your report and
   fills the slides. Check that the three files really are in `my-code/paper/`.
3. Open `presentation.qmd` in Positron and render it with **Preview**. Look
   through the slides once from start to finish.

## Part 2: Titles and evidence (15 minutes)

4. Compare every slide title with your list from the pyramid. Is it exactly
   your sentence? Where the assistant wrote a title itself, the slide's note
   marks it as its suggestion: check it against your report and replace it
   if it is wrong.
5. Check the R chunk of the figure on every argument slide. It draws with
   the same code as the matching chunk in `sections/_results.qmd`, and the
   figure must support exactly what the title says. A table comes from the
   report via `embed`; the label after the `#` must exist there.
6. Pick a number that appears in a title or bullet point and check whether it
   is computed with `` `r …` ``. If it is typed as digits, have the assistant
   replace it with inline R and compare with the report after rendering.
7. If a placeholder in [square brackets] is still on a slide, fill it from
   your report or note which part of the report is still missing for it.

## Part 3: Notes and readability (5 minutes)

8. Write a note in `::: notes` for your key message slide and for one
   argument slide, in full sentences, as you want to say it to the audience.
9. Switch to full screen with **F** and step back a few paces. If a figure
   is too small, write down the slide; it gets larger with `fig-width` and
   `fig-height` in the chunk or with fewer elements, as the lesson shows in
   the section "Figures from an R chunk".

## Part 4: Render, present, print (10 minutes)

10. Render the presentation again and open `presentation.html` in the
    browser. Press **S**: the speaker view opens in a window of its own with
    your notes, the next slide and a clock.
11. One person presents the opening, that is situation, problem, research
    question and key message, using the speaker view, and the others listen.
    Do slide, note and what was said fit together?
12. Press **E** in the browser for the print view and save a PDF via "Print"
    and "Save as PDF". Leaf through it: is every slide complete on one page?
13. Pass `presentation.qmd`, `hsos.scss` and the logo on to the others
    in the group, so that they copy them into their own `my-code/paper/`.
    Agree on who keeps building which slides.

If you have time left at the end, let the course assistant run the title
test:

```text
Read only the lines in my-code/paper/presentation.qmd that start with ##
and list them in order. Tell us in three sentences what our presentation
found out, and name every title that only names a topic instead of making a
statement. Do not change the file.
```

## What you have at the end

1. a presentation `presentation.qmd` next to your report whose titles tell
   your pyramid,
2. at least one figure drawn by an R chunk with the code from the report,
   and one number computed by inline R,
3. notes on at least two slides,
4. a rendered `presentation.html` and a PDF made from it,
5. a list of the slides whose figures you still want to draw larger or simpler
   for the back row.
