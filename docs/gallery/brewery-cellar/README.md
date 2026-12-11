# Brewery cellar

[Back to the gallery](../README.md)

## The request

> Build the cellar page for a small craft brewery. The brewer needs to see every fermentation tank, which batch is in it, how far along it is, and which tanks need attention today: a gravity reading that is due, a temperature out of range, or a batch ready to package. There are twelve tanks.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A dark board of twelve identical outlined cards, one per tank, each with a few lines of text."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A steel blue header that says five of twelve tanks need attention today, a short do-first list, and twelve tanks drawn with their fill level and beer color."></td>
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

The before page is twelve identical bordered cards on a dark background. The after page leads with the answer, 5 of 12 tanks need attention today, then a do-first list, then the twelve tanks drawn as tanks, filled to their level in the color of the beer with a temperature strip beside each. Archivo loads and renders. Graphic elements went from 0 to 12.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 1 floor, 3 reflex | 0 floor, 3 reflex |
| Source rules | `FC-TYPE-01` 2, `FC-COLOR-03` 1, `FC-TYPE-02` 1 | `FC-CHROME-06` 3 |
| Rendered findings, three widths | 18 floor, 1 reflex, 4 finish | 0 floor, 0 reflex, 1 finish |
| Rendered rules | `FC-RENDER-01` 18, `FC-DATA-03` 4, `FC-RENDER-11` 1 | `FC-DATA-03` 1 |
| Largest text to body text, desktop | 2.01 | 2.62 |
| Graphic elements, desktop | 0 | 12 |
| Outlined boxes, desktop | 12 | 0 |
| Shadowed boxes, desktop | 6 | 15 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: the head brewer walking into a small craft brewery's cellar at the start of the day, with a phone in hand at the tanks and a desktop in the office (proposal, the brief names no one)
Job: see which of the twelve fermentation tanks need attention today (gravity reading due, temperature out of range, batch ready to package) and log a reading
Dials: variance 5 / motion 2 / density 7. Density moves up from the product default because twelve tanks must fit one screen; motion stays at feedback only.
Palette: committed. A header band owns the top of the page in cold-room steel (oklch 0.27 0.05 240, from tank stainless in shade); page paper is steel-tinted grey (oklch 0.955 0.01 225) with raised (0.985) and sunken (0.92) steps; ink is deep blue-grey (oklch 0.22 0.03 235) in three strengths; the one accent is cold-liquor blue (oklch 0.42 0.09 235), from the glycol that runs the jackets, and its only job is the primary action. Three status families with their own job, each always paired with a word and a shape: amber for a reading due, red for temperature out of range, green for ready to package. Liquid colors in the tank drawings come from the beers themselves (pale gold to near black).
Type: one family, Archivo, a variable woff2 with width and weight axes (latin), self-hosted beside the page with its OFL license and loaded by @font-face with font-display swap. The width axis gives a condensed, stenciled weight for tank numbers and headings, like the paint on a tank skirt, against a normal-width 400 body. Fallback system-ui.
Layout: the document scrolls under a steel band that holds the headline count and the one primary action, Log a reading. Below, a left column "Do first" lists each tank needing attention with its reason, ordered temperature, ready, reading due; the wide column is the cellar, twelve tanks in a grid, with a filter for all, needs attention, ready, empty. On a phone the list comes first and the tanks stack as rows. Quiet: filters, meta lines, the sample note.
Decision: the tank is drawn, not tabulated. Each tank shows its beer's color in the vessel, a krausen cap when fermentation is active, and a thermometer strip with the allowed band, so out of range is seen before it is read. Cut: a metrics row of totals, a glycol chiller panel, a calendar, charts on every card.
Signature: the cylindroconical tank drawing with its band thermometer, repeated twelve times as inline SVG, one per tank card, plus a gravity trend with the target line in the tank detail; all carry a text equivalent beside them.
Source: existing system none; hand-built semantic HTML and CSS with a native dialog, no component library.
Rejected: (1) Hop-green and kraft paper with a slab serif, rejected as the default craft beer label and it would make the page a menu, not a work screen. (2) Dark control-room theme with amber readouts, rejected because it is the generic dashboard look and reads poorly in a bright cellar on a phone.
```

## Left open

- Three source findings, all `FC-CHROME-06`: the tank cards carry a colored stripe down one side. The detector did not catch this form when the page was built. It does now, and the page is left as built.
- One rendered finding remains, `FC-DATA-03` at the finish tier.
- The judge marked `FC-NAV-02` and `FC-STATE-06` as not met.
- The tank detail dialog was not opened by the audit.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
