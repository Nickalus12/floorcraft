# Climbing gym pricing

[Back to the gallery](../README.md)

## The request

> Build the membership and pricing page for an indoor climbing gym. It sells a day pass, a ten-visit punch card, a monthly membership and a student rate. Visitors want to know what each one includes, what gear rental costs, and how cancelling works.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A climbing gym pricing page with a dark banner heading, then four equal plan cards with a price, a bullet list and a filled button each, one card outlined in orange with a small uppercase label, and a gear rental table below."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same pricing page on dark navy: a large heading, a sentence giving all four prices, and a bar comparison of what one visit costs on each plan when climbing eight times a month, with the monthly and student rows in yellow."></td>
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
| [before.html](before.html), 86 lines | 0 floor, 7 reflex | 6 floor, 2 reflex, 3 finish |
| [after.html](after.html), 345 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 5 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-TYPE-01` | 1 | source | reflex | Tracked small-caps label. Use the body face, a step smaller, sentence case. |
| `FC-NAV-01` | 1 | source | reflex | A navigation href or url of "#". Point it at a real route. |
| `FC-RENDER-01` | 6 | rendered |  |  |
| `FC-TYPE-06` | 3 | rendered | finish | Figures that line up use proportional digits. Set tabular-nums. |
| `FC-RENDER-04` | 2 | rendered |  |  |

## The direction Floorcraft had the agent write first

Dark navy with chalk-white text and route-tape yellow on the monthly plan only, a geometric display face over a serif body. The page is built around the break-even point against day passes. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: clean on the first run.
- Rendered audit: 7 reflex findings on the first run, text overlapping inside collapsed questions. The agent replaced the collapsed questions with plain questions and answers. Clean after the first repair round.
- Judge: 7 pass of the 14 rubrics that apply to a marketing page. The other 7 were not answered.
- The agent noted empty space in the monthly card on desktop and left it, with both repair rounds used.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/climbing-gym-pricing/before.html docs/gallery/climbing-gym-pricing/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/climbing-gym-pricing/before.html docs/gallery/climbing-gym-pricing/after.html
```
