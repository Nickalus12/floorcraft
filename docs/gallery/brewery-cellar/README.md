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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A count of tanks that need attention with the reasons listed on the left, and twelve fermenters drawn as tanks, each filled to its volume in the color of its beer."></td>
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

The before page is twelve identical bordered cards on a dark background. The after page leads with the answer, 6 of 12 tanks need attention, lists them by reason, then draws the twelve tanks as fermenters: liquid height is the volume, liquid color is the beer style and a sight tube fills with attenuation. A tinted cell says why a tank needs attention. Bricolage Grotesque and Spline Sans Mono both load. Graphic elements went from 0 to 12 and outlined boxes from 12 to 0.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 1 floor, 3 reflex | 0 floor, 0 reflex |
| Source rules | `FC-TYPE-01` 2, `FC-COLOR-03` 1, `FC-TYPE-02` 1 | none |
| Rendered findings, three widths | 18 floor, 1 reflex, 4 finish | 0 floor, 7 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 18, `FC-DATA-03` 4, `FC-RENDER-11` 1 | `FC-RENDER-04` 7 |
| Largest text to body text, desktop | 2.01 | 2.67 |
| Graphic elements, desktop | 0 | 12 |
| Outlined boxes, desktop | 12 | 0 |
| Shadowed boxes, desktop | 6 | 0 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: admin
Who: The head brewer, standing in the cellar or at a phone between tanks, at the start of the shift.
Job: See all twelve fermentation tanks, how far along each batch is, and which tanks need action today (gravity reading due, temperature out of range, ready to package).
Dials: variance 4 / motion 2 / density 7. Density sits one under the admin default because the page has to be read at arm's length on a phone; motion stays at 2, press and dialog feedback only.
Palette: Restrained, with the color inside the signature. Barley paper (page, oklch 0.968 0.009 95, from malted grain), raised and sunken steps either side of it. Ink in warm brown-black (0.24), secondary (0.42) and quiet (0.50) for meta. Brewhouse copper (oklch 0.50 0.13 50, from the kettle) is the accent and does only one job, the Log reading action. A status family with its own job: steel blue for a gravity reading due, brick red for temperature out of range, hop green for ready to package. Each tank's liquid takes its own beer color from its style, pale gold to near black, as data.
Type: Two faces, clearly different. Bricolage Grotesque (variable, self-hosted woff2, optical size axis) for headings and labels because its slightly bent grotesque letters look like painted tank labels. Spline Sans Mono (variable, self-hosted woff2) for every reading, because gravity and temperature figures must line up in columns. Both load through @font-face with font-display swap from ../fonts/.
Layout: A left column holds the day's figure (6 of 12 tanks need attention) and the three reasons with the tank numbers as links; the right region scrolls and holds the tank floor, twelve tanks in numbered order standing on a shared floor line, four across on a wide screen and two across on a phone. The primary action is Log reading in the header. Everything else, including the filters and the per-tank action, stays quiet.
Decision: The tank is the unit and it is drawn, not listed: no table, no row of metric cards. Cut: a sidebar of navigation links, a chart of fermentation curves, cards with borders around every tank.
Signature: Twelve conical fermenters drawn in inline SVG on the cellar floor. Liquid height is the volume in a 20 barrel vessel, the liquid color is the beer style, and a sight-tube gauge on the right fills with how much of the gravity drop is done (100 percent is the target final gravity).
Source: existing system (none in the repo), hand-built, no component library.
Rejected: (1) Dark control-room page with phosphor green and amber on near black, rejected as the near-black plus acid green tell, and unreadable in a bright cellar. (2) Stainless steel blue-grey page with a colored header band and a table of tanks, rejected because the band is a habit and a table hides the physical cellar.
```

## Left open

- At phone width the two-column tank grid is wider than its column and the right edge of the text is cut off. Neither check reported it when the page was built. `FC-RENDER-04` was extended afterwards and now reports it. The page is left as built.
- The judge marked `FC-CHROME-05` as not met: status wording appears in the day column and again in each tank cell. It left `FC-STATE-01`, `FC-JUDGE-02` and `FC-JUDGE-04` unsure.
- Largest text to body text is 2.67, above the range the skill gives for an admin screen.
- The log dialog and the empty and error states were not rendered.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
