# race-registration direction

## Drafted directions

1. Blaze on bib paper. Race-bib white paper, spruce-dark ink, the blue paint blaze that marks a side trail as the one action color, closed-trail tape red for errors only. A condensed grotesk for headings and bib numerals over a humanist sans for the form. Reads as race-morning paperwork: plain, fast, one clear path.
2. Topo contour. Khaki map paper, brown contour lines behind the page, spruce green accent. Outdoorsy and familiar, but contour lines sit behind form fields and add noise, and a khaki field with a serif drifts toward the cream and terracotta look.
3. Night run reflective. Deep navy field with reflective yellow. Strong and sporty, but a night-before form on a phone with long waiver text and red errors reads worse on dark, and it needs a full dark scheme to do properly.

## Pick

Direction 1. A first-time runner fills this in once, usually on a phone, and the two things that must be unmissable are the price and any wrong field. A white page with one blue action and one red for mistakes keeps both obvious. Direction 2 would have cost legibility behind inputs; direction 3 would have cost a dark scheme and readable errors.

## Block

```
Surface: product
Who: A runner, or a parent registering a young runner, on a phone the night before the deadline, doing this once.
Job: Finish registration with the right distance, a shirt size, an emergency contact and a signed waiver, and see the exact total before paying.
Dials: variance 5 / motion 2 / density 6
Palette: Bib paper #fbfbf8 (race bib stock, the page), stone #ecebe5 (trail dust, the waiver well and hover fill), spruce ink #16302b (text, the dark green of the forest the course runs through), blaze blue #0a5aa8 (the one filled action, focus rings and selected choices, from the blue paint blaze on side trails), blaze tint #e6eef7 (selected choice fill, same blue at low weight), tape red #b3261e (errors only, from closed-trail flagging tape).
Type: Two families. A condensed grotesk stack (Bahnschrift, Franklin Gothic Medium, DejaVu Sans Condensed) for the page heading, section titles, the bib distance and the total, because bib numerals are condensed and bold. A humanist sans stack (Gill Sans, Trebuchet MS, Noto Sans) for labels, inputs and the waiver so long text stays easy to read. Three sizes only: 13, 16 and 32 px. No web fonts.
Layout: One page that scrolls. Sections run in the order a runner thinks of them: runner, distance, shirt, emergency contact, waiver. On desktop the entry summary is a sticky bib beside the form and holds the one filled button; on a phone it follows the waiver, right above the button. The waiver text sits in a quiet scroll well. After submitting, the form is replaced by a saved-registration view with what was entered and what happens next.
Decision: The payment summary is a bib: the chosen distance in large numerals, the line items and the exact total, updating as choices change, so the price is never a surprise at the button. Cut: a hero image, sponsor strip, add-ons, promo code, account creation, a multi-step wizard.
Source: 21st API key not available and shadcn does not apply to a single static HTML file, so the markup is built by hand.
Rejected: Topo contour (contour lines behind inputs add noise, khaki drifts toward cream and serif); Night run reflective (dark scheme makes the waiver and the errors harder to read on a phone).
```
