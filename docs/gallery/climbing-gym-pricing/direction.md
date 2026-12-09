# climbing-gym-pricing direction

## Three directions drafted

1. Wall and route tape. Deep crash-pad navy as the page, chalk off-white text, route-tape yellow as the one accent, a wide geometric display face over a bookish serif body. Dark scheme, bold blocks.
2. Granite crag. Warm granite grey and lichen green with a sandstone accent, a rugged serif display. Reads outdoors, not like an indoor gym with plastic holds.
3. Hold-color rainbow. White gym wall with a different hold color per plan (pink, teal, orange, purple), a rounded friendly sans. Playful, but four accents break the one-accent rule.

Chosen: 1, because the gym's own surfaces are padded navy mats and yellow route tape, so the page can look like the wall and the plan to pick gets the tape. Direction 2 would have cost the indoor identity; direction 3 would have cost the one-accent focus on the monthly plan.

```
Surface: marketing
Who: A first-time or occasional climber on a phone deciding what to buy before they arrive
Job: Show what each of four plans includes, what gear rental costs, and how cancelling works, so the visitor can pick a plan and know the total
Dials: variance 7 / motion 3 / density 4
Palette: Wall navy #0e2043 (padded mat and wall behind the climbs), panel navy #17305f (raised pads), chalk #f2f0e8 (climbing chalk, all text), muted #bcc7de (secondary text), line #34508a (seams between pads), tape yellow #f7c600 (route tape, the monthly card, check marks and the filled action only)
Type: Two families that differ clearly. Display: Futura then Century Gothic then Avenir Next, heavy and geometric like route numbers on the wall. Body: Charter then Iowan Old Style then Georgia, a plain reading serif for the rules and policies. Tabular figures for prices. No web fonts.
Layout: Asymmetric hero with a per-visit cost ladder beside the headline; a plans block where monthly is a tall tape-yellow card beside three stacked plans; gear rental as a short table with a live total; cancelling as three steps beside the rules for each plan type. Everything scrolls as one page; the one filled action is Choose monthly
Decision: Monthly is the only yellow object and carries the break-even table against day passes; the other plans stay quiet and every number is shown as a plain price with its comparison
Source: shadcn fallback in spirit only. 21st API key not available, no React or shadcn install or registry in a single static HTML file, so the markup is built by hand
Rejected: Granite crag (outdoor mood, wrong for an indoor gym), Hold-color rainbow (four accents instead of one)
```
