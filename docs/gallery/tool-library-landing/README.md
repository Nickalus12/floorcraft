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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A teal first screen with the headline Borrow the drill. Skip the buying. beside a pegboard drawing of tools, some with on-loan tags where a tool is out."></td>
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

The before page is a headline, a stat card and numbered step cards. The after page commits to one color for the whole first screen and draws the thing a tool library actually has, a pegboard with tool outlines and on-loan tags. Below that are the steps, a price list, the week's opening hours as a timeline and the join form. Bricolage Grotesque loads and renders. Outlined boxes went from 12 to 0.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 6 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 5, `FC-TYPE-03` 1 | none |
| Rendered findings, three widths | 6 floor, 2 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-01` 6, `FC-RENDER-11` 2 | none |
| Largest text to body text, desktop | 3.84 | 6.12 |
| Graphic elements, desktop | 0 | 1 |
| Outlined boxes, desktop | 12 | 0 |
| Shadowed boxes, desktop | 1 | 4 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: marketing
Who: a neighbor who needs a drill once a year and is deciding whether to join a volunteer-run lending library
Job: explain borrowing, cost and hours in one read, and get them to sign up (proposal, the brief names no one)
Dials: variance 7 / motion 4 / density 4. Motion is one staged swing of the two "on loan" tags in the first screen, off under reduced motion; nothing else animates on load.
Palette: committed. The first screen and the sign-up band are drenched in workshop enamel teal (oklch 0.36 0.06 195, from painted pegboard); page paper is mint-tinted grey (oklch 0.965 0.012 175) with raised (0.985) and sunken (0.925) steps; ink is deep teal-grey (oklch 0.24 0.03 200) in three strengths; the one accent is hang-tag yellow (oklch 0.86 0.17 92) used only for the primary action and the "on loan" tags, from the paper tags on borrowed tools.
Type: one family, Bricolage Grotesque, variable woff2 (latin, opsz axis) self-hosted beside the page with its OFL license and loaded by @font-face with font-display swap. Chosen for its ink-trap, signwriter feel at weight 800 against a calm 400 body. Fallback system-ui.
Layout: single page scrolls; first screen is headline left and the shadow board right; then four loan steps as a numbered strip, a pricing ledger beside its copy, a week of opening hours drawn as bars, and the sign-up band. Primary action: Join the library, in the hero and in the form. Quiet: nav, footer, sample notes.
Decision: the shadow board is the explanation. An empty painted outline means a tool is out, which is the whole loan system in one picture. Cut: stock photos, testimonial carousel, feature icon grid, three equal pricing cards.
Signature: the pegboard shadow board in the first screen, flat painted tool silhouettes in four present and two empty outlines with yellow "on loan" tags, drawn as inline SVG with a text equivalent.
Source: shadcn fallback not used; hand-built semantic HTML and CSS, no component library.
Rejected: (1) Hi-vis orange and charcoal with a condensed grotesk, rejected as the generic hardware-store flyer. (2) Library-card paper, ink blue and a book serif, rejected because it makes the tools look like books and hides the shop-floor feel.
```

## Left open

- The judge answered 3 rubrics as unsure and left 20 unanswered.
- The join form validates in the browser only. Nothing is submitted.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
