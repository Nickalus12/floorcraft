# Veterinary clinic front desk

[Back to the gallery](../README.md)

## The request

> Build the front-desk page for a small veterinary clinic. Staff keep it open all day to see today's appointments, check patients in, and spot no-shows and pets with an overdue vaccination. The clinic has three vets and about forty appointments a day.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A clinic front-desk page with a dark green header, six equal count tiles, pill filters, and appointments stacked as rounded cards with a colored left edge and small pale status tags."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same front desk as one table: a heading with the date and count, filter tabs with counts, columns for time, patient, vet, reason, vaccine and status, a row tinted for a late patient, a line marking the current time, and one filled button for adding a walk-in."></td>
  </tr>
</table>

## Phone, 375 by 812

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-mobile.webp" width="100%" alt="The before page at phone width."></td>
    <td width="50%"><img src="after-mobile.webp" width="100%" alt="The after page at phone width, each appointment stacked as a short entry."></td>
  </tr>
</table>

## What the checks found

| Page | Source | Rendered |
| --- | --- | --- |
| [before.html](before.html), 141 lines | 0 floor, 10 reflex | 30 floor, 0 reflex, 1 finish |
| [after.html](after.html), 629 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 7 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-RADIUS-01` | 2 | source | reflex | Very large radius on controls or surfaces. Pick one radius per role. |
| `FC-CHROME-06` | 1 | source | reflex | Colored stripe down one edge of a rounded card or callout. Say the state in words, or use a full hairline. |
| `FC-RENDER-01` | 30 | rendered |  |  |
| `FC-DATA-03` | 1 | rendered | finish | The same figure shows more than once in one view. Print it once, next to its comparison. |

## The direction Floorcraft had the agent write first

Scrub green on cool exam-room paper with one teal accent and a system sans with tabular figures. The agent rejected a manila chart-folder palette with a serif, and a dark kennel-board palette with orange. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: clean on the first run.
- Rendered audit: 6 reflex findings on the first run, all clipped or overlapping text. A first fix made the phone layout worse before it got better. Clean after two repair rounds.
- Judge: 26 pass, 2 fail, 6 unsure. The agent failed itself on `FC-ACT-03` (the walk-in dialog closes without asking when text has been typed) and on `FC-JUDGE-03` (five font sizes). Both were left open because the two repair rounds were used.
- The clock is fixed at a sample time so the late and no-show flags do not change between loads.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/vet-clinic-schedule/before.html docs/gallery/vet-clinic-schedule/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/vet-clinic-schedule/before.html docs/gallery/vet-clinic-schedule/after.html
```
