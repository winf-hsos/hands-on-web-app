---
title: Quarto theme of Hochschule Osnabrück
summary: >-
  The theme hsos.scss for Quarto presentations in the design of Hochschule
  Osnabrück: what it sets, where you download it and how you add it to your
  presentation by hand.
translation_of: de
based_on: 2026-12-15
---

Without further settings, a presentation in Quarto looks like any other:
black text on white, centered titles, none of the university's colors. The
theme `hsos.scss` puts the design of Hochschule Osnabrück on top. It is a
small text file that lies next to your presentation, and one line in the
header includes it. How the presentation itself is built is shown in
[[quarto-presentations]].

![The title slide of an example presentation: the title in the university blue on the left, below it subtitle, group, university and date in gray, the logo of Hochschule Osnabrück at the top right.](media/title-slide.en.png "The title slide with the theme and the logo at the top right.")

## Download

- [Download the theme](media/hsos-quarto-theme.zip): a folder with
  `hsos.scss` and the logo `hsos-logo.png`.

In the course you usually do not need the download, because the `/slides`
command of the [[opencode-course-assistant]] puts both files next to your
report, together with the template `presentation.qmd`. Use the download when
you work without the assistant or want to use the theme in another project.

## Adding it

1. Unpack the folder and put `hsos.scss` and `hsos-logo.png` in the same
   folder as your presentation, next to `presentation.qmd`.
2. In the header of the presentation, set the format `revealjs` with the
   theme:

   ```yaml
   ---
   title: "From two euros on, milk is too expensive"
   subtitle: "Price thresholds in an online survey"
   author:
     - "Group 4"
   institute: "Hochschule Osnabrück"
   date: today
   format:
     revealjs:
       theme: [default, hsos.scss]
       slide-number: true
       embed-resources: true
       title-slide-attributes:
         data-background-image: hsos-logo.png
         data-background-size: 22%
         data-background-position: 94% 8%
   ---
   ```

3. Render the presentation, in Positron with **Preview** or in the terminal
   with `quarto render presentation.qmd`.

The line `theme: [default, hsos.scss]` takes Quarto's default design and puts
the university's on top. The four lines under `title-slide-attributes` put
the logo at the top right of the title slide, and only there; the other
slides stay free. `embed-resources: true` packs theme, logo, images and fonts
into a single HTML file that runs without the internet. If `hsos.scss` lies
in a different folder than the presentation, write the path to it, for
example `theme: [default, ../theme/hsos.scss]`.

## What the theme sets

| Element | Look |
|---|---|
| Font | Arial, text in near black on white |
| Slide titles (`##`) | left aligned, bold, with a blue rule underneath |
| Title slide | title large in the university blue, subtitle, names and date in gray |
| Section slides (`#`) | heading in the university blue |
| Footer and slide number | small and gray |
| Links | dark blue |

The university blue is `#009ee3`. You can use the same color in your
figures, for example with `geom_col(fill = "#009ee3")`, so that slide and
figure match.

## Three slide types for the pyramid

The theme knows three classes of its own, intended for the structure of the
[[minto-pyramid]].

`{.question}` after the title puts the first paragraph of the slide as the
research question into a gray box with a blue bar:

```markdown
## Our research question {.question}

From which price on is a litre of milk too expensive for shoppers, and what
does this threshold depend on?
```

![A slide titled Our research question, below it the question in italics in a light gray box with a blue bar on the left edge.](media/question-slide.en.png "The research question with {.question}.")

`{.key-message}` shows the first paragraph large and bold with a blue bar,
intended for the key message; the points below are the arguments:

```markdown
## For most, milk is too expensive from two euros on, but brand and age shift the line {.key-message}

For most, milk is too expensive from two euros on, but brand and age shift
the line.

- Two euros are the limit for two thirds
- For the plant-based brand alpro, more accept a higher price
- The younger, the more likely milk may cost more than two euros
```

![A slide with the key message large and bold, a blue bar on the left, below it three bullet points.](media/key-message-slide.en.png "The key message with {.key-message}.")

`{.source}` sets a source note small and gray below a figure:

```markdown
[Data: online survey, n = 591]{.source}
```

This is what an argument slide looks like with the theme, the title as a
statement and the figure below in the university blue:

![A slide titled For 66 %, a litre is too expensive at two euros at the latest with a blue rule underneath, below it a histogram in the university blue with a dashed line at two euros.](media/argument-slide.en.png "An argument slide with the theme.")

## Adjusting it

You do not need to change anything in `hsos.scss`. If you want to anyway,
you find the variables at the top of the file, such as `$hsos-blue` for the
color or `$presentation-font-size-root` for the base size of the text. How a
theme is built is explained in the Quarto documentation under
[Reveal Themes](https://quarto.org/docs/presentations/revealjs/themes.html).
