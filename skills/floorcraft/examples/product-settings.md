# Example: product settings

A workspace owner opens Settings to change the billing email and the invoice footer. The surface is product, not admin: it is part of the app a customer uses, and it is a form rather than a scan of rows. Dials move a little away from the cockpit.

## Direction

```
Surface: product
Who: a workspace owner, in the product a few times a week
Job: change the billing email and the footer that prints on invoices
Dials: variance 5 / motion 3 / density 6
  Reason: density drops from the admin default because this is a form, not a ledger.
Palette: the existing product tokens. Do not invent a second accent.
Type: the existing sans. No new family.
Layout: a short nav of settings sections, one column of fields, save is the primary action
Decision: the footer preview sits beside the field, so they see the print while they type
Cut: a card around every field, an illustration, a success confetti
Source: existing field components. No 21st install. The form is already in the system.
```

Existing tokens win. The direction does not propose a new palette, even though a model would usually reach for one.

## What gets built

- Settings nav: Profile, Billing, Invoice footer. Text, not icons in colored tiles.
- Two fields, labels above, not placeholders as labels.
- The footer preview uses the same type the PDF uses. It is not a fake browser window.
- Save stays enabled until the request starts, then the label is "Saving…".
- The toast says "Billing email saved." The button said "Save billing email."
- An invalid email is named under the field, and focus moves there.
- Leaving with a dirty form warns before the route changes.

## Motion

A disclosure that shows the preview can take 160ms, ease-out, height avoided. The preview itself does not animate while they type. `prefers-reduced-motion` leaves the preview open with no transition.

## Detector

No new font, no gradient, no emoji. `floorcraft detect src/app/settings` is clean. Audit still checks the unsaved-changes warning, because the detector cannot see it.
