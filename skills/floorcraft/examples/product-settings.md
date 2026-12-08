# Example: product settings

A workspace owner opens Settings to change where shift-change alerts go and the note printed on rosters. The surface is product, not admin: it is part of the app a customer uses, and it is a form rather than a scan of rows. Dials move a little away from the cockpit.

## Direction

```
Surface: product
Who: a workspace owner, in the product a few times a week
Job: change the alert email and the note that prints on rosters
Dials: variance 5 / motion 3 / density 6
  Reason: density drops from the admin default because this is a form, not a ledger.
Palette: the existing product tokens. Do not invent a second accent.
Type: the existing sans. No new family.
Layout: a short nav of settings sections, one column of fields, save is the primary action
Decision: the roster preview sits beside the field, so they see the print while they type
Cut: a card around every field, an illustration, a success confetti
Source: step 1 of components.md, the project's existing field components. Nothing pulled. The form is already in the system.
```

Existing tokens win. The direction does not propose a new palette, even though a model would usually reach for one.

## What gets built

- Settings nav: Profile, Alerts, Roster note. Text, not icons in colored tiles.
- Two fields, labels above, not placeholders as labels.
- The roster preview uses the same type the printout uses. It is not a fake browser window.
- Save stays enabled until the request starts, then the label is "Saving…".
- The toast says "Alert email saved." The button said "Save alert email."
- An invalid email is named under the field, and focus moves there.
- Leaving with a dirty form warns before the route changes.

## Motion

A disclosure that shows the preview can take 160ms, ease-out, height avoided. The preview itself does not animate while they type. `prefers-reduced-motion` leaves the preview open with no transition.

## Detector

No new font, no gradient, no emoji. `node <skill>/scripts/detect.mjs src/app/settings` is clean. Audit still checks the unsaved-changes warning, because the detector cannot see it.
