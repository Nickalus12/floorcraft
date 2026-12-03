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
- Empty, because this account has never had data: the next action. "Create the first invoice." A table with no zero-row branch is `FC-STATE-03`.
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

## Start from shadcn

This is the default when the project already uses shadcn, and the default fallback when a 21st pull is missing, out of quota, or license-unclear. Prefer it over drawing a shell from memory.

New projects created with current `shadcn` use Base UI primitives. Radix is still supported (`shadcn init -b radix` or `shadcn init --base radix`). Read `components.json` and match it. Do not migrate a working Radix app to Base UI as part of a screen. Do not mix Base UI `render` props with Radix `asChild` in the same tree.

Blocks follow the project's primitive. `npx shadcn@latest add sidebar` and `npx shadcn@latest add dashboard-01` pick the variant the project was initialized with.

### Shell

Add the sidebar primitive, then compose it:

`SidebarProvider` wraps `Sidebar` and the scrolling main. The provider writes a `sidebar_state` cookie so the server render does not flash the wrong width. Cmd/Ctrl+B toggles it. The default width is 16rem, inside the 240–260px range.

Use `variant="sidebar"`. Collapse with `collapsible="icon"` on a wide desktop only when the product needs the width. Under the mobile breakpoint the primitive already becomes a sheet. Do not add a second drawer.

`variant="inset"` and `variant="floating"` are `FC-STRUCT-06`. `dashboard-01` ships inset, and polished starters such as [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin) default to it too. That floating card on a tinted field is the scaffold. Keep `sidebar` unless `DESIGN.md` waives the rule because the product is a canvas.

Map `--sidebar`, `--sidebar-foreground`, `--sidebar-border`, and the rest onto the project tokens. Leaving the registry's neutral oklch scale beside a brand palette is a second theme.

The primitive animates its own width. Do not rewrite `components/ui/sidebar.tsx` to satisfy the detector, and do not copy that transition into the page. At the top of that file only:

```tsx
// floorcraft-ignore-file FC-MOTION-02 the sidebar primitive animates its own width
```

A file ignore covers the whole file. A line ignore covers the next line. An unused file ignore fails `--report-unused-ignores`.

### dashboard-01 is wiring, not a layout

`npx shadcn@latest add dashboard-01` is a useful wiring sample: provider, inset sidebar, a header, four section cards, one area chart, a TanStack table. Keep the provider, the header shape (title plus one primary action), and the table's sort, filter, pagination, and selection.

Delete the rest of the sample:

- `SectionCards`. Four equal metrics, each with a `+12.5%` badge and a `bg-gradient-to-t from-primary/5` wash. That is `FC-STRUCT-02`, `FC-STRUCT-05`, and `FC-COLOR-09`. One figure, then the table.
- `variant="inset"` and `SidebarInset`, unless waived.
- Navigation `url: "#"`. That is `FC-NAV-01`. Point each item at a route.
- The sample user `name: "shadcn"` and `m@example.com`. That is `FC-HONEST-01`. The docs sidebar example still says Acme Inc. Same rule.
- The second icon set. The block imports Tabler while the rest of shadcn uses lucide. One set for the screen (`FC-ICON-03`, finish).
- Drag-to-reorder on the table, unless reordering rows is the job.
- The sample numbers. Label anything that remains as sample, or replace it with the real query.

### Table

`npx shadcn@latest add table`, then TanStack Table. This is the table path even when you also searched 21st.

- Column sort, a filter for the fields people actually use, pagination or virtualization past about 50 rows.
- Put search, status, range, and page in the URL. `nuqs` (`useQueryStates`) is the usual helper. The router’s search params are enough when the project has no nuqs. [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin) v2 syncs table state to the query string. [Chronicle](https://github.com/shadcnstore/chronicle) keeps filters, saved views, and bulk undo in the address bar behind one data adapter. Take the behavior. Do not take either project's theme, and do not keep satnaing's inset default.
- Row selection survives a page change. The bulk bar names the count, offers the action, and clears on Escape. Announce the count with `aria-live`.
- A reversible bulk action offers undo (a sonner action that restores the rows). A destructive delete asks for a typed confirm, the way satnaing's toolbar does. A toast that only says "deleted" is not an undo (`FC-ACT-01`). The confirm names the action and the record on the title and on the button (`FC-ACT-02`).
- Empty, because there is no data, and empty because the filter removed every row, are different sentences.

Do not wrap the table in a card that is itself inside the page card.

### The rest of the shell

- Command palette: `npx shadcn@latest add command` (cmdk). Opens instantly. Items come from the same route list as the sidebar. No open animation. Theme switching can live here. A second, decorative nav cannot.
- Charts: the shadcn chart block is Recharts. One chart, one question, and the same values in text. Skip the chart when the table already answers the question.
- Forms: the project's Field components. Label above the control. Errors on the field.
- Empty: a short block with the next action. The shadcn empty block is fine once the sample illustration and the sample sentence are gone.
- Loading matches the table or the form that will arrive. Permission states name what is blocked and who can grant it. The sidebar stays.

## Recommended 21st searches

Search structure, then restyle onto the project tokens, including the sidebar variables if the project is shadcn. If the project is Base UI, adapt the snippet off Radix `asChild`. Record author, URL, and license in `DESIGN.md`. The procedure is in [twenty-first.md](twenty-first.md).

Shell. `floorcraft search --q "collapsible dashboard sidebar"`. Keep a fixed nav, a main region that scrolls on its own, and a drawer below 768px. Drop the snippet's background, font, radius, and shadow. If the license is unclear, stop and use the shadcn sidebar above.

Table. `floorcraft search --q "data table sort filter pagination"`. Keep search, sort, row selection, pagination, and an expandable row when the product has a detail. Put filter state in the query string. Drop decorative row motion. The shadcn data table plus TanStack Table is the fallback and is preferred when the license is unclear.

Filters. `floorcraft search --q "filter bar chips"`. Keep chips that map to real fields, a clear action, and a count of active filters. A saved view stays out unless the product already has saved views.

## Tells that survive a polished shadcn dashboard

These still show up after the purple gradient is gone:

- Inset or floating sidebar as the unexamined default (`FC-STRUCT-06`).
- Four section cards with a primary wash and a percent badge (`FC-STRUCT-02`, `FC-COLOR-09`).
- `href="#"` or `url: "#"` (`FC-NAV-01`).
- Scaffold identity: Acme, `name: "shadcn"`, `m@example.com` (`FC-HONEST-01`).
- Two icon libraries on one screen.
- A command palette whose items are not the real routes.
- Filters that reset on refresh because they live in component state.
- One empty sentence for "no rows" and "no rows match".
- A bulk delete that cannot be undone and does not ask.
