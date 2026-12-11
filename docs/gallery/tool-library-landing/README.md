# Tool library landing page

[Back to the gallery](../README.md)

## The request

> Build the landing page for a neighborhood tool lending library run by volunteers. It should explain how borrowing works, what membership costs, when it is open, and get people to sign up.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A cream page with a headline, a statistics card and three numbered step cards."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A tall condensed headline beside a green pegboard panel with a cordless drill and its loan tag showing day 3 of 7."></td>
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

The before page is a headline, a stat card and numbered step cards. The after page draws the thing a tool library hands over: a drill on a pegboard with its loan tag, the dates and a seven-day strip filled to day 3. The headline makes the offer, the join button states the price and the opening status sits next to it. Big Shoulders Display and Atkinson Hyperlegible Next both load. Largest text to body text went from 3.84 to 7.11 and outlined boxes from 12 to 1.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 6 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 5, `FC-TYPE-03` 1 | none |
| Rendered findings, three widths | 6 floor, 2 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 6, `FC-RENDER-11` 2 | none |
| Largest text to body text, desktop | 3.84 | 7.11 |
| Graphic elements, desktop | 0 | 3 |
| Outlined boxes, desktop | 12 | 1 |
| Shadowed boxes, desktop | 1 | 3 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: marketing
Who: A neighbor who needs a drill for one Saturday and is deciding whether to join a volunteer-run lending shed, on a phone or a laptop.
Job: Show how borrowing works, what it costs and when the shed is open, then get them to join.
Dials: variance 7 / motion 3 / density 4. Motion is lowered from the marketing default of 5: the only movement is press feedback and form state, because a volunteer shed should feel plain and dependable.
Palette: Committed. Paper oklch(0.965 0.012 140) galvanized-shelf grey-green, raised oklch(0.99 0.006 140), sunken oklch(0.925 0.02 140), all tinted toward the shed paint. Ink oklch(0.24 0.035 165) with secondary and quiet tones from the same hue. Pine oklch(0.34 0.07 160), the green shed paint, owns the pegboard panel with the signature and the sign-up band. Hi-vis yellow oklch(0.88 0.18 98), the tape and vest color of a work site, is the primary action only, with ink text. Error red oklch(0.45 0.17 28) for field errors only.
Type: Two faces, clearly different, both self-hosted woff2 variable files with font-display swap: Big Shoulders Display for headings and numerals (the condensed stencil of shed signage and tool-rack labels) and Atkinson Hyperlegible Next for body, forms and the tag (built for legibility, friendly at 18px on a phone). Neither is a default face.
Layout: Header with wordmark and one quiet Join link. First screen is the headline and the join button beside a pine pegboard panel holding a cordless drill and its loan tag. Then four numbered steps in open space, the shelves as a count list, plan columns split by hairlines, the week of opening hours as bars on one time scale, a pine sign-up band with the only filled button, short questions, a footer. Quiet: shelves, questions, footer.
Decision: The page is organised around the loan tag, the paper tag that goes on the peg when a tool is out. The same tag shape returns as the seven-day loan strip. Cut: photos, a testimonial wall, a slider, a newsletter box, a hero video, any category icon grid.
Signature: The cordless drill hung on a pegboard with its loan tag in the first screen, drawn as flat inline SVG and CSS with sample data: tool name, borrowed and due dates, member card number and a seven-cell strip with three days filled.
Source: existing system (none provided); hand-built HTML and CSS, no component library.
Rejected: (1) Cream paper with a terracotta accent and a serif, a cozy community-center look: it reads as every neighborhood-nonprofit template and the accent has no tie to tools. (2) Near-black page with a safety-orange drenched hero and a stencil face everywhere: loud, tool-store retail feel, and a dark page fights the volunteer, borrowed-not-bought tone.
```

## Left open

- The judge marked `FC-JUDGE-03` as not met, with five radius values, and left two rubrics unsure.
- The phone first screen cuts the loan tag in half.
- The sign-up form sends nothing.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
