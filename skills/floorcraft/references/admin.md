# Admin screens

An admin screen is a place to finish a job. The first viewport answers "is this fine?" or "what do I do next?" It does not introduce the product.

Read this before generate when the surface is admin. The dials start at variance 4, motion 2, density 8.

## The shell

Decide what scrolls before you draw anything. The navigation stays put. The main region scrolls. If the document scrolls, a long table takes the navigation with it.

- Sidebar around 240–260px, solid paper, a 1px border, no floating shell and no outer radius.
- It collapses to an icon rail on a roomy desktop only when the product needs the width. Under 768px it becomes a drawer.
- Persist the collapsed state somewhere the server can read, so a rendered page does not flash the wrong width.
- The header is the page title, one primary action, and search when the page has a list. Filters live in the page, not in the chrome.
- One filled button. The rest are quiet.

## Hierarchy

One headline figure, then its comparison, then the breakdown. A reader should know whether things are fine before they ask why.

Four equal metric cards are `FC-STRUCT-02`. A page that is only those cards is `FC-STRUCT-05`. Sparkline-on-every-card is decoration. Use a chart when it answers one question, and put the same values in text (`FC-DATA-01`).

## Tables and cards

Scan, compare, or select: a table. Browse a handful of rich objects: a list or a card. Two hundred cards is a table with the alignment removed.

A usable table has:

- A real header row, sentence case, not tracked capitals.
- Sort on the columns people actually sort.
- Row selection that survives a page change, when bulk actions exist.
- Pagination or virtualization past about 50 rows.
- Tabular figures in amount and count columns.
- A sticky header only when the shell scroll is the main region, not a second sticky under the app header.
- An empty body that is not a broken table. See states below.

Filters that change the rows belong in the address bar: status, range, query, page. A saved view is a feature when the product has one, not a default.

## States

Every list and every panel can be loading, empty, filtered empty, failed, or forbidden.

- Loading matches the layout that will arrive. A spinner in a blank page is not a loading state.
- Empty, because this account has never had data: the next action. "Create the first invoice."
- Filtered empty: what the filter removed, and a way to widen it. Do not reuse the empty sentence (`FC-STATE-01`).
- Error: what failed and how to retry. No apology.
- Permission: what they cannot do, and who can. Do not hide the navigation and leave a blank main.

## Density

Body text at 13–14px is right for a tool when contrast holds at 4.5:1. Do not set a dashboard in a marketing size scale.

- Controls 32–40px tall. Hit targets can be larger than the visible control.
- Row height around 36–44px.
- Space on a 4px scale: 4, 8, 12, 16, 24, 32. Optical alignment beats a measurement that looks off.
- Separate with a hairline, not with a card inside a card.
- A badge appears only when the count is real.

## Copy

Sentence case. The button says the outcome: "Send invoice," not "Submit." Status is a word. Sample rows are labeled as sample. Do not invent a revenue number to make the chart look alive (`FC-HONEST-01`).

## Motion

Almost none. Command palette, row selection, and filter changes are instant. A button can darken or shift color in 100–160ms. A drawer can take 200–300ms. Nothing fades in because the route loaded. See [motion.md](motion.md).

## Recommended 21st searches

Search structure, then restyle. Do not install a theme file over the project tokens. Record author, URL, and license in `DESIGN.md`. The procedure is in [twenty-first.md](twenty-first.md).

Shell. `floorcraft search --q "collapsible dashboard sidebar"`. Keep a fixed nav, a main region that scrolls on its own, and a drawer below 768px. Drop the snippet's background, font, radius, and shadow.

Table. `floorcraft search --q "data table sort filter pagination"`. Keep search, sort, row selection, pagination, and an expandable row when the product has a detail. Put filter state in the query string. Drop decorative row motion.

Filters. `floorcraft search --q "filter bar chips"`. Keep chips that map to real fields, a clear action, and a count of active filters. A saved view stays out unless the product already has saved views.

When the license is unclear or the key cannot retrieve code, use the shadcn sidebar block, TanStack Table, and the chart component the project already has. That is the fallback, and it is a complete way to build the screen.
