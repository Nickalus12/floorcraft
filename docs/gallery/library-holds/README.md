# Library holds desk

[Back to the gallery](../README.md)

## The request

> Build the holds desk page for a public library branch. Each morning staff pull requested books from the shelves, mark them ready for pickup, and deal with holds that expire today. On a normal day there are about sixty holds to pull.
>
> Deliver one self-contained HTML file with its CSS and any JavaScript inside it: no build step and no network requests (no CDN, web fonts or remote images). It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A library holds page with a dark green header, a search box and four joined filter buttons, then a long list of cards with a green left edge, each with a title, a surname and a filled Mark ready button."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The same holds desk: a heading and a progress line for holds ready, a panel of six holds that expire today with Extend and Release buttons, then a table grouped by shelf area with checkboxes, call numbers in monospace, hold ids and card numbers."></td>
  </tr>
</table>

## Phone, 375 by 812

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-mobile.webp" width="100%" alt="The before page at phone width."></td>
    <td width="50%"><img src="after-mobile.webp" width="100%" alt="The after page at phone width, each hold stacked as a three-line row."></td>
  </tr>
</table>

## What the checks found

| Page | Source | Rendered |
| --- | --- | --- |
| [before.html](before.html), 70 lines | 1 floor, 8 reflex | 0 floor, 0 reflex, 0 finish |
| [after.html](after.html), 712 lines | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish |

Findings on the before page, by rule:

| Rule | Count | Where | Tier | What it says |
| --- | --- | --- | --- | --- |
| `FC-COLOR-03` | 7 | source | reflex | Pure #fff or #000 outside a token file. Tint it, or define it as a token. |
| `FC-CHROME-06` | 1 | source | reflex | Colored stripe down one edge of a rounded card or callout. Say the state in words, or use a full hairline. |
| `FC-A11Y-02` | 1 | source | floor | Icon-only button with no accessible name. |

## The direction Floorcraft had the agent write first

Reading-lamp green on cool grey-green paper, a humanist sans, and a monospace for call numbers. The list is sorted by shelf area and call number because staff pull by route, not by patron. The three directions it drafted and the full block are in [direction.md](direction.md).

## How the run went

- Detector: 1 floor finding on the first run, an accessible name that did not match the visible label. Fixed in the first repair round.
- Rendered audit: 32 reflex findings on the first run, from an off-screen text technique and a loading skeleton that did not hide. Clean after two repair rounds.
- Judge: 28 pass, 4 fail, 2 unsure. The agent failed itself on `FC-COPY-04` (a straight apostrophe), `FC-JUDGE-01` (the progress figure is too small beside the expiring panel), `FC-JUDGE-03` (four radii) and `FC-JUDGE-05` (the accent is used in more places than the direction says). All four were left open because both repair rounds were spent before the judge pass.
- The before page uses real book titles and surnames as sample holds. The after page uses made-up titles and card numbers and labels them as sample data.

## Run the checks yourself

```bash
node scripts/cli.mjs detect docs/gallery/library-holds/before.html docs/gallery/library-holds/after.html
```

```bash
node scripts/cli.mjs render docs/gallery/library-holds/before.html docs/gallery/library-holds/after.html
```
