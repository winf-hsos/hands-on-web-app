---
type: dataset
code: 8571
title: MNIST handwritten digits
summary: >-
  The 10,000 handwritten digits of the MNIST test set, each a grayscale image
  of 28 by 28 pixels with the digit it shows, for decades the standard test
  for programs that read handwriting.
authors: [Yann LeCun, Corinna Cortes, Christopher J. C. Burges]
year: 1998
license: CC BY-SA 3.0
file: mnist_test.csv.gz
level: 1
duration: 10
topics: [learning-from-data]
modules: [aai]
areas: [ai]
relations:
  see_also: [rules-vs-learning]
status: published
updated: 2026-12-08
---

Yann LeCun, Corinna Cortes and Christopher Burges put MNIST together in the
1990s from two collections of the US National Institute of Standards and
Technology (NIST): digits written by employees of the Census Bureau and
digits written by high-school students. They cut out every digit, scaled it
into a box of 20 by 20 pixels and centered it in an image of 28 by 28
pixels. The whole collection holds 70,000 digits, 60,000 for training and
10,000 for testing, and the people who wrote the test digits wrote none of
the training digits. A program that recognizes the test digits has
therefore never seen this handwriting before.

![Ten rows of twelve small black squares, each with a white handwritten digit; the first row shows twelve different zeros, the last twelve different nines. Some are slanted, some thick, some thin, some open and some closed.](media/digits.png "Twelve digits per row from the test set: every digit has many forms, and no template covers them all.")

The lesson [[rules-vs-learning]] uses MNIST to show why rules written by hand
fail at reading digits: the test set alone contains 1,010 threes, slanted,
thick, thin, open, closed and with flourishes. A program that learns from
examples reaches over 99 % correct answers on the same test set.

The file here holds the 10,000 test digits, packed with gzip from 18 MB to
2 MB; `read_csv()` in R and `pd.read_csv()` in Python read it as it is,
without unpacking it first. The 60,000 training digits would make a CSV
file of about 110 MB. For a first model of your own, the test
digits are enough: split them into a part to learn from and a part to check
with.

## The columns

Every row is one image. The first column says which digit it shows, and the
784 columns after it hold the 28 × 28 pixels, row by row from top left to
bottom right.

| Column | Content |
|---|---|
| `label` | the digit the image shows, 0 to 9 |
| `pixel1` … `pixel784` | brightness of a pixel, from 0 (background) to 255 (full ink) |

The pixel in row *r* and column *c*, both counted from 1 to 28, lies in
column `pixel` followed by 28 × (*r* − 1) + *c*. The top left pixel is
therefore `pixel1`, the last pixel of the first row `pixel28` and the first
pixel of the second row `pixel29`. Most of the values are 0, since the
digit covers only a small part of its image.

The ten digits are not equally frequent in the test set:

| Digit | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Images | 980 | 1,135 | 1,032 | 1,010 | 982 | 892 | 958 | 1,028 | 974 | 1,009 |

## Drawing one digit

To see a row as an image again, put its 784 values back into a grid of 28
rows. The lines below draw the first image of the file, a 7; `image()` draws
the grid from the bottom up, which is why the rows are turned around first.

```r static
library(readr)

mnist_test <- read_csv("mnist_test.csv.gz")

digit <- matrix(unlist(mnist_test[1, -1]), nrow = 28, byrow = TRUE)
image(t(digit[28:1, ]), col = gray.colors(256, start = 0, end = 1), axes = FALSE)
```

## Source

The digits come from the MNIST page of Yann LeCun, Corinna Cortes and
Christopher J. C. Burges, which publishes them under the license CC BY-SA
3.0; the file here converts their test set from the original binary format
into a CSV file without changing a value. The data set is also described
in LeCun, Bottou, Bengio and Haffner (1998), "Gradient-based
learning applied to document recognition", Proceedings of the IEEE 86 (11),
pp. 2278–2324.
