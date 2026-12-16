# Reflex rules

Reflex rules are defaults a model falls into. DESIGN.md can waive one with a reason. 50 rules. The index is [../floor.md](../floor.md).

## Contents

- [FC-COLOR-03](#fc-color-03) Pure #fff or #000 in a component, outside a token file.
- [FC-TYPE-01](#fc-type-01) Small type set in uppercase with wide letter-spacing.
- [FC-CHROME-02](#fc-chrome-02) Metadata joined with middle dots, as in Billing · Active · USD.
- [FC-STRUCT-03](#fc-struct-03) Three equal columns, each an icon tile over a title.
- [FC-STRUCT-04](#fc-struct-04) Numbered markers such as 01 / 02 on content that is not a sequence.
- [FC-STRUCT-05](#fc-struct-05) Three or more same-sized stat cards in a grid, and nothing on the page a person can scan or select.
- [FC-RADIUS-01](#fc-radius-01) A radius of 20px or more, including rounded-3xl, on a container.
- [FC-COLOR-04](#fc-color-04) shadow-2xl, or a zero-offset glow shadow.
- [FC-COLOR-05](#fc-color-05) Tailwind indigo or violet in the 400–700 range used as a brand color.
- [FC-COLOR-06](#fc-color-06) Cream paper, a serif display face, and a terracotta accent, together.
- [FC-COLOR-07](#fc-color-07) A near-black field with a single acid green or lime accent.
- [FC-COLOR-08](#fc-color-08) Gradient text, including bg-clip-text on a gradient.
- [FC-TYPE-03](#fc-type-03) Inter, Roboto, Open Sans, Poppins, Lato, or Arial, unless DESIGN.md allowlists the face.
- [FC-TYPE-04](#fc-type-04) Monospace on a label that is also uppercase or tracked.
- [FC-TYPE-05](#fc-type-05) More than two font families in one file.
- [FC-MOTION-04](#fc-motion-04) Three or more fade-up or slide-in load animations in one file.
- [FC-MOTION-05](#fc-motion-05) A card, tile, or panel that rises, scales, or gains a shadow on hover, with no link, button, or click handler on it or around it.
- [FC-MOTION-06](#fc-motion-06) ease-in, or a bounce, on interface motion.
- [FC-MOTION-07](#fc-motion-07) A counter or tween component wraps a KPI, a total, or a row figure and runs it from zero, or from the last value, over a few hundred milliseconds on mount.
- [FC-COPY-02](#fc-copy-02) An eyebrow class or label sitting above a heading to announce it.
- [FC-COPY-03](#fc-copy-03) “Learn more” or “Get started” as the action.
- [FC-ICON-02](#fc-icon-02) An icon inside a colored rounded tile.
- [FC-CHROME-03](#fc-chrome-03) A 8px colored dot used as a status.
- [FC-STRUCT-06](#fc-struct-06) A sidebar with variant inset or floating.
- [FC-NAV-01](#fc-nav-01) A navigation href or url whose entire value is #.
- [FC-COLOR-09](#fc-color-09) A gradient wash from the primary color across a card, including bg-gradient-to-t from-primary/5.
- [FC-COPY-06](#fc-copy-06) The h1 reads the same as the navigation item marked current beside it: Tickets under Tickets, Settings under Settings, Dashboard on the dashboard.
- [FC-COPY-07](#fc-copy-07) A muted line under a heading that says the heading again in more words: "Manage your carrier accounts", "View and track all your orders in one place".
- [FC-COPY-08](#fc-copy-08) A dashboard that opens with "Welcome back, Sam" or "Good morning", often with "Here’s what’s happening today" under it.
- [FC-COPY-09](#fc-copy-09) Toasts and notices such as "Saved successfully!" or "Success!", headings that end in "!", or errors that open with "Oops", "Whoops", or "Sorry".
- [FC-COPY-10](#fc-copy-10) {rows.length} results, {count} members, "1 days ago".
- [FC-CHROME-06](#fc-chrome-06) A card, panel, or notice with a thick border or inset shadow on one side only, in an accent or status color, and rounded corners on the same element.
- [FC-A11Y-04](#fc-a11y-04) A raw input or textarea with no label, no aria-label, and no id, in a file that has no label at all.
- [FC-A11Y-05](#fc-a11y-05) onClick on a div, span, tr, or td with no role, no tabIndex, and no key handler.
- [FC-A11Y-06](#fc-a11y-06) A Checkbox in a file with a table, with no aria-label, aria-labelledby, or id.
- [FC-ACT-01](#fc-act-01) A click, select, or submit handler named delete, remove, or destroy, in a file that sends the request and has no dialog, no confirm, and no undo.
- [FC-ACT-02](#fc-act-02) A dialog that asks “Are you sure?” or answers with Yes, No, OK, or Confirm.
- [FC-NAV-02](#fc-nav-02) A list or table whose filters, sort, page, tab, or selected record live in useState and never reach the address bar.
- [FC-NAV-03](#fc-nav-03) The navigation holds a link to the route on screen, and that link carries no aria-current and looks like its siblings.
- [FC-STATE-04](#fc-state-04) A submit button with disabled bound to the form being invalid or incomplete, and no message saying what is missing.
- [FC-STATE-05](#fc-state-05) A form whose invalid fields are reported by a toast, an alert banner, or a generic message, with nothing on the fields.
- [FC-ACT-03](#fc-act-03) An edit form, drawer, or dialog that tracks dirty state nowhere and closes on Escape, the backdrop, or a link without asking.
- [FC-ACT-04](#fc-act-04) Delete, Remove, or Void drawn in the filled accent beside Save, or a confirm dialog that focuses the destructive button.
- [FC-ACT-05](#fc-act-05) A disabled button or menu item with no visible text, tooltip, or helper line that says what unlocks it.
- [FC-ACT-06](#fc-act-06) Row or card actions with opacity-0 or hidden at rest and revealed by group-hover alone.
- [FC-A11Y-07](#fc-a11y-07) An onPaste handler that calls preventDefault, or a field that rejects pasted text.
- [FC-A11Y-09](#fc-a11y-09) A table header that sorts on click through an onClick on the th, or an arrow icon, with no button inside and no aria-sort.
- [FC-COLOR-10](#fc-color-10) A dark theme or dark class that swaps tokens but never sets color-scheme, so scrollbars, native selects, date pickers, and autofill render light.
- [FC-DATA-04](#fc-data-04) A +12% or an arrow next to a figure, or a sparkline in every tile, with no period or comparison in the tile, its label, or its column header.
- [FC-A11Y-12](#fc-a11y-12) An element sets tabIndex greater than 0, or an anchor handles onClick without an href.

## FC-COLOR-03

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Pure #fff or #000 in a component, outside a token file.

**Why.** Untinted black and white sit apart from a tinted palette, and hard-coded values do not follow a theme switch.

**Fix.** Define paper and ink as tokens, tinted toward the accent. Components only reference the tokens.

Bad:

```
<p style={{ color: "#fff", background: "#000" }}>
```

Good:

```
<p className="bg-[var(--ink)] text-[var(--paper)]">
```

## FC-TYPE-01

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Small type set in uppercase with wide letter-spacing.

**Why.** The tracked eyebrow is a machine's idea of a label. It shouts and it slows reading.

**Fix.** The body face, one step smaller, sentence case, no tracking.

Bad:

```
<p className="text-xs uppercase tracking-widest">Overview</p>
```

Good:

```
<p className="text-sm text-[var(--muted)]">Collected this month</p>
```

## FC-CHROME-02

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Metadata joined with middle dots, as in Billing · Active · USD.

**Why.** The dot string is a template. It hides which part is the status and which part is a fact.

**Fix.** Put each fact in its own column, or on its own line. A status is a word.

Bad:

```
<p>Route 12 · Active · 6 stops</p>
```

Good:

```
<td>Awaiting pickup</td>
```

## FC-STRUCT-03

**Tier.** reflex. **Surfaces.** admin, marketing. **Check.** static.

**Tell.** Three equal columns, each an icon tile over a title.

**Why.** The feature triplet is the landing-page default, and it is just as empty inside a product.

**Fix.** Vary the structure, or replace the tiles with the actual objects: tickets, shipments, people.

Bad:

```
<div className="grid grid-cols-3"><div className="rounded-lg bg-indigo-100 p-3">
```

Good:

```
<table>…real rows…</table>
```

## FC-STRUCT-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Numbered markers such as 01 / 02 on content that is not a sequence.

**Why.** The numbers imply an order the content does not have.

**Fix.** Use them only for a real sequence: steps, a timeline, a ranked list. Otherwise delete them.

Bad:

```
<p>01 / 02</p>
```

Good:

```
<ol><li>Connect the carrier account</li><li>Print the first label</li></ol>
```

## FC-STRUCT-05

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** Three or more same-sized stat cards in a grid, and nothing on the page a person can scan or select.

**Why.** Equal cards say every number matters equally, and the person still has to find the row. The cards removed the alignment that would have helped.

**Fix.** Keep one figure if it answers “is this fine?”, with its comparison. Then a table or list for everything they might scan or select. Waive this in DESIGN.md if the grid is a real matrix.

Bad:

```
<div className="grid grid-cols-4"><Card>Open tickets</Card><Card>Median reply</Card><Card>Breached</Card><Card>CSAT</Card></div>
```

Good:

```
<table><tbody><tr><td>Pallet jack, aisle 4</td><td className="text-right tabular-nums">3</td></tr></tbody></table>
```

## FC-RADIUS-01

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A radius of 20px or more, including rounded-3xl, on a container.

**Why.** One huge radius on everything is the soft-card kit. It flattens hierarchy.

**Fix.** Choose one radius for controls and a smaller one, or none, for surfaces, and keep them. Pills are for tags and toggles. Waive a single display shape in DESIGN.md.

Bad:

```
<div className="rounded-3xl" />
```

Good:

```
<button className="rounded-md" />
```

## FC-COLOR-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** shadow-2xl, or a zero-offset glow shadow.

**Why.** The shadow is doing the job of a background color, and it reads as a template.

**Fix.** A 1px border, or one shadow with offset and a small blur. No colored halo.

Bad:

```
<div className="shadow-2xl" />
```

Good:

```
<div className="border border-[var(--line)]" />
```

## FC-COLOR-05

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Tailwind indigo or violet in the 400–700 range used as a brand color.

**Why.** Those are the framework defaults. They are not a palette until someone mixes one.

**Fix.** Name the colors in DESIGN.md, each with a role and a reason from the product. Map the accent to a CSS variable. Waive this if indigo is the existing brand.

Bad:

```
<button className="bg-indigo-600" />
```

Good:

```
<button className="bg-[var(--accent)]" />
```

## FC-COLOR-06

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Cream paper, a serif display face, and a terracotta accent, together.

**Why.** This combination replaced purple gradients as the tasteful default. It is still a default when the brief did not ask for it.

**Fix.** Move one axis: the accent first. Keep it only when DESIGN.md says the brand is this, on purpose.

Bad:

```
background #F4F1EA; color #D97757; font-family: Georgia, serif
```

Good:

```
paper #eef1f4; accent #24476b; font-family: "Source Sans 3", sans-serif
```

## FC-COLOR-07

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A near-black field with a single acid green or lime accent.

**Why.** It is the other automatic “bold” theme. It does not come from the product.

**Fix.** Choose the dark paper and the accent separately, from the material of the product, or stay on a light tool surface.

Bad:

```
background #0B0B0B; color #CCFF00
```

Good:

```
background #1b1e22; accent #c98a2b; color-scheme: dark
```

## FC-COLOR-08

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Gradient text, including bg-clip-text on a gradient.

**Why.** The words become a decoration. They are harder to read and they look generated.

**Fix.** One solid color. If the heading needs emphasis, change size or break the line.

Bad:

```
<p className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text" />
```

Good:

```
<h1 className="text-[var(--ink)]">Shift handover</h1>
```

## FC-TYPE-03

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Inter, Roboto, Open Sans, Poppins, Lato, or Arial, unless DESIGN.md allowlists the face.

**Why.** These are the faces a model reaches for on every project. The product loses its voice.

**Fix.** One family, or two that are obviously different. Allowlist a real brand face instead of pretending it is not the default.

Bad:

```
<h1 className="font-['Inter']">
```

Good:

```
font-family: "IBM Plex Sans", sans-serif
```

## FC-TYPE-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Monospace on a label that is also uppercase or tracked.

**Why.** Mono-as-costume is a stand-in for “technical.” It is not a label.

**Fix.** Labels use the body face. Mono is for code, identifiers, and figures.

Bad:

```
<a className="font-mono uppercase tracking-wide">
```

Good:

```
<td><code className="font-mono">PO-20931</code></td>
```

## FC-TYPE-05

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** More than two font families in one file.

**Why.** A third family is usually an accent nobody planned. The page starts to look assembled.

**Fix.** Display and body, or body and a mono for figures. Stop there.

Bad:

```
Inter, Georgia, and JetBrains Mono in one screen
```

Good:

```
Public Sans for text, Source Code Pro for part numbers
```

## FC-MOTION-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Three or more fade-up or slide-in load animations in one file.

**Why.** Every section arriving the same way is the generated-page entrance. In an admin it also slows a screen people open all day.

**Fix.** No load choreography on admin. Keep feedback motion: a press, an open, a value the person changed. On a marketing page, one entrance moment, then stop.

Bad:

```
<section className="fade-in-up" /><section className="fade-in-up" />
```

Good:

```
<main>The work is visible on first paint.</main>
```

## FC-MOTION-05

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A card, tile, or panel that rises, scales, or gains a shadow on hover, with no link, button, or click handler on it or around it.

**Why.** Hover is a promise that a click will do something. On a dense screen every inert tile twitches as the pointer crosses it, and people learn to ignore the cue where it is real.

**Fix.** Leave static surfaces still. If the card opens something, make the whole card the link and keep a quiet hover. A row tint that helps the eye track across a table is fine. It does not lift.

Bad:

```
<div className="rounded-md border p-4 hover:-translate-y-1 hover:shadow-lg">Late shipments</div>
```

Good:

```
<a href="/shipments?status=late" className="block rounded-md border p-4 hover:bg-[var(--hover)]">Late shipments</a>
```

## FC-MOTION-06

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** ease-in, or a bounce, on interface motion.

**Why.** ease-in delays the moment the person is watching. Bounce on a frequent control makes the tool feel slow.

**Fix.** ease-out for enter, exit, and press. Keep feedback short: about 100ms for a press, a few hundred for a panel. No animation on something used hundreds of times a day.

Bad:

```
<p style={{ transition: "transform 400ms ease-in" }} />
```

Good:

```
transition: background-color 120ms ease-out
```

## FC-MOTION-07

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A counter or tween component wraps a KPI, a total, or a row figure and runs it from zero, or from the last value, over a few hundred milliseconds on mount.

**Why.** The reader came for the number and has to wait for it. A screen of ten counters is never still, and a screenshot taken mid-tween shows wrong figures.

**Fix.** Print the formatted value. Animate a figure only when the person changed it, keep it short, and skip it under prefers-reduced-motion.

Bad:

```
<CountUp end={stockOnHand} duration={1.2} />
```

Good:

```
<span className="tabular-nums">{qtyFormat.format(stockOnHand)}</span>
```

## FC-COPY-02

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** An eyebrow class or label sitting above a heading to announce it.

**Why.** If you delete the line and lose nothing but a name for what follows, it was an eyebrow.

**Fix.** Let the heading be the heading. A label survives only when it carries a fact the heading does not.

Bad:

```
<p className="eyebrow">Overview</p><h1>Dashboard</h1>
```

Good:

```
<h1>Vaccine stock, clinic 3</h1>
```

## FC-COPY-03

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** “Learn more” or “Get started” as the action.

**Why.** The label fits every product and tells the person nothing about what happens next.

**Fix.** Name the result: “Assign driver”, “Invite a teammate”, “Export CSV”.

Bad:

```
<a>Learn more</a>
```

Good:

```
<button>Assign driver</button>
```

## FC-ICON-02

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** An icon inside a colored rounded tile.

**Why.** The tile is a repeated decoration. It makes three unrelated facts look like a feature grid.

**Fix.** The icon alone, 16px, in the ink color. Or no icon, if the word is clear.

Bad:

```
<div className="rounded-lg bg-indigo-100 p-3"><Icon /></div>
```

Good:

```
<a><Truck /> Shipments</a>
```

## FC-CHROME-03

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A 8px colored dot used as a status.

**Why.** The dot has no name. Color is the only signal, and it fails for a lot of people.

**Fix.** Write the status. If you keep a dot, it sits with the word and the word is the accessible name.

Bad:

```
<span className="w-2 h-2 rounded-full bg-emerald-400" />
```

Good:

```
<td><Badge tone={job.state === "failed" ? "danger" : "neutral"}>{STATE_LABEL[job.state]}</Badge></td>
```

## FC-STRUCT-06

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A sidebar with variant inset or floating.

**Why.** shadcn's dashboard-01 block ships an inset sidebar, and starters such as satnaing/shadcn-admin default to it. The app becomes a card floating on a tinted field, which is the scaffold, not a decision.

**Fix.** Use variant sidebar. Collapse to icons on a wide desktop and to the primitive's sheet under the mobile breakpoint. Waive this when the product is actually a floating canvas.

Bad:

```
<Sidebar variant="inset" /><SidebarInset />
```

Good:

```
<SidebarProvider><Sidebar /><main /></SidebarProvider>
```

## FC-NAV-01

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A navigation href or url whose entire value is #.

**Why.** dashboard-01 and copied sidebars leave every item pointing at nothing. The nav looks finished and goes nowhere.

**Fix.** Point each item at a real route. An in-page link such as #main can stay. A dead # cannot.

Bad:

```
<SidebarMenuButton render={<a href="#" />}>Home</SidebarMenuButton>
```

Good:

```
<SidebarMenuButton render={<a href="/shipments" />}>Shipments</SidebarMenuButton>
```

## FC-COLOR-09

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A gradient wash from the primary color across a card, including bg-gradient-to-t from-primary/5.

**Why.** This is the section-card treatment in shadcn dashboard-01. Copied onto every metric, it is a tint instead of a hierarchy.

**Fix.** A solid card or no card. One figure can be large type on the page background.

Bad:

```
<Card className="bg-gradient-to-t from-primary/5 to-card" />
```

Good:

```
<p className="text-3xl tabular-nums">{onTime.toLocaleString()}</p>
```

## FC-COPY-06

**Tier.** reflex. **Surfaces.** admin, product. **Check.** render.

**Tell.** The h1 reads the same as the navigation item marked current beside it: Tickets under Tickets, Settings under Settings, Dashboard on the dashboard.

**Why.** The nav already says where you are, and it is on screen. The largest type on the page spends itself on a fact the reader has, and the data moves down to make room.

**Fix.** Put working context in the heading: the filter, the count, the owner, or the record. When there is nothing to add, keep the h1 for screen readers and hide it visually, or set it small, and start with the toolbar and the data.

Bad:

```
<nav><a href="/tickets" aria-current="page">Tickets</a></nav><main><h1>Tickets</h1></main>
```

Good:

```
<nav><a href="/tickets" aria-current="page" className="aria-[current=page]:font-medium">Tickets</a></nav><main><h1>Open tickets, oldest first</h1></main>
```

## FC-COPY-07

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A muted line under a heading that says the heading again in more words: "Manage your carrier accounts", "View and track all your orders in one place".

**Why.** The reader gets the same fact twice, and the second copy is the one in small grey type that people skip. It also pushes the data down a line on every screen.

**Fix.** Delete the line. Keep a subtitle only when it carries scope, a count, a freshness time, or a rule the reader needs before acting.

Bad:

```
<h1>Carrier accounts</h1><p className="text-[var(--muted)]">Manage all your carrier accounts in one place.</p>
```

Good:

```
<h1>Carrier accounts</h1><p className="text-[var(--muted)]">3 connected. Rates refresh at 02:00.</p>
```

## FC-COPY-08

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A dashboard that opens with "Welcome back, Sam" or "Good morning", often with "Here’s what’s happening today" under it.

**Why.** The greeting is the same on every visit. It takes the most prominent line and pushes down the thing that needs action.

**Fix.** Title the screen by its subject or its period: "Pickups today", "Queue, this shift". The person's name belongs in the account menu.

Bad:

```
<h1>Welcome back, {user.firstName}</h1><p>Here’s what’s happening today.</p>
```

Good:

```
<h1>Pickups today</h1><p>4 not yet assigned to a driver.</p>
```

## FC-COPY-09

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** Toasts and notices such as "Saved successfully!" or "Success!", headings that end in "!", or errors that open with "Oops", "Whoops", or "Sorry".

**Why.** Seeing the toast already means it worked, so "successfully" is empty. A tool that cheers at a routine save, or jokes about a failure, reads as a template, and the joke hides the cause.

**Fix.** Past tense, object first, a period: "Schedule published." For an error, the cause and the next step: "Schedule not published. Two shifts have no lead."

Bad:

```
toast.success("Schedule published successfully!")
```

Good:

```
toast.success("Schedule published.")
```

## FC-COPY-10

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** {rows.length} results, {count} members, "1 days ago".

**Why.** "1 members" shows that nobody tried the one-row case. It is the cheapest bug to see and the easiest to fix.

**Fix.** Intl.PluralRules, or the plural helper the project's i18n already has. Say zero in words where it reads better: "No members yet".

Bad:

```
<span>{members.length} members</span>
```

Good:

```
<span>{members.length} {members.length === 1 ? "member" : "members"}</span>
```

## FC-CHROME-06

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A card, panel, or notice with a thick border or inset shadow on one side only, in an accent or status color, and rounded corners on the same element.

**Why.** The stripe adds color with no meaning anyone can name, and the rounded corner bends it into a tab. It is one of the most repeated generated card treatments.

**Fix.** A full hairline border. If the card has a state, write it as a word or a quiet badge. Edge bars that mark the selected row, a calendar source, or a quote are conventions and are not this rule.

Bad:

```
<div className="rounded-lg border-l-4 border-sky-500 p-4">Sync finished</div>
```

Good:

```
<div className="rounded-lg border p-4"><span className="font-medium">Synced</span> {synced.toLocaleString()} records</div>
```

## FC-A11Y-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A raw input or textarea with no label, no aria-label, and no id, in a file that has no label at all.

**Why.** A placeholder disappears on the first keystroke and is not announced as a name. The field becomes a blank box.

**Fix.** A visible label above the control, tied by htmlFor and id. An aria-label only for a search box that an icon already explains.

Bad:

```
<input placeholder="Search members" />
```

Good:

```
<label htmlFor="q">Search members</label><input id="q" type="search" />
```

## FC-A11Y-05

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** onClick on a div, span, tr, or td with no role, no tabIndex, and no key handler.

**Why.** The row opens for a mouse and does nothing for a keyboard. Nothing tells a screen reader it can be activated.

**Fix.** Put a link or a button inside the row and let it carry the action. Keep the row click only as a larger target for the same control.

Bad:

```
<tr onClick={() => open(row)}>
```

Good:

```
<tr><td><a href={`/tickets/${row.id}`}>{row.subject}</a></td></tr>
```

## FC-A11Y-06

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A Checkbox in a file with a table, with no aria-label, aria-labelledby, or id.

**Why.** A column of unnamed checkboxes reads as “checkbox, checkbox, checkbox”. Nobody can tell which row they are about to select.

**Fix.** aria-label on the header box (“Select all members”) and on each row box, built from the row's name.

Bad:

```
<Checkbox checked={row.getIsSelected()} />
```

Good:

```
<Checkbox aria-label={`Select ${row.name}`} checked={row.getIsSelected()} />
```

## FC-ACT-01

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A click, select, or submit handler named delete, remove, or destroy, in a file that sends the request and has no dialog, no confirm, and no undo.

**Why.** One slip on a dense row removes a record. A toast that says “deleted” is a receipt, not a way back.

**Fix.** Undo for anything reversible. A confirm that names the record for anything that is not. A typed confirm only for the rare case that takes other records with it.

Bad:

```
<button onClick={() => api.members.remove(id)}>Remove</button>
```

Good:

```
<AlertDialogAction onClick={() => api.members.remove(id)}>Remove {member.name}</AlertDialogAction>
```

## FC-ACT-02

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A dialog that asks “Are you sure?” or answers with Yes, No, OK, or Confirm.

**Why.** People click the familiar button without reading. The question and the answer both have to carry the consequence.

**Fix.** Title: the verb and the record. Buttons: the verb and its opposite. “Delete route 12?” with “Delete route” and “Keep route”.

Bad:

```
<AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogAction>Yes</AlertDialogAction>
```

Good:

```
<AlertDialogTitle>Delete route 12?</AlertDialogTitle><AlertDialogAction>Delete route</AlertDialogAction>
```

## FC-NAV-02

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A list or table whose filters, sort, page, tab, or selected record live in useState and never reach the address bar.

**Why.** A refresh resets the screen and a pasted link opens the default view. A teammate cannot be sent to the filtered list you are looking at, and Back leaves the page instead of undoing the filter.

**Fix.** Read and write search params for every view setting. Keep the default out of the URL. Use replace for each keystroke and push for a committed change. Keep drafts and hover state local.

Bad:

```
const [status, setStatus] = useState("open"); const [page, setPage] = useState(1);
```

Good:

```
const [{ status, page }, setQuery] = useQueryStates({ status: parseAsString.withDefault("all"), page: parseAsInteger.withDefault(1) });
```

## FC-NAV-03

**Tier.** reflex. **Surfaces.** admin, product. **Check.** render.

**Tell.** The navigation holds a link to the route on screen, and that link carries no aria-current and looks like its siblings.

**Why.** After a deep link or a reload the reader cannot tell where they are, and a screen reader never says which page is open.

**Fix.** Set aria-current="page" on the link for the route on screen and style that attribute, so the state and its style cannot drift apart.

Bad:

```
<nav><a href="/stock">Stock</a><a href="/orders">Orders</a></nav>
```

Good:

```
<nav><a href="/stock" aria-current="page" className="aria-[current=page]:font-medium">Stock</a><a href="/orders">Orders</a></nav>
```

## FC-STATE-04

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A submit button with disabled bound to the form being invalid or incomplete, and no message saying what is missing.

**Why.** A grey button gives no reason. The person scans the form for the problem and often assumes the page is broken.

**Fix.** Keep submit enabled until the request starts (FC-STATE-02). On submit, validate, put each error beside its field, and focus the first one.

Bad:

```
<button disabled={!form.formState.isValid}>Save customer</button>
```

Good:

```
<button disabled={pending} aria-busy={pending}>Save customer</button>
```

## FC-STATE-05

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A form whose invalid fields are reported by a toast, an alert banner, or a generic message, with nothing on the fields.

**Why.** The toast leaves in a few seconds and does not say which of twelve fields failed. A screen reader never reaches it.

**Fix.** An error under each bad field, linked with aria-describedby and aria-invalid. Focus the first one. A summary at the top is fine as an addition.

Bad:

```
toast.error("Please fix the errors below")
```

Good:

```
<input id="email" aria-invalid="true" aria-describedby="email-error" /><p id="email-error">Enter the full address, including the part after @.</p>
```

## FC-ACT-03

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An edit form, drawer, or dialog that tracks dirty state nowhere and closes on Escape, the backdrop, or a link without asking.

**Why.** One stray click on the backdrop discards ten minutes of data entry. The loss is silent.

**Fix.** Track dirty state. Intercept close and route change while it is set, and ask with the choices Save, Discard, and Keep editing. Do nothing when the form is untouched.

Bad:

```
<Dialog open onOpenChange={setOpen}><EditCustomerForm /></Dialog>
```

Good:

```
<Dialog open onOpenChange={(next) => (dirty && !next ? setConfirmDiscard(true) : setOpen(next))}><EditCustomerForm onDirty={setDirty} /></Dialog>
```

## FC-ACT-04

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** Delete, Remove, or Void drawn in the filled accent beside Save, or a confirm dialog that focuses the destructive button.

**Why.** The eye lands on the filled button. On a dense row it is one tap from the loss.

**Fix.** Destructive triggers are quiet until the confirm. In the confirm, the destructive button uses the danger color, and focus starts on the safe choice.

Bad:

```
<button className="bg-[var(--accent)]">Save</button><button className="bg-[var(--accent)]">Delete customer</button>
```

Good:

```
<button className="bg-[var(--accent)]">Save</button><button className="border text-[var(--danger)]">Delete customer</button>
```

## FC-ACT-05

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A disabled button or menu item with no visible text, tooltip, or helper line that says what unlocks it.

**Why.** In an admin the cause is usually a permission or a state. A silent grey control reads as a bug and generates a ticket.

**Fix.** Keep it focusable with aria-disabled and put the reason in text next to it: the permission needed, or the state that must change. Hide it when the person can never use it.

Bad:

```
<button disabled>Approve</button>
```

Good:

```
<button aria-disabled="true" aria-describedby="why">Approve</button><p id="why">Only shift leads can approve swaps.</p>
```

## FC-ACT-06

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** Row or card actions with opacity-0 or hidden at rest and revealed by group-hover alone.

**Why.** Touch has no hover and a keyboard user tabs into controls they cannot see. The actions exist for a mouse only.

**Fix.** Show a menu button on every row. If the actions must hide, reveal them on group-hover and on group-focus-within, and show them always on devices with no hover.

Bad:

```
<div className="opacity-0 group-hover:opacity-100"><button aria-label="Edit route 12" /></div>
```

Good:

```
<div className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"><button aria-label="Edit route 12" /></div>
```

## FC-A11Y-07

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** An onPaste handler that calls preventDefault, or a field that rejects pasted text.

**Why.** People paste account numbers, codes, and long identifiers. Password managers and one-time codes rely on it. Blocking it protects nothing.

**Fix.** Remove the handler. Accept the pasted text, then trim it and validate it as you would typed input.

Bad:

```
<input onPaste={(event) => event.preventDefault()} />
```

Good:

```
<input onPaste={(event) => setValue(event.clipboardData.getData("text").trim())} />
```

## FC-A11Y-09

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A table header that sorts on click through an onClick on the th, or an arrow icon, with no button inside and no aria-sort.

**Why.** A keyboard user cannot sort, and a screen reader user cannot tell which column is sorted or in which direction.

**Fix.** A button inside the th. aria-sort on the th with ascending, descending, or none. One sorted column at a time.

Bad:

```
<th onClick={() => sortBy("amount")}>Amount <ChevronDown /></th>
```

Good:

```
<th aria-sort={sort.key === "amount" ? sort.dir : "none"}><button onClick={() => sortBy("amount")}>Amount</button></th>
```

## FC-COLOR-10

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A dark theme or dark class that swaps tokens but never sets color-scheme, so scrollbars, native selects, date pickers, and autofill render light.

**Why.** A white scrollbar and a light select open on a dark page. It is the first thing that reads as unfinished in dark mode.

**Fix.** color-scheme: dark on the dark root and light on the light root, or light dark when both are served. Set the theme-color meta to match the page background.

Bad:

```
.dark { --paper: #17181a; --ink: #e8e6e1; }
```

Good:

```
.dark { color-scheme: dark; --paper: #17181a; --ink: #e8e6e1; }
```

## FC-DATA-04

**Tier.** reflex. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A +12% or an arrow next to a figure, or a sparkline in every tile, with no period or comparison in the tile, its label, or its column header.

**Why.** A change with no baseline cannot be checked or acted on. A sparkline with no range draws the eye and states no fact.

**Fix.** Write the baseline beside the delta, computed from the data. Keep a sparkline only when its range is stated and it answers a question the number cannot.

Bad:

```
<Stat label="Tickets opened" value={opened} delta="+12%" /><Sparkline data={week} />
```

Good:

```
<Stat label="Tickets opened" value={opened} delta={`${pct(change)} vs last week`} />
```

## FC-A11Y-12

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** An element sets tabIndex greater than 0, or an anchor handles onClick without an href.

**Why.** Positive tabIndex scrambles natural DOM tab order across the page, and an anchor without href is skipped by keyboard focus and announced without link semantics.

**Fix.** Order elements in the DOM and use tabIndex={0} or -1 only. Use a <button type="button"> for actions and <a href> for navigation.

Bad:

```
<a onClick={openMenu} tabIndex={2}>Settings</a>
```

Good:

```
<button type="button" onClick={openMenu}>Settings</button>
```
