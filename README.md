# Floorcraft

Surface-aware design floor for AI agents. Stops the common tells without forcing a single aesthetic. Especially strong for admin and product UIs.

Agents keep reaching for the same interface: Inter, a purple gradient, cards nested in cards, emoji as icons, four equal metric cards, a tracked eyebrow, and a button that says “Learn more →”. A second wave now reaches for cream paper, a serif, and a terracotta accent. Both are tells when nobody chose them.

Floorcraft is a skill, a catalog of 57 rules, a detector, and a 21st client. It draws a floor under the work, then gets out of the way. Admin, product, and marketing screens do not share one look. An existing design system wins over the catalog. When a 21st component is missing or license-unclear, the path is shadcn plus TanStack Table.

## Who it is for

People using Cursor, Claude Code, Codex, Google Antigravity, Grok Build, or any Agent Skills host to build or repair an admin, a dashboard, a settings screen, or a product UI. Marketing pages are covered. They are not the center.

## Install

From a clone:

```bash
node scripts/cli.mjs install
```

Once this package is on npm, the same command is `npx floorcraft install`.

`--tool all` is the default. Cursor also gets a project rule. Add `--global` to install into your home directory, or `--tool cursor` to install one host. Antigravity accepts `--tool antigravity` or `--tool agy`. Grok Build accepts `--tool grok`.

| Host | Project | Global (`--global`) |
| --- | --- | --- |
| Cursor | `.cursor/skills/floorcraft` | `~/.cursor/skills/floorcraft` |
| Claude Code | `.claude/skills/floorcraft` | `~/.claude/skills/floorcraft` |
| Codex | `.agents/skills/floorcraft` | `~/.agents/skills/floorcraft` |
| Antigravity (`agy`) | `.agents/skills/floorcraft` and `.agent/skills/floorcraft` | `~/.gemini/config/skills/floorcraft` (App and CLI) and `~/.gemini/antigravity-cli/skills/floorcraft` (CLI) |
| Grok Build | `.grok/skills/floorcraft` | `~/.grok/skills/floorcraft` |

Codex and Antigravity share the `.agents/skills` project path, so that folder is written once. The older `.agent/skills` copy is there because the Antigravity App still reads it. The CLI-only global folder is not read by the App. Antigravity triggers on the skill `name` and `description`. Mention Floorcraft in the task, or use `/floorcraft` when the host lists skills as slash commands. After install, `/skills reload` picks up a skill that was not there at launch.

Grok Build, the Grok CLI, discovers a project skill at `.grok/skills/floorcraft` (walked up to the repo root) and a personal skill at `~/.grok/skills/floorcraft`. The project copy is the default. Add `--global` only when you want it in every project.

```bash
node scripts/cli.mjs install --tool grok
node scripts/cli.mjs install --tool grok --global
```

Grok reads the same `name` and `description` frontmatter as the other hosts. Extra keys, including `version`, are ignored. The skill stays user-invocable, so `/floorcraft` appears as a slash command, and the description can still trigger it on a matching task. List it with `/skills`. Grok also scans `.agents/skills`, `.claude/skills`, and `.cursor/skills` unless that compatibility scan is turned off, so a full `--tool all` install is visible too. The native folder is `.grok/skills`. A project skill in an untrusted folder is skipped until that folder is trusted.

Then tell the agent:

```text
Use Floorcraft. Direct this screen, then build it.
```

Five minutes from a fresh clone: install, let the agent write the direction block, then run `node scripts/cli.mjs detect` on the files it touched. Exit 0 means the static floor is clean.

Optional, for live components: set `API_21ST` in the environment. Create the key at [21st.dev/mcp](https://21st.dev/mcp). Do not paste it into chat. If it is missing, the agent uses shadcn and TanStack Table.

## Before and after

The same job, an invoice admin. The left is the kind of screen a model emits with no floor. The right is the floor applied. Both files live in `skills/floorcraft/fixtures/` and the detector runs on them in CI.

Before, from `fixtures/slop-admin.tsx`:

```tsx
<section className="hero min-h-screen">
  <p className="eyebrow text-xs uppercase tracking-widest">Overview</p>
  <h1>Ship <em>faster</em> today</h1>
  <p className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text">Unlock your growth</p>
  <div className="grid grid-cols-4">{/* four equal cards, no table */}</div>
  <a>Learn more →</a>
</section>
```

`FC-STRUCT-01`, `FC-TYPE-01`, `FC-TYPE-02`, `FC-COLOR-01`, `FC-STRUCT-02`, `FC-CHROME-01`.

After, from `fixtures/clean-admin.tsx`:

```tsx
<div className="flex h-dvh">
  <nav aria-label="Sections" className="w-60 shrink-0 border-r" />
  <main>
    <h1>Invoices</h1>
    <p className="tabular-nums">$48,210</p>
    <table>{/* customer, amount, status */}</table>
    <button className="focus-visible:ring-2">New invoice</button>
  </main>
</div>
```

The nav stays put. One figure, then the table. One button. No hero.

## Sample dashboard

`dashboard/` is that invoice admin, built to `dashboard/DESIGN.md`. The sidebar stays put, the overdue total is computed from six sample rows, and New invoice says the form is not connected. Filters and sort live in the query string. Every number on screen is labeled sample.

```bash
cd dashboard
npm install
npm run dev
```

The dev server listens on port 3217.

## Why Floorcraft

Impeccable is a design vocabulary with 24 steer commands and a rendered detector. It is strongest as a reviewer of a page you already have. Hallmark refuses generated marketing pages, deals a theme, and holds landing-page anatomy that fights a dense tool. Anthropic's frontend-design skill forces a direction and bans the obvious defaults. It has no catalog and no detector. no-slop-ui holds one restrained product look and a human checklist.

Floorcraft is the floor under admin and product work. Five commands. Three surfaces, with dials. Reflex rules can be waived in `DESIGN.md` when they are a real choice. The project's tokens win. Generate can search 21st, install one component, and restyle it instead of drawing another generic shell.

| | Floorcraft | Impeccable | Hallmark | frontend-design | no-slop-ui |
| --- | --- | --- | --- | --- | --- |
| Job | Floor for agents, centered on admin and product | 24-command vocabulary and review | Marketing pages with a dealt theme | One direction for a new page | One restrained product look |
| Rules | Floor, Reflex, Finish. 57. | Detector plus judgment | Floor, Reflex, Finish, plus landing anatomy | Banned defaults, no tiers | Hard bans, little room to waive |
| Look | Dials. Existing system wins | Direction catalog | Fifty themes | Opinionated per brief | Linear, Raycast, Stripe, GitHub |
| Admin | Shell, table, filters, 21st, shadcn fallback | App screens are in scope, not the center | Landing anatomy fights density | Not admin-specific | Dashboard bans, no parts catalog |
| Check | Static detector, no browser required | Rendered detector and engine | sloplint, Chrome optional | None | A checklist |
| Commands | direct, generate, critique, audit, polish | 24 steer and review commands | build, redesign, audit | The skill itself | Rules, then review |

## Commands

| Command | What it does |
| --- | --- |
| `direct` | Writes the direction block and stops. |
| `generate` | Builds to that block. Searches 21st before inventing a shell, table, or filter bar. |
| `critique` | Design review. Does not edit. |
| `audit` | Detector, then the usability checks. Does not edit. |
| `polish` | Fixes in a fixed order. Refuses a redesign. |

```text
Use Floorcraft. Direct the invoice admin.
Use Floorcraft. Audit src/app/invoices, then polish the findings.
```

Worked traces: [a billing admin](skills/floorcraft/examples/admin-billing.md), [product settings](skills/floorcraft/examples/product-settings.md), [rescuing a sloppy dashboard](skills/floorcraft/examples/rescue-dashboard.md), [restyling shadcn dashboard-01](skills/floorcraft/examples/shadcn-dashboard.md).

## Detector

```bash
node scripts/cli.mjs detect src
node scripts/cli.mjs detect src --json
node scripts/cli.mjs detect src --github --report-unused-ignores
node scripts/cli.mjs detect --changed
node scripts/cli.mjs detect --list-rules
```

Exit 0 is clean. Exit 2 means floor or reflex findings, or a stale ignore. Exit 1 means a path could not be read. A directory scan skips files marked `floorcraft-corpus` (the catalog examples, the detector, and the failing fixture). Pass a corpus file directly when you want it scanned. `--changed` scans only the files git reports as modified or untracked. `--list-rules` prints the catalog, and takes `--json`. Suppress one line:

```tsx
{/* floorcraft-ignore FC-TYPE-03 the brand face is Inter */}
```

A file ignore covers a primitive you should not rewrite. The shadcn sidebar animates its own width:

```tsx
// floorcraft-ignore-file FC-MOTION-02 the sidebar primitive animates its own width
```

Allow a brand font, or waive a reflex rule, in `DESIGN.md` instead of scattering comments. The template is [skills/floorcraft/templates/DESIGN.md](skills/floorcraft/templates/DESIGN.md). The catalog is [skills/floorcraft/catalog/patterns.md](skills/floorcraft/catalog/patterns.md).

In CI:

```yaml
- run: node --test skills/floorcraft/test/*.test.mjs
```

Contrast and hierarchy are judged during audit. The detector does not open a browser.

## Surfaces

| Surface | Variance | Motion | Density | What it feels like |
| --- | --- | --- | --- | --- |
| Admin | 4 | 2 | 8 | A stable grid, almost no motion, a dense tool |
| Product | 5 | 3 | 6 | The same system, a little more air |
| Marketing | 7 | 5 | 4 | One memorable decision, still on the floor |

## 21st

```bash
node scripts/cli.mjs whoami
node scripts/cli.mjs search --q "collapsible dashboard sidebar"
node scripts/cli.mjs install-component --ref username/slug --out components/vendor/sidebar
```

Search is the public catalog. Install pulls one component into the project you are building, never into this skill. Restyle it, then detect. Recommended starting queries for admin work: a collapsible dashboard sidebar, a data table with sort and pagination, and a filter bar of chips. The guide is [skills/floorcraft/references/twenty-first.md](skills/floorcraft/references/twenty-first.md).

## Layout

- [skills/floorcraft/SKILL.md](skills/floorcraft/SKILL.md) is what the agent reads.
- [skills/floorcraft/references/admin.md](skills/floorcraft/references/admin.md) is the admin guide.
- [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a rule.
- [CHANGELOG.md](CHANGELOG.md) is the version history. The skill and this package are both `0.4.0`.
- [SOURCES.md](SOURCES.md) credits the work this is built from.

Package keywords, and the GitHub topics to set on the repository: `agent-skills`, `claude-code`, `cursor`, `antigravity`, `grok`, `anti-slop`, `ai-ui`, `design-system`, `frontend-skill`, `shadcn`, `21st-dev`.
