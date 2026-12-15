# Presenting with Quarto

Script for reading along, in the order of the slides. Frame numbers refer to the PDF in `export/`.

## Title (frame 1)

How a presentation comes out of the report: in Quarto, from the same analyses, with figures taken from the report and numbers computed while rendering.

## Agenda (frame 2)

Four parts: why the slides should come from the same source as the report, what it means that the slides are text, how a presentation in Quarto is built, shown with an example presentation on the milk survey, and how you present it and hand it in.

## Opening (frame 3)

A scene that happens in many groups shortly before a presentation. After feedback, a filter changes, the analysis is run again and the report is corrected. The slides, though, were made earlier by copying figures and typing numbers, and nobody remembers which slide shows what. The audience then sees one number on the slide and another one in the report. This deck is about how to make that impossible.

## Part: one source, two outputs (frame 4)

First what it means that report and slides come from the same source, then why that matters as soon as an analysis changes.

## the report and the slides from the same analyses (frame 5–6)

This is the report as you know it: paper.qmd reads the survey data, and Quarto turns it into a PDF via Typst. The presentation is a second Quarto file in the same folder, presentation.qmd, rendered with the format revealjs into an HTML file that runs in any browser. It does not copy anything from the report: it takes figures directly out of paper.qmd with embed, and numbers on the slides are computed from the data with inline R, exactly as in the report. There is one analysis and two outputs.

## a number that is typed goes stale (frame 7–8)

Report and slide both say 66 percent: two thirds of the respondents find a litre of milk too expensive at two euros at the latest. After feedback the group excludes answers above four euros instead of five, a sensible change. The report is rendered again and now says 68 percent. The slide with the typed number still says 66, and nobody notices until someone in the audience compares. The slide that computes the number says 68 after the next rendering, without anyone thinking of it. Between feedback and the final version an analysis changes several times; every typed number is a place where it can go wrong.

## Part: the slides as text (frame 9)

A presentation in Quarto is a text file. What follows from that for working with an AI agent, and honestly what it costs.

## the title test, run by an agent (frame 10–11)

Because the slides are text, every slide title is a line that starts with two hash signs. Here are all titles of the example presentation, with the numbers as they come out after rendering. Read only these lines and you know the whole story: the situation, the gap, the question, the answer, how it was found, three arguments, the limits and the conclusion. This is the title test from the Minto pyramid, and an agent like the course assistant can run it in seconds: list all titles in order and say where the story breaks. It can also rewrite a title as a statement, move a slide, or check that every number is computed. With a PowerPoint file it would first have to unpack and parse it.

## what you get, and what it costs (frame 12–13)

What you get: every number and every figure comes from the analysis, the slides are text that an agent can read, rebuild and check, the result is a single HTML file, and the theme of the university is already set, so nobody has to fiddle with colors and logos. What it costs, honestly: you cannot drag a box to any spot as in PowerPoint, there are a few shortcuts to learn, which come next, and a change only shows after rendering, although the preview in Positron renders in a few seconds. For a scientific presentation, where the content counts more than the design, that is a good trade.

## Part: building the slides (frame 14)

Now the example presentation on the milk survey, piece by piece: the header, the structure, the markup on slides, and how figures and numbers get onto them.

## the header switches to slides (frame 15)

The header looks like that of the report, with one difference: the format is revealjs instead of typst. Quarto then renders a presentation that runs in the browser. The theme line includes the design of Hochschule Osnabrück, hsos.scss, which lies next to the file; you do not need to touch it. embed-resources: true packs everything into one HTML file, the images, the fonts and the theme, so it runs without the internet. The template from the course folder has all of this already set; you change the title, subtitle and authors.

## one slide per ##, with a statement as title (frame 16)

A heading with one hash sign makes a section slide, a heading with two hash signs starts a new slide, and everything below it up to the next heading is on that slide. The title is the most important line: it is a statement, a full sentence with the result, not a topic like "Results by brand". That is the assertion-evidence form, which Garner and Alley studied with students: with a sentence as title and the evidence below, the audience understood more. The titles come straight from your pyramid.

## five pieces of markup for slides (frame 17)

Five pieces of markup cover almost everything a scientific presentation needs. Three dots with spaces make a pause. A div with the class incremental shows a list point by point. Columns are a div with four colons and the class columns, and inside it one div per column, with a width if you like. Notes go in a div with the class notes; they never appear on the slide, only in the speaker view. And smaller after a title sets a full slide in smaller type. Each of the five is used once in the example presentation, so you can look up how it is written.

## figures from the report, numbers from r (frame 18)

This is one argument slide. The number in the title is inline R: share_two is computed once in the setup chunk of the presentation, from the same data and with the same filter as in the report. The figure comes from the report with embed: the name of the report, a hash sign, and the label of the chunk, here fig-threshold. Every figure in your report has such a label, because the report needs it for the cross-reference. If the analysis changes, both follow at the next rendering. If embed cannot find a label, rendering stops with an error; then look up the label in the report.

## a figure for the back row (frame 19–20)

A figure taken from the report keeps the size and the font of the report. On a page that is right, on a projector the labels are too small for the back row. For a figure that carries an argument, build a version of its own in the presentation: the same code, with a larger base size, set in the template with theme_minimal(base_size = 20), and with fig-width and fig-height for the slide. Fewer elements help too, and the statement belongs in the title, not in the legend. Take figures from the report where they are readable, and build your own where they are not. Neither is a copy: both are computed from the data at every rendering, so neither can go stale; the own version just draws the same result larger.

## Part: presenting and handing in (frame 21)

How you present the slides, and what you hand in.

## four keys in the browser (frame 22)

You render the presentation in Positron with Preview, or open presentation.html in a browser. Four keys matter. S opens the speaker view in a second window: your notes, the next slide and a clock; on a projector you drag the audience window to the projector. F switches to full screen. E switches to the print view, from which the browser's print dialog saves a PDF, one page per slide. O shows all slides as an overview, handy to jump back to a slide during questions. Because embed-resources is on, the HTML file contains everything; you can send it by email or bring it on a USB stick, and it runs without the internet.

## before you hand it in (frame 23)

Six checks before you hand in the presentation. Read only the titles: does the story stand? Search the file for numbers that are typed instead of computed. Look at every figure at full screen from a few meters away. Every slide has a note, so you know what to say and someone else in the group could step in. Rendering runs without warnings, in particular without a missing label. And you hand in the one HTML file, plus a PDF from the print view for anyone who wants to print it. Click the points off in the group as you go.

## Sources

- Garner, J. K., & Alley, M. (2013). How the design of presentation slides affects audience comprehension: A case for the assertion–evidence approach. *International Journal of Engineering Education, 29*(6), 1564–1579.
- Quarto documentation, Revealjs: https://quarto.org/docs/presentations/revealjs/
- Quarto documentation, Embedding from notebooks: https://quarto.org/docs/authoring/notebook-embed.html
- Data: survey on milk and chocolate (Enneking 2025), compact extract `milk_survey_compact.csv`.
