# Aura Meter

A tiny single-page toy. Describe something you did, hit **Measure my aura**,
and get a whimsical tiered "aura" score (from **Depleted** to **Cosmic**) with
a snarky one-line verdict. It's the running internet joke about gaining or
losing "aura" for how effortlessly cool — or cringe — an action was, turned
into a self-contained little scorecard.

Scoring is fully deterministic and runs entirely in your browser. The same
description always produces the same reading — no backend, no accounts, no
network calls.

## How it works

`aura.js` scans your text for signal words. Effortless, composed, save-the-day
moments push the score up; faceplants, panic, and the classic "waved back at
someone who wasn't waving at me" push it down. Concise flexes get a small
bonus; long-winded over-explaining takes a small hit. A stable hash of the text
adds a little deterministic jitter so scores feel specific rather than round,
then everything is clamped to a friendly `-1000 … +1000` range and mapped to a
tier and verdict.

## How to run it

### The page

No build step and no dependencies. Just open the file:

```
# from the project directory
open index.html        # macOS
xdg-open index.html    # Linux
# or simply double-click index.html in a file browser
```

Then type a description and click **Measure my aura** (or **Surprise me** to
cycle through examples). Ctrl/Cmd+Enter in the text box also measures.

### The tests

Requires Node.js (any recent version). From the project directory:

```
node test.js
```

## What "working correctly" looks like

- `node test.js` prints a list of `ok - ...` lines and ends with
  **`All 8 tests passed.`**, exiting with status code 0.
- Opening `index.html` shows the Aura Meter card. Entering a description and
  clicking **Measure my aura** reveals a numeric score, a tier name (e.g.
  *Radiant*, *Depleted*), a one-line verdict, and the gauge needle moving to a
  position that matches the score.
- The reading is repeatable: entering the exact same text always produces the
  exact same score. For example, "Someone waved so I waved back. They weren't
  waving at me." reliably lands in negative territory.
