---
name: floorcraft
description: "Surface-aware design floor for AI agents. Stops the common tells without forcing a single aesthetic. Especially strong for admin and product UIs. Use when building, reviewing, or polishing a dashboard, admin, settings screen, or other visible interface."
version: "0.3.0"
---

# Floorcraft

Surface-aware design floor for AI agents. Stops the common tells without forcing a single aesthetic. Especially strong for admin and product UIs.

You are designing a tool someone uses to get work done. The floor below is not a style. Above it, the product's own materials decide the look.

## When to apply

Apply this skill when the task produces or changes visible UI: a dashboard, admin, settings screen, data table, app shell, or marketing page. Apply it when the user says direct, generate, critique, audit, polish, or names Floorcraft.

Do not apply it to backend-only work, migrations, or copy that never renders. Do not override an accessibility, security, or product requirement to satisfy a visual rule. If the project already has tokens or a component library, those win. Record the exception in `DESIGN.md` instead of "fixing" the brand.

## Before any UI code

Write this block first. If `DESIGN.md` already exists, read it and do not invent a second system.

```
Surface: admin | product | marketing
Who: <the person at the screen>
Job: <the one thing this screen is for>
Dials: variance <1-10> / motion <1-10> / density <1-10>
Palette: <4-6 named colors and the roles>
Type: <one family, or two that are clearly different>
Layout: <what scrolls, the primary action, what stays quiet>
Decision: <the one memorable choice, and what was cut>
Source: <existing system | 21st username/slug | shadcn fallback>
```

Defaults when the brief does not move a dial:

| Surface | Variance | Motion | Density |
| --- | --- | --- | --- |
| Admin | 4 | 2 | 8 |
| Product | 5 | 3 | 6 |
| Marketing | 7 | 5 | 4 |

Variance 4 is a stable grid. Motion 2 is press, focus, and state, not page-load choreography. Density 8 is a tool: hairlines, 13–14px body, tabular figures.

Reject the direction and rewrite it if the same plan would fit any other product in the category. Tailwind indigo, a purple-to-blue gradient, and cream-plus-serif-plus-terracotta are not choices unless the brief or the existing brand pins them.

## Floor

These do not ship. The full catalog, including Reflex and Finish, is [references/floor.md](references/floor.md).

- `FC-COLOR-01` Purple-family gradients.
- `FC-COLOR-02` Glass as a surface.
- `FC-COLOR-03` Pure `#fff` or `#000` outside tokens.
- `FC-ICON-01` Emoji as icons.
- `FC-NEST-01` A card inside a card.
- `FC-MOTION-01` `transition: all`.
- `FC-MOTION-02` Animating width, height, top, or left.
- `FC-MOTION-03` Keyframes without `prefers-reduced-motion`.
- `FC-A11Y-01` Focus removed with nothing in its place.
- `FC-A11Y-02` An icon button with no accessible name.
- `FC-HONEST-01` Invented people, logos, or metrics.
- `FC-HONEST-02` A success message with no request behind it.
- `FC-COPY-01` Buzzword copy.
- `FC-TYPE-01` Tracked small-caps labels.
- `FC-TYPE-02` One emphasized word inside a heading.
- `FC-CHROME-01` An arrow glued to the action.
- `FC-CHROME-02` Middle-dot meta strings.
- `FC-STRUCT-01` A marketing hero inside an admin screen.

Reflex rules warn. Waive one in `DESIGN.md` with a reason, under `## Waivers`, as `- FC-ID: reason`. Finish rules are craft. Answer them in critique. They do not fail the detector.

## Commands

Read the matching file before you run the command. Stay inside it.

- [direct](references/commands/direct.md) writes the direction and stops.
- [generate](references/commands/generate.md) builds to that direction. Search 21st before inventing a shell, table, or filter bar. When that pull is unavailable, start from shadcn and TanStack Table.
- [critique](references/commands/critique.md) is a design review. It does not edit.
- [audit](references/commands/audit.md) runs the detector, then the judged checks. It does not edit.
- [polish](references/commands/polish.md) fixes in a fixed order. It does not redesign. If the concept is wrong, stop and return to direct.

## Admin

For a dashboard or admin screen, read [references/admin.md](references/admin.md) before generating. The shape is a shell with its own scroll, one headline figure, then a table. Cards are for a few rich objects, not for two hundred rows.

## 21st

Search the public catalog, install one component, restyle it onto the project tokens, then detect.

```
node scripts/cli.mjs search --q "collapsible dashboard sidebar"
node scripts/cli.mjs install-component --ref username/slug --out <project>/components/vendor
```

The client reads `API_21ST` from the environment. It never prints the key. If the variable is missing, retrievals remaining are 0, or the license is unclear, use the shadcn sidebar (`variant="sidebar"`) and TanStack Table and say so. `dashboard-01` is wiring: keep the provider and the table, delete the four section cards and the placeholder user. Details: [references/twenty-first.md](references/twenty-first.md) and [references/admin.md](references/admin.md).

## Detector

From this repo:

```
node scripts/cli.mjs detect src
```

Exit 0 is clean. Exit 2 is floor or reflex findings. Exit 1 means a target could not be read. A directory scan skips files marked `floorcraft-corpus`. Pass the file directly to scan it anyway. Suppress a line with a reason:

```
// floorcraft-ignore FC-TYPE-03 the brand face is Inter
```

A whole file, for a primitive you should not rewrite (the shadcn sidebar animates its own width):

```
// floorcraft-ignore-file FC-MOTION-02 the sidebar primitive animates its own width
```

`--report-unused-ignores` fails when a waiver no longer matches. Contrast, overflow, and hierarchy are judged in audit. They are not in the static detector.

## Hosts

Antigravity (the `agy` CLI and the App) is a first-class host. It follows the Agent Skills standard. The `name` and `description` in the frontmatter are the triggers. Description is required.

Install with `--tool antigravity` or `--tool agy`. In a project that writes `.agents/skills/floorcraft` and, for older workspaces, `.agent/skills/floorcraft`. Globally that writes `~/.gemini/config/skills/floorcraft` (App and CLI) and `~/.gemini/antigravity-cli/skills/floorcraft` (CLI only; the App does not read it). Codex uses the same `.agents/skills` project path, so one project copy serves both.

Mention Floorcraft in the task, or invoke it as `/floorcraft` when the host lists skills as slash commands. After a new install, `/skills reload` picks up a skill that was not there at launch.

Grok Build discovers this skill from `.grok/skills/floorcraft` in the project, walked up to the repo root, and from `~/.grok/skills/floorcraft` when it was installed with `--global`. Install with `--tool grok`. The same `name` and `description` are the triggers. `/floorcraft` is the slash command. `/skills` lists it. The surface rules do not change for this host.

## References

- [Pattern catalog](catalog/patterns.md)
- [Motion](references/motion.md)
- [Usability checks](references/usability.md)
- [DESIGN.md template](templates/DESIGN.md)
- [Examples](examples/admin-billing.md), including [a shadcn dashboard restyle](examples/shadcn-dashboard.md)
