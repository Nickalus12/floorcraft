# Craft

The floor removes the tells. It does not make a screen look made. A page can pass every check and still be a grid of outlined boxes in a fallback font. This file is what to add once the floor holds.

Read it before generate and again when you look at the first render. Project tokens and `DESIGN.md` still win.

## How much to spend

Craft scales with the surface. Do not put a marketing page's ambition on an admin screen.

| Surface | Where the craft shows |
| --- | --- |
| Admin | Precision. One typeface that renders, aligned figures, a clear size ladder, tone and space doing the separating, one figure or data graphic that carries the job |
| Product | The same, plus one authored element that belongs to this product and a surface ladder with real depth |
| Marketing | A first screen built around the product's own artefact, display type with real size contrast, a color that owns a region, varied rhythm down the page |

## 1. Type that renders

A typeface you name and do not load is not a choice. The visitor gets whatever their machine has.

1. Pick the face, then make it load. In order of preference:
   - The framework's loader (`next/font`, Astro fonts, Nuxt fonts).
   - A font package imported in the build, for example `@fontsource-variable/<family>`.
   - A self-hosted `woff2` beside the page with `@font-face`, `font-display: swap`, and the license file next to it. If the swap makes the page jump, tune the fallback face with `size-adjust`.
   - A font CDN `<link>` only for a throwaway prototype, and say so.
2. If the system face is the choice, say so in the direction and start the stack with `system-ui` or `ui-serif`. Do not name faces the visitor may not have and call that a decision.
3. Prefer a variable file. One file gives every weight the ladder needs.
4. Open the screenshot and check that the face on screen is the face you named. `FC-RENDER-11` reports a named face that fell back.

Set the type once it loads:

| Property | Admin and product | Marketing |
| --- | --- | --- |
| Sizes | 4 to 6 sizes, each with a role | 5 to 8 sizes, each with a role |
| Body size | 14 to 16px, 13px in a dense table, meta no smaller than 12px | 16 to 20px |
| Largest to body | About 1.5 to 2.5 times | 3 times or more |
| Weights | 2 or 3, clearly apart (400 and 650, not 400 and 500) | Use the extremes the face has |
| Display tracking | 0 to -0.01em | -0.02 to -0.04em above 40px |
| Line height | Body 1.4 to 1.55, headings 1.05 to 1.25 | Same, display as low as 0.95 |
| Measure | 45 to 80 characters for running text | Same |

Also set `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, `font-variant-numeric: tabular-nums` where figures line up, and `font-optical-sizing: auto` when the face has an optical axis. Hierarchy comes from size, weight, tone and space together. Do not ask size alone to do it. Reach the ratio by sizing the body up as well as the headline: a page of 12px text under one large heading still reads as small.

## 2. A color plan

"One accent on a neutral" is a floor, not a palette. Decide how much of the screen each color owns before you pick hex values.

| Plan | Share of the surface | Fits |
| --- | --- | --- |
| Restrained | Tinted neutrals, accent under 10 percent | Admin, dense product screens |
| Committed | One color owns the part of the screen that does the work: the signature, a side panel, the first screen of a marketing page | Product home, marketing |
| Drenched | The page is the color | A marketing page with a reason for it |

Then build the set:

1. Neutrals carry the product's hue. Give every grey a little chroma toward the world color. A grey with none reads as unstyled.
2. A surface ladder of three steps: page, raised, sunken. They differ in lightness by a few points, not only by an outline.
3. Ink in three strengths: text, secondary, and a quiet tone for meta. All three pass contrast on every surface they sit on.
4. On a colored region, secondary text comes from that region's hue. Not from the page's grey.
5. The accent keeps its job from target 1 in SKILL.md: the primary action. It takes its hue from the plan and stays the highest-contrast control on whatever surface it sits on, a colored region included. A default blue button on a cobalt or terracotta page is a second palette. A second hue is allowed when it has a different job, such as a data series or a status family, and the direction names that job.
6. Work in `oklch()` where the project allows it. Drop chroma near white and near black.
7. A dark scheme is its own ladder. Raised surfaces get lighter. Do not invert the light theme.
8. A dark title strip across the top of a light page is a default, not a plan. Do not put one on an admin screen unless the product already has it.
9. Derive the lightness steps from this product's setting. Do not carry one ladder from page to page and swap the hue.

## 3. Separation and depth

A page where every group sits in the same 1px outlined box reads as a wireframe. Reach for separation in this order and stop at the first that works:

1. Space. More room between groups than inside them.
2. Tone. The group sits on the raised or sunken step.
3. A hairline, tinted from the ink at low alpha, on one edge.
4. A shadow, for things that float: menus, sheets, a card that lifts off a colored region.

Rules of thumb:

- Count the outlined boxes. If nearly every container has a full border and none has tone or shadow, remove borders until the grouping still reads.
- A shadow is two layers: a tight one for the edge and a soft one for the lift, both tinted from the ink, both low alpha. `0 1px 2px` plus `0 8px 24px -8px` is a starting point. No glow and no zero-offset halo (`FC-COLOR-04`).
- A shadow is for the one layer that floats. When more than two groups share the same radius, padding and shadow, drop the shadow and separate them with space or a tone step. A grid of matched shadowed cards is the outlined box again.
- Nested corners are concentric. Inner radius is the outer radius minus the padding between them.
- Keep one radius family with a role for each step.

## 4. One authored element

Every screen gets one thing that could only belong to this product, drawn for it. Not an icon tile, not a stock illustration, not a gradient standing where the idea should be.

| Surface | What it usually is |
| --- | --- |
| Admin | The figure of the job drawn as data: a timeline of the day, a capacity strip, a small multiple, a meter with its limit marked. It names its basis (`FC-DATA-04`) and has a text equivalent (`FC-DATA-01`) |
| Product | The product's object at full fidelity: the ticket, the label, the receipt, the map of the floor |
| Marketing | The artefact in the first screen: the thing a member holds, the real interface, a diagram of how it works |

How to make it:

- Inline SVG or CSS, built from the product's real shapes and its sample data. Draw it filled with that data, never empty or as a placeholder.
- Draw the details that make it that object: the valve on the tank, the flap and paper of the envelope, the label on the spine. A generic outline reads as an icon.
- It reads from the screenshot alone, with no caption or legend. If it needs one, redraw it. Every height, fill and length in it encodes the data. Text inside it is no smaller than the meta size, with no ellipsis and no label on top of another.
- On a product or marketing screen a standard chart, card or table is not a signature. On an admin screen the signature is the figure of the job, drawn as data. If the table already answers the question, write `Signature: none` with the reason. Do not draw an object for its own sake.
- Draw in one technique: line with one stroke weight, or flat shapes, or a pattern fill. Mixing them reads as clip art.
- A photograph only when it is real and licensed. Never an invented one.
- Give it room. It is the one loud thing. Quiet what sits next to it.

Record it on the `Signature:` line of the direction. If you cannot name it, the direction is not finished.

## 5. Composition and rhythm

- The first screen shows the job or the artefact. Not a header that announces a page. This holds at phone width too: reorder for the phone, and give the signature a compact form if it would fall below the first screen.
- Use the width. On a wide screen a single narrow column with empty margins on both sides needs a reason. Put the secondary content, the summary or the graphic beside the work.
- Keep few left edges. Align blocks to a shared grid so the eye finds three or four vertical lines, not ten.
- Vary the rhythm on a long page: a dense section, then a quiet one, then one peak. Identical sections in a row read as a template.
- Spacing comes from a 4px scale. More space above a heading than below it.
- Blur your eyes at the screenshot. You should still find the primary action, the first thing to read, and the groups, in that order.

## 6. Browser surfaces

Small, cheap, and usually skipped. They are how a page looks built instead of assembled.

- `::selection` in the product's colors, background and text both.
- `accent-color` and `caret-color` set from the accent.
- A focus ring with `outline-offset`, in a color that passes on every surface.
- `color-scheme` set, so scrollbars and form controls match the theme (`FC-COLOR-10`).
- `text-underline-offset` on links.
- `scrollbar-color` where a region scrolls inside the page.
- Images get a 1px inner outline at low alpha so they do not bleed into the page.

## 7. One motion moment

Motion stays feedback, as in [motion.md](motion.md). On a marketing page with the motion dial at 5 or above, one authored moment is allowed: a single staged reveal of the first screen, once, off under reduced motion. Not a fade on every section and not a lift on every card.

## The look pass

After the render audit, open the desktop and the phone screenshots and answer these. Fix what fails, render again, and stop after two rounds.

1. Is the typeface on screen the one in the direction?
2. Is the largest text at least the ratio in the table above the body size?
3. Can you point to the authored element, and is it the loudest thing after the primary action?
4. How many containers have a full outline? Could space or tone replace half of them?
5. Does any neutral have no tint? Is there a surface ladder, or one flat page color?
6. Is the wide screen used, or is there a narrow column with empty sides?
7. Blurred, do the primary action, the first read and the groups still show?
8. Would a person describe one specific thing about this screen an hour later? Name it.
9. Read the `Signature:` line, then the screenshot. Is what rendered the element the line promised, filled with data, readable with no caption?
10. What does the first phone screen show? It holds the job or the signature, not a band and a form label. The signature is readable there with no sideways scroll.
11. How many font sizes does the report count (`distinctFontSizes`)? Past the range in the type table, merge sizes until each has a role.
12. Is the color in the part of the screen that does the work, or in a strip across the top?

Report the answers with the audit. The metrics in the render report (`largestToBodyRatio`, `graphicCount`, `borderedBoxes`, `shadowedBoxes`, `colorfulness`) are counts to read, not scores to chase.

## What this rests on

Most of this file is expert convention, not measurement. The evidence that exists says first impressions form fast, that colorfulness and visual complexity explain about half of rated appeal, that the best level of each varies by audience, and that craftsmanship is one of four facets people use to judge a page. No controlled study backs a specific scale ratio, shadow recipe or neutral tint. The basis for each section is in `docs/research.md` in the Floorcraft repository.
