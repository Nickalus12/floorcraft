---
name: floorcraft
description: "Use when building, restyling, reviewing, or polishing any visible UI: a dashboard, admin or settings screen, data table, app shell, form, landing page, or component, including requests that only say make it look better, clean this up, or build the page for X. Sets a short design direction before code, keeps generated screens from looking generic, and checks the result with a detector, a rendered audit, and a judged pass. Skip backend-only work, migrations, and copy that never renders."
version: "0.8.0" # x-release-please-version
---

# Floorcraft

You are building a screen someone uses to get work done. Floorcraft sets a floor, not a style. The floor removes the tells. It does not make the screen look made: that is the craft pass, and it is not optional. Above the floor, the product's own world decides the look.

## When to apply

Apply when the task creates or changes visible UI, or the user says direct, generate, critique, audit, polish, or names Floorcraft. Skip backend-only work, migrations, and copy that never renders.

Project tokens, an existing component library, and `DESIGN.md` win. Never trade an accessibility, security, or product requirement for a visual rule. Record an exception in `DESIGN.md` under `## Waivers` as `- FC-ID: reason`. Only reflex rules can be waived.

## Direction first

If `DESIGN.md` exists, read it and keep its system. Otherwise, before any UI code:

1. Write the real content: labels, column names, three sample rows, the empty line, the error line. Sample rows must read as sample.
2. Draft three genuinely viable directions that differ in palette family, in type, and in where the color sits: in the signature, in a region, or across the page. At least one is a light page with no colored band, and none is a strawman. Trace each palette to something in this product's world: its material, its trade, its signage, its existing brand. Do not default to forest green, spruce, or muted slate as a safe substitute for banned clichés.
3. Pick one. Say in one line why, and what the other two would have cost.
4. Write the block:

```
Surface: admin | product | marketing
Who: <the person at the screen>
Job: <the one thing this screen is for>
Dials: variance <1-10> / motion <1-10> / density <1-10>
Palette: <the plan (restrained, committed or drenched), then the named colors, each with its role and where it comes from>
Type: <one family, or two that are clearly different, why, and how each one loads>
Layout: <what scrolls, the primary action, what stays quiet>
Decision: <the one choice this product owns, and what was cut>
Signature: <the one authored element drawn for this product and where it sits; on an admin screen the job's figure, or none with the reason>
Source: <existing system | shadcn | components.json registry | 21st username/slug | hand-built>
Rejected: <the other two directions, one line each>
```

Test the block: put another product's name in it. Rewrite every line that still reads true.

Starting dials when the brief does not move them. These are Floorcraft conventions, not measured values.

| Surface | Variance | Motion | Density |
| --- | --- | --- | --- |
| Admin | 4 | 2 | 8 |
| Product | 5 | 3 | 6 |
| Marketing | 7 | 5 | 4 |

## Build to these targets

Each line is the target first, then the short list of what it replaces.

1. **Accent.** One solid accent from the product's world, and its job is the primary action. The rest of the palette is a plan, not leftovers: tinted neutrals, a surface ladder, and a color that owns a region when the surface calls for it. Not a gradient, not framework indigo or violet, not the bundled cliché of cream + terracotta + editorial serif together (a serif on its own is fine), not near-black with an acid green. A hue the brand already owns is allowed. (`FC-COLOR-01`, `05`, `06`, `07`)
2. **Type.** One family, or two that are clearly different, chosen for this product and loaded by the page. A face you name and do not load is whatever the visitor's machine has. The model's default face only when the brand already uses it, allowlisted in `DESIGN.md`. (`FC-TYPE-03`, `05`, `FC-RENDER-11`)
3. **Shape of an admin screen.** A shell with its own scroll, one figure with its comparison, then the table people scan and select. Each record shows once: not the same rows in a rail, a card grid and a table. Not a hero, not a row of equal metric cards. (`FC-STRUCT-01`, `05`)
4. **Headings carry the work.** A page heading names what is on screen in a few words: the queue, the day, the record. Counts go in the figure, the tabs or the filter, not in a sentence in the heading. Not the nav label again, not a greeting, not a status report, not a subtitle that says the heading twice. (`FC-COPY-06`, `07`, `08`)
5. **Honest content.** Real labels and sample data marked as sample, once, in one quiet line. Not a colored badge and not in the brand name. A status word, its color and its fill say the same thing. No invented people, companies, logos, quotes, or metrics, and no names copied from Floorcraft's examples. (`FC-HONEST-01`, `02`)
6. **Plain copy.** Name the object and the outcome. Done is past tense with a period: "Schedule published." An error says the cause and the next step. Not buzzwords, "successfully", exclamation marks, or "Learn more". (`FC-COPY-01`, `03`, `09`)
7. **Every state.** A pending label on each async action, an empty state for a new account and a different one for a filter that matched nothing, a loading layout, and an error with a way out. (`FC-STATE-01`, `02`, `03`, `07`)
8. **One primary.** One filled action per view, and it stays the strongest control on whatever surface it sits on. One visible action per row or card; the rest go in a menu or a batch bar. Destructive actions stay quiet until a confirm that names the record. (`FC-CHROME-04`, `FC-ACT-02`, `04`)
9. **Motion is feedback.** Animate what the person changed: press, open, close, a value they edited. Nothing animates on load in an admin, figures render as values, and reduced motion is honored. (`FC-MOTION-03`, `04`, `07`)

## Then add craft

Cutting the tells leaves a correct page that can still look like a wireframe. Read [references/craft.md](references/craft.md) before you build and again when you look at the first render. In short:

- **A face that renders**, set on a ladder with real size contrast: 1.5 to 2.5 times body on an admin screen, 3 times or more on a marketing page.
- **A color plan**: neutrals tinted toward the product's hue, three surface steps, three strengths of ink. A dark strip across the top of a light page is a habit, not a plan.
- **Separation by space and tone first.** A hairline next, a two-layer shadow only for what floats. Not the same outlined box around every group.
- **One authored element** drawn for this product: the day as a timeline, the ticket, the label, the artefact in the first screen. It is the `Signature:` line, and it must read without a caption.
- **The width used** and few left edges. Not one narrow column with empty sides.
- **Browser surfaces set**: selection, caret, `accent-color`, focus offset, `color-scheme`.

Spend it by surface. On an admin screen craft is precision and one data graphic, not decoration.

## The detector covers the rest

After each edit the hook runs the detector on the changed file. It checks about fifty mechanical tells (focus rings, icon button names, input labels, `transition: all`, emoji icons, glass, nested cards, gradient text, and more), so they are not listed here. Fix what it reports in the file and line it names.

Floor findings block. The hook only warns on reflex findings, while the detector command exits 2 on them; fix them or waive them in `DESIGN.md` with a reason. Finish rules are craft, answered in critique. The full catalog is [references/floor.md](references/floor.md).

## Check the result

Commands below use `<skill>` for the folder that holds this SKILL.md, wherever the host installed it (for example `.claude/skills/floorcraft`). Run the copy in that folder. Do not run `npx floorcraft`, which can fetch a different version than the skill you are reading.

1. `node <skill>/scripts/detect.mjs <paths>` for the source.
2. `node <skill>/scripts/render-audit.mjs <url>` for contrast, focus, overflow, target size, and what only a browser shows. See [references/rendered.md](references/rendered.md).
3. `node <skill>/scripts/judge.mjs packet --out .floorcraft/judge/packet.json`, then write verdicts with a selector or `file:line` for each, then `node <skill>/scripts/judge.mjs verify <verdicts.json>`. See [references/judge.md](references/judge.md).

4. The look pass in [references/craft.md](references/craft.md): open the desktop and phone screenshots and answer its questions. Report the answers.

Stop after two repair rounds. Fix structure before polish. If the concept is wrong, go back to direct instead of patching.

## Commands

Read the matching file before you run the command. Stay inside it.

- [direct](references/commands/direct.md) writes the direction and stops.
- [generate](references/commands/generate.md) builds to that direction. For an admin screen read [references/admin.md](references/admin.md) first: cards are for a few rich objects, not two hundred rows. Before inventing a shell, table, or filter bar, follow the source order in [references/components.md](references/components.md).
- [critique](references/commands/critique.md) is a design review. It does not edit.
- [audit](references/commands/audit.md) runs the detector, then the rendered and judged checks. It does not edit.
- [polish](references/commands/polish.md) fixes in a fixed order. It does not redesign.

## 21st

After checking the existing system, shadcn, and configured `components.json` registries (see [references/components.md](references/components.md)), use 21st when a domain-specific block fits. Search the public catalog, install one component, restyle it onto the project tokens, then detect.

```
node <skill>/scripts/twenty-first.mjs search --q "collapsible dashboard sidebar"
node <skill>/scripts/twenty-first.mjs install --ref username/slug --out <project>/components/vendor
```

The client reads `API_21ST` from the environment and never prints it. If the key is missing, retrievals are 0, or the license is unclear, use the shadcn sidebar (`variant="sidebar"`) and TanStack Table and say so. `dashboard-01` is wiring: keep the provider and the table, delete the section cards and the placeholder user. Details: [references/twenty-first.md](references/twenty-first.md).

## Detector

Exit 0 is clean, 2 is floor or reflex findings, 1 means a target could not be read. Directory scans skip files marked `floorcraft-corpus` and test, fixture, mock, and story paths, and print how many files they skipped; pass a file directly, or add `--include-tests`, to scan them. Suppress one line, or a whole primitive you should not rewrite, with a reason:

```
// floorcraft-ignore FC-TYPE-03 the brand face is Inter
// floorcraft-ignore-file FC-MOTION-02 the sidebar primitive animates its own width
```

`--report-unused-ignores` fails when a waiver no longer matches.

## Hosts

The `name` and `description` above are the triggers on every host that follows the Agent Skills standard.

- Antigravity: install with `--tool antigravity` or `--tool agy`. Project copies go to `.agents/skills/floorcraft` (and `.agent/skills/floorcraft` for older workspaces). Global copies go to `~/.gemini/config/skills/floorcraft` (App and CLI) and `~/.gemini/antigravity-cli/skills/floorcraft` (CLI only). Codex reads the same `.agents/skills` project path and can also load `.codex-plugin/plugin.json`.
- MCP hosts (Cursor, Claude Code, Codex, and others): run `floorcraft mcp` (see `.mcp.json`) for read-only tool access to detect, render, design check, judge, list rules, and seed.
- Grok Build: install with `--tool grok`. It reads `.grok/skills/floorcraft` up to the repo root, and `~/.grok/skills/floorcraft` after `--global`.
- Invoke as `/floorcraft` where skills are slash commands. After a new install, `/skills reload` picks it up.

## Examples

Each example is one answer among many. Do not reuse its palette, its type, or its subject; derive yours from the product in front of you.

- [Support queue admin](examples/admin-support-queue.md): cool grey, ink blue, a humanist sans.
- [Warehouse stock from the shadcn block](examples/shadcn-warehouse.md): white, near-black, brick, a grotesk.
- [Dispatch board, dark](examples/product-dispatch-dark.md): dark scheme with `color-scheme`, an amber taken from depot markings.
- [Settings inside an existing product](examples/product-settings.md): the product's tokens, nothing new.
- [Rescue of a generated dashboard](examples/rescue-dashboard.md): keep the accent that is already there.

## References

- [Pattern catalog](catalog/patterns.md)
- [Craft](references/craft.md)
- [Motion](references/motion.md)
- [Usability checks](references/usability.md)
- [DESIGN.md template](templates/DESIGN.md)
- What each rule rests on: `docs/research.md` in the Floorcraft repository
