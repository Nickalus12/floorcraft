# Envelope budget

[Back to the gallery](../README.md)

## The request

> Build the month view for a personal envelope budgeting app. The person sees what is left in each envelope, moves money from one envelope to another, and logs a purchase quickly.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="Three statistics cards above a grid of envelope cards with progress bars and a floating add purchase button."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A deep green band with the month's total and a pace meter, envelopes drawn with a flap and filled to the cash that is left, and a log purchase panel beside them."></td>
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

The before page is stat cards and progress bars. The after page draws envelopes as envelopes, each with a flap and filled to the cash left in it, under a band that says where the month stands against the pace of the calendar. Schibsted Grotesk for text and Spline Sans Mono for figures both load. Outlined boxes went from 12 to 0 and shadowed boxes from 0 to 9.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 5 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 3, `FC-TYPE-03` 1, `FC-CHROME-02` 1 | none |
| Rendered findings, three widths | 3 floor, 1 reflex, 2 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 3, `FC-DATA-03` 2, `FC-RENDER-04` 1 | none |
| Largest text to body text, desktop | 1.92 | 2.86 |
| Graphic elements, desktop | 0 | 0 |
| Outlined boxes, desktop | 12 | 0 |
| Shadowed boxes, desktop | 0 | 9 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: One person running a cash-envelope style budget on their phone or laptop, checking mid-month and again at the till.
Job: See what is left in each envelope, move money between envelopes, and log a purchase in two taps and a number.
Dials: variance 5 / motion 3 / density 6. Motion stays at the default for a product: press feedback and the envelope fill changing when the person changes it; nothing moves on load.
Palette: Committed. The month band owns a deep ledger green, everything else is restrained green-tinted paper. Paper (oklch 0.955 0.018 140), raised (0.985 0.01 140) and sunken (0.925 0.025 140) come from green accounting ledger stock. Ink in three strengths (0.24, 0.40, 0.48 at hue 160) is the tint of the ledger rule lines. Band green (0.33 0.07 160) is the green cloth spine of a ledger. Primary is pen blue (0.42 0.15 255), blue-black fountain pen ink on ledger paper, used only for Log purchase. Fill tones show what is inside an envelope: leaf green when comfortable, amber when running low, a stamp red tint when over, always paired with words.
Type: Two families, both self-hosted woff2 variable files beside the page with their OFL license files. Schibsted Grotesk for words, a news-desk grotesk with firm numerals-adjacent weight contrast (400 and 700). Spline Sans Mono for every amount, so cents line up in columns like a ledger. Both load through @font-face with font-display swap.
Layout: Month band on top with the left-to-spend figure and a pace meter. Below, on wide screens, the envelopes fill the left and a rail on the right holds Log purchase (the primary action) above recent activity. On a phone the log form comes first, then the envelopes, then activity. Moving money is a quiet button on each envelope and on the band.
Decision: The envelope is the unit of the whole page, and logging a purchase never leaves the page: no modal, amount field first, focus returns to it after each entry. Cut: charts of categories, month-over-month history, goals, account balances, any card of four equal totals.
Signature: Each envelope is drawn as an envelope: a V flap in line, a body, and the remaining cash as a fill that rises inside it, drawn in inline SVG and CSS, sitting in the envelope grid. When the fill drops after a purchase the person sees it fall.
Source: shadcn fallback not used; built by hand in one file with its own tokens (no external component source searched, no vendored code).
Rejected: Kraft-brown paper with stamp red and a serif (cash envelope literal, but it is the cream-and-terracotta look and says nothing about this person's month). Bank-teal and white with a rounded sans (reads as every banking app, and teal is taken by other pages in this set).
```

## Left open

- The judge marked `FC-NAV-02` and `FC-ACT-03` as not met and scored `FC-JUDGE-03` at 1 of 3.
- Logging a purchase and moving money between envelopes were not clicked through.
- The graphic count reads 0 because the metric misses the small drawn envelopes.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
