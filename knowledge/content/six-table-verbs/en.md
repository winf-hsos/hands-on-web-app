---
type: video
code: 3356
title: "Six verbs that reshape a table: from select to summarize"
summary: >-
  An animated table of drinks answers one question, where milk is cheapest, in
  six steps: `select()`, `filter()`, `mutate()`, `arrange()`, `group_by()` and
  `summarize()`. Each verb is a motion of the same rows and columns, and
  together they form one pipeline.
file: media/six-table-verbs.mp4
level: 1
duration: 2
topics: [transforming-data]
modules: [ea]
areas: [ds]
status: published
updated: 2026-12-22
---

The video starts with a table of ten drinks from three shops, with the columns
`id`, `shop`, `type`, `pack`, `liters` and `price`, and asks where milk is
cheapest. The data are made up for the video.

1. `select(shop, type, liters, price)` keeps four columns, while `id` and
   `pack` fold away and the others close the gaps.
2. `filter(type == "milk")` checks every row. The six milk rows stay, and the
   other four slide out.
3. The smallest price, 0.55 euros, looks like the best deal, but the pack holds
   only a quarter of a liter. `mutate(per_liter = price / liters)` therefore
   divides price by liters and adds a new column, from which bars grow.
4. `arrange(per_liter)` sorts the rows, and the apparent bargain sinks from the
   top to the very bottom, at 2.20 euros per liter.
5. `group_by(shop)` moves nothing. The rows only take on the color of their
   shop, because R now remembers which of them belong together.
6. `summarize(mean_price = mean(per_liter))` folds every group into a single
   row with its average: 1.00 euro at the farm shop, 1.20 at the market and
   2.00 at the station. The farm shop is the cheapest.

Every step takes a table and returns a table, so the video lines up all seven
tables as a chain and shows the pipeline below them:

```r static
drinks |>
  select(shop, type, liters, price) |>
  filter(type == "milk") |>
  mutate(per_liter = price / liters) |>
  arrange(per_liter) |>
  group_by(shop) |>
  summarize(mean_price = mean(per_liter))
```

At the end the video strikes out `group_by(shop)` and asks how many rows
`summarize()` returns now. The answer is just one, with the average of all six
rows, 1.40 euros per liter.

The lesson [[data-transformation-basics]] introduces the six operations and
their names in other tools.
