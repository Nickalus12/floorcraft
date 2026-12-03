# Changelog

## 0.3.0

Grok Build is a first-class install target.

- `--tool grok` copies the skill to `.grok/skills/floorcraft`. `--global` copies it to `~/.grok/skills/floorcraft`. `--tool all` includes this path. Cursor, Claude Code, Codex, and Antigravity paths are unchanged.
- The skill Grok discovers is the same folder the other hosts read: `SKILL.md` plus `references/`. `name` and `description` are the triggers. `/floorcraft` is the slash command.

## 0.2.0

Antigravity is a first-class host, and the shadcn path is specific enough to build from.

- `--tool antigravity` and `--tool agy` install the skill. Project copies go to `.agents/skills/floorcraft` and `.agent/skills/floorcraft`. Global copies go to `~/.gemini/config/skills/floorcraft` (App and CLI) and `~/.gemini/antigravity-cli/skills/floorcraft` (CLI). `--tool all` includes this and still writes the shared `.agents/skills` folder once.
- Admin guidance for the current shadcn registry: Base UI is the default for new projects, Radix stays supported, and `dashboard-01` is wiring rather than a layout. The fallback when a 21st pull is missing or license-unclear is the sidebar primitive (`variant="sidebar"`) plus TanStack Table, with URL-synced filters, a real command palette, and bulk actions that can be undone or confirmed.
- Reflex rules for the tells that survive a polished shadcn dashboard: `FC-STRUCT-06` (inset or floating sidebar), `FC-NAV-01` (a nav `href` or `url` of `#`), `FC-COLOR-09` (a primary-tinted gradient wash on a card). `FC-HONEST-01` now also catches the dashboard-01 identity (`name: "shadcn"`, `m@example.com`).
- A file-level ignore, `floorcraft-ignore-file`, for primitives that should not be rewritten. The sidebar's own width animation is the case.
- Worked example: restyle `dashboard-01`, then run the detector.

## 0.1.0

First public cut of Floorcraft.

- Skill `floorcraft` at version 0.1.0, with direct, generate, critique, audit, and polish.
- Catalog of 48 rules: 18 floor, 20 reflex, 10 finish. Admin, product, and marketing surfaces, with dial presets.
- Static detector for the floor and reflex rules a regex can see. Clean and slop admin fixtures. Unused-ignore reporting.
- 21st client that reads `API_21ST`, searches the public catalog, and installs one component outside the skill.
- Admin guide with shell, table, and filter searches.
- Worked examples for a billing admin, product settings, and rescuing a sloppy dashboard.
- `DESIGN.md` template, install into Cursor, Claude Code, and Codex, and a project rule for Cursor.
