# Instructions for coding agents

Floorcraft is a catalog of design rules, a detector and a skill for admin and product UIs. You are working on the project, not using it. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the human version.

## Commands

| Command | Use |
| --- | --- |
| `node --test skills/floorcraft/test/<file>.test.mjs` | The loop. Run the test file your change reaches |
| `node scripts/render-catalog.mjs` | Regenerate catalog files after any change to `catalog/entries.mjs` |
| `node scripts/check-contribution.mjs --base origin/main` | Contribution check. Exit 0 passes, 2 fails |
| `npm run check` | The gate: tests, renderer, contribution check. Run it once at the end |
| `node scripts/cli.mjs detect <paths>` | Run the detector. `--json`, `--changed`, `--list-rules` |

Do not run the full suite while iterating. Name the gate command when you finish.

## Generated files

Never edit these by hand. Change `skills/floorcraft/catalog/entries.mjs`, then run the renderer.

- `skills/floorcraft/catalog/patterns.json`
- `skills/floorcraft/catalog/patterns.md`
- `skills/floorcraft/references/floor.md`

CI fails when they differ from the renderer's output.

## Source rules

| Rule | Detail |
| --- | --- |
| Zero comments | No `//`, `#`, block comments or docblocks in source or YAML. Functional markers stay: `floorcraft-ignore`, `floorcraft-corpus`, shebang lines |
| ESM `.mjs` | No CommonJS |
| No runtime dependencies | Optional tools load by dynamic `import()` inside a `try`, with a one-line message naming the install command |
| Plain `node` | Anything under `skills/floorcraft/` runs with no build and no `node_modules` |
| CLI modules | Export `runCli(argv, io)` and return an exit code |
| Detector contract | `detect.mjs` exports `lintSource, lintPaths, loadDesignContext, runCli, changedFiles, STATIC_IDS`. Finding shape and exit codes 0, 1, 2 stay stable |
| Rule ids | Never reused. New rule: next free id in its family |

## A new rule

A catalog row needs `skills/floorcraft/fixtures/rules/<RULE-ID>/bad.<ext>` that fires it and `good.<ext>` that does not, then regenerated catalog files. A judged rule needs a rubric row in `catalog/rubrics.mjs`. A rendered rule (`FC-RENDER-NN`) needs a case in `test/render-audit.test.mjs`. Do not special-case a file to make a fixture pass. See [docs/contributing/adding-a-rule.md](docs/contributing/adding-a-rule.md).

## Do not touch without being asked

`CHANGELOG.md` and the version in `package.json` belong to release automation. `SOURCES.md` credits are added by the maintainer. `dashboard/` is a sample app.

## Prose

Short declarative sentences, sentence-case headings, no em dashes, no marketing words, no emoji. Write the tell, the why and the fix in your own words.

## Commits and pull requests

Titles are Conventional Commits: `feat(catalog): ...`, `fix(detector): ...`, `docs: ...`. Pull requests are squash-merged. Say in the PR template that an AI tool was used. Do not push to `main`.
