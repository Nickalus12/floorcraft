# Climbing gym pricing

[Back to the gallery](../README.md)

## The request

> Build the membership and pricing page for an indoor climbing gym. It sells a day pass, a ten-visit punch card, a monthly membership and a student rate. Visitors want to know what each one includes, what gear rental costs, and how cancelling works.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A navy hero for Granite Yard above four pricing cards in a row, one marked best value."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A large headline beside a ten-visit punch card with three holes punched and the price per visit printed on it, on a dark blue wall panel."></td>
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

The before page is the usual four pricing cards with one marked best value. The after page opens with a punch card, three of ten holes punched and $20 a visit printed on it, then lays out the four ways in and answers the question a visitor has, which option is cheapest for how often I climb, with a slider and a chart. Big Shoulders Display for headings and Hanken Grotesk for text both load. Largest text to body text went from 2.4 to 8.53 and outlined boxes from 13 to 1.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 14 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 10, `FC-TYPE-03` 1, `FC-CHROME-06` 1, `FC-TYPE-01` 1, `FC-RADIUS-01` 1 | none |
| Rendered findings, three widths | 6 floor, 9 reflex, 3 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-04` 8, `FC-RENDER-01` 6, `FC-TYPE-06` 3, `FC-RENDER-03` 1 | none |
| Largest text to body text, desktop | 2.4 | 8.53 |
| Graphic elements, desktop | 1 | 3 |
| Outlined boxes, desktop | 13 | 1 |
| Shadowed boxes, desktop | 0 | 1 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: marketing
Who: Someone deciding how to start climbing at an indoor gym, on a phone or at a desk, who wants to know which of four options costs least for how often they come.
Job: Let a visitor see what each of the four options includes, what rental gear costs, and how cancelling works, and pick one.
Dials: variance 6 / motion 3 / density 5. Motion is below the marketing default because this is a reading and comparing page; variance is a notch below 7 because prices must line up to be compared.
Palette: Committed. Chalk paper oklch(96.5% 0.008 240), raised chalk oklch(99% 0.004 240), sunken oklch(92% 0.012 240), all tinted toward the cool grey of gym floor mats. Ink is mat blue-black oklch(25% 0.04 258) with secondary and quiet steps of the same hue. Wall blue oklch(33% 0.08 258) owns the first-screen panel the punch card hangs on, drawn from painted wall panels. Route-tape orange oklch(70% 0.17 50) is the primary action and the tape strip of the signature punch card. Four plan tapes (grey, teal, wall blue, green) identify the plans in the chart and the plan headers, a data-series job.
Type: Two families. Big Shoulders Display, a condensed signage face, for headings and prices, as on route grade labels and wall numbers. Hanken Grotesk for reading text. Both are self-hosted variable woff2 files in ../fonts/ with @font-face and font-display swap.
Layout: First screen is the title and one primary action beside the punch card on the wall panel. Then the four plans in a row, a comparison table, a cost-by-visits chart with a slider, gear rental prices, and cancelling. Everything scrolls; the only filled button is the first-screen one.
Decision: Price is answered by how often you come, so the page shows cost against visits per month and says which option is cheapest at the number the visitor picks. Cut: testimonials, class listings, hours, photos and a hero slogan.
Signature: A ten-hole punch card, three holes already punched, hung on the wall-blue panel in the first screen, with the price per visit printed on it.
Source: existing system (none in the project); hand-built HTML, CSS and SVG.
Rejected: Dark near-black page with neon route tape accents, would put color in a band and read as the acid-on-black default. Warm chalk-and-clay earth tones with a serif, would be the cream and terracotta default and has nothing to do with a gym floor.
```

## Left open

- The judge marked `FC-JUDGE-01` and `FC-JUDGE-03` as not met: the orange strip on the card competes with the orange button, and there are nine font sizes. It left three rubrics unsure.
- The buy buttons only show a sample status line.
- The navigation is hidden below 600 pixels wide.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
