# Example: rescue a sloppy dashboard

The screen already exists. It is an operations home with a hero, four metric cards, emoji, a purple gradient, and a "Learn more →" under each card. The person asks to polish it. Polish does not redesign. The concept is also wrong: the home is a marketing page sitting on an admin route. Say that, then do only the passes that are still polish.

## Audit, before edits

Detector on `src/app/home.tsx`, which is the shape of [the slop fixture](../fixtures/slop-admin.tsx):

- Floor: `FC-COLOR-01`, `FC-STRUCT-01`, `FC-ICON-01`, `FC-COPY-01`, `FC-CHROME-01`, `FC-TYPE-01`, `FC-NEST-01`, and the rest of the floor ids that fixture trips.
- Reflex: `FC-STRUCT-02`, `FC-STRUCT-05`, `FC-COLOR-05`, `FC-MOTION-04`.
- Judged: the four cards have no table behind them (`FC-DATA-01`). The empty state is "No results" for both a new account and a filter (`FC-STATE-01`).

The concept note, said out loud before editing: this home should be the work queue, not a hero. A full replacement is a direct, not a polish. The passes below remove the tells and leave the queue the page already almost is.

## Passes

1. Spacing. Pull the hero padding down. The page title aligns with the table that is about to replace the cards.
2. Color. Delete the gradient and the glass. The figure uses ink on paper. The accent stays the one already in `DESIGN.md`.
3. Icons. Remove the emoji and the indigo tiles. Status becomes the word "Overdue".
4. Copy. "Operational clarity" becomes "3 jobs are blocked." Delete "Learn more →".
5. Type. Drop the tracked eyebrow. Amounts get tabular figures. Do not add a new font.
6. Layout. Keep the sidebar. Replace the four equal cards with one figure and the existing jobs table. This is the one structural edit, and it is the fix for `FC-STRUCT-05`, not a new concept.
7. Detail. The filtered-empty sentence becomes "No jobs in this queue. Show all queues."
8. Motion. Delete the three fade-ups and the hover lift. Leave the button's color transition.

## What was not done

The sidebar was not restyled into a new product. The accent was not replaced with a more interesting hue. No illustration was added to fill the gap the hero left. No 21st theme was installed on top.

## After

`node <skill>/scripts/detect.mjs src/app/home.tsx` is clean. The waiver log does not gain a floor exception. Critique can still ask whether the single figure is the right one. That question is a direct, later, if the operator says the number is wrong.
