# Direction: vet clinic front desk

## Three directions drafted

1. Scrub green. Cool paper grey and ink green-black from clinic scrubs and exam-room tile, one scrub-teal accent, a plain system sans with tabular figures for times. Easy to scan from across a counter.
2. Chart folder. Manila folder tan, a navy ink for handwriting on the chart, a stamp-red accent for flags, a slab serif for pet names. Warm, but tan with red and a serif drifts toward the cream and terracotta default, and the serif costs density.
3. Kennel board. Dark slate with a hi-vis orange accent taken from the kennel-run tags and the whiteboard markers in the back. Strong for a dim treatment room, but a dark screen all day at a bright front desk adds glare and the orange fights the red used for no-shows.

## Block

```
Surface: product
Who: Front-desk receptionist at a three-vet clinic, standing at a counter or walking with a phone, glancing at the screen between phone calls and clients at the door.
Job: See today's 40 appointments by time, check patients in, and catch the ones who are late, marked no-show, or overdue on a vaccine.
Dials: variance 4 / motion 2 / density 7
Palette: Exam-room paper #f4f6f5 (page, from tile and paper charts); ink #1d2b2e (text, from scrub-green-black); scrub teal #0d6a5c (the one accent, only on Add walk-in, links in focus and the selected filter underline, from scrub tops); signal red #a4261d on pale red (late and no-show, from the red flag on a chart); vaccine amber #7a4b00 on pale amber (overdue vaccine, from the amber sticker on a vaccine card); slate blue #1f4f7a on pale blue (in room, from the room door tag).
Type: One family, the system humanist sans (Segoe UI Variable, then system-ui), chosen because it needs no download and holds up at 14px in dense rows. Times and client numbers use tabular figures from the same family.
Layout: The page does not scroll on a desktop; the schedule table scrolls under a sticky header with the filter bar fixed above it, and it opens scrolled to the Now line. On a phone each row becomes a stacked entry and the page scrolls. The primary action is Add walk-in, the only filled button. Row actions are outlined and always visible. Finished appointments are greyed and quiet.
Decision: The clinic owns the Now line and the flag column: a single line in the schedule marks where the clock is, and Late, No-show and Vaccine overdue are counted filters on that same table instead of a dashboard of tiles. Cut: charts, per-vet summary cards, a calendar grid and a greeting.
Source: shadcn fallback not usable (single static HTML file, no React); the 21st API key is not available, so no 21st search was run. Markup is built by hand on plain table, button, dialog and form elements.
Rejected: Chart folder (tan, navy, stamp red, slab serif) cost density and drifts toward the cream and terracotta tell. Kennel board (dark slate, hi-vis orange) cost daylight legibility at a bright front desk and clashes with red for no-shows.
```
