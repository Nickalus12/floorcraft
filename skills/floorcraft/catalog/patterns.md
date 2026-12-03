# Floorcraft pattern catalog

57 rules. Floor never ships. Reflex can be waived in DESIGN.md with a reason. Finish is answered in critique and does not fail the detector.

Static rules are enforced by `floorcraft detect`. Judge rules are read during `audit` and `critique`.

## Floor

## FC-COLOR-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A purple, violet, fuchsia, or indigo gradient running into blue, cyan, or pink.

**Why.** This is the most copied AI palette. It shows up when nobody chose a color for the product.

**Fix.** One solid accent, mixed for this product. Put it on the primary action and almost nowhere else.

Bad:

```
<div className="bg-gradient-to-r from-purple-500 to-blue-500" />
```

Good:

```
<button className="bg-[var(--accent)] text-[var(--accent-ink)]">New invoice</button>
```

## FC-COLOR-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A frosted panel: backdrop blur plus a translucent fill, used as a surface.

**Why.** Glass is decoration pretending to be hierarchy. On a tool it makes text harder to read.

**Fix.** A solid surface token. Separate regions with a hairline or a change in lightness.

Bad:

```
<div className="backdrop-blur bg-white/30" />
```

Good:

```
<div className="bg-[var(--paper)] border border-[var(--line)]" />
```

## FC-COLOR-03

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Pure #fff or #000 in a component, outside a token file.

**Why.** Untinted black and white look unfinished next to a real palette and fail in theme switches.

**Fix.** Define paper and ink as tokens, tinted toward the accent. Components only reference the tokens.

Bad:

```
<p style={{ color: "#fff", background: "#000" }}>
```

Good:

```
<p className="bg-[var(--ink)] text-[var(--paper)]">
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
<section className="border-t"><h2>Overdue</h2></section>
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
<button aria-label="Delete invoice"><Trash /></button>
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
<p>Sample data. Harbor & Pine is not a customer.</p>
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

**Fix.** Name the object and the outcome. “3 invoices are overdue” beats “operational clarity.”

Bad:

```
<p>A seamless next-generation workspace.</p>
```

Good:

```
<p>3 invoices are overdue. The oldest is 14 days.</p>
```

## FC-TYPE-01

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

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
<h1>Invoices</h1>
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

## FC-CHROME-02

**Tier.** floor. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Metadata joined with middle dots, as in Billing · Active · USD.

**Why.** The dot string is a template. It hides which part is the status and which part is a fact.

**Fix.** Put each fact in its own column, or on its own line. A status is a word.

Bad:

```
<p>Billing · Active · USD</p>
```

Good:

```
<td>Overdue</td>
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

## Reflex

## FC-STRUCT-02

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A four-column grid used as the page.

**Why.** Four equal cards tell the reader that four things are equally important. They are not.

**Fix.** One headline figure, the comparison, then the table or list that explains it. Waive this in DESIGN.md if the grid is a real matrix.

Bad:

```
<div className="grid grid-cols-4">
```

Good:

```
<p className="text-3xl tabular-nums">$48,210</p>
```

## FC-STRUCT-03

**Tier.** reflex. **Surfaces.** admin, marketing. **Check.** static.

**Tell.** Three equal columns, each an icon tile over a title.

**Why.** The feature triplet is the landing-page default, and it is just as empty inside a product.

**Fix.** Vary the structure, or replace the tiles with the actual objects: invoices, people, files.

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
<ol><li>Connect the ledger</li><li>Invite finance</li></ol>
```

## FC-STRUCT-05

**Tier.** reflex. **Surfaces.** admin. **Check.** static.

**Tell.** An admin file whose layout is a metric grid and that contains no table or list.

**Why.** The person still has to find the row. The cards removed the alignment that would have helped.

**Fix.** Keep one figure if it answers “is this fine?”, then a table for everything they might scan or select.

Bad:

```
<div className="grid grid-cols-4"><article>MRR</article></div>
```

Good:

```
<table><tr><td>Harbor & Pine</td><td>$4,280</td></tr></table>
```

## FC-RADIUS-01

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A radius of 20px or more, including rounded-3xl, on a container.

**Why.** One huge radius on everything is the soft-card kit. It flattens hierarchy.

**Fix.** Controls near 6–10px. Surfaces smaller than that, or square. One role, one radius. Waive a single display shape in DESIGN.md.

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

**Fix.** Name 4–6 colors in DESIGN.md. Map the accent to a CSS variable. Waive this if indigo is the existing brand.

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
paper #f6f4ef; accent #355e49; font-family: IBM Plex Sans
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
background #1c1915; accent #355e49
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
<h1 className="text-[var(--ink)]">Invoices</h1>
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
<td className="tabular-nums">$4,280</td>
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
IBM Plex Sans for text, IBM Plex Mono for amounts
```

## FC-MOTION-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** Three or more fade-up or slide-in load animations in one file.

**Why.** Every section arriving the same way is the generated-page entrance. In an admin it also slows a screen people open all day.

**Fix.** No load choreography on admin. On a marketing page, one moment, then stop.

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

**Tell.** The same hover lift or scale on more than one element.

**Why.** Identical hover means the model decorated every card instead of deciding which things are clickable.

**Fix.** One signal, on the control that receives the click. Cards that are not links do not move.

Bad:

```
<article className="hover:-translate-y-1" /><article className="hover:-translate-y-1" />
```

Good:

```
<button className="hover:bg-[var(--accent)]" />
```

## FC-MOTION-06

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** ease-in, or a bounce, on interface motion.

**Why.** ease-in delays the moment the person is watching. Bounce on a frequent control makes the tool feel slow.

**Fix.** ease-out for enter, exit, and press. 100–160ms for a button. No animation on something used hundreds of times a day.

Bad:

```
<p style={{ transition: "transform 400ms ease-in" }} />
```

Good:

```
transition: background-color 120ms ease-out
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
<h1>Invoices</h1>
```

## FC-COPY-03

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** “Learn more” or “Get started” as the action.

**Why.** The label fits every product and tells the person nothing about what happens next.

**Fix.** Name the result: “New invoice”, “Invite finance”, “Export CSV”.

Bad:

```
<a>Learn more</a>
```

Good:

```
<button>New invoice</button>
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
<a><FileIcon /> Invoices</a>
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
<td>Overdue</td>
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
<SidebarMenuButton render={<a href="/invoices" />}>Invoices</SidebarMenuButton>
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
<p className="text-3xl tabular-nums">$48,210</p>
```

## FC-A11Y-04

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A raw input or textarea with no label, no aria-label, and no id, in a file that has no label at all.

**Why.** A placeholder disappears on the first keystroke and is not announced as a name. The field becomes a blank box.

**Fix.** A visible label above the control, tied by htmlFor and id. An aria-label only for a search box that an icon already explains.

Bad:

```
<input placeholder="Search invoices" />
```

Good:

```
<label htmlFor="q">Search invoices</label><input id="q" type="search" />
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
<tr><td><a href={`/invoices/${row.id}`}>{row.number}</a></td></tr>
```

## FC-A11Y-06

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A Checkbox in a file with a table, with no aria-label, aria-labelledby, or id.

**Why.** A column of unnamed checkboxes reads as “checkbox, checkbox, checkbox”. Nobody can tell which row they are about to select.

**Fix.** aria-label on the header box (“Select all invoices”) and on each row box (“Select Harbor & Pine”).

Bad:

```
<Checkbox checked={row.getIsSelected()} />
```

Good:

```
<Checkbox aria-label={`Select ${row.customer}`} checked={row.getIsSelected()} />
```

## FC-ACT-01

**Tier.** reflex. **Surfaces.** admin, product. **Check.** static.

**Tell.** A click, select, or submit handler named delete, remove, or destroy, in a file that sends the request and has no dialog, no confirm, and no undo.

**Why.** One slip on a dense row removes a record. A toast that says “deleted” is a receipt, not a way back.

**Fix.** Undo for anything reversible. A confirm that names the record for anything that is not. A typed confirm only for the rare case that takes other records with it.

Bad:

```
<button onClick={() => api.invoices.delete(id)}>Delete</button>
```

Good:

```
<AlertDialogAction onClick={() => api.invoices.delete(id)}>Delete invoice 4280</AlertDialogAction>
```

## FC-ACT-02

**Tier.** reflex. **Surfaces.** admin, product, marketing. **Check.** static.

**Tell.** A dialog that asks “Are you sure?” or answers with Yes, No, OK, or Confirm.

**Why.** People click the familiar button without reading. The question and the answer both have to carry the consequence.

**Fix.** Title: the verb and the record. Buttons: the verb and its opposite. “Delete invoice 4280?” with “Delete invoice” and “Keep invoice”.

Bad:

```
<AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogAction>Yes</AlertDialogAction>
```

Good:

```
<AlertDialogTitle>Delete invoice 4280?</AlertDialogTitle><AlertDialogAction>Delete invoice</AlertDialogAction>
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
<button>Send invoice</button> toast: "Invoice sent."
```

## FC-A11Y-03

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** A skipped heading level.

**Why.** The outline is how a lot of people move through a dense screen.

**Fix.** h1 for the page, h2 for sections, no jumps.

Bad:

```
<h1>Invoices</h1><h3>Overdue</h3>
```

Good:

```
<h1>Invoices</h1><h2>Overdue</h2>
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
<button className="bg-[var(--accent)]">New invoice</button><button className="border">Export</button>
```

## FC-ICON-03

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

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
<p className="tabular-nums">$48,210</p><p>Up 6% from April.</p>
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
<p>No invoices in April. Show the last 90 days.</p>
```

## FC-STATE-02

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** An async primary action with no pending state.

**Why.** People click again. The second click is how duplicate invoices happen.

**Fix.** The button stays enabled until the request starts, then shows a pending label and ignores another submit.

Bad:

```
<button>Send invoice</button>
```

Good:

```
<button aria-busy={pending}>{pending ? "Sending…" : "Send invoice"}</button>
```

## FC-TYPE-06

**Tier.** finish. **Surfaces.** admin, product. **Check.** judge.

**Tell.** Numbers in a column or a comparison without tabular figures.

**Why.** Proportional digits shift as values update. A list of amounts becomes hard to scan.

**Fix.** font-variant-numeric: tabular-nums on any figure that lines up with another figure.

Bad:

```
<td>$4,280</td>
```

Good:

```
<td className="tabular-nums">$4,280</td>
```

## FC-LAYOUT-01

**Tier.** finish. **Surfaces.** admin, product, marketing. **Check.** judge.

**Tell.** Truncated text inside a flex child that is missing min-width: 0.

**Why.** The flex item refuses to shrink, and the email address or the invoice title spills out of the row.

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
