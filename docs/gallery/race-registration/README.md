# Trail race registration

[Back to the gallery](../README.md)

## The request

> Build the registration form for a community trail race. It collects the runner's details, the distance (5 km or 10 km), shirt size, an emergency contact and a signed waiver, and shows a payment summary. Show what happens when a field is wrong and what the runner sees after submitting.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A race registration form in one narrow column: a heading, then boxed groups for runner, distance, shirt and emergency contact, with required fields marked by asterisks."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same form in two columns: runner fields in a grid with helper text, distance options with climb and cutoff times, and a summary panel on the right above one filled Register and pay button. A strip at the top switches between blank, with mistakes and after submitting."></td>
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
| [before.html](before.html), 143 lines | 0 floor, 5 reflex | 0 floor, 0 reflex, 0 finish |
| [after.html](after.html), 602 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 3 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-COPY-09` | 1 | source | reflex | Exclamation, “successfully”, or an apology in interface copy. State what happened. |
| `FC-NAV-01` | 1 | source | reflex | A navigation href or url of "#". Point it at a real route. |

## The direction Floorcraft had the agent write first

Bib-white paper with trail-blaze blue for the one action and tape red for errors only, a condensed grotesk over a humanist sans. The payment summary is drawn as a race bib. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: 1 reflex finding on the first run, a link with `href="#"`. Fixed in the first repair round.
- Rendered audit: clean on the first run for the blank form. The agent also audited the mistakes and submitted states, which had 1 finish finding on an earlier pass and were not re-run at the end.
- Judge: 30 pass, 4 unsure, none failed.
- The strip that switches between page states is there for this gallery. A real registration page would not ship it.
- The before page was nearly clean on both checks: 5 reflex findings in source and none rendered.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/race-registration/before.html docs/gallery/race-registration/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/race-registration/before.html docs/gallery/race-registration/after.html
```
