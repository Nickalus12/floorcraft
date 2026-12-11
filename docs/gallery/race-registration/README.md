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
    <td width="50%"><img src="after-desktop.webp" width="100%" alt="A moss green band with the headline Register for the 5 km or 10 km trail race, a form on the left and a race bib on the right that fills in with the runner's name, distance and an elevation profile."></td>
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

The before page is a tidy form in cards. The after page keeps the form and adds a race bib that stays in view and fills in as you type: name, distance, wave, the course's elevation profile and what you will pay. Archivo loads and renders. The before page leads its stack with Segoe UI, which the audit machine does not have (`FC-RENDER-11`). Largest text to body text went from 2.51 to 9.07.

## Measured

| | Before | After |
| --- | --- | --- |
| Source findings | 0 floor, 6 reflex | 0 floor, 0 reflex |
| Source rules | `FC-COLOR-03` 4, `FC-TYPE-03` 1, `FC-CHROME-02` 1 | none |
| Rendered findings, three widths | 0 floor, 1 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| Rendered rules | `FC-RENDER-11` 1 | none |
| Largest text to body text, desktop | 2.51 | 9.07 |
| Graphic elements, desktop | 0 | 1 |
| Outlined boxes, desktop | 5 | 2 |
| Shadowed boxes, desktop | 0 | 1 |

The last four rows are advisory counts from the rendered audit. They are not scores.

## The direction the agent wrote first

```
Surface: product
Who: A neighbor signing up for a small volunteer-run trail race, on a phone at the kitchen table or a laptop, who has never used this form and wants to know the cost and what happens next.
Job: Register one runner for the 5 km or the 10 km: details, distance, shirt, emergency contact, signed waiver, see the total, submit, and know they are in.
Dials: variance 5 / motion 3 / density 6. Product defaults; motion stays at press, focus and the one state change on submit.
Palette: Committed region, restrained form. Deep moss (oklch 0.31 0.05 140) owns the header band and the summary panel, from the forest floor the course runs through. Page, raised and sunken surfaces are greys tinted toward the same moss hue (about 115 to 135), so the page reads as lichen and paper, not white. Blue blaze (oklch 0.5 0.14 245), from the painted trail marker on a trunk, is the primary action and nothing else decorative. Flag red (oklch 0.5 0.18 27), from the cut-off flagging tape, is used only for field errors. Trail green (oklch 0.45 0.11 150) marks only a completed or valid state.
Type: One family, Archivo variable (width and weight axes), self-hosted woff2 with its OFL license in fonts/archivo, loaded by @font-face with font-display swap. Condensed at weight 800 for the bib and headings, normal width at 400 to 650 for the form. One file, two voices.
Layout: Two columns on desktop. The form scrolls on the left in five numbered sections separated by space and a hairline, not boxes. A sticky moss panel on the right holds the bib and the payment summary and the one filled button. On a phone the form comes first and the panel follows it.
Decision: The form is the bib. Everything the runner types lands on a race bib live, and the elevation profile on it changes with the distance they choose. Cut: a hero, sponsor logos, a payment card form (payment link is emailed), a multi-step wizard, photos.
Signature: The race bib in the summary panel: number, big distance, the runner's name as typed, shirt size, and an elevation profile drawn from the real sample data of the chosen course, with a perforated tear-off carrying the emergency contact.
Source: existing system: none; hand-built native form controls, no library, no 21st component.
Rejected: Cream paper with a serif and terracotta, the generic outdoors-brand look, which says nothing about a volunteer race. Near-black with a fluorescent flagging-tape accent, which would be loud and hard to read in daylight on a phone.
```

## Left open

- Submit is simulated. No payment is taken and nothing is sent.
- The judge answered 14 rubrics as unsure.

## Files

- [before.html](before.html)
- [after.html](after.html)
- [direction.md](direction.md)
