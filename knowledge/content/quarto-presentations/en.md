---
title: Presentations with Quarto
summary: >-
  Why a presentation should come from the same source as the report, how it is
  built in Quarto, and how figures reach the slides via embed from the report
  and numbers via inline R, shown with an example presentation on the milk
  survey in the university's design.
objectives:
  intro: "In this lesson you learn to build a presentation in Quarto from the same project as your report, and afterwards you can:"
  goals:
    - "explain why numbers and figures on slides should be computed instead of copied"
    - "read and adapt the header of a presentation with the revealjs format and the university theme"
    - "structure slides with # and ## and write slide titles as statements"
    - "use pauses, incremental lists, columns, speaker notes and smaller text on slides"
    - "draw figures for the slides in R chunks, take figures from the report via embed and compute numbers via inline R"
    - "make a figure readable from the back row with a larger font and the size of the slide"
    - "give a presentation with the speaker view, print it as a PDF and hand it in as one file"
translation_of: de
based_on: 2026-12-15
---

![Slides: Presenting with Quarto](item:quarto-presentations-slides)

Shortly before a presentation, something in the analysis often still
changes: after feedback a filter turns out differently, a subgroup is added,
and the report is rendered again. Slides onto which figures were copied and
numbers typed do not follow, and in the end a slide shows a different number
than the report. This lesson shows how to build your presentation in Quarto
from the same project as your report, so that every number and every figure
comes fresh from the data when you render. It assumes that you write your
report in Quarto ([[quarto-first-steps]]); how the slides are structured in
terms of content is shown in [[minto-pyramid]].

## One source, two outputs

Your report `paper.qmd` reads the survey data, computes, and becomes a PDF
via Typst. The presentation is a second Quarto file in the same folder,
`presentation.qmd`, which the `revealjs` format turns into an HTML file that
runs in any browser. It copies nothing from the report: it takes figures
directly from `paper.qmd` with `embed` and computes numbers with inline R
from the same data. So there is one analysis and two outputs.

The difference shows as soon as something changes. In the example
presentation below, a litre of milk is too expensive at two euros at the
latest for 66 % of the respondents. If you evaluate only the answers up to
four euros instead of five, you get 67 %. The report rendered again then says
67 %, a slide with a typed number still says 66 %, and a slide that computes
its number also says 67 % after the next rendering.

## Slides as text

A presentation in Quarto is a text file, which has the same advantages as for
the report described in [[text-for-ai]]: an AI agent such as the
[[opencode-course-assistant]] can read it, rebuild it and check it. The title
test from [[minto-pyramid]] is particularly useful. Every slide title is a
line that starts with `##`; the agent lists them for you in order within
seconds and tells you where the story breaks. It can rewrite a title as a
statement, move a slide, or check whether every number is computed.

This comes at a price. You cannot drag a box anywhere you like as in
PowerPoint, you have to learn a few shortcuts, and you only see a change
after rendering, even if the preview in [[positron]] takes only a few
seconds. The design effort is taken off your hands by the university's
ready-made theme, in which colors, font, logo and footer are already set.

## The example presentation

The rest of this lesson uses an example presentation on the milk survey. It
answers the question of the price from which a litre of milk is too
expensive and what this depends on, is structured according to the Minto
pyramid, and uses exactly the template from the course folder in the
university's design. Next to it lies a small report following the `/paper`
template, from which the presentation takes its figures.

- [View the presentation in the browser](media/milk-presentation.html), a
  single file; **S** opens the speaker view.
- [Download the whole folder](media/milk-presentation.zip) with report,
  presentation, theme and data, already rendered.

The folder is structured like your course folder:

```text
milk-presentation/
  data/milk_survey_compact.csv
  my-code/paper/
    paper.qmd             the report
    sections/             its sections
    references.bib
    presentation.qmd      the presentation
    hsos.scss             the university theme
    hsos-logo.png
```

Unzip it, open `milk-presentation` as a folder in Positron, and render
`my-code/paper/presentation.qmd` with **Preview**. You need the same as for
your report, that is R with the tidyverse package, and Quarto. The data is
the extract [[milk-survey-compact]] of the survey.

## The header

The header of the presentation looks like that of the report, with one
difference: the format is called `revealjs` instead of `typst`.

```yaml
---
title: "From two euros on, milk is too expensive"
subtitle: "Price thresholds in an online survey"
author:
  - "Group 4"
institute: "Hochschule Osnabrück"
date: today
date-format: "MMMM D, YYYY"
lang: en
format:
  revealjs:
    theme: [default, hsos.scss]
    footer: "Practice of Market and Social Research · Winter 2026/27"
    slide-number: true
    embed-resources: true
    title-slide-attributes:
      data-background-image: hsos-logo.png
      data-background-size: 22%
      data-background-position: 94% 8%
execute:
  echo: false
  warning: false
  message: false
knitr:
  opts_knit:
    root.dir: "../.."
---
```

The university theme lives in the line `theme: [default, hsos.scss]`: Quarto
takes its default design and puts the colors, font and spacing from
`hsos.scss`, which lies next to the presentation, on top. You do not need to
touch this file; where it comes from and how to add it by hand is explained
in [[quarto-theme-hsos]]. The four lines under `title-slide-attributes` put
the university logo at the top right of the title slide, and only there.
`embed-resources: true` packs images, fonts and theme into a
single HTML file, and `root.dir: "../.."` makes the code run in the course
folder, as in the report, so that data paths start with `data/`. All you
change are the title, the subtitle and the names of the group.

## Slides and titles

A heading with one `#` makes a section slide, a heading with `##` starts a
new slide, and everything up to the next heading is on that slide.

```markdown
# Results

## For `r share_two` %, a litre is too expensive at two euros at the latest
```

The title is the most important line of a slide. It is a statement, a full
sentence with the result, and not a topic such as "Results by brand". That an
audience understands slides with such titles better was studied by Joanna
Garner and Michael Alley ([[garner-alley-assertion-evidence]]). You take the
titles from your pyramid.

The template knows two slide types of its own: `{.question}` after the title
puts the research question into a gray box, and `{.key-message}` shows the
first paragraph of the slide large and with a blue bar, intended for the key
message.

## Five pieces of markup for slides

| You write | It does |
|---|---|
| `. . .` | a pause: what follows appears only on click |
| `::: {.incremental}` | a list that appears point by point |
| `:::: {.columns}` | two columns side by side, each in `::: {.column}` |
| `::: notes` | speaker notes, visible only in the speaker view |
| `## Title {.smaller}` | smaller text when a slide is full |

This is how columns and notes look in the example presentation:

```markdown
## `r nrow(answers)` respondents named the price from which milk would be too expensive

:::: {.columns}

::: {.column width="55%"}
- Online survey by Prof. Enneking
- Price experiment: Weihenstephan or alpro shown at random
:::

::: {.column width="45%"}
- Answers above 5 euros excluded
- Measure: share who accept more than 2 euros
:::

::::

::: notes
Why you can believe us, in two columns: the data on the left, the procedure
on the right.
:::
```

Three colons open a block and three colons close it. For the columns around
the outside you use four, so that it stays clear which block contains which.
Each of the five pieces of markup appears once in the example presentation,
where you can look up how it is written.

## Numbers via inline R

You never type a number on a slide; you compute it with `` `r …` `` as in the
report. To keep the titles readable, you compute the numbers once in the
setup chunk of the presentation and only insert the name in the title:

```r
#| label: setup
#| include: false
library(tidyverse)
theme_set(theme_minimal(base_size = 20))

survey <- read_csv("data/milk_survey_compact.csv", show_col_types = FALSE)

prices <- survey |>
  filter(price_too_expensive <= 5) |>
  mutate(above_two = price_too_expensive > 2)

share_two <- round(100 * mean(!prices$above_two))
```

The presentation loads its data itself, like every Quarto document; it does
not know the variables from `paper.qmd`. Filters and computations must
therefore be the same as in the report, most easily by taking over the lines
from its setup chunk. Because `echo: false` is in the header, no code appears
on the slides, only the result.

## Figures from an R chunk

The usual way to put a figure on a slide is an R chunk in the presentation
itself. It contains the same ggplot code as the chunk in the report, which
you copy from there and only adjust for the slide:

````markdown
# Results

## For `r share_two` %, a litre is too expensive at two euros at the latest

```{r}
#| fig-width: 10
#| fig-height: 5
prices |>
  ggplot() +
  aes(x = price_too_expensive) +
  geom_histogram(binwidth = 0.25, boundary = 0, fill = "#009ee3") +
  geom_vline(xintercept = 2, linetype = "dashed") +
  labs(x = "Price in euros", y = "Respondents")
```
````

Two settings make the figure readable from the back row. In the setup chunk,
`theme_set(theme_minimal(base_size = 20))` enlarges all text in every figure
of the presentation, and `fig-width` and `fig-height` fit the figure to the
wide format of the slide. The figure is not a copy: it is drawn anew from the
data at every rendering, just like the one in the report. Fewer elements help
as well, and the statement goes in the slide title, not in the legend.

## Figures from the report with embed

`embed` takes a figure from the report without any code on the slide. You
write the name of the report, a `#` and the label of the chunk that draws the
figure:

```markdown
## For alpro, `r share_alpro` % accept more than two euros, for Weihenstephan `r share_weihenstephan` %

{{< embed paper.qmd#fig-brand >}}
```

Every figure and table in your report already has such a label, because the
report needs it for the cross-reference. `embed` also works when the results
section lives in `sections/_results.qmd`, as in the template, and is pulled
in with `include`; the label is enough. When rendering, Quarto runs the
report and takes the figure along with its caption. If the label does not
exist, rendering stops with a message such as
`ERROR: The cell fig-brands does not exist in notebook`, and you look up in
the report what the label is really called.

The figure keeps the size and font of the report. On a page that is right,
but on the projector the labels are often too small for the back rows. Use
`embed` for a figure that is readable anyway, or for a quick first version,
and draw a figure that carries an argument in a chunk of its own.

## Presenting and handing in

In Positron you see the presentation with **Preview**, or you open
`presentation.html` in the browser. There, four keys help:

| Key | Effect |
|---|---|
| **S** | speaker view with notes, next slide and clock, in a window of its own |
| **F** | full screen |
| **E** | print view; "Print" and "Save as PDF" turn it into a PDF |
| **O** | overview of all slides, handy for questions |

Because `embed-resources: true` is set, everything is inside
`presentation.html`. You can send the file by e-mail or bring it on a USB
stick, and it runs without internet.

A last pass before handing in pays off: Do the titles alone tell the story?
Does every number come from inline R? Is every figure readable in full screen
from a few meters away? Does every slide have a note? Does the presentation
render without a warning? And is there a PDF next to the HTML file for anyone
who wants to print?

## In the Quarto documentation

Everything here is a small part of what Quarto can do with slides. The
official documentation explains each topic in detail:

- [Revealjs](https://quarto.org/docs/presentations/revealjs/): slides,
  columns, incremental lists and notes.
- [Presenting Slides](https://quarto.org/docs/presentations/revealjs/presenting.html):
  speaker view, overview and printing to PDF.
- [Advanced Reveal](https://quarto.org/docs/presentations/revealjs/advanced.html):
  fragments, transitions and backgrounds.
- [Reveal Themes](https://quarto.org/docs/presentations/revealjs/themes.html):
  themes and your own SCSS, as in [[quarto-theme-hsos]].
- [Embedding from Other Documents](https://quarto.org/docs/authoring/notebook-embed.html):
  `embed` in detail.
- [Revealjs Options](https://quarto.org/docs/reference/formats/presentations/revealjs.html):
  every option you can set in the header.

## Takeaways

- Report and presentation come from the same project, and when you render,
  numbers and figures come fresh from the data.
- The `revealjs` format and the `hsos.scss` theme are set in the header; you
  do not need to touch the theme.
- `#` makes a section slide and `##` a slide whose title is a statement.
- Pauses, incremental lists, columns, notes and smaller text are five short
  pieces of markup.
- `` `r …` `` computes a number, and an R chunk on the slide draws a figure
  that is readable from the back row.
- `{{< embed paper.qmd#fig-… >}}` takes a figure from the report, at the
  size of the report.
- **S** opens the speaker view and **E** the print view, and what you hand in
  is a single HTML file with a PDF next to it.

## Sources

- Garner, J. K., & Alley, M. (2013). How the design of presentation slides affects audience comprehension: A case for the assertion–evidence approach. *International Journal of Engineering Education, 29*(6), 1564–1579.
- Quarto: [Presentations](https://quarto.org/docs/presentations/), the documentation on presentations, with the pages listed above.
