# Tool library landing page

[Back to the gallery](../README.md)

## The request

> Build the landing page for a neighborhood tool lending library run by volunteers. It should explain how borrowing works, what membership costs, when it is open, and get people to sign up.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A tool library landing page with a solid orange banner, a short heading, a dark Sign up button, and four numbered step cards on a cream background."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same landing page with a black top section: a large condensed heading, a paragraph on how membership works, a yellow Join the library button, and a paper loan tag showing an example tool, the day out, the day due and what is packed with it."></td>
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
| [before.html](before.html), 84 lines | 0 floor, 4 reflex | 9 floor, 0 reflex, 0 finish |
| [after.html](after.html), 450 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 4 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-RENDER-01` | 9 | rendered |  |  |

## The direction Floorcraft had the agent write first

Galvanized grey and forge black with one tape-measure yellow accent, a condensed grotesk over a text serif. The page never states a number it cannot back. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: clean on the first run.
- Rendered audit: 19 reflex findings on the first run, from invalid heading markup inside a list and overlapping text in collapsed questions. Clean after two repair rounds.
- Judge: the first pass failed `FC-JUDGE-03` (too many font sizes) and `FC-JUDGE-05` (the accent was also on a selected plan, a hover state and the skip link). Both were fixed. The final pass has 12 pass and 2 unsure.
- The sign-up form opens a mail draft to an example address and makes no claim that anything was sent.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/tool-library-landing/before.html docs/gallery/tool-library-landing/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/tool-library-landing/before.html docs/gallery/tool-library-landing/after.html
```
