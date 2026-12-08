# Contributing to Floorcraft

Floorcraft is an Agent Skill, a catalog of design rules, and a detector that stops the tells AI agents leave in admin and product UIs. The project improves when people report a tell it missed or a rule that fired wrongly, because each report becomes a fixture, a rule, or an eval case that ships in the next release.

You do not need to write code to help. The most useful contribution is a screenshot or a snippet and one sentence about what looks wrong.

## Ways to contribute

Ranked from least effort to most.

| Way | Effort | What you do | Start here |
| --- | --- | --- | --- |
| Report a missed tell | A few minutes | Show UI that an agent produced, that looks machine-made, and that the detector passed | [Missed tell form](https://github.com/Nickalus12/floorcraft/issues/new?template=missed-tell.yml) |
| Report a false alarm | A few minutes | Show code a rule flagged that is fine | [False alarm form](https://github.com/Nickalus12/floorcraft/issues/new?template=false-positive.yml) |
| Propose a rule | An hour | Fill in the catalog row fields: surface, tier, tell, why, fix, a bad and a good example | [Rule proposal form](https://github.com/Nickalus12/floorcraft/issues/new?template=rule-proposal.yml) |
| Add an eval case | An hour or two | Write a prompt and the checks that tell a good result from a slop result | [Eval case form](https://github.com/Nickalus12/floorcraft/issues/new?template=eval-case.yml) |
| Code | Varies | Take an issue labeled `good first issue` or `help wanted` | [Open issues](https://github.com/Nickalus12/floorcraft/issues?q=is%3Aopen+label%3A%22good+first+issue%22) |

Questions and half-formed ideas belong in [Discussions](https://github.com/Nickalus12/floorcraft/discussions), not in issues.

## Dev setup

Floorcraft needs Node 18 or newer. There is no install step beyond cloning the repo, because the skill and the CLI have no runtime dependencies.

```bash
git clone https://github.com/Nickalus12/floorcraft.git
cd floorcraft
npm test
```

Two tools are optional. Install them only if you touch the part that uses them.

| Tool | Used for | Without it |
| --- | --- | --- |
| `@ast-grep/napi` | The structural detector engine | The detector falls back to the regex engine |
| `playwright` and a Chromium build | `floorcraft render` and its tests | Render tests that need a browser are skipped or fail with a message naming the install command |

Neither goes in `package.json` dependencies. Install them locally with `npm install --no-save`.

## Repo map

| Path | What lives there |
| --- | --- |
| `skills/floorcraft/SKILL.md` | What the agent reads. Kept short on purpose |
| `skills/floorcraft/catalog/` | The rule catalog: `entries.mjs` is the source, `patterns.json` and `patterns.md` are generated |
| `skills/floorcraft/references/` | Guides the skill points at. `floor.md` is generated |
| `skills/floorcraft/scripts/` | The detector, the render audit, the judge packet builder, the DESIGN.md loader, the hook |
| `skills/floorcraft/fixtures/` | Sample inputs. `rules/<RULE-ID>/` holds a failing and a passing file per static rule |
| `skills/floorcraft/test/` | `node:test` files |
| `skills/floorcraft/evals/` | Eval cases, trigger cases, recorded outputs |
| `scripts/` | The repo CLI, the catalog renderer, the eval harness, the contribution check |
| `dashboard/` | A sample invoice admin built to its own `DESIGN.md` |
| `docs/` | Contributor docs and release docs |
| `.github/` | Issue forms, the PR template, workflows |

The skill folder is copied into agent hosts with no `node_modules`, so everything inside `skills/floorcraft/` must run with plain `node`.

## The gate

Run this before you open a pull request:

```bash
npm run check
```

It runs three commands you can also run alone:

| Command | What it checks |
| --- | --- |
| `npm test` | Runs `node --test skills/floorcraft/test/*.test.mjs` |
| `node scripts/render-catalog.mjs` | Regenerates `patterns.json`, `patterns.md` and `references/floor.md`. CI fails if the result differs from what you committed |
| `node scripts/check-contribution.mjs --base origin/main` | Checks that a catalog change carries its fixtures. Exit 0 passes, exit 2 fails |

Commit the regenerated catalog files before you run the gate: it fails while they differ from what is committed. The contribution check compares against `origin/main`. In a fork that is your fork's copy, so if it is behind, fetch the upstream remote and run `node scripts/check-contribution.mjs --base upstream/main`.

CI runs `test (18)`, `test (20)` and `test (22)` (the test suite on three Node versions), `engines` (the structural engine and the rendered audit, with their optional modules installed), `catalog-sync`, `contribution`, `self-check`, `dashboard` (the sample dashboard installs from its lockfile, lints and builds) and `pr-title`. All nine must pass to merge. A flaky test is a bug in the test. Do not rerun CI until it goes green; report the flake.

While you work, run only the test file your change reaches, for example `node --test skills/floorcraft/test/detect.test.mjs`. The full suite is for the gate.

## Tiers

Every rule has a tier. The tier decides whether the detector fails and who can waive it.

| Tier | Meaning | Detector | Waiver |
| --- | --- | --- | --- |
| `floor` | Something no serious product screen does by accident, such as a nav that scrolls away with the page or an icon button with no name | Fails | A `floorcraft-ignore` comment with a reason |
| `reflex` | A default a model falls into, such as an eyebrow label or four equal metric cards. A designer might choose it on purpose | Fails | `DESIGN.md` can waive it |
| `finish` | Craft that makes a screen better and is not a defect when absent | Reports, never fails | Not needed |

Ask one question to pick a tier. If a careful human did this, would you still call it a mistake? Yes means `floor`. Maybe, but only when nobody chose it, means `reflex`. No means `finish`. When unsure, propose `reflex`; the maintainer will move it.

## Evidence a rule needs

A rule is accepted when a reviewer can answer yes to each line.

| Question | What to supply |
| --- | --- |
| What does it look like? | The `tell`: one sentence, observable in source or pixels |
| Why is it a problem? | The `why`: the harm to a user, not a taste claim |
| What should replace it? | The `fix`: the concrete change |
| Does it happen more than once? | Two or more instances, ideally from more than one model or tool |
| Can it be checked? | A `bad` file that fires the rule and a `good` file that does not |
| Is there prior art? | A source URL when one exists: a spec, a study, a design system page |

A rule that cannot be checked by a matcher is `detect: 'judge'` and needs a rubric row. A rule that needs a browser is rendered and needs a case in the render test. The walk-through is in [docs/contributing/adding-a-rule.md](docs/contributing/adding-a-rule.md).

Write the tell, the why and the fix in your own words. Do not paste text from another skill or style guide. If the idea came from somewhere, say where and the maintainer will add it to `SOURCES.md`.

## Code style

The repo practices these. Match them.

| Rule | Detail |
| --- | --- |
| No comments in source | No `//`, `#` or block comments, no docblocks. Names and tests carry the explanation. The reason for a change goes in the commit message or the PR. Functional markers such as `floorcraft-ignore`, `floorcraft-corpus` and shebang lines stay |
| ESM only | `.mjs` files, `import` and `export`, no CommonJS |
| No runtime dependencies | Nothing under `dependencies`. Optional tools load with a dynamic `import()` inside a `try`, with a one-line message naming the install command |
| Plain `node` | Anything in `skills/floorcraft/` runs without a build or `node_modules` |
| CLI modules | A new script exports `runCli(argv, io)` and returns an exit code, the same pattern as `skills/floorcraft/scripts/detect.mjs` |
| Stable detector contract | `detect.mjs` keeps its exports, its finding shape and exit codes 0, 1 and 2 |
| Ids are never reused | A retired rule id stays retired |
| Prose | Short declarative sentences, sentence-case headings, no em dashes, no marketing words |

## Pull requests

Open a pull request from a fork or a branch. Keep it to one change.

- The PR title follows Conventional Commits. It becomes the squash commit and the changelog line. Examples: `feat(catalog): add FC-ECHO-01`, `fix(detector): skip test files for FC-HONEST-01`, `docs: clarify the tier model`. Scopes in use: `catalog`, `detector`, `render`, `judge`, `evals`, `skill`, `design-md`, `dist`, `components`, `ci`.
- Link the issue the change closes. For a new rule, link the rule proposal.
- Fill in the PR template. The rule section applies only to catalog changes.
- Do not edit `CHANGELOG.md` or the version in `package.json`. Release automation does that from PR titles.
- Do not hand-edit generated files. Change the source, then run the renderer.

Pull requests are squash-merged.

## Review

One maintainer reviews every pull request. That sets the pace, so here is what to expect.

| Step | Expectation |
| --- | --- |
| First response | A few days. Usually faster, sometimes slower |
| Small fixes and docs | Often merged on the first review |
| New rules | One or two rounds. Rules get the most scrutiny because every rule costs every user |
| Silence for two weeks | Comment on the pull request. A nudge is welcome |

Reviewers will ask for evidence, a narrower matcher, or a lower tier more often than they will reject a rule. A rule that is wrong on more than about one hit in ten goes back to `judge`. A change that adds a theme, a dealt aesthetic or a second component library is out of scope. Floorcraft is a floor. It is not a look.

CI and a labeler handle the mechanical checks, so review time goes to the judgment calls. See [GOVERNANCE.md](GOVERNANCE.md) for how decisions are made.

## AI-assisted contributions

Welcome. This project exists to make agent output better, and agents write much of its code.

- Say which tool you used in the PR template.
- You are the author. Run `npm run check` yourself and read the whole diff before you ask for review.
- You must be able to explain every line and answer review questions without pasting them back into a model.
- A rule needs evidence from real output. A rule written from a model's idea of what is bad, with no example anyone saw, will be closed.
- Agents working in this repo should read [AGENTS.md](AGENTS.md) first.

Pull requests that are mass-generated, unrun, or padded with text that restates the diff will be closed without review.

## Releases

Releases are cut by release-please from the PR titles. Contributors do not bump versions. See [docs/releasing.md](docs/releasing.md).

## Conduct and security

Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems through the [security policy](SECURITY.md), not a public issue.
