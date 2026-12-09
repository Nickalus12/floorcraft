# Envelope budget, month view

[Back to the gallery](../README.md)

## The request

> Build the month view for a personal envelope budgeting app. The person sees what is left in each envelope, moves money from one envelope to another, and logs a purchase quickly.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A budget month page with three equal total tiles, a filled Log purchase button beside an outlined Move money button, and six envelope cards each with a colored progress bar and an amount left."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same month view: one large figure for money left with the daily amount it allows, a line saying which envelope is over with a link to cover it, a ruled list of envelopes with a bar, an amount and a Move button each, and an open purchase form with one filled button."></td>
  </tr>
</table>

## Phone, 375 by 812

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-mobile.webp" width="100%" alt="The before page at phone width."></td>
    <td width="50%"><img src="after-mobile.webp" width="100%" alt="The after page at phone width."></td>
  </tr>
</table>

## What the checks found

| Page | Source | Rendered |
| --- | --- | --- |
| [before.html](before.html), 128 lines | 0 floor, 4 reflex | 0 floor, 0 reflex, 0 finish |
| [after.html](after.html), 580 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 2 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 4 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |

Findings still on the after page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-DATA-03` | 2 | rendered | finish | The same figure shows more than once in one view. Print it once, next to its comparison. |

## The direction Floorcraft had the agent write first

Ledger-green paper, a bottle-green accent, and rust red for overspent only, in one humanist sans with three sizes. The purchase form is always open because logging is the thing done most. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: clean on the first run.
- Rendered audit: 9 reflex and 3 finish findings on the first run. The last run has 2 finish findings, both `FC-DATA-03`: the same amount appears twice in the sample data. The agent left them, and they are in the table above.
- Judge: the first pass failed 6 rubrics, including no prompt before discarding a half-filled move, hard-coded dates and eight font sizes. All 6 were fixed. The final pass has 31 pass and 3 unsure.
- The before page was nearly clean on both checks: 4 reflex findings in source and none rendered.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/envelope-budget/before.html docs/gallery/envelope-budget/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/envelope-budget/before.html docs/gallery/envelope-budget/after.html
```
