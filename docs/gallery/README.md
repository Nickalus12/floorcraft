# Example gallery

Eight requests, each built twice by the same model: once from the request alone, and once with the Floorcraft skill. Every page is a single HTML file you can open from disk. The original work-order demo is in [docs/demo](../demo).

## How these were made

- Each request is a few sentences, the kind a person types. The exact text is on each example's page.
- Before: Claude Sonnet 5.5, running as a Claude Code subagent, got the request and was told to write the page in one pass without any design skill or checks.
- After: the same model got the same request with Floorcraft 0.5.2 and was told to follow the skill. That means a written direction before any code, then the detector, the rendered audit and the judge, with at most two repair rounds.
- One run per side. No run was repeated and no page was edited by hand afterwards.
- The counts below come from running `floorcraft detect` and `floorcraft render` on both files after the agents finished.
- All eight requests and all sixteen pages are shown. None was left out.

## Results

Source counts are from `floorcraft detect`. Rendered counts are from `floorcraft render`, added up over phone, tablet and desktop widths. Surface is what the Floorcraft agent wrote in its direction.

| Example | Surface | Source, before | Source, after | Rendered, before | Rendered, after |
| --- | --- | --- | --- | --- | --- |
| [Veterinary clinic front desk](vet-clinic-schedule/README.md) | Product | 0 floor, 10 reflex | 0 floor, 0 reflex | 30 floor, 0 reflex, 1 finish | 0 floor, 0 reflex, 0 finish |
| [Brewery cellar board](brewery-cellar/README.md) | Admin | 0 floor, 4 reflex | 0 floor, 0 reflex | 12 floor, 0 reflex, 5 finish | 0 floor, 0 reflex, 0 finish |
| [Library holds desk](library-holds/README.md) | Admin | 1 floor, 8 reflex | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Climbing gym pricing](climbing-gym-pricing/README.md) | Marketing | 0 floor, 7 reflex | 0 floor, 0 reflex | 6 floor, 2 reflex, 3 finish | 0 floor, 0 reflex, 0 finish |
| [Tool library landing page](tool-library-landing/README.md) | Marketing | 0 floor, 4 reflex | 0 floor, 0 reflex | 9 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Envelope budget, month view](envelope-budget/README.md) | Product | 0 floor, 4 reflex | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 2 finish |
| [Astronomy club observing log](observing-log/README.md) | Product | 0 floor, 2 reflex | 0 floor, 0 reflex | 30 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |
| [Trail race registration](race-registration/README.md) | Product | 0 floor, 5 reflex | 0 floor, 0 reflex | 0 floor, 0 reflex, 0 finish | 0 floor, 0 reflex, 0 finish |

Across the eight pairs the before pages have 45 source findings and 98 rendered findings. The after pages have 0 and 2.

## What this does not show

- This is a set of examples, not a benchmark. It is one model, one run per side, and eight requests picked for this gallery. `scripts/evals.mjs` is the place for measured claims.
- The after agent ran the same detector and rendered audit on its own work, so a clean result there is the loop doing its job, not an independent test. The before counts and the screenshots carry the information.
- Most of what differs between the pairs is not in the counts. Layout, headings, sample data and the choice of one primary action are judged rules, and the judge is the agent's own model reading a rubric. Each example's page lists the rubrics the agent failed itself on and left open.
- The before pages are not bad pages. 33 of their 45 source findings are one reflex rule, pure white or black outside a token. 87 of their 88 floor findings are text contrast, which only the rendered audit can see.
- The rendered audit loads each page once per width. It does not click, so dialogs, filters and form submission were not exercised on either side.
- These pages have not had an outside review. Whether an after page is better is for you to judge from the screenshots.

## The pairs

### Veterinary clinic front desk

> Build the front-desk page for a small veterinary clinic. Staff keep it open all day to see today's appointments, check patients in, and spot no-shows and pets with an overdue vaccination. The clinic has three vets and about forty appointments a day.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="vet-clinic-schedule/before-desktop.webp" width="100%" alt="A clinic front-desk page with a dark green header, six equal count tiles, pill filters, and appointments stacked as rounded cards with a colored left edge and small pale status tags."></td>
    <td width="50%"><img src="vet-clinic-schedule/after-desktop.webp" width="100%" alt="The same front desk as one table: a heading with the date and count, filter tabs with counts, columns for time, patient, vet, reason, vaccine and status, a row tinted for a late patient, a line marking the current time, and one filled button for adding a walk-in."></td>
  </tr>
</table>

The before page counts the day in six tiles and draws forty appointments as cards with a colored edge. The after page is one schedule table with a line at the current time, and late, waiting and vaccine-overdue are counted filters on that table. [Request, findings, phone screenshots and files](vet-clinic-schedule/README.md).

### Brewery cellar board

> Build the cellar page for a small craft brewery. The brewer needs to see every fermentation tank, which batch is in it, how far along it is, and which tanks need attention today: a gravity reading that is due, a temperature out of range, or a batch ready to package. There are twelve tanks.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="brewery-cellar/before-desktop.webp" width="100%" alt="A brewery cellar page on a cream background: a pale orange banner listing seven attention items, pill filters, and a grid of tank cards, each with a progress bar, three figures and a colored status tag."></td>
    <td width="50%"><img src="brewery-cellar/after-desktop.webp" width="100%" alt="The same cellar as a table: the heading says 6 of 12 tanks need attention today, filter buttons carry counts, and each tank row shows batch, fermentation progress, gravity against target, temperature against range, an attention tag and a log reading button."></td>
  </tr>
</table>

The before page lists the day's problems in a banner and then repeats each tank as a card in a four-column grid. The after page states the count in the heading, turns the three kinds of attention into counted filters, and puts all twelve tanks in one table. [Request, findings, phone screenshots and files](brewery-cellar/README.md).

### Library holds desk

> Build the holds desk page for a public library branch. Each morning staff pull requested books from the shelves, mark them ready for pickup, and deal with holds that expire today. On a normal day there are about sixty holds to pull.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="library-holds/before-desktop.webp" width="100%" alt="A library holds page with a dark green header, a search box and four joined filter buttons, then a long list of cards with a green left edge, each with a title, a surname and a filled Mark ready button."></td>
    <td width="50%"><img src="library-holds/after-desktop.webp" width="100%" alt="The same holds desk: a heading and a progress line for holds ready, a panel of six holds that expire today with Extend and Release buttons, then a table grouped by shelf area with checkboxes, call numbers in monospace, hold ids and card numbers."></td>
  </tr>
</table>

The before page is sixty identical cards, each with its own filled button. The after page puts today's expiring holds first with their two decisions, then lists the rest grouped by shelf area in walking order with checkboxes and one filled button for the whole selection. [Request, findings, phone screenshots and files](library-holds/README.md).

### Climbing gym pricing

> Build the membership and pricing page for an indoor climbing gym. It sells a day pass, a ten-visit punch card, a monthly membership and a student rate. Visitors want to know what each one includes, what gear rental costs, and how cancelling works.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="climbing-gym-pricing/before-desktop.webp" width="100%" alt="A climbing gym pricing page with a dark banner heading, then four equal plan cards with a price, a bullet list and a filled button each, one card outlined in orange with a small uppercase label, and a gear rental table below."></td>
    <td width="50%"><img src="climbing-gym-pricing/after-desktop.webp" width="100%" alt="The same pricing page on dark navy: a large heading, a sentence giving all four prices, and a bar comparison of what one visit costs on each plan when climbing eight times a month, with the monthly and student rows in yellow."></td>
  </tr>
</table>

The before page is four equal plan cards, each with its own filled button. The after page opens with what one visit costs on each plan, gives the monthly plan the only accent, and says that every price is sample content. [Request, findings, phone screenshots and files](climbing-gym-pricing/README.md).

### Tool library landing page

> Build the landing page for a neighborhood tool lending library run by volunteers. It should explain how borrowing works, what membership costs, when it is open, and get people to sign up.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="tool-library-landing/before-desktop.webp" width="100%" alt="A tool library landing page with a solid orange banner, a short heading, a dark Sign up button, and four numbered step cards on a cream background."></td>
    <td width="50%"><img src="tool-library-landing/after-desktop.webp" width="100%" alt="The same landing page with a black top section: a large condensed heading, a paragraph on how membership works, a yellow Join the library button, and a paper loan tag showing an example tool, the day out, the day due and what is packed with it."></td>
  </tr>
</table>

The before page is an orange banner, a row of numbered step cards and a membership section. The after page leads with an example loan tag in place of a stock picture, labels its prices and hours as sample, and has one filled button. [Request, findings, phone screenshots and files](tool-library-landing/README.md).

### Envelope budget, month view

> Build the month view for a personal envelope budgeting app. The person sees what is left in each envelope, moves money from one envelope to another, and logs a purchase quickly.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="envelope-budget/before-desktop.webp" width="100%" alt="A budget month page with three equal total tiles, a filled Log purchase button beside an outlined Move money button, and six envelope cards each with a colored progress bar and an amount left."></td>
    <td width="50%"><img src="envelope-budget/after-desktop.webp" width="100%" alt="The same month view: one large figure for money left with the daily amount it allows, a line saying which envelope is over with a link to cover it, a ruled list of envelopes with a bar, an amount and a Move button each, and an open purchase form with one filled button."></td>
  </tr>
</table>

The before page puts three total tiles above a stack of envelope cards and hides both forms behind buttons. The after page leads with the one figure and what it means per day, names the envelope that is over with a link to cover it, and keeps the purchase form open beside the list. [Request, findings, phone screenshots and files](envelope-budget/README.md).

### Astronomy club observing log

> Build the tonight's session screen for an amateur astronomy club's observing log. Members use it outdoors at the telescope in the dark. They queue targets for the night, log an observation with the seeing conditions, and check what is still above the horizon before dawn.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="observing-log/before-desktop.webp" width="100%" alt="An observing log page in red text on black: a single centered column with a card titled Up before dawn, two inputs for latitude and dawn time, and a list of nine sky objects with their altitude."></td>
    <td width="50%"><img src="observing-log/after-desktop.webp" width="100%" alt="The same screen in dim salmon on brown-black: a heading saying 5 targets queued and 1 logged, a queue table with when each target is up, its peak altitude and status, and beside it a form to log an observation with seeing and transparency as five large buttons each."></td>
  </tr>
</table>

Both pages chose red on black for night vision, which is the right answer for a telescope. The before page is a single column of cards that opens on latitude and dawn inputs. The after page puts the queue and the log form side by side and states the session in its heading. [Request, findings, phone screenshots and files](observing-log/README.md).

### Trail race registration

> Build the registration form for a community trail race. It collects the runner's details, the distance (5 km or 10 km), shirt size, an emergency contact and a signed waiver, and shows a payment summary. Show what happens when a field is wrong and what the runner sees after submitting.

<table>
  <tr><th>Before</th><th>After, with Floorcraft</th></tr>
  <tr>
    <td width="50%"><img src="race-registration/before-desktop.webp" width="100%" alt="A race registration form in one narrow column: a heading, then boxed groups for runner, distance, shirt and emergency contact, with required fields marked by asterisks."></td>
    <td width="50%"><img src="race-registration/after-desktop.webp" width="100%" alt="The same form in two columns: runner fields in a grid with helper text, distance options with climb and cutoff times, and a summary panel on the right above one filled Register and pay button. A strip at the top switches between blank, with mistakes and after submitting."></td>
  </tr>
</table>

The before page is a single column of boxed field groups. The after page keeps an entry summary beside the form, so the total is visible before the button, and adds a strip at the top to switch between the blank, mistaken and submitted states. [Request, findings, phone screenshots and files](race-registration/README.md).

