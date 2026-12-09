# stagekit runtime

The browser runtime of stagekit (MIT, Nicolas Meseth), needed to show slide
decks of type `slides`. Copied from the stagekit repository at commit
f4d8a1a (v0.18.0, 2026-12-09). The build publishes this
folder as `/stagekit/`, so a deck at `/decks/<id>/index.html` finds it under
`../../stagekit/`, exactly as in the folders where decks are made.

To update: `python <stagekit>/tools/sync.py vendor/stagekit` copies the
runtime, then set the cache tag `?v=<version>-<hash>` in every deck under
`knowledge/content/` that loads `../../stagekit/` (sync.py leaves them alone,
since they reach this copy only through the build), and note the commit here.
