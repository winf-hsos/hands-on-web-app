# Presenting with Quarto

Script for reading along, in the order of the slides. Frame numbers refer to the PDF in `export/`.

## Title (frame 1)

How a presentation comes out of the report: in Quarto, from the same analyses, with figures and numbers computed from the data while rendering.

## Agenda (frame 2)

Four parts: why the slides should come from the same source as the report, what it means that the slides are text, how a presentation in Quarto is built, shown with an example presentation on the milk survey, and how you present it and hand it in.

## Opening (frame 3)

A scene that happens in many groups shortly before a presentation. After feedback, a filter changes, the analysis is run again and the report is corrected. The slides, though, were made earlier by copying figures and typing numbers, and nobody remembers which slide shows what. The audience then sees one number on the slide and another one in the report. This deck is about how to make that impossible.

## Part: one source, two outputs (frame 4)

First what it means that report and slides come from the same source, then why that matters as soon as an analysis changes.

## the report and the slides from the same analyses (frame 5–6)

This is the report as you know it: paper.qmd reads the survey data, and Quarto turns it into a PDF via Typst. The presentation is a second Quarto file in the same folder, presentation.qmd, rendered with the format revealjs into an HTML file that runs in any browser. It does not copy anything from the report: it draws its figures from the same data in R chunks or takes them out of paper.qmd with embed, and numbers on the slides are computed from the data with inline R, exactly as in the report. There is one analysis and two outputs.

## a number that is typed goes stale (frame 7–8)

These are real renderings of the example presentation. Report and slides both say 66 percent: two thirds of the respondents find a litre of milk too expensive at two euros at the latest. The two slides look the same, but in one the number is typed, in the other it is computed with inline R. After feedback the group excludes answers above four euros instead of five, a sensible change, and renders again. The report now says 67 percent. The histogram on both slides has changed too, because the chunk draws it from the data. The typed title, though, still says 66, and nobody notices until someone in the audience compares. The slide that computes the number says 67, without anyone thinking of it. Between feedback and the final version an analysis changes several times; every typed number is a place where it can go wrong.

## Part: the slides as text (frame 9)

A presentation in Quarto is a text file. What follows from that for working with an AI agent, and honestly what it costs.

## the title test, run by an agent (frame 10–11)

Because the slides are text, every slide title is a line that starts with two hash signs. Here are all titles of the example presentation, with the numbers as they come out after rendering. Read only these lines and you know the whole story: the situation, the gap, the question, the answer, how it was found, three arguments, the limits and the conclusion. This is the title test from the Minto pyramid, and an agent like the course assistant can run it in seconds: list all titles in order and say where the story breaks. It can also rewrite a title as a statement, move a slide, or check that every number is computed. With a PowerPoint file it would first have to unpack and parse it.

## what you get, and what it costs (frame 12–13)

What you get: every number and every figure comes from the analysis, the slides are text that an agent can read, rebuild and check, the result is a single HTML file, and the theme of the university is already set, so nobody has to fiddle with colors and logos. What it costs, honestly: you cannot drag a box to any spot as in PowerPoint, there are a few shortcuts to learn, which come next, and a change only shows after rendering, although the preview in Positron renders in a few seconds. For a scientific presentation, where the content counts more than the design, that is a good trade.

## Part: building the slides (frame 14)

Now the example presentation on the milk survey, piece by piece: the header, the structure, the markup on slides, and how figures and numbers get onto them.

## the header switches to slides and brings the university's theme (frame 15–18)

The header looks like that of the report, with one difference: the format is revealjs instead of typst. Quarto then renders a presentation that runs in the browser. The theme line includes the design of Hochschule Osnabrück. hsos.scss is a small file that lies next to presentation.qmd; it sets the blue, the font and the blue rule under every slide title. The course assistant puts it there with /slides; without the assistant you download it from the platform, from the page on the Quarto theme of the university, which also explains every line. The four lines under title-slide-attributes put the logo of the university at the top right of the title slide, and only there; the other slides stay free. embed-resources: true packs everything into one HTML file, the images, the fonts and the theme, so it runs without the internet. Everything else in the header you change: title, subtitle and authors.

## one slide per ##, with a statement as title (frame 19–21)

Two lines of the example presentation. A heading with one hash sign makes a section slide: here the word Results, large and blue, as a signpost between the parts. A heading with two hash signs starts a new slide, and everything below it up to the next heading is on that slide. The title is the most important line: it is a statement, a full sentence with the result, not a topic like "Results by brand". That is the assertion-evidence form, which Garner and Alley studied with students: with a sentence as title and the evidence below, the audience understood more. The titles come straight from your pyramid.

## five pieces of markup for slides (frame 22)

Five pieces of markup cover almost everything a scientific presentation needs. Three dots with spaces make a pause. A div with the class incremental shows a list point by point. Columns are a div with four colons and the class columns, and inside it one div per column, with a width if you like. Notes go in a div with the class notes; they never appear on the slide, only in the speaker view. And smaller after a title sets a full slide in smaller type. Each of the five is used once in the example presentation, so you can look up how it is written.

## a figure on a slide comes from an r chunk, a number from inline r (frame 23–24)

This is one argument slide, and it shows the normal way to get a figure onto a slide. The number in the title is inline R: share_two is computed once in the setup chunk of the presentation, from the same data and with the same filter as in the report. Below the title is an R chunk, the same ggplot code as in the report, shortened here; in the example it also colors the bars. fig-width and fig-height set the size for the slide. Rendered, the title says 66 and the histogram fills the slide. If the analysis changes, both follow at the next rendering. Because the code is the same as in the report, you copy the chunk from paper.qmd and adjust the size and labels for the slide.

## embed takes a figure from the report as it is (frame 25–26)

The alternative: embed takes a figure from the report without any code on the slide. You write the name of the report, a hash sign and the label of the chunk, here fig-brand. Every figure in your report has such a label, because the report needs it for the cross-reference. On the slide the figure appears with its caption, but at the size of the report: on a page that is right, on a projector the labels are small. embed is handy for a figure that is readable anyway or for a quick first version. If embed cannot find a label, rendering stops with an error; then look up the label in the report.

## a figure for the back row is drawn in the chunk (frame 27–28)

The same histogram twice. On the left it comes from the report with embed: the size and the font of the report, readable on a page, too small for the back row. On the right it is drawn in a chunk on the slide. Three lines make the difference: theme_set with theme_minimal and base_size 20 in the setup chunk enlarges all text in every figure of the presentation, and fig-width and fig-height in the chunk set the size for the slide. Fewer elements help too, and the statement belongs in the title, not in the legend. Neither is a copy: both are computed from the data at every rendering, so neither can go stale.

## Part: presenting and handing in (frame 29)

How you present the slides, and what you hand in.

## four keys in the browser (frame 30)

You render the presentation in Positron with Preview, or open presentation.html in a browser. Four keys matter. S opens the speaker view in a second window: your notes, the next slide and a clock; on a projector you drag the audience window to the projector. F switches to full screen. E switches to the print view, from which the browser's print dialog saves a PDF, one page per slide. O shows all slides as an overview, handy to jump back to a slide during questions. Because embed-resources is on, the HTML file contains everything; you can send it by email or bring it on a USB stick, and it runs without the internet.

## before you hand it in (frame 31)

Six checks before you hand in the presentation. Read only the titles: does the story stand? Search the file for numbers that are typed instead of computed. Look at every figure at full screen from a few meters away. Every slide has a note, so you know what to say and someone else in the group could step in. Rendering runs without warnings, in particular without a missing label. And you hand in the one HTML file, plus a PDF from the print view for anyone who wants to print it. Click the points off in the group as you go.

## the quarto documentation explains every option (frame 32)

Everything in this deck is a small part of what Quarto can do with slides. The official documentation has a page for each topic. The page on revealjs explains slides, columns, incremental lists and notes. Presenting covers the speaker view, the overview and printing to PDF. Advanced explains fragments, transitions and backgrounds, themes how a theme like the one of the university is built. Notebook embed covers embed in detail, and the reference lists every option you can set in the header. When something does not look the way you want, look there first, or ask the course assistant to look it up for you.
## Sources

- Garner, J. K., & Alley, M. (2013). How the design of presentation slides affects audience comprehension: A case for the assertion–evidence approach. *International Journal of Engineering Education, 29*(6), 1564–1579.
- Quarto documentation, Revealjs: https://quarto.org/docs/presentations/revealjs/, with the pages Presenting Slides, Advanced Reveal and Reveal Themes below it
- Quarto documentation, Revealjs Options: https://quarto.org/docs/reference/formats/presentations/revealjs.html
- Quarto documentation, Embedding from Other Documents: https://quarto.org/docs/authoring/notebook-embed.html
- Data: survey on milk and chocolate (Enneking 2025), compact extract `milk_survey_compact.csv`.
