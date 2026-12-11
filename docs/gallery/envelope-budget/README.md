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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="The amount left to spend in large figures above eight drawn envelopes, each filled to what is left with a tick at an even pace, beside a panel for logging a purchase and moving money."></td>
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

The before page is stat cards and progress bars. The after page draws envelopes as envelopes, each filled to what is left, with a dark tick where an even pace for the day of the month would be, so an envelope running fast shows without reading a number. The amount left to spend is the largest thing on the page and logging a purchase is one panel away. Bricolage Grotesque and Hanken Grotesk both load. Graphic elements went from 0 to 8 and outlined boxes from 12 to 0.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 5 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 3, `FC-TYPE-03` 1, `FC-CHROME-02` 1 | none |
| Rendered findings, three widths | 3 floor, 1 reflex, 2 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 3, `FC-DATA-03` 2, `FC-RENDER-04` 1 | none |
| Largest text to body text, desktop | 1.9 | 2.86 |
| Graphic elements, desktop | 0 | 8 |
| Outlined boxes, desktop | 12 | 0 |
| Shadowed boxes, desktop | 0 | 0 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: one person at a kitchen table or in a checkout line, glancing at what is left before they spend.
Job: see what is left in each envelope for the month, move money between envelopes, and log a purchase in a few taps.
Dials: variance 5 / motion 3 / density 6. Defaults for a product screen; nothing in the brief moves them.
Palette: committed. The envelope field owns the color; the rest is quiet. Ledger paper green-tinted neutrals: paper oklch(0.972 0.012 150) for the page, raised oklch(0.992 0.006 150) for the panel and envelopes, sunken oklch(0.935 0.025 150) for the field the envelopes sit on (green columnar ledger pad). Ink oklch(0.24 0.03 165), muted oklch(0.45 0.03 165), quiet oklch(0.52 0.025 165), line is ink at 14 percent. Primary pine oklch(0.40 0.09 165), taken from the green of the ledger pad and the bank pen that fills it in, used for the one filled action and for the "on pace" fill. Status family with its own job: rust oklch(0.48 0.16 30) for over, dark amber oklch(0.46 0.10 70) for running fast.
Type: two families, clearly different. Bricolage Grotesque (variable, opsz and wght) for the month, the total and each envelope amount: a warm display grotesque with ink-trap character at size. Hanken Grotesk (variable wght) for everything that is read or typed: a plain, even text sans with good tabular figures. Both self-hosted woff2 beside the page with @font-face, font-display swap, licenses in their folders.
Layout: Header with the month and the one total. Below, a green ledger field of envelopes (the thing that scrolls) beside a sticky panel holding log a purchase, move money and recent activity. Log a purchase is the only filled button. On a phone the envelopes come first, the panel becomes a bottom sheet opened from a bar with the same two actions. Quiet: activity list, labels, key line.
Decision: the envelope is the unit, not a category row. Each one is a drawn envelope you tap to log into it. Cut: charts of history, category icons, a donut of the whole month, month navigation, a hero.
Signature: eight open envelopes drawn in SVG in the ledger field, each filled from the bottom to the share of its allotment still left, with a dark tick across it at where an even pace for day 11 of 31 would leave it. Bills (rent, utilities) have no tick and say Paid or the due date. Over-budget fills the whole envelope rust. The tile text carries the same figure as text.
Source: existing system (none supplied); built by hand in plain HTML, CSS and JavaScript, no component library.
Rejected: (1) Kraft paper brown, cream and stamp red with a serif: it is the envelope cliche and the palette the brief warns about, and it would have put color in a header strip. (2) Near-black dark theme with a mint accent and a ring chart per category: reads as every fintech app, and a ring says percent where the job needs money left.
```

## Left open

- The judge left four rubrics unsure and marked none as not met.
- There is no loading layout and no empty state for a filter.
- The phone sheet closes on Escape or a tap outside without asking, and it was not screenshotted open.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
