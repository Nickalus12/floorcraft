# Floorcraft

[![ci](https://github.com/Nickalus12/floorcraft/actions/workflows/ci.yml/badge.svg)](https://github.com/Nickalus12/floorcraft/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Floorcraft is an Agent Skill and a static detector that keep the tells of machine-made UI out of the admin and product screens AI coding agents build.

<table>
  <tr>
    <td width="50%"><img src="docs/assets/before.png" width="100%" alt="A fleet work-order admin as a model tends to draw it: purple-to-blue gradient sidebar, emoji in the nav and on every row, a welcome banner, a tracked uppercase eyebrow, four equal metric cards with invented month-over-month deltas, pill-shaped filters and status badges."></td>
    <td width="50%"><img src="docs/assets/after.png" width="100%" alt="The same work-order admin after Floorcraft: a plain fixed nav, a heading that states three orders are overdue and two wait on parts, filter tabs with counts, a dense table with status shown as word plus shape, and a detail panel with a failed parts lookup and a retry button."></td>
  </tr>
</table>

The same twelve work orders, both pages invented for the demo. The detector reports 18 floor and 27 reflex findings on the left and none on the right, and the rendered audit passes the right-hand page at phone, tablet and desktop widths. Both pages are in [docs/demo](docs/demo).

Eight more pairs are in the [example gallery](docs/gallery/README.md). Each one is the same short request built by the same model twice, once from the request alone and once with the skill, with the findings counted on both.

## Install

Claude Code, as a plugin. This also turns on the per-edit hook.

```text
/plugin install floorcraft --marketplace Nickalus12/floorcraft
```

If your Claude Code version does not accept the one-step form, run `/plugin marketplace add Nickalus12/floorcraft`, then `/plugin install floorcraft@floorcraft`. The shell equivalents are `claude plugin marketplace add Nickalus12/floorcraft` and `claude plugin install floorcraft@floorcraft`. Plugin skills carry the plugin name, so the slash command is `/floorcraft:floorcraft`.

Cursor, Codex, Antigravity, Grok Build and other Agent Skills hosts, through the skills CLI (Node 22.20 or later):

```bash
npx skills add Nickalus12/floorcraft
```

Add `-a cursor`, `-a codex`, `-a antigravity`, `-a grok` or `-a claude-code` to pick one host, and `-g` to install for every project.

From a clone, with Node 18 or later and nothing to install:

```bash
git clone https://github.com/Nickalus12/floorcraft.git
cd floorcraft
node scripts/cli.mjs install --dest ../your-app
node scripts/cli.mjs hooks on --tool claude --dest ../your-app
```

`install` copies `skills/floorcraft` into every host folder by default. `--tool cursor|claude|codex|antigravity|grok` picks one, and `--global` writes to your home directory instead. Cursor also gets a project rule. `hooks on` takes `claude` or `codex`. Skip it if you installed the Claude Code plugin, which carries the same hook, or every finding prints twice. The command line is also on npm: `npx floorcraft detect <paths>` runs the detector with no clone.

Then ask the agent:

```text
Use Floorcraft. Direct this screen, then build it.
```

The skill has five commands. `direct` writes a short direction block (surface, who, job, dials, palette, type, the one decision) and stops. `generate` builds to it. `critique` and `audit` review without editing. `polish` fixes findings in a fixed order and refuses a redesign. The files are in [skills/floorcraft/references/commands](skills/floorcraft/references/commands).

## What it does

A small component with the usual tells, saved as `Overview.tsx` in the clone:

```tsx
export function Overview() {
  return (
    <div className="rounded-3xl bg-white/10 backdrop-blur-xl p-8">
      <p className="text-xs uppercase tracking-widest">Overview</p>
      <h1>Ship <em>faster</em> today</h1>
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-2xl shadow-2xl p-6">🚀 Revenue</div>
      </div>
      <button className="bg-gradient-to-r from-purple-500 to-blue-500 transition-all">
        Learn more →
      </button>
    </div>
  );
}
```

```console
$ node scripts/cli.mjs detect Overview.tsx
Overview.tsx:3 floor FC-COLOR-02 Frosted glass used as a surface. Use a solid fill.
Overview.tsx:3 reflex FC-RADIUS-01 Very large radius on controls or surfaces. Pick one radius per role.
Overview.tsx:4 reflex FC-TYPE-01 Tracked small-caps label. Use the body face, a step smaller, sentence case.
Overview.tsx:5 floor FC-TYPE-02 One emphasized word inside a heading. Set the whole heading one way.
Overview.tsx:7 reflex FC-COLOR-04 Glow or an oversized shadow. Use a hairline or a small offset shadow.
Overview.tsx:7 floor FC-ICON-01 Emoji used as an icon. Use one icon set.
Overview.tsx:7 floor FC-NEST-01 A card inside a card. Keep one container.
Overview.tsx:9 floor FC-COLOR-01 Purple-family gradient. Pick one solid accent.
Overview.tsx:9 floor FC-MOTION-01 transition: all. List the properties.
Overview.tsx:10 floor FC-CHROME-01 An arrow glued to the action. The verb is the label.
Overview.tsx:10 reflex FC-COPY-03 Filler action label. Name the real next step.

1 file(s), 7 floor, 4 reflex, 0 unused ignore(s).
```

Exit 0 is clean, 2 means findings, 1 means a path could not be read. A directory scan skips test, fixture, mock and story paths, says how many files it skipped, and scans them when you pass `--include-tests` or name the file. The detector is plain Node with no dependencies. If `@ast-grep/napi` is installed (`npm install --no-save @ast-grep/napi`), seven rules run on a parsed tree, and text inside comments, imports and test assertions stops counting. The radius, status-dot, delay and separator rules resolve design tokens first, so a `--radius-pill` custom property or a SCSS variable is judged by what it holds.

Every rule has a tier.

| Tier | When it fires | How to keep it on purpose | Example |
| --- | --- | --- | --- |
| Floor | Fails the run | A `floorcraft-ignore FC-ID reason` comment on that line | `FC-COLOR-01` purple gradient |
| Reflex | Fails the run | `- FC-ID: reason` under `## Waivers` in the project's `DESIGN.md` | `FC-RADIUS-01` oversized radius |
| Finish | Reported or judged, never fails | Nothing needed | `FC-TYPE-06` tabular figures on aligned numbers |

The catalog has 97 rules: 57 checked in source, 24 judged exclusively from a packet of screenshots and code (5 more run in both static and judge), and 16 checked on the rendered page. `node scripts/cli.mjs detect --list-rules` prints each one with its tier and how it is checked, and [skills/floorcraft/catalog/patterns.md](skills/floorcraft/catalog/patterns.md) is the readable version.

The rest of the toolkit, one line each:

- **MCP server.** `floorcraft mcp` runs a zero-dependency stdio Model Context Protocol (`2025-11-25`) server exposing `floorcraft_detect`, `floorcraft_render`, `floorcraft_design_check`, `floorcraft_judge_packet`, `floorcraft_judge_verify`, `floorcraft_list_rules`, and `floorcraft_seed` for Cursor, Claude Code, Codex, and any MCP host. [.mcp.json](.mcp.json)
- **Direction seed.** `floorcraft seed --surface admin|product|marketing` generates 3 anti-convergence direction seeds spaced at least 90 degrees apart across 12 OKLCH hue buckets and 6 typeface classes, with optional `--from` determinism and `--history` avoidance.
- **Rendered audit.** `floorcraft render` loads a page in headless Chromium at 375, 768 and 1440 px wide, runs axe-core and its own probes, and saves screenshots. Supports `--storage-state` for authenticated apps, `--connect-cdp` for an existing browser, and `--sarif` for GitHub Code Scanning. Needs Playwright and axe-core. [references/rendered.md](skills/floorcraft/references/rendered.md)
- **Judge.** `floorcraft judge packet` collects screenshots and line-numbered source for the agent's own model, and `judge verify` rejects any verdict without a selector or `file:line` as evidence. Each rubric is tagged reliable, mixed or unreliable, and the unreliable ones never block. [references/judge.md](skills/floorcraft/references/judge.md)
- **Hook.** After each write or edit to a UI file, floor findings block the turn and reflex findings come back to the agent as context. Claude Code and Codex. [hooks/hooks.json](hooks/hooks.json)
- **DESIGN.md.** The project's own `DESIGN.md`, in the open DESIGN.md format, wins over the catalog: its tokens feed the detector, its fonts are allowed, `scan.include`/`scan.exclude` overrides directory walks, and its waivers turn reflex rules off with a reason. `floorcraft design check` shows what was read. [references/design-md.md](skills/floorcraft/references/design-md.md)
- **Evals.** `floorcraft evals --live` runs paired cases with and without the skill, and `floorcraft evals --trigger --live` measures `triggers.json` skill-activation precision and recall. [skills/floorcraft/evals](skills/floorcraft/evals)
- **Components.** Before drawing a shell, table or filter bar, the agent looks in the project, the shadcn registry, registries declared in `components.json` and then 21st.dev, and restyles what it pulls onto the project's tokens. [references/components.md](skills/floorcraft/references/components.md)

## What the rules rest on

[docs/research.md](docs/research.md) labels each part by the evidence behind it. A few choices rest on published measurements, among them atomic rubric questions for the judge and stopping repair after two rounds. The accessibility rules are WCAG 2.2 and WAI-ARIA requirements. Most visual rules, purple gradients and tracked uppercase labels included, are expert convention with no study for or against them, and the page labels them that way.

The same page lists the evidence against the premise. Prototypical layouts are rated more beautiful at first glance, we found no study showing that a machine-made look lowers trust or task success, and model judges agree with people on visual hierarchy only a little above chance. That last finding is why the judge never blocks on hierarchy, density or distinctiveness.

## How it differs from other design skills

Floorcraft ships no theme and prefers the project's existing design system to its own defaults. Its rules are tiered, so a team can keep a reflex pattern on the record in `DESIGN.md` and still fail the build on floor rules. A new static rule is accepted only with a fixture that fires it and one that does not, and the checks that need a model say how far that model can be trusted.

## Contributing

The most useful contribution is a screenshot or a snippet and one sentence about what looks wrong. Only the last way needs code.

| Way | What you send |
| --- | --- |
| [Report a missed tell](https://github.com/Nickalus12/floorcraft/issues/new?template=missed-tell.yml) | Agent-made UI that looks machine-made and that the detector passed |
| [Report a false alarm](https://github.com/Nickalus12/floorcraft/issues/new?template=false-positive.yml) | Code a rule flagged that is fine |
| [Propose a rule](https://github.com/Nickalus12/floorcraft/issues/new?template=rule-proposal.yml) | The tell, why it hurts, the fix, and a bad and a good example |
| [Add an eval case](https://github.com/Nickalus12/floorcraft/issues/new?template=eval-case.yml) | A prompt and the checks that separate a good result from a generic one |
| [Write code](https://github.com/Nickalus12/floorcraft/issues?q=is%3Aopen+label%3A%22good+first+issue%22) | Pick up a `good first issue` or `help wanted` issue |

A report becomes a failing and a passing fixture under `skills/floorcraft/fixtures/rules/<RULE-ID>/` and a catalog row. CI checks that the detector fires on one and not the other, and release-please ships it in the next release. [CONTRIBUTING.md](CONTRIBUTING.md) covers setup, tiers and review, [docs/contributing/adding-a-rule.md](docs/contributing/adding-a-rule.md) walks through a rule, and [docs/automation.md](docs/automation.md) shows the whole loop. Questions go to [Discussions](https://github.com/Nickalus12/floorcraft/discussions).

## Status and limits

One maintainer reviews every pull request. What has not been run or checked yet:

- The 30 recorded eval fixtures under `skills/floorcraft/evals/recorded/` are hand-written synthetic recordings used to test the grader. First live measurements against Claude Code (`30/30` on `triggers.json` and a 5-case paired A/B pilot) are reported in [docs/benchmark.md](docs/benchmark.md); a full 30-case x 3-run multi-model benchmark is still open.
- The rendered audit supports `--storage-state` and `--connect-cdp` for authenticated apps, though full multi-step login flows remain outside scope.
- The structural engine runs at about 2 ms per file on real trees (lazy node wrapping and native Rust queries).
- The hook installer covers Claude Code and Codex. Cursor hooks cannot return feedback to the model on built-in file edits, so Cursor integrates through the MCP server (`floorcraft mcp`) and `.cursor/rules/floorcraft.mdc`.
- Our own counts in the research page come from one product codebase and the demo.
- The npm package is published automatically once npm Trusted Publishing and `NPM_PUBLISH=true` are enabled.
- The 21st.dev paths have been read from its docs but not run, because they need a key.

[ROADMAP.md](ROADMAP.md) lists what comes next.

## Commands

From a clone, prefix each with `node scripts/cli.mjs`.

| Command | What it does |
| --- | --- |
| `install [--tool name] [--global] [--dest dir]` | Copy the skill into agent host folders |
| `hooks on\|off\|status [--tool claude\|codex] [--dest dir]` | Turn the per-edit hook on or off |
| `mcp` | Start the zero-dependency stdio MCP server (`2025-11-25`) |
| `seed [--surface name] [--from name] [--avoid hues] [--history file] [--json]` | Generate 3 spaced OKLCH and typeface direction seeds |
| `detect [paths] [--changed] [--json] [--sarif] [--github] [--engine auto\|regex\|ast]` | Static detector. `--list-rules` prints the catalog, `--report-unused-ignores` fails on stale ignores |
| `render <url or file> [--routes file] [--storage-state file] [--connect-cdp url] [--out dir] [--json] [--sarif]` | Rendered audit. Needs `npm install --no-save playwright axe-core` and `npx playwright install chromium` |
| `judge packet\|verify\|list` | Build a judge packet, check verdicts, list rubrics |
| `design check [dir]` | Read a `DESIGN.md` and report tokens, fonts, scan rules and waivers |
| `evals --dry-run\|--validate\|--plan\|--live\|--trigger [--case a,b] [--query text]` | Grade recordings, validate schemas, run paired live evals, or measure trigger precision and recall |
| `search --q "query"`, `whoami`, `install-component --ref user/slug --out dir` | 21st.dev client. Reads `API_21ST` from the environment |

## Layout

| Path | What lives there |
| --- | --- |
| [skills/floorcraft/SKILL.md](skills/floorcraft/SKILL.md) | What the agent reads first |
| [skills/floorcraft/catalog](skills/floorcraft/catalog) | Rules, rubrics and the generated catalog |
| [skills/floorcraft/references](skills/floorcraft/references) | Commands, admin guide, motion, rendered audit, judge, components |
| [skills/floorcraft/scripts](skills/floorcraft/scripts) | Detector, structural engine, render audit, judge, hook |
| [skills/floorcraft/templates/DESIGN.md](skills/floorcraft/templates/DESIGN.md) | A starting `DESIGN.md` |
| [dashboard](dashboard) | A sample invoice admin built to its own `DESIGN.md` |
| [scripts](scripts) | The CLI, catalog renderer, eval harness and contribution check |

## License and sources

MIT, see [LICENSE](LICENSE). [SOURCES.md](SOURCES.md) credits the skills, design systems, standards and papers Floorcraft draws on, and says what was taken from each and what was left.
