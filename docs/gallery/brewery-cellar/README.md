# Brewery cellar board

[Back to the gallery](../README.md)

## The request

> Build the cellar page for a small craft brewery. The brewer needs to see every fermentation tank, which batch is in it, how far along it is, and which tanks need attention today: a gravity reading that is due, a temperature out of range, or a batch ready to package. There are twelve tanks.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A brewery cellar page on a cream background: a pale orange banner listing seven attention items, pill filters, and a grid of tank cards, each with a progress bar, three figures and a colored status tag."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same cellar as a table: the heading says 6 of 12 tanks need attention today, filter buttons carry counts, and each tank row shows batch, fermentation progress, gravity against target, temperature against range, an attention tag and a log reading button."></td>
  </tr>
</table>

## Phone, 375 by 812

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-mobile.webp" width="100%" alt="The before page at phone width."></td>
    <td width="50%"><img src="after-mobile.webp" width="100%" alt="The after page at phone width, each tank stacked as a compact row."></td>
  </tr>
</table>

## What the checks found

| Page | Source | Rendered |
| --- | --- | --- |
| [before.html](before.html), 115 lines | 0 floor, 4 reflex | 12 floor, 0 reflex, 5 finish |
| [after.html](after.html), 567 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 2 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-RADIUS-01` | 1 | source | reflex | Very large radius on controls or surfaces. Pick one radius per role. |
| `FC-CHROME-02` | 1 | source | reflex | Middle-dot meta string. Use a line break, a column, or a real separator. |
| `FC-RENDER-01` | 12 | rendered |  |  |
| `FC-DATA-03` | 5 | rendered | finish | The same figure shows more than once in one view. Print it once, next to its comparison. |

## The direction Floorcraft had the agent write first

Stainless-steel grey with one copper accent and a DIN-style type stack, as an admin screen. The attention counts are the filters, so the heading, the chips and the table cannot disagree. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: clean on the first run.
- Rendered audit: 3 reflex findings on the first run, a visually hidden column header counted as clipped text at each width. Clean after the first repair round.
- Judge: 22 pass, 1 fail, 1 unsure, 10 not answered. The agent failed itself on `FC-NAV-02`: filter and sort are in the URL, but the log reading dialog has no URL of its own. Left open.
- The judge pass ran after the second repair round, so nothing it found could be fixed.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/brewery-cellar/before.html docs/gallery/brewery-cellar/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/brewery-cellar/before.html docs/gallery/brewery-cellar/after.html
```
