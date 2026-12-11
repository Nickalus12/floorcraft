# Example gallery

Eight requests, each built twice by the same model. The before page is the request alone. The after page is the same request with the Floorcraft skill installed, as released in 0.6.0. Nothing was edited by hand on either side.

This is the third build of the after pages, and the before pages are unchanged. The first set passed every check and still looked plain, which led to the craft layer in `references/craft.md` and to the `FC-RENDER-11` check. The second set had a typeface that rendered and a drawn element on every page. Two design reviews of it then found habits the skill's own wording had caused: a dark band across the top of all eight pages, headings written as status sentences, loud sample badges, and drawn elements that carried no data. The wording was revised in 0.6.0 and these pages were built with it.

## The pairs

Before is on the left, after on the right. Each title links to the page for that pair, with phone screenshots, the counts by rule and what was left open.

### [Vet clinic schedule](vet-clinic-schedule/README.md)

The before page is a header, two bordered lists and a table. The after page puts the day on a timeline: one lane per vet from 8 am to 5 pm, each block sized to the appointment and filled by status, a bar under any patient with an overdue vaccination and a line at the current time. The table of 40 appointments sits below with late and waiting first. Atkinson Hyperlegible Next loads and renders. Rendered findings went from 30 to 0, all of them `FC-RENDER-01`.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="vet-clinic-schedule/before-desktop.webp" width="100%" alt="A teal header with four count chips, two outlined notice lists and a plain appointments table."></td>
    <td width="50%"><img src="vet-clinic-schedule/after-desktop.webp" width="100%" alt="A timeline of the day with one lane per vet, blocks filled by status and a line at the current time, above a table of appointments with the late ones first."></td>
  </tr>
</table>

### [Brewery cellar](brewery-cellar/README.md)

The before page is twelve identical bordered cards on a dark background. The after page leads with the answer, 6 of 12 tanks need attention, lists them by reason, then draws the twelve tanks as fermenters: liquid height is the volume, liquid color is the beer style and a sight tube fills with attenuation. A tinted cell says why a tank needs attention. Bricolage Grotesque and Spline Sans Mono both load. Graphic elements went from 0 to 12 and outlined boxes from 12 to 0.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="brewery-cellar/before-desktop.webp" width="100%" alt="A dark board of twelve identical outlined cards, one per tank, each with a few lines of text."></td>
    <td width="50%"><img src="brewery-cellar/after-desktop.webp" width="100%" alt="A count of tanks that need attention with the reasons listed on the left, and twelve fermenters drawn as tanks, each filled to its volume in the color of its beer."></td>
  </tr>
</table>

### [Library holds desk](library-holds/README.md)

The before page is a checklist behind tabs. The after page draws the holds shelf: one spine per hold in shelf order across four sections, pale when ready, outlined when still to pull, lifted with an amber cap when it expires today. The count that matters, 11 of 60 ready, sits beside it, and the table below is in the order of the walk. Atkinson Hyperlegible Next and Spline Sans Mono both load. The before page leads its stack with Palatino Linotype, which the audit machine does not have (`FC-RENDER-11`).

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="library-holds/before-desktop.webp" width="100%" alt="A cream page with a serif heading, three tabs and a checklist of holds in outlined rows."></td>
    <td width="50%"><img src="library-holds/after-desktop.webp" width="100%" alt="A dark green panel with the count of holds ready and a shelf drawn as book spines in four sections, above a table of holds in shelf order."></td>
  </tr>
</table>

### [Climbing gym pricing](climbing-gym-pricing/README.md)

The before page is the usual four pricing cards with one marked best value. The after page opens with a punch card, three of ten holes punched and $20 a visit printed on it, then lays out the four ways in and answers the question a visitor has, which option is cheapest for how often I climb, with a slider and a chart. Big Shoulders Display for headings and Hanken Grotesk for text both load. Largest text to body text went from 2.4 to 8.53 and outlined boxes from 13 to 1.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="climbing-gym-pricing/before-desktop.webp" width="100%" alt="A navy hero for Granite Yard above four pricing cards in a row, one marked best value."></td>
    <td width="50%"><img src="climbing-gym-pricing/after-desktop.webp" width="100%" alt="A large headline beside a ten-visit punch card with three holes punched and the price per visit printed on it, on a dark blue wall panel."></td>
  </tr>
</table>

### [Tool library landing page](tool-library-landing/README.md)

The before page is a headline, a stat card and numbered step cards. The after page draws the thing a tool library hands over: a drill on a pegboard with its loan tag, the dates and a seven-day strip filled to day 3. The headline makes the offer, the join button states the price and the opening status sits next to it. Big Shoulders Display and Atkinson Hyperlegible Next both load. Largest text to body text went from 3.84 to 7.11 and outlined boxes from 12 to 1.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="tool-library-landing/before-desktop.webp" width="100%" alt="A cream page with a headline, a statistics card and three numbered step cards."></td>
    <td width="50%"><img src="tool-library-landing/after-desktop.webp" width="100%" alt="A tall condensed headline beside a green pegboard panel with a cordless drill and its loan tag showing day 3 of 7."></td>
  </tr>
</table>

### [Envelope budget](envelope-budget/README.md)

The before page is stat cards and progress bars. The after page draws envelopes as envelopes, each filled to what is left, with a dark tick where an even pace for the day of the month would be, so an envelope running fast shows without reading a number. The amount left to spend is the largest thing on the page and logging a purchase is one panel away. Bricolage Grotesque and Hanken Grotesk both load. Graphic elements went from 0 to 8 and outlined boxes from 12 to 0.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="envelope-budget/before-desktop.webp" width="100%" alt="Three statistics cards above a grid of envelope cards with progress bars and a floating add purchase button."></td>
    <td width="50%"><img src="envelope-budget/after-desktop.webp" width="100%" alt="The amount left to spend in large figures above eight drawn envelopes, each filled to what is left with a tick at an even pace, beside a panel for logging a purchase and moving money."></td>
  </tr>
</table>

### [Observing log](observing-log/README.md)

Both pages use a red on black palette, because the request asks for night vision. The before page is two panels of text. The after page gives each queued target its own altitude arc on a shared axis from 18:00 to 06:00, with dusk and dawn shaded and a line at the time picked on the slider, and says how many are above the horizon now. Atkinson Hyperlegible Next and JetBrains Mono both load. Rendered findings went from 36 to 0.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="observing-log/before-desktop.webp" width="100%" alt="A dark red page with two outlined panels, a target list on the left and a log form on the right."></td>
    <td width="50%"><img src="observing-log/after-desktop.webp" width="100%" alt="A red on black screen with a count of targets above the horizon, a time slider, a queue of targets each with an altitude arc across the night, and a log form."></td>
  </tr>
</table>

### [Race registration](race-registration/README.md)

The before page is a tidy form in cards. The after page keeps the form, numbers its sections and adds a race bib that fills in as you type: first name, bib number, distance, surname and shirt size, with the payment summary and the one orange button under it. Big Shoulders Display and Atkinson Hyperlegible Next both load. The before page leads its stack with Segoe UI, which the audit machine does not have (`FC-RENDER-11`). Largest text to body text went from 2.51 to 4.86.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="race-registration/before-desktop.webp" width="100%" alt="A green header above a column of form cards with a payment summary card on the right."></td>
    <td width="50%"><img src="race-registration/after-desktop.webp" width="100%" alt="A numbered registration form beside a race bib that shows the runner's name, number and distance, with the payment summary and the submit button under it."></td>
  </tr>
</table>

## How these were made

- Both sides got the same request and the same deliverable line. Self-hosted font files were allowed on both sides.
- Before: a Claude Sonnet 5.5 subagent, one pass, no design skill and no checks. The eight pages were written in two batches of four.
- After: the same model following the skill as released in 0.6.0, one page per run, eight runs side by side that could not see each other's pages. Each wrote the direction first, built the page, ran `detect` and `render`, answered the judge packet, and looked at its own screenshots before it stopped.
- Typefaces on the after pages are served from the `fonts` folder next to the pages. That folder already held the nine families from the previous build, and every run picked from those.
- One run per side. No page was picked from several attempts.
- Every number on this page was measured afterwards with the same two commands on both sides.

## Results

Source counts are from `floorcraft detect`. Rendered counts are from `floorcraft render`, added up over phone, tablet and desktop widths. Surface is what the Floorcraft agent wrote in its direction.

| Example | Surface | Source, before | Source, after | Rendered, before | Rendered, after |
| --- | --- | --- | --- | --- | --- |
| [Vet clinic schedule](vet-clinic-schedule/README.md) | Admin | 0 floor, 12 reflex | 0 floor, 0 reflex | 30 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Brewery cellar](brewery-cellar/README.md) | Admin | 1 floor, 3 reflex | 0 floor, 0 reflex | 18 floor, 1 reflex, 4 finish | 0 floor, 7 reflex, 0 finish |
| [Library holds desk](library-holds/README.md) | Admin | 0 floor, 7 reflex | 0 floor, 0 reflex | 0 floor, 1 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Climbing gym pricing](climbing-gym-pricing/README.md) | Marketing | 0 floor, 14 reflex | 0 floor, 0 reflex | 6 floor, 9 reflex, 3 finish | 0 floor, 0 reflex, 0 finish |
| [Tool library landing page](tool-library-landing/README.md) | Marketing | 0 floor, 6 reflex | 0 floor, 0 reflex | 6 floor, 2 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Envelope budget](envelope-budget/README.md) | Product | 0 floor, 5 reflex | 0 floor, 0 reflex | 3 floor, 1 reflex, 2 finish | 0 floor, 0 reflex, 0 finish |
| [Observing log](observing-log/README.md) | Product | 0 floor, 3 reflex | 0 floor, 0 reflex | 30 floor, 6 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Race registration](race-registration/README.md) | Product | 0 floor, 6 reflex | 0 floor, 0 reflex | 0 floor, 1 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |

Across the eight pairs the before pages have 57 source findings and 123 rendered findings. The after pages have 0 and 7.

## What this does not show

- These are examples, not a benchmark. Eight pairs, one run each, one model.
- The after agents ran the checks on their own work, so low after counts are expected. The counts show the checks were satisfied, not that the page is good.
- A clean count is not a clean page. When this set was built the brewery page reported nothing and still cut off text at phone width, where its two-column tank grid is wider than the column it sits in. Its agent did not catch it in the look pass. `FC-RENDER-04` was extended afterwards to report text that runs past its card or sits under the next one, which is why that page now has rendered findings. The page is left as built.
- A model reviewer graded the first screens against shipped products of the same kind: about 6 of 10 for the previous set and 6.4 for this one, from 5.5 to 7.5, with two pages lower than before. One reviewer run each, so the gap is inside the noise. The habits it named last time are gone and it named new ones, the shared typeface and hue above among them.
- A separate design linter flagged tight padding on the climbing, tool library and race registration pages. Nothing was changed in response, because the pages are specimens.
- The runs converged without seeing each other. Five of the eight pages use Atkinson Hyperlegible Next and four chose a green palette. Each choice has a reason in its direction, and the set still reads as one hand.
- The judge is the same model grading itself. Each example lists the rubrics it scored low or left unanswered.
- The before pages are not bad pages. Several are tidy and usable. The difference is mostly a typeface that renders, a color plan, and one drawn element that belongs to the product and carries its data.
- The rendered audit loads the page and measures it. It does not click through flows, so forms, dialogs and filters were not exercised.
- `FC-RENDER-11` depends on the fonts installed where the audit ran, which was a Linux machine. Its five hits on the before pages are Georgia, Trebuchet MS, Palatino Linotype and Segoe UI, faces that ship with Windows or macOS. A visitor on Linux or Android sees the fallback, but on Windows several of those hits would not fire.
- The four advisory metrics are counts. The graphic count misses elements drawn with CSS, which is why the vet schedule and the race registration show 0 with a timeline and a bib on them.
- Nobody outside this project has reviewed these pages. Whether an after page looks better is a judgment you can make from the screenshots.

## Typefaces

The after pages use six open source families: Atkinson Hyperlegible Next, Big Shoulders Display, Bricolage Grotesque, Hanken Grotesk, JetBrains Mono and Spline Sans Mono. Each folder under [fonts](fonts) holds one Latin variable file and its SIL Open Font License. The before pages use system fonts, which was the model's own choice.