# Sources

Floorcraft is a synthesis. The rules are written for this catalog. Nothing below is copied at length. Where a procedure is adapted, the person and the license are named.

## Impeccable

- Link: https://github.com/pbakaus/impeccable
- License: Apache-2.0
- Taken: separate critique (judgment) from audit (measurable) from polish (refine, do not redesign). Project context in `DESIGN.md`. A detector with ignores, exit codes, and CI annotations.
- Left: the 24 steer commands, the rendered engine, live mode, and the image-generation build path. Floorcraft keeps five workflows and a static detector with no browser.

## Anthropic frontend-design

- Link: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- License: see that repository
- Taken: write a direction before code, and reject it if the same plan would fit any similar brief. Ban both the older tells and the newer ones: cream paper with a serif and terracotta, near-black with an acid accent, one emphasized word in a heading, tracked eyebrows, middle-dot meta, arrows on links.
- Left: the skill has no tiers, no catalog, and no detector. Floorcraft adds all three, and it does not treat every screen as a marketing page with a hero.

## Taste Skill

- Link: https://github.com/Leonxlnx/taste-skill
- License: see that repository
- Taken: three dials. Variance, motion, and density. The brief can move them, and the agent says why.
- Left: the landing-page baseline of high variance and high motion. Admin presets invert it: variance 4, motion 2, density 8.

## Hallmark

- Link: https://github.com/Nutlope/hallmark
- License: see that repository
- Taken: the tier model. Floor never ships. Reflex can be waived on the record. Finish is craft and does not block. Ids are not reused after they are retired.
- Left: dealt themes, the marketing anatomy (word budgets, hero-at-a-fixed-viewport, large section gaps), and the requirement that every page look like a Hallmark theme. Those rules fight a dense tool and become a second monoculture.

## UI/UX Pro Max

- Link: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- License: see that repository
- Taken: tokens in layers. Primitive values, semantic roles, components that only see the roles. A short, explicit palette instead of a framework default.
- Left: the industry generator and the large searchable style database. Floorcraft does not pick a style for you from a catalog of 80.

## Emil Kowalski

- Link: https://github.com/emilkowalski/skills
- License: see that repository
- Taken: motion needs a frequency gate and a named purpose. High-frequency actions get no animation. Press feedback is a short ease-out on transform and opacity. Never ease-in. Never `transition: all`.
- Left: the marketing choreography skills. Admin motion stays near zero.

## Vercel web interface guidelines

- Link: https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md
- Upstream rules: https://github.com/vercel-labs/web-interface-guidelines
- License: see those repositories
- Taken: the pre-ship checks a visual skill skips. Icon buttons have names. Focus is visible. Filters live in the URL. Figures that line up use tabular numbers. Truncation needs `min-w-0`. Empty states exist. Ellipsis and quotes are real characters.
- Left: Floorcraft does not vendor the guideline file. `references/usability.md` is a short pass for app screens, not a mirror of the full list.

## no-slop-ui

- Link: https://github.com/LeoStehlik/no-slop-ui
- License: see that repository
- Taken: the product standard. A fixed sidebar, solid surfaces, quiet buttons, real tables, and copy that names the task. Glass, decorative gradients, and a hero inside a tool are floor problems.
- Left: the demand for one look (no serif, no metric cards, no transform on hover, ever). Those are reflex. A product can waive them in `DESIGN.md` when they are a choice.

## unslop

- Link: https://github.com/heydamir/unslop
- License: CC BY 4.0. Credit Damir Sokolovsky and the repository when you reuse the procedure.
- Taken: audit first, set a direction, then fix in passes: spacing, color, icons, copy, type, layout, detail, motion. Dashboards rarely need a generated image.
- Left: story video, paid image generation, and a full visual rewrite of a screen that only needed the tells removed. Polish refuses a redesign.

## 21st.dev

- Link: https://21st.dev
- API: https://21st.dev/openapi.json
- Taken: the way real admin work is structured. A shell with one scroll region, one headline figure, a chart that answers one question, a table for scanning, and two different empty states. The client searches `GET /components/search` and installs `GET /components/install/{username}/{slug}`.
- Left: vendoring component source into this repo. Licenses differ by author. Floorcraft installs one component into the project being built, records the author and the license, and restyles it. 21st AI generation is not called.

## What Floorcraft adds

The inputs disagree. Landing-page rules punish the density a tool needs, and the “tasteful” defaults are now as recognizable as the purple ones. The combination that none of them ship alone: a floor, a waivable reflex tier, dials that change with the surface, an existing design system that wins, a static detector, and a 21st pull that is structure rather than taste.
