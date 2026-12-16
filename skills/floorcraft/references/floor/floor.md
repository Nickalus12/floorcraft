# Floor rules

Floor rules never ship. A waiver in DESIGN.md does not cover them. 16 rules. The index is [../floor.md](../floor.md).

## Contents

- [FC-COLOR-01](#fc-color-01) A purple, violet, fuchsia, or indigo gradient running into blue, cyan, or pink.
- [FC-COLOR-02](#fc-color-02) A frosted panel: backdrop blur plus a translucent fill, used as a surface.
- [FC-ICON-01](#fc-icon-01) An emoji standing in for an icon.
- [FC-NEST-01](#fc-nest-01) A rounded, bordered, or shadowed container inside another one.
- [FC-MOTION-01](#fc-motion-01) transition: all, or the Tailwind transition-all utility.
- [FC-MOTION-02](#fc-motion-02) A transition on width, height, top, or left.
- [FC-MOTION-03](#fc-motion-03) A @keyframes rule in a file that never mentions prefers-reduced-motion.
- [FC-A11Y-01](#fc-a11y-01) outline-none, outline: none, or outline-0 without a focus-visible replacement on that class.
- [FC-A11Y-02](#fc-a11y-02) A button whose only content is an icon or an emoji, with no accessible name.
- [FC-HONEST-01](#fc-honest-01) A placeholder person, company, scaffold identity, or a trusted-by claim.
- [FC-HONEST-02](#fc-honest-02) Success copy such as “You're on the list” in a file that never sends a request.
- [FC-COPY-01](#fc-copy-01) Buzzwords: seamless, supercharge, empower, next-generation, world-class, and the same family.
- [FC-TYPE-02](#fc-type-02) A single italic, bold, or colored word inside a heading.
- [FC-CHROME-01](#fc-chrome-01) An arrow glued to the end of Learn more, Get started, Continue, or Submit.
- [FC-STRUCT-01](#fc-struct-01) A marketing hero, including min-h-screen, inside an admin or dashboard file.
- [FC-A11Y-11](#fc-a11y-11) A viewport meta tag sets user-scalable=no, user-scalable=0, or maximum-scale=1.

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
