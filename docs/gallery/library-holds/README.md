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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A navy band that says 55 of 60 holds are left to pull, six stack sections drawn as rows of book spines in walking order, and a rail of holds that expire today."></td>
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

The before page is a checklist behind tabs. The after page is organised around the walk a page actually makes: six stack sections drawn as book spines in shelf order, with the count left in each, a rail for holds that expire today, and the table below. Atkinson Hyperlegible Next loads and renders. The before page leads its stack with Palatino Linotype, which the audit machine does not have (`FC-RENDER-11`).

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 7 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 5, `FC-CHROME-02` 1, `FC-TYPE-05` 1 | none |
| Rendered findings, three widths | 0 floor, 1 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-11` 1 | none |
| Largest text to body text, desktop | 1.99 | 2.14 |
| Graphic elements, desktop | 0 | 6 |
| Outlined boxes, desktop | 0 | 0 |
| Shadowed boxes, desktop | 0 | 3 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: admin
Who: The circulation clerk opening the branch at 8:30, pulling requested books from the stacks onto a cart with a phone or tablet in the other hand.
Job: Work through about sixty holds in shelf order, mark each one ready for pickup or flag it as not on the shelf, and release the holds whose pickup window ends today.
Dials: variance 4 / motion 2 / density 7. Density is one under the admin default because the page is read while walking and reaching, so rows are 48px and targets are large; motion is press feedback only.
Palette: Committed header band, restrained below. Bookcloth navy (oklch 0.28 0.06 257) owns the header band, from the cloth on library bindings. Page, raised and sunken surfaces are greys tinted toward the same hue. Stamp blue (oklch 0.45 0.13 258) is the primary action and the active filter, from date-due ink. Hold-slip amber (oklch 0.45 0.1 60 text, 0.8 0.15 75 mark), from the bright slip tucked into a book that must leave the shelf today, is used only for holds that expire today. Spine-label red (oklch 0.46 0.16 25) is used only for not on shelf and for the confirm button that releases a hold. Ready green (oklch 0.42 0.1 155) is used only for ready.
Type: One family, Atkinson Hyperlegible Next variable, chosen because it was drawn to keep 1, l, I and 0, O apart in hold numbers and call numbers for low-vision readers, which a public library serves. Self-hosted woff2 with its OFL license in fonts/atkinson-hyperlegible-next, loaded by @font-face with font-display swap. Weights 400 to 750 from one file.
Layout: The page scrolls as one document with a sticky selection bar. A shelf strip sits on top of the table in the main column, the holds table below it in shelf order; a rail on the right holds the list of holds that expire today. The one filled button, Mark ready, sits in the selection bar. Row actions are outlined and the release action is quiet until a dialog names the book.
Decision: The table is in the order a person walks the stacks, not the order holds were placed, and sorting by placed date is the exception. Cut: a sidebar, metric cards, patron photos, a month calendar, a hero.
Signature: The shelf walk, a row of six stack sections in walking order from the entrance, each drawn as book spines, one spine per hold, solid while it still has to be pulled and hollow once it is ready, in the first screen above the table. Each section is a filter.
Source: shadcn fallback patterns by hand; no 21st component used, no library.
Rejected: Oxblood leather and rose-tinted paper, which reads as a rare-books room and puts a warm red beside the red that must mean not on shelf. Sodium-lamp yellow and black stack-end signage, which is loud over sixty rows at 8:30 and collides with the amber that marks expiring holds.
```

## Left open

- The judge scored `FC-JUDGE-01` at 1 of 3.
- Filter state is kept in the URL hash rather than the query string.
- There is no loading state, because the data is inline.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
