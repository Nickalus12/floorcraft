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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A dark teal header with the day's counts and a check-in button, three vet lanes drawn as a timeline with a line at the current time, and a rail of patients that need attention."></td>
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

The before page is a header, two bordered lists and a table. The after page puts the day on a timeline: one lane per vet from 08:00 to 18:00 with a line at the current time, a rail for what needs attention, and the full table of 40 appointments below with filters. Instrument Sans loads and renders. Rendered findings went from 30 to 0, all of them `FC-RENDER-01`.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 12 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 8, `FC-RADIUS-01` 2, `FC-TYPE-03` 1, `FC-CHROME-06` 1 | none |
| Rendered findings, three widths | 30 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 30 | none |
| Largest text to body text, desktop | 1.32 | 2.83 |
| Graphic elements, desktop | 0 | 0 |
| Outlined boxes, desktop | 1 | 0 |
| Shadowed boxes, desktop | 0 | 3 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: admin
Who: The receptionist at a three-vet small-animal clinic, who keeps this open all day while answering the phone and the door.
Job: See today's 40 appointments by vet, check patients in, and spot no-shows and overdue vaccinations before the vet asks.
Dials: variance 4 / motion 2 / density 7. Density is one below the admin default because the page is glanced at from a standing desk, so rows are 52px and targets are large.
Palette: Committed header band, restrained below. Scrub deep teal (oklch 0.29 0.06 200) owns the header band, from surgical scrubs. Page, raised and sunken surfaces are greys tinted toward the same teal hue. Scrub teal (0.4 0.085 192) marks patients with a vet and the active filter. Vermilion (0.5 0.17 30), from a vaccine-vial cap and stop signage, is used only for no-shows. Amber (0.46 0.1 70 text, 0.78 0.16 80 dot), from the colour-coded vaccine record card, is used only for overdue vaccinations.
Type: One family, Instrument Sans variable, self-hosted woff2 with its OFL license in fonts/instrument-sans, loaded by @font-face with font-display swap. Weights 400 to 700 from one file.
Layout: The page does not scroll in two directions. The timeline and a Needs attention list sit side by side on top, the full appointment table below. The primary action is one filled button in the band that checks in the next patient. Row actions stay outlined.
Decision: The clinic owns the no-show rule: 15 minutes past start and not checked in. Cut: revenue cards, a calendar month view, owner photos, a sidebar.
Signature: The day as three vet lanes from 08:00 to 18:00 with a live now line, each appointment a block whose fill is its state and a dot for an overdue vaccination, in the first screen.
Source: shadcn fallback patterns by hand; no 21st component used, no library.
Rejected: Warm cream with a serif and a paw-print mark, which is the generic pet-clinic look and says nothing about the desk job. Near-black dispatch board with amber, which suits a depot and would be hard to read in a bright waiting room.
```

## Left open

- Only 4 of the 34 judge rubrics were answered.
- Short appointments make narrow blocks on the timeline, and some labels are clipped.
- At phone width the timeline scrolls sideways.
- Owner surnames are invented sample data.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
