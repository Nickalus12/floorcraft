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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A navy first screen with a tall condensed headline, Four ways to climb, priced by the visit, beside a cost per visit chart drawn on a wall of bolt holes with a slider for visits per month."></td>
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

The before page is the usual four pricing cards with one marked best value. The after page answers the question a visitor has, which option is cheapest for how often I climb, with a cost per visit chart and a slider, drawn on a climbing wall bolt pattern. Big Shoulders Display for headings and Hanken Grotesk for text both load. Largest text to body text went from 2.4 to 7.17 and outlined boxes from 13 to 0.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 14 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 10, `FC-TYPE-03` 1, `FC-CHROME-06` 1, `FC-TYPE-01` 1, `FC-RADIUS-01` 1 | none |
| Rendered findings, three widths | 6 floor, 9 reflex, 3 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-04` 8, `FC-RENDER-01` 6, `FC-TYPE-06` 3, `FC-RENDER-03` 1 | none |
| Largest text to body text, desktop | 2.4 | 7.17 |
| Graphic elements, desktop | 1 | 2 |
| Outlined boxes, desktop | 13 | 0 |
| Shadowed boxes, desktop | 0 | 5 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: marketing
Who: someone who has climbed once or twice and is deciding how to pay, plus a regular working out whether monthly is worth it (proposal, the brief names no one)
Job: show what each of the four passes includes, what gear costs and how cancelling works, and let the visitor see which pass is cheapest for how often they climb
Dials: variance 6 / motion 2 / density 5. Motion is lowered from the marketing start of 5: this is a page people compare prices on, so the only movement is the marker and dots following the slider; nothing animates on load.
Palette: committed. The first screen is drenched in crash-pad navy (oklch 0.29 0.055 262, from the pad under the wall) with a lifted panel step (0.35) carrying a bolt-hole grid like a real climbing wall; page paper is chalk-blue grey (oklch 0.965 0.008 255) with raised (0.985) and sunken (0.925) steps; ink is deep navy-grey (0.24 0.035 262) in three strengths. The one accent is route-setting tape orange (oklch 0.72 0.17 52), used for the primary action and the Monthly series. Four tape colors have one job, naming the four passes in the chart, the ledger edge and the swatches: day pass chalk white, ten-visit card tape yellow, monthly tape orange, student tape sky.
Type: two families. Big Shoulders Display (variable woff2, latin, wght axis) for headings, prices and chart labels, because it is the condensed signage lettering of a gym wall and gives 3x or more contrast against the body. Hanken Grotesk (variable woff2, latin, wght axis) for body and figures, a plain readable grotesk with tabular numerals. Both self-hosted beside the page with their OFL licenses, loaded by @font-face with font-display swap. Fallbacks Arial Narrow then system-ui, and system-ui.
Layout: one page that scrolls. First screen: headline left, the wall chart with a visits slider and its cost table right. Then a ledger of the four passes as rows with a tape-colored edge, a sunken band for gear rental beside its table, and a cancelling section as four numbered steps beside a card for the other passes. Primary action: Compare what each pass includes, once in the first screen. Quiet: nav, plan buttons (tone-filled, not accent), footer.
Decision: the page prices by the visit, not by the sticker. The chart answers "which one is cheaper for me" before the visitor reads a row. Cut: a "most popular" badge, a testimonial strip, equal pricing cards, a photo hero and any sale countdown.
Signature: the wall chart in the first screen, a climbing wall drawn with a bolt-hole grid whose four routes are strips of route-setting tape, one per pass, with a dashed marker and a hold on each line that move with the visits slider. It has a title, a description, a stated basis and a live text table as its equivalent.
Source: hand-built semantic HTML and CSS, no component library.
Rejected: (1) Concrete grey and safety yellow with a heavy condensed face, rejected as the generic fitness-gym flyer and because it hides the four-tape color coding. (2) Pale rock-and-sky photo-style palette with a rounded sans, rejected because it needs photography the brief forbids and reads as outdoor travel, not an indoor gym.
```

## Left open

- The judge scored `FC-JUDGE-03` at 0: the page uses 21 font sizes, which is too many.
- The judge scored `FC-JUDGE-01` at 1 of 3.
- A small sample label sits above the headline and reads like the eyebrow chip the skill warns about.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
