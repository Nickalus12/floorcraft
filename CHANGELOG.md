# Changelog

## [0.8.0](https://github.com/Nickalus12/floorcraft/compare/v0.7.0...v0.8.0) (2026-12-16)


### Features

* add MCP server, SARIF output, auth render audit, trigger runner, seed CLI, and Codex plugin ([#39](https://github.com/Nickalus12/floorcraft/issues/39)) ([faa3001](https://github.com/Nickalus12/floorcraft/commit/faa30015b4266e54f699176854f4a9614957347d))
* modernize rules, fix detector and render bugs, and tighten craft guidance ([#38](https://github.com/Nickalus12/floorcraft/issues/38)) ([ecb8ce9](https://github.com/Nickalus12/floorcraft/commit/ecb8ce918955f6e010e5338eb57acc86bbaf8c00))


### Bug Fixes

* **evals:** check DESIGN.md in transcript assertions and publish live benchmark pilot ([#40](https://github.com/Nickalus12/floorcraft/issues/40)) ([d000a3a](https://github.com/Nickalus12/floorcraft/commit/d000a3abce70acda9c0401d19a7d81479a75a544))
* resolve judge, render, detector, CLI and CI issues ([#35](https://github.com/Nickalus12/floorcraft/issues/35)) ([f5e63f5](https://github.com/Nickalus12/floorcraft/commit/f5e63f5b129308ce3e4adf9441883a8b0e11e10e))


### Performance Improvements

* **ast:** lazy tree queries, pre-filtering, and helper checkbox detection ([#37](https://github.com/Nickalus12/floorcraft/issues/37)) ([75ebff2](https://github.com/Nickalus12/floorcraft/commit/75ebff22c7edd22a2c69c64ae2fd9c4f8340c4b1))

## [0.7.0](https://github.com/Nickalus12/floorcraft/compare/v0.6.0...v0.7.0) (2026-12-11)


### Features

* **render:** report text that runs past its card or sits under a neighbor ([#31](https://github.com/Nickalus12/floorcraft/issues/31)) ([4498486](https://github.com/Nickalus12/floorcraft/commit/4498486b7557f333bb632f26f57048db15f477fa))

## [0.6.0](https://github.com/Nickalus12/floorcraft/compare/v0.5.2...v0.6.0) (2026-12-11)


### Features

* **skill:** add a craft layer and a check for typefaces that never render ([#27](https://github.com/Nickalus12/floorcraft/issues/27)) ([ef661f0](https://github.com/Nickalus12/floorcraft/commit/ef661f0583a76cd578200bbc3268df51eeae7613))


### Bug Fixes

* tighten the typeface check, speed up the detector, slim the judge packet and revise the craft text ([#29](https://github.com/Nickalus12/floorcraft/issues/29)) ([718a061](https://github.com/Nickalus12/floorcraft/commit/718a061db0309bdf3f8902a5adc5626eea981151))

## [0.5.2](https://github.com/Nickalus12/floorcraft/compare/v0.5.1...v0.5.2) (2026-12-08)


### Bug Fixes

* **cli:** use absolute script path for Codex hooks ([#20](https://github.com/Nickalus12/floorcraft/issues/20)) ([708db48](https://github.com/Nickalus12/floorcraft/commit/708db48072628412a3ff6704a81ea0fe721f3e86))

## [0.5.1](https://github.com/Nickalus12/floorcraft/compare/v0.5.0...v0.5.1) (2026-12-08)


### Bug Fixes

* run the command line when started through an installed bin ([#21](https://github.com/Nickalus12/floorcraft/issues/21)) ([d2d3210](https://github.com/Nickalus12/floorcraft/commit/d2d3210d7925648f21438afe682b7e9eaf1ca128))

## [0.5.0](https://github.com/Nickalus12/floorcraft/compare/v0.4.0...v0.5.0) (2026-12-08)


### Features

* research-grounded rules, rendered audit, judge, evals and a contributor pipeline ([#2](https://github.com/Nickalus12/floorcraft/issues/2)) ([0d2e25f](https://github.com/Nickalus12/floorcraft/commit/0d2e25fd74ce1650e16452e8708c4ac033ba1519))

## 0.4.0

The detector reads the catalog, and the catalog reaches tables, fields, and destructive actions.

- Five static reflex rules for admin and product screens: `FC-A11Y-04` (an input with no label), `FC-A11Y-05` (a click handler on a div, span, or table row with no role or key handler), `FC-A11Y-06` (a selection checkbox with no name), `FC-ACT-01` (a delete that runs straight from the click, with no confirm and no undo), `FC-ACT-02` (a confirm that asks “Are you sure?” or answers Yes, No, or OK). One judged finish rule: `FC-STATE-03` (a table of records with no branch for zero rows). It shipped as `judge` because the static version was wrong on both of its hits across five admin codebases.
- `FC-A11Y-02` now sees component buttons. `<Button size="icon">` and `<IconButton>` with no `aria-label`, `title`, or `sr-only` text are reported. Lowercase `<button>` was the only form it matched before.
- Fewer false alarms: `FC-STRUCT-05` accepts `<Table>`, `<DataTable>`, and lists as the table. `FC-STRUCT-01` no longer fires on `min-h-screen`. `FC-ICON-01` no longer treats a check mark or an arrow as an emoji.
- A `DESIGN.md` waiver now covers reflex rules only. A waived floor rule still fails, as the template and the skill already said.
- `detect --changed` scans the files git reports as modified or untracked. `detect --list-rules` prints the catalog, and takes `--json`.
- One source for each rule. The tier and the printed message live in `catalog/entries.mjs`. The detector no longer keeps its own copies. It also reads each file once and reads `DESIGN.md` once per folder.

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
