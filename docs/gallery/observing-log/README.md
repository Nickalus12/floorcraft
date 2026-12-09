# Astronomy club observing log

[Back to the gallery](../README.md)

## The request

> Build the tonight's session screen for an amateur astronomy club's observing log. Members use it outdoors at the telescope in the dark. They queue targets for the night, log an observation with the seeing conditions, and check what is still above the horizon before dawn.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="An observing log page in red text on black: a single centered column with a card titled Up before dawn, two inputs for latitude and dawn time, and a list of nine sky objects with their altitude."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same screen in dim salmon on brown-black: a heading saying 5 targets queued and 1 logged, a queue table with when each target is up, its peak altitude and status, and beside it a form to log an observation with seeing and transparency as five large buttons each."></td>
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
| [before.html](before.html), 152 lines | 0 floor, 2 reflex | 30 floor, 0 reflex, 0 finish |
| [after.html](after.html), 731 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-TYPE-03` | 1 | source | reflex | Inter or another default face, and it is not on the allowlist. |
| `FC-COLOR-03` | 1 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-RENDER-01` | 30 | rendered |  |  |

## The direction Floorcraft had the agent write first

A red-only page: brown-black with dim salmon text and one coral accent on Save observation. State is carried by words and weight, never by hue, and a time scrubber shows what is above the horizon at any hour before dawn. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: clean on the first run.
- Rendered audit: 5 reflex findings on the first run, clipped hidden table headers. Clean after two repair rounds.
- Judge: 28 pass, 1 unsure, none failed. The five numeric craft rubrics were not answered.
- The before page fails text contrast at all three widths, 30 floor findings. That matters more on this screen than on most, because it is read in the dark.
- Altitudes and rise and set times on the after page are sample values, and the page says so.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/observing-log/before.html docs/gallery/observing-log/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/observing-log/before.html docs/gallery/observing-log/after.html
```
