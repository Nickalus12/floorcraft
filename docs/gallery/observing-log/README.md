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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A red on black screen with a count of targets above the horizon, a time slider, a queue of targets each with an altitude arc across the night, and a log form."></td>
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

Both pages use a red on black palette, because the request asks for night vision. The before page is two panels of text. The after page gives each queued target its own altitude arc on a shared axis from 18:00 to 06:00, with dusk and dawn shaded and a line at the time picked on the slider, and says how many are above the horizon now. Atkinson Hyperlegible Next and JetBrains Mono both load. Rendered findings went from 36 to 0.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 3 reflex | 0 floor, 0 reflex |
| Source rules | `FC-TYPE-03` 1, `FC-CHROME-02` 1, `FC-TYPE-01` 1 | none |
| Rendered findings, three widths | 30 floor, 6 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 30, `FC-RENDER-08` 6 | none |
| Largest text to body text, desktop | 2.37 | 2.67 |
| Graphic elements, desktop | 0 | 6 |
| Outlined boxes, desktop | 3 | 0 |
| Shadowed boxes, desktop | 0 | 0 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: A club member standing at a telescope in the dark, one gloved hand free, phone or tablet at red-lamp brightness, dark-adapted eyes.
Job: Decide what to point at next from tonight's queue, log what was seen with the seeing conditions, and check what is still above the horizon before dawn.
Dials: variance 4 / motion 2 / density 6. Density sits below the product default because thumbs and cold fingers need 48px targets; motion is press feedback only because a flash costs night vision.
Palette: Committed. The whole page is the lamp color, because that is what the eye at the eyepiece is allowed to see. Paper oklch(0.15 0.022 25) is a red-black taken from the inside of a red-filtered observing lamp; raised oklch(0.20 0.03 25) for the logging panel; sunken oklch(0.115 0.018 25) for the sky strips. Ink oklch(0.89 0.07 45) is the pale amber-red of a lit star chart; ink-2 and quiet step down from it. Line oklch(0.36 0.065 27). The single accent, oklch(0.72 0.18 30), is the glow of a red LED and belongs to the one primary action, Log observation, and to the now line on the sky strips. Altitude arcs are drawn in the ink hue, not a second color. Nothing on the page is white or blue.
Type: Two families, both self-hosted woff2 with their OFL license files beside them. Atkinson Hyperlegible Next for words, because it was drawn so similar letters stay distinct at low light and low contrast. JetBrains Mono for times, altitudes and magnitudes, because a time column has to line up and a 1 must not read as an l in the dark. Both are variable, one file each, font-display swap.
Layout: The page scrolls as one. Left, wide: the night's figure (how many queued targets are above the horizon at the checked time, with the dawn comparison) and a time slider, then the queue as the sky strip. Right, 390px: the logging form and what has been logged tonight. On a phone the order is figure, slider, queue, form, log. The primary action sits in the form; each queue row has one visible action, Log, and the rest are in a row menu.
Decision: The queue is the sky. Each queued target is a row whose body is its own altitude arc from rise to set across the night, so what is up, what is rising and what is setting is read from the shape, not from a table of times. Cut: a hero, a metric-card row, a star-field background, a moon-phase illustration, a light theme, and any second color.
Signature: The sky strip. One altitude arc per queued target on a shared 18:00 to 06:00 axis, dusk and dawn bands shaded, the chosen time drawn as an accent line through every row, filled with sample altitudes. It sits in the queue, as the body of each row, and carries the job.
Source: Hand built; no existing system. No shadcn or 21st component pulled; nothing here needs a shell, so the sourcing order in components.md ends at build by hand.
Rejected: (1) Light paper with graphite ink and a map-blue accent, a printed star-atlas look: fine indoors, but it would blind the observer outdoors, which defeats the product. (2) Deep navy with a single gold star accent and a serif: the default night-sky image that every astronomy site reaches for, and its blue light ruins dark adaptation.
```

## Left open

- The judge marked `FC-NAV-02` and `FC-JUDGE-01` as not met: the filter and time live in the URL hash, and the log button is below the first phone screen. It left six rubrics unsure.
- The slider, row menu, remove dialog and log form were not run in a browser.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
