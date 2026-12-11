# Library holds desk

[Back to the gallery](../README.md)

## The request

> Build the holds desk page for a public library branch. Each morning staff pull requested books from the shelves, mark them ready for pickup, and deal with holds that expire today. On a normal day there are about sixty holds to pull.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A cream page with a serif heading, three tabs and a checklist of holds in outlined rows."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A dark green panel with the count of holds ready and a shelf drawn as book spines in four sections, above a table of holds in shelf order."></td>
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

## What changed

The before page is a checklist behind tabs. The after page draws the holds shelf: one spine per hold in shelf order across four sections, pale when ready, outlined when still to pull, lifted with an amber cap when it expires today. The count that matters, 11 of 60 ready, sits beside it, and the table below is in the order of the walk. Atkinson Hyperlegible Next and Spline Sans Mono both load. The before page leads its stack with Palatino Linotype, which the audit machine does not have (`FC-RENDER-11`).

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 7 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 5, `FC-CHROME-02` 1, `FC-TYPE-05` 1 | none |
| Rendered findings, three widths | 0 floor, 1 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-11` 1 | none |
| Largest text to body text, desktop | 1.99 | 2.29 |
| Graphic elements, desktop | 0 | 4 |
| Outlined boxes, desktop | 0 | 0 |
| Shadowed boxes, desktop | 0 | 0 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: admin
Who: A circulation clerk at a public library branch, standing at the holds desk before opening with a cart and a printed habit of walking the shelves in call-number order.
Job: Pull about sixty requested books, mark each one ready for pickup, and deal first with the holds that expire today.
Dials: variance 4 / motion 2 / density 7. Density sits one below the admin default because the clerk reads the list on a phone held beside a cart, and rows need 44px targets there.
Palette: Committed to the shelf figure, restrained everywhere else. Paper oklch(.965 .008 165) is catalogue-room green-grey, raised is a lighter step, sunken is a darker step. Spruce oklch(.42 .085 168) comes from the lamp-green library reading room and owns the primary action and the shelf panel (deepened to oklch(.28 .05 168)). Rust oklch(.5 .15 40) is the expires-today flag, taken from the red date-due stamp. Amber oklch(.82 .15 75) is the lifted-spine cap inside the panel only.
Type: Two faces, both self-hosted woff2 with font-display swap. Atkinson Hyperlegible Next (variable wght) for everything, chosen because a public branch serves readers of every eyesight. Spline Sans Mono (variable wght) for call numbers and card tails only, because spine labels are fixed-width strings that should line up.
Layout: The page scrolls under a quiet heading. The first thing is the shelf panel (one figure and its comparison, then four zones of spines), then one list in shelf order with filter, search and sort above it, selection and the single filled action below the toolbar. On a phone the rows become stacked cards and the action bar sticks to the bottom.
Decision: The list is in shelf order, not request order, because the clerk walks the floor once; expiring holds are flagged inside that order instead of being pulled into a separate pile. Cut: a nav sidebar, metric cards, charts of yesterday, a patron search.
Signature: The holds shelf, drawn as SVG at the top of the page: one book spine per hold, in shelf order, in four zones. Pale spine is ready, outlined spine is still to pull, a spine lifted off the shelf with an amber cap expires today, a dashed gap is not on the shelf. It redraws as holds are marked.
Source: existing system (none in the project); built by hand from the admin rules.
Rejected: (1) Dark ledger: near-black page with amber figures, rejected because a clerk reading under shop lighting at 7am gets glare and it reads as a trading screen. (2) Catalogue card: cream paper, serif, red rule lines, rejected as the cream-and-serif default and because the card metaphor puts sixty rows in boxes.
```

## Left open

- The judge left three rubrics unsure and marked none as not met.
- Four radius values are in use, one above the skill's target.
- The filled Mark ready button is pale until a hold is ticked.
- Marking, undo, the row menu, the release dialog and the error and empty states were not tried.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
