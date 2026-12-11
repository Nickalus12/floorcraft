# Race registration

[Back to the gallery](../README.md)

## The request

> Build the registration form for a community trail race. It collects the runner's details, the distance (5 km or 10 km), shirt size, an emergency contact and a signed waiver, and shows a payment summary. Show what happens when a field is wrong and what the runner sees after submitting.
>
> Deliver one HTML file with its CSS and any JavaScript inside it: no build step, no CDN and no remote images. Typefaces may be self-hosted woff2 files beside the page, each with its license file. It should work opened from disk and hold up on a phone.

## Desktop, 1440 by 900

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="before-desktop.webp" width="100%" alt="A green header above a column of form cards with a payment summary card on the right."></td>
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A numbered registration form beside a race bib that shows the runner's name, number and distance, with the payment summary and the submit button under it."></td>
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

The before page is a tidy form in cards. The after page keeps the form, numbers its sections and adds a race bib that fills in as you type: first name, bib number, distance, surname and shirt size, with the payment summary and the one orange button under it. Big Shoulders Display and Atkinson Hyperlegible Next both load. The before page leads its stack with Segoe UI, which the audit machine does not have (`FC-RENDER-11`). Largest text to body text went from 2.51 to 4.86.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 6 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 4, `FC-TYPE-03` 1, `FC-CHROME-02` 1 | none |
| Rendered findings, three widths | 0 floor, 1 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-11` 1 | none |
| Largest text to body text, desktop | 2.51 | 4.86 |
| Graphic elements, desktop | 0 | 0 |
| Outlined boxes, desktop | 5 | 0 |
| Shadowed boxes, desktop | 0 | 2 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: A weekend runner on a phone or laptop, a few weeks before race day, signing up for a community trail race and paying nothing until they have seen the total.
Job: Register for the 5 km or 10 km, with a shirt size, an emergency contact and a signed waiver, and see the total before submitting.
Dials: variance 5 / motion 3 / density 6. Starting product dials, unmoved: the form is long and the person is mid-task, so nothing earns more.
Palette: Committed, with the color in the bib, the one region that answers the job. Paper oklch(95.5% 0.014 140) lichen-tinted page, raised oklch(98.6% 0.007 140), sunken oklch(91.5% 0.02 140) from trail-side lichen and limestone; ink oklch(24% 0.035 160) from spruce shade; spruce oklch(34% 0.07 165) for the bib band and the selected choices, from the trail map's forest green; blaze oklch(72% 0.17 52) only for the primary action, from the painted blazes on trees that mark a route; crimson oklch(46% 0.18 27) only for field errors, from a closed-trail sign.
Type: Two faces, clearly different. Big Shoulders Display (variable, self-hosted woff2) for the bib numerals, name and headings: it is condensed signage lettering, close to what is stamped on a race number. Atkinson Hyperlegible Next (variable, self-hosted woff2) for form labels, inputs and body, because every character is built to be told apart and the runner is typing an email and a phone number. Both load from ../fonts/ through @font-face with font-display swap.
Layout: Form scrolls on the left in five numbered sections separated by space and a hairline; the bib and the payment summary stay beside it on the right at desktop. On a phone the bib comes first, then the form, then the summary with the submit button. Errors sit under their field with a short list on top; submitting replaces the form with the confirmation. The only filled button on the page is Submit registration.
Decision: The page is built around the runner's own race bib, which fills in as they type. The cut: no event hero, no photo, no step progress bar, no card around every section, no payment card fields (payment follows by emailed link).
Signature: The race bib, drawn in CSS and HTML at the top of the right column (first on a phone): spruce band with the race name, the bib number set large, the runner's first name in stamped caps, distance, a perforated tear-off with surname and shirt size, four pin holes. It carries the form's own data and reads without a caption.
Source: Existing system: none, hand built from tokens above, native form controls styled in place.
Rejected: (1) Dark spruce page with blaze orange throughout, mono labels: reads as an outdoor-gear storefront and drenches the form in color the person must read through. (2) Warm paper, serif headings and a single clay accent with a one-column ticket stub: the common editorial default for an event, and a narrow column that wastes a 1440 screen.
```

## Left open

- The judge marked `FC-ACT-03` and `FC-JUDGE-03` as not met: there is no guard for unsaved changes and there are seven font sizes. It left eleven rubrics unsure.
- The error and submitted states are at `after.html#error` and `after.html#done`. The counts here are for the default state.
- The graphic count reads 0 because the bib is drawn with CSS.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
