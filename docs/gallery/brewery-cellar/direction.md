# brewery-cellar direction

## Three directions drafted

1. Stainless and copper. Cold steel-grey paper from the tanks and cellar floor, a copper-brown accent from the kettle, a DIN-style tank-label face. Status tones are amber, brick red and tank-valve green.
2. Chalkboard taproom. Slate green board, chalk off-white ink, hop-green accent, a rounded hand-lettered display face. Built for a wall, not for a brewer reading twelve rows at 7 a.m.
3. Kraft and ink. Kraft cardboard paper from grain sacks and case boxes, malt-amber accent, navy stamp-ink text, a slab serif like carton stencils.

Chosen: 1, because the brewer reads stainless tank tags all day and copper is the one warm color in a steel room, so it can mark the single action. Direction 2 would have cost legibility of figures on a pale tablet in a bright cellar; direction 3 would have put the accent too close to the amber "due" status.

```
Surface: admin
Who: The brewer at the start of the shift, standing in the cellar with a phone or at a desk with the full table
Job: See all twelve fermentation tanks, their batch and progress, and which need action today: gravity due, temperature out of range, ready to package
Dials: variance 4 / motion 2 / density 8
Palette: Steel paper #edf0ef (cellar floor and tank skin), ink #182124 (tank-tag lettering), muted #4f5f64 (secondary figures), line #c3cccd (weld seam), copper #8f4417 (kettle, the one primary action), amber #f6e6b8 / brick #f4d3ce / valve green #d3e9de (status tints, always paired with a text label)
Type: One family stack, Bahnschrift then DIN Alternate then system sans, because DIN-style lettering is what tank tags and cellar signage use; tabular figures for gravity and temperature. No web fonts.
Layout: Slim top bar with the one filled action, a headline that states the count, filter chips that double as the attention summary, one table of twelve tanks that scrolls with the page; under 820px each tank becomes a compact stacked row with the action beside the tank id
Decision: The attention counts are the filters, so the headline, the chips and the table never disagree; cut the metric cards, charts and sidebar because twelve tanks fit on one screen
Source: shadcn fallback in spirit only. 21st API key not available, no React or shadcn install or registry in a single static HTML file, so the markup is built by hand
Rejected: Chalkboard taproom (hard to read figures, display mood over tool), Kraft and ink (accent collides with the amber due status)
```
