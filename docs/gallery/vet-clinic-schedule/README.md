# Vet clinic schedule

[Back to the gallery](../README.md)

## The request

> Build the front-desk page for a small veterinary clinic. Staff keep it open all day to see today's appointments, check patients in, and spot no-shows and pets with an overdue vaccination. The clinic has three vets and about forty appointments a day.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A teal header with four count chips, two outlined notice lists and a plain appointments table."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A timeline of the day with one lane per vet, blocks filled by status and a line at the current time, above a table of appointments with the late ones first."></td>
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

The before page is a header, two bordered lists and a table. The after page puts the day on a timeline: one lane per vet from 8 am to 5 pm, each block sized to the appointment and filled by status, a bar under any patient with an overdue vaccination and a line at the current time. The table of 40 appointments sits below with late and waiting first. Atkinson Hyperlegible Next loads and renders. Rendered findings went from 30 to 0, all of them `FC-RENDER-01`.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 12 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 8, `FC-RADIUS-01` 2, `FC-TYPE-03` 1, `FC-CHROME-06` 1 | none |
| Rendered findings, three widths | 30 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 30 | none |
| Largest text to body text, desktop | 1.33 | 2 |
| Graphic elements, desktop | 0 | 0 |
| Outlined boxes, desktop | 1 | 0 |
| Shadowed boxes, desktop | 0 | 1 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: admin
Who: the front-desk coordinator at a three-vet small-animal clinic, with the page open all day beside the phone and the waiting room
Job: see where today stands (who is in, who is late, who never came, whose vaccine has lapsed) and check the next patient in
Dials: variance 4 / motion 2 / density 8. No reason to move them: about forty rows a day is a scanning job, and the only motion is feedback on an action.
Palette: Restrained, with the color committed to the signature. Paper oklch(0.975 0.008 190) from clinic wall tile, raised oklch(0.995 0.004 190) for the day panel, sunken oklch(0.945 0.012 190) for free time in a lane. Ink oklch(0.24 0.03 200), secondary oklch(0.42 0.03 200), quiet oklch(0.5 0.025 200), all tinted toward the tile. Primary exam-room teal oklch(0.42 0.09 195) for the one filled action and for patients in the room. Status family, each with its own job: amber oklch(0.8 0.15 80) for late (a hazard sticker on a chart), brick oklch(0.52 0.17 28) for no-show (the red pen on the book). Flag family: steel blue oklch(0.48 0.1 245) for an overdue vaccination (the ink on a vaccination card).
Type: Atkinson Hyperlegible Next, one family, self-hosted variable woff2 beside the page with its OFL license and @font-face with font-display swap. Chosen because it was drawn for legibility at a glance and for telling similar characters apart, which suits names and times read from across a desk. Weights 400 and 650.
Layout: The page scrolls under a plain header. First the day panel (three vet lanes on a shared clock with the current time marked and the status key that doubles as the filter), then the appointments table in time order. Check in is the quiet row action; Add walk-in is the one filled button. Everything else lives in a row menu.
Decision: The day is one picture, not a card per vet. Each lane is the vet's day with the booked blocks sitting on the free time, so gaps, lateness and no-shows read before any row is read. Cut: a sidebar, metric cards, a calendar grid with names crammed into 20-minute boxes, and a second list of the same appointments for the problems.
Signature: The three-lane day timeline at the top of the page, 8 am to 5 pm, one block per appointment sized to its length and filled by status, a steel bar under any patient with an overdue vaccine, and a now line at 11:20. Text equivalent: each lane label states its counts, and every record is in the table below.
Source: existing system (none in the project), hand built, no component library
Rejected: (1) Kennel-card yellow and black, committed across the page header and row bands: loud all day on a screen staff stare at for eight hours, and the status colors would compete with it. (2) Dark control-room scheme in slate and green: a vet front desk is a bright room with a window and the page sits next to paper charts, and a dark page would glare against it and hide the amber late state.
```

## Left open

- The judge marked `FC-ACT-03` as not met: the walk-in dialog closes on Cancel or Escape without asking. It left `FC-JUDGE-02`, `FC-JUDGE-04` and `FC-STATE-06` unsure.
- Check in, send to room and the walk-in dialog were not clicked through.
- The graphic count reads 0 because the metric does not count the timeline.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
