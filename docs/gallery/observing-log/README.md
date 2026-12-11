# Observing log

[Back to the gallery](../README.md)

## The request

> Build the tonight's session screen for an amateur astronomy club's observing log. Members use it outdoors at the telescope in the dark. They queue targets for the night, log an observation with the seeing conditions, and check what is still above the horizon before dawn.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A dark red page with two outlined panels, a target list on the left and a log form on the right."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A dim red page with a strip across the top that plots each target's altitude from 18:00 to 07:00 as an arc above a tree line, with a moon bar and a time slider, then the queue and the log form."></td>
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

Both pages use a red on black palette, because the request asks for night vision. The before page is two panels of text. The after page adds the one thing an observer plans with: an altitude strip across the night, each target an arc above the tree line, with the moon's hours marked and a slider for the time. Instrument Sans and JetBrains Mono both load. Rendered findings went from 36 to 0.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 3 reflex | 0 floor, 0 reflex |
| Source rules | `FC-TYPE-03` 1, `FC-CHROME-02` 1, `FC-TYPE-01` 1 | none |
| Rendered findings, three widths | 30 floor, 6 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 30, `FC-RENDER-08` 6 | none |
| Largest text to body text, desktop | 2.22 | 2.69 |
| Graphic elements, desktop | 0 | 1 |
| Outlined boxes, desktop | 3 | 3 |
| Shadowed boxes, desktop | 0 | 1 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: A club member standing at a telescope in a dark field, one hand on the mount, phone or laptop dimmed, eyes dark-adapted.
Job: Queue the night's targets, log what was seen with the seeing, and check at any hour of the night which targets are still above the horizon before dawn.
Dials: variance 5 / motion 1 / density 6. Motion dropped from 3 to 1: animation outdoors in the dark only costs night vision, so nothing moves except the control being touched. Variance and density stay at the product defaults.
Palette: Committed. The whole page is the red lamp. Page oklch(0.16 0.02 25) and sunken oklch(0.13 0.018 25) are the dark red-black of a red-lensed torch; raised oklch(0.205 0.03 25) is a panel lit by it. Ink is three strengths of pale red (0.84, 0.72, 0.64 lightness, hue 25 to 28) because white light and blue light ruin dark adaptation, and astronomers read charts under red. The one solid accent is a lamp-lens red-orange, oklch(0.72 0.17 35), used for the primary action, the now-line and the selected target. A second hue, dim amber oklch(0.80 0.12 75), has one job: marking a target that is low and close to the tree line. No white, no blue, no pure black.
Type: Instrument Sans for labels, names and copy, because its slightly condensed humanist shapes stay legible at 17px on a dimmed phone; JetBrains Mono for every time, altitude and coordinate, because times at a scope must line up and read digit by digit. Both are self-hosted variable woff2 files in ../fonts/, loaded by @font-face with font-display swap, licenses beside them.
Layout: Header with the night's scope, then the altitude strip across the full width, then two columns: the queue on the left (7 parts), the log form and tonight's log on the right (5 parts). On a phone it is one column in the same order. The page scrolls; the time slider and the one filled button (Log observation) are the only strong controls.
Decision: The time slider drives everything. Drag it to 02:30 and the strip, every queue row and every "sets at" line answer for that hour. What was cut: weather widgets, a sky map, a catalog browser, user accounts, and any light mode, since a bright theme at a telescope is a defect.
Signature: The night strip, an altitude chart drawn in inline SVG from dusk to sunrise. Each queued target is one arc computed from its coordinates, the astronomical dark window is the sunken band, twilight is lighter, the moon's up-time is a bar along the horizon, the 10 degree tree line is dashed, and a now-line follows the slider. It sits first on the page and is the loudest thing after the primary button.
Source: existing system (none), built by hand in plain HTML, CSS and JavaScript.
Rejected: (1) Graphite and cyan instrument panel with a sans grotesque: reads as generic dashboard and cyan light costs night vision. (2) Paper-chart cream with ink blue and a serif, like a printed star atlas: charming indoors, but a bright page is unusable at the eyepiece.
```

## Left open

- The judge marked `FC-NAV-02` and `FC-ACT-03` as not met and scored `FC-JUDGE-03` low.
- The moon label overlaps an arc label at some slider positions.
- Saving a log entry was not clicked through.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
