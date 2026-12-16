# Floorcraft pattern catalog

97 rules, 84 in `patterns.json` and 13 rendered. Floor never ships. Reflex can be waived in DESIGN.md with a reason. Finish is answered in critique and does not fail the detector.

Static rules are enforced by `floorcraft detect`. Judge rules are read during `audit` and `critique`.

## Floor

## FC-COLOR-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A purple, violet, fuchsia, or indigo gradient running into blue, cyan, or pink.

**Why.** A purple-to-blue gradient is what a screen gets when nobody chose a color for this product.

**Fix.** One solid accent, mixed for this product. Put it on the primary action and almost nowhere else.

Bad:

```
<div className="bg-gradient-to-r from-purple-500 to-blue-500" />
```

Good:

```
<button className="bg-[var(--accent)] text-[var(--accent-ink)]">Assign driver</button>
```

## FC-COLOR-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A frosted panel: backdrop blur plus a translucent fill, used as a surface.

**Why.** Glass is decoration standing in for hierarchy. Text over a blur changes contrast with whatever scrolls behind it, so no contrast check can promise it stays readable.

**Fix.** A solid surface token. Separate regions with a hairline or a change in lightness.

Bad:

```
<div className="backdrop-blur bg-white/30" />
```

Good:

```
<div className="bg-[var(--paper)] border border-[var(--line)]" />
```

## FC-ICON-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** An emoji standing in for an icon.

**Why.** Emoji carry their own colors and tone. They make a product UI look like a chat message.

**Fix.** One icon library, 16px, monochrome, with a text label or an aria-label.

Bad:

```
<button>🚀 Alerts</button>
```

Good:

```
<button aria-label="Alerts"><Bell /></button>
```

## FC-NEST-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A rounded, bordered, or shadowed container inside another one.

**Why.** Nested cards are how models add structure when they have not decided what matters.

**Fix.** One container. Inside it, use type, alignment, and hairlines.

Bad:

```
<div className="rounded-2xl border shadow"><div className="rounded-xl border shadow">
```

Good:

```
<section className="border-t"><h2>Due today</h2></section>
```

## FC-MOTION-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** transition: all, or the Tailwind transition-all utility.

**Why.** It animates layout, color, and shadow together, including properties the user never meant to see move.

**Fix.** Name the properties. Color and opacity for hover. Transform for the rare enter or exit.

Bad:

```
<article className="transition-all" />
```

Good:

```
<button className="transition-colors duration-150" />
```

## FC-MOTION-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A transition on width, height, top, or left.

**Why.** Those properties trigger layout. The interface stutters, and a reduced-motion user still gets the cost.

**Fix.** Move and fade with transform and opacity.

Bad:

```
<div style={{ transition: "width 200ms ease" }} />
```

Good:

```
<div style={{ transition: "transform 160ms var(--ease-out)" }} />
```

## FC-MOTION-03

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A @keyframes rule in a file that never mentions prefers-reduced-motion.

**Why.** Vestibular users get the motion with no way to stop it.

**Fix.** In the same file, disable or replace the animation under prefers-reduced-motion: reduce.

Bad:

```
@keyframes float { to { transform: translateY(-6px); } }
```

Good:

```
@media (prefers-reduced-motion: reduce) { * { animation: none; } }
```

## FC-A11Y-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** outline-none, outline: none, or outline-0 without a focus-visible replacement on that class.

**Why.** Keyboard users lose the only sign of where they are.

**Fix.** Keep a visible :focus-visible ring. It can be the accent. It appears at once, not after a fade.

Bad:

```
<button className="outline-none" />
```

Good:

```
<button className="focus-visible:ring-2" />
```

## FC-A11Y-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A button whose only content is an icon or an emoji, with no accessible name.

**Why.** The control is invisible to anyone who is not looking at the picture.

**Fix.** aria-label with the same verb the tooltip would use, or visible text.

Bad:

```
<button><svg /></button>
```

Good:

```
<button aria-label="Archive ticket"><Archive /></button>
```

## FC-HONEST-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A placeholder person, company, scaffold identity, or a trusted-by claim.

**Why.** Jane Doe, Acme, a trusted-by line, and the dashboard-01 user (name shadcn, m@example.com) are presented as evidence. They are not.

**Fix.** Use a real customer, a labeled sample, or nothing. Sample data in an admin must read as sample.

Bad:

```
<p>Trusted by Jane Doe at Acme.</p>
```

Good:

```
<p>Sample rows. Names and figures are made up.</p>
```

## FC-HONEST-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Success copy such as “You're on the list” in a file that never sends a request.

**Why.** The interface confirms an outcome that did not happen.

**Fix.** Until the endpoint exists, say that nothing was sent. After it exists, confirm what the server did.

Bad:

```
<p>You're on the list</p>
```

Good:

```
<p>Nothing was sent. This form is not connected yet.</p>
```

## FC-COPY-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Buzzwords: seamless, supercharge, empower, next-generation, world-class, and the same family.

**Why.** The sentence could sit on any product. It does not help someone do the task.

**Fix.** Name the object and the outcome. “14 tickets wait on a reply” beats “operational clarity.”

Bad:

```
<p>A seamless next-generation workspace.</p>
```

Good:

```
<p>14 tickets wait on a reply. The oldest is 3 days.</p>
```

## FC-TYPE-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A single italic, bold, or colored word inside a heading.

**Why.** The accented word is the current default “designed” headline. It is not a choice about this product.

**Fix.** Set the whole heading in one weight and one color. Use a line break if you need two beats.

Bad:

```
<h1>Ship <em>faster</em> today</h1>
```

Good:

```
<h1>Returns waiting on a label</h1>
```

## FC-CHROME-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** An arrow glued to the end of Learn more, Get started, Continue, or Submit.

**Why.** The arrow is a tic. It does not say where the person is going.

**Fix.** A verb that matches the result. “Export CSV” ends in a file, not an arrow.

Bad:

```
<a>Learn more →</a>
```

Good:

```
<button>Export CSV</button>
```

## FC-STRUCT-01

**Tier.** floor. **Surfaces.** admin. **Check.** static.

**Tell.** A marketing hero, including min-h-screen, inside an admin or dashboard file.

**Why.** An internal tool is a place to work. A hero burns the first screen on a slogan.

**Fix.** A shell: fixed navigation, a page title, one primary action, then the work.

Bad:

```
<section className="hero min-h-screen">
```

Good:

```
<div className="flex h-dvh"><nav /><main>
```

## FC-A11Y-11

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A viewport meta tag sets user-scalable=no, user-scalable=0, or maximum-scale=1.

**Why.** Low-vision visitors rely on pinch zoom to read small controls and tables (WCAG 1.4.4).

**Fix.** Use width=device-width, initial-scale=1 and never cap maximum-scale or disable scaling.

Bad:

```
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
```

Good:

```
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

## Reflex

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

## Finish

## FC-COPY-04

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** Straight quotes or three periods where a quote or an ellipsis belongs.

**Why.** Small type details are where a screen stops looking generated.

**Fix.** Curly quotes in prose. An ellipsis character. Loading copy ends with …

Bad:

```
<p>Loading...</p>
```

Good:

```
<p>Loading…</p>
```

## FC-COPY-05

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** A button verb that does not match the confirmation.

**Why.** People learn a product by the words repeating. “Publish” should result in “Published.”

**Fix.** Use the same verb through the action, the pending state, and the result.

Bad:

```
<button>Submit</button> toast: "Success!"
```

Good:

```
<button>Publish schedule</button> toast: "Schedule published."
```

## FC-A11Y-03

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** A skipped heading level.

**Why.** The outline is how a lot of people move through a dense screen.

**Fix.** h1 for the page, h2 for sections, no jumps.

Bad:

```
<h1>Stock below reorder point</h1><h3>Warehouse 2</h3>
```

Good:

```
<h1>Stock below reorder point</h1><h2>Warehouse 2</h2>
```

## FC-CHROME-04

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** More than one primary button style on a page.

**Why.** Two filled accents means the page never decided what the action is.

**Fix.** One filled button. Everything else is quiet: border, or text.

Bad:

```
<button className="bg-accent" /><button className="bg-accent" />
```

Good:

```
<button className="bg-[var(--accent)]">Add shift</button><button className="border">Export</button>
```

## FC-CHROME-05

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A status badge whose word is repeated in a title tooltip, a hidden span, or behind a "Status:" prefix in a Status column. Or the opposite: Failed set in the same weight and color as Succeeded, so the row that needs action hides.

**Why.** Each extra copy is more to read, and a screen reader says it twice. A column where every state looks the same makes the reader read every cell to find the one that matters.

**Fix.** The word, plus one cue: a tone, or an icon where the tone alone is not enough. Give states that need action more weight or the danger tone, and keep settled states quiet.

Bad:

```
<td><Badge tone="danger" title="Failed">Status: Failed<span className="sr-only">Failed</span></Badge></td>
```

Good:

```
<td><Badge tone={run.state === "failed" ? "danger" : "neutral"}>{STATE_LABEL[run.state]}</Badge></td>
```

## FC-ICON-03

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Two icon libraries on one screen.

**Why.** Stroke, corner, and weight will not match, and the screen looks assembled.

**Fix.** One set. A brand mark can be the exception, in one or two places.

Bad:

```
import { Bell } from "lucide-react"; import { IconBell } from "@tabler/icons-react"
```

Good:

```
import { Bell, FileText } from "lucide-react"
```

## FC-DATA-01

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A chart with no text or table equivalent.

**Why.** An SVG is a shape. The values are missing for anyone who cannot see it, and often for anyone who can.

**Fix.** The number and its comparison in text. The chart is optional. A table can carry the series.

Bad:

```
<Chart />
```

Good:

```
<p className="tabular-nums">38 min</p><p>Median first reply, 6 minutes faster than last week.</p>
```

## FC-STATE-01

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** The never-had-data empty state and the filtered-to-nothing state share one sentence.

**Why.** “No results” on a brand-new account looks like a broken product. On a tight filter it looks like a lecture.

**Fix.** New account: the next action. Filtered empty: what to widen, and a control that does it.

Bad:

```
<p>No results</p>
```

Good:

```
<p>No shipments to Denver this week.</p><button>Show all destinations</button>
```

## FC-STATE-02

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** An async primary action with no pending state.

**Why.** People click again when nothing changes. The second click is how duplicate records and double charges happen.

**Fix.** The button stays enabled until the request starts, then shows a pending label and ignores another submit.

Bad:

```
<button>Publish schedule</button>
```

Good:

```
<button aria-busy={pending}>{pending ? "Publishing…" : "Publish schedule"}</button>
```

## FC-TYPE-06

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** Numbers in a column or a comparison without tabular figures.

**Why.** Proportional digits shift as values update. A list of amounts becomes hard to scan.

**Fix.** font-variant-numeric: tabular-nums on any figure that lines up with another figure.

Bad:

```
<td>1,204</td>
```

Good:

```
<td className="tabular-nums">1,204</td>
```

## FC-LAYOUT-01

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** Truncated text inside a flex child that is missing min-width: 0.

**Why.** The flex item refuses to shrink, and the email address or the long file name spills out of the row.

**Fix.** min-w-0 on the flex child, then truncate or line-clamp.

Bad:

```
<div className="flex"><span className="truncate">
```

Good:

```
<div className="flex"><span className="min-w-0 truncate">
```

## FC-STATE-03

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** A table of records that maps over its rows with no branch for zero rows.

**Why.** With no rows the table is a header over white space. It looks broken, and it looks the same whether the account is new or the filter is tight.

**Fix.** Branch on the row count. Render one full-width row that says why it is empty and what to do next. FC-STATE-01 covers the wording.

Bad:

```
<tbody>{rows.map((row) => <Row key={row.id} row={row} />)}</tbody>
```

Good:

```
<tbody>{rows.length === 0 ? <EmptyRow /> : rows.map((row) => <Row key={row.id} row={row} />)}</tbody>
```

## FC-STATE-06

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An await or mutation call with no catch, no onError, and no rollback, followed by UI that already shows success or the new value.

**Why.** When the request fails the screen keeps the lie. The person moves on, and the record on the server is not what they saw.

**Fix.** Update at once only when success is likely. On error, restore the previous value, say what failed in plain words, and offer retry. Reconcile with the server response either way.

Bad:

```
setShifts(next); await api.shifts.update(id, patch);
```

Good:

```
setShifts(next); try { await api.shifts.update(id, patch); } catch { setShifts(previous); notify("Thursday’s shift was not saved. Try again."); }
```

## FC-STATE-07

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An error panel that says Something went wrong, with no cause, no retry, and no route back.

**Why.** The person is stuck on a screen they did not break. Support gets a screenshot with no detail on it.

**Fix.** Say what failed in the person's terms, keep their input, offer retry, and give a way back or a reference id they can quote.

Bad:

```
<p>Something went wrong.</p>
```

Good:

```
<p>Tickets did not load. The help desk service timed out.</p><button onClick={retry}>Retry</button><a href="/queues">Back to queues</a>
```

## FC-A11Y-10

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** Fifty Edit, Delete, or View buttons in one table, each with the same label or aria-label.

**Why.** A screen reader lists the controls with no way to tell which record each one acts on. Voice control cannot target one.

**Fix.** Add the record to the name: “Edit ticket 3318”. Keep the visible label short and carry the rest in aria-label or an sr-only span.

Bad:

```
<button aria-label="Edit">Edit</button>
```

Good:

```
<button aria-label={`Edit ticket ${row.number}`}>Edit</button>
```

## FC-DATA-02

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An ISO timestamp, an unrounded float, a bare integer amount, or an enum slug such as in_progress printed in a table cell or a detail row.

**Why.** The value is correct and unreadable. Amounts do not show a currency, dates do not follow the reader's locale, and slugs are not words.

**Fix.** Format with Intl for the user's locale: dates, numbers, and currency. Map each enum to a label. Keep the raw value in a title or an export, not in the cell.

Bad:

```
<td>{row.createdAt}</td><td>{row.total}</td><td>{row.status}</td>
```

Good:

```
<td>{dateFmt.format(new Date(row.createdAt))}</td><td className="tabular-nums">{moneyFmt.format(row.total)}</td><td>{STATUS_LABEL[row.status]}</td>
```

## FC-DATA-03

**Tier.** finish. **Surfaces.** admin, product. **Check.** render.

**Tell.** One total appears in the page header, again in a summary strip, and again above the table, or a stat tile and a chart title both state it.

**Why.** Repetition looks like information and is padding. The copies also drift: one rounds, one lags a refresh, and the reader stops trusting both.

**Fix.** Pick the one place the figure lives and put its period and comparison there. Nearby elements show the breakdown, not the total again. Table footers and pagers keep their own totals.

Bad:

```
<h1>Backorders <span>214</span></h1><Stat label="Backorders" value={214} /><p>214 lines waiting</p>
```

Good:

```
<h1>Backorders, warehouse 2</h1><Stat label="Lines waiting" value={214} detail="38 more than last Monday" />
```

## FC-TYPE-07

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** An amount, quantity, or percentage column aligned left, or centered, with its header on the other side.

**Why.** Digits of different magnitudes do not line up, so the eye cannot compare a column of amounts by length.

**Fix.** text-right with tabular-nums on the cell and the header of every numeric column. Keep one decimal convention per column.

Bad:

```
<th>Weight</th><td>1,204.5 kg</td>
```

Good:

```
<th className="text-right">Weight (kg)</th><td className="text-right tabular-nums">1,204.50</td>
```

## Rendered rules

These 13 rules need a browser. `scripts/render-audit.mjs` checks them. They are listed here so this file covers every rule. They are defined in `catalog/render-rules.mjs`, not in `patterns.json`.

## FC-RENDER-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** Computed text color against the painted background is under 4.5:1, or 3:1 for large text.

**Why.** Source color pairs lie once opacity, overlays, and inherited backgrounds stack. Only the render shows what a person sees.

**Fix.** Darken the text token or lighten the surface until the ratio passes. Fix the token, not the one element.

Bad:

```
<p style="color:#bbb;background:#fff">Overdue</p>
```

Good:

```
<p style="color:#4a4a4a;background:#fff">Overdue</p>
```

## FC-RENDER-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** Tabbing to a control changes no outline, shadow, border, background, or text decoration.

**Why.** A person on a keyboard cannot tell where they are. outline: none with no replacement is the usual cause.

**Fix.** Style :focus-visible with a 2px outline in an accent token and a small offset. Never remove the outline without a replacement.

Bad:

```
button { outline: none; }
```

Good:

```
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
```

## FC-RENDER-03

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** The document is wider than the viewport, so a horizontal scrollbar appears.

**Why.** Sideways scroll on a phone hides content and breaks the swipe. One wide child is usually the cause.

**Fix.** Find the widest element in the detail. Let it wrap, give it max-width: 100%, or put it in its own scroll container.

Bad:

```
<div style="width:1600px">Wide content</div>
```

Good:

```
<div style="max-width:100%;overflow-x:auto">Wide content</div>
```

## FC-RENDER-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** Text is cut off by overflow: hidden with no ellipsis, spills past its box or the card that holds it, sits under a neighboring element, or draws over other text.

**Why.** Clipped values read as different values. Overlapping labels are unreadable. A row wider than its card loses its last characters under the next card at phone width.

**Fix.** Let the box grow, wrap the text, or truncate with an ellipsis and expose the full value in a title or tooltip. In a grid, size tracks with minmax(0, 1fr) and let rows wrap.

Bad:

```
<div style="width:120px;overflow:hidden;white-space:nowrap">Quarterly revenue summary</div>
```

Good:

```
<div style="width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis" title="Quarterly revenue summary">Quarterly revenue summary</div>
```

## FC-RENDER-05

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** A button, link, or control renders smaller than 24px in a direction, and a 24px circle centered on it overlaps another target.

**Why.** Small targets that crowd each other cause missed and wrong taps, with a mouse as well as a finger. WCAG 2.2 sets 24px, or enough spacing, as the AA minimum at every screen size.

**Fix.** Raise the hit area to at least 24px with padding or min-height, so the icon can stay small. Or space the targets so a 24px circle around each touches no other. 44px is the stricter optional target.

Bad:

```
<button style="width:16px;height:16px">x</button><button style="width:16px;height:16px">y</button>
```

Good:

```
<button style="min-width:24px;min-height:24px;padding:4px">x</button>
```

## FC-RENDER-06

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** With reduced motion emulated, a CSS or script animation is still playing after the page settles.

**Why.** Motion triggers vestibular symptoms for some people. The setting exists so they can turn it off.

**Fix.** Wrap animations in a prefers-reduced-motion: no-preference query, or set animation: none under reduce.

Bad:

```
.spin { animation: spin 1s linear infinite; }
```

Good:

```
@media (prefers-reduced-motion: no-preference) { .spin { animation: spin 1s linear infinite; } }
```

## FC-RENDER-07

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** console.error output or a page error during load.

**Why.** A console error on first load is a broken request, a missing asset, or a script that died halfway.

**Fix.** Open the console text in the detail, fix the failing request or script, and reload clean.

Bad:

```
<script>console.error("missing config")</script>
```

Good:

```
<script>console.log("ready")</script>
```

## FC-RENDER-08

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** An axe-core rule other than color contrast fails, such as a missing page language, image alt, or form label.

**Why.** These are the automated failures assistive tech trips on first. The detail names the axe rule.

**Fix.** Follow the axe rule named in the detail. Most are one attribute or one label.

Bad:

```
<html><img src="chart.png">
```

Good:

```
<html lang="en"><img src="chart.png" alt="Revenue by month">
```

## FC-RENDER-09

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** Rendered text shows a value the code never filled in, such as a cell that reads undefined or a heading with {{name}} in it.

**Why.** The person reads a bug as data. It means the field name, the fetch, or the formatter is wrong, and every screenshot of it looks broken.

**Fix.** Find the binding in the detail. Fix the field name or the formatter, and render a stated empty value, such as Not shipped, when the data is missing.

Bad:

```
<td>{row.shipDate}</td>
```

Good:

```
<td>{row.shippedAt ? dateFmt.format(new Date(row.shippedAt)) : "Not shipped"}</td>
```

## FC-RENDER-10

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** A button or link is visible, but a sticky bar, an overlay, or a sibling sits on top of most of it.

**Why.** The person clicks the control and hits whatever is on top. It looks like a dead button.

**Fix.** Find the covering element in the detail. Fix its z-index, its size, or pointer-events, or move the control out from under it.

Bad:

```
<header style="position:sticky;top:0;height:64px"></header><button style="margin-top:-40px">Save</button>
```

Good:

```
<header style="position:sticky;top:0;height:64px"></header><button>Save</button>
```

## FC-RENDER-11

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** The first family in font-family is a name, not a system keyword, and the browser drew the text in some other face because the font is not installed and was never loaded.

**Why.** Every screenshot and every user without that font sees the fallback. The type choices in the design never reach the screen, and nothing reports it.

**Fix.** Load the face with the framework's font loader, a self-hosted file under @font-face, or an imported font package. Or start the stack with a system keyword such as system-ui when the system face is the choice.

Bad:

```
body { font-family: "Newsreader", serif; }
```

Good:

```
@font-face { font-family: "Newsreader"; src: url("/fonts/newsreader.woff2") format("woff2"); font-display: swap; } body { font-family: "Newsreader", serif; }
```

## FC-RENDER-12

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** A visible img element finished loading with naturalWidth equal to zero.

**Why.** A broken image shows a missing-icon box or empty frame where product evidence or media belongs.

**Fix.** Fix the image path or build asset, serve a real file, or render an explicit fallback state when an external image fails.

Bad:

```
<img src="/missing-hero.png" alt="Dispatch map" width="320" height="200">
```

Good:

```
<img src="/assets/dispatch-map.png" alt="Dispatch map" width="320" height="200">
```

## FC-RENDER-13

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** render.

**Tell.** During the keyboard Tab walk, a fixed or sticky header, footer, or banner sits over the focused control.

**Why.** Keyboard users lose track of where focus went when sticky chrome covers the active control (WCAG 2.2 SC 2.4.11).

**Fix.** Add scroll-margin-top or scroll-margin-bottom matching the fixed bar height, or reduce sticky chrome so focused controls stay visible.

Bad:

```
<header style="position:fixed;top:0;height:72px"></header><a href="#row">Open</a>
```

Good:

```
a:focus-visible { scroll-margin-top: 84px; }
```
