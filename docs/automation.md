# Automation

Floorcraft accepts pull requests from strangers and runs checks on them. This page lists every workflow, what it can reach, what it costs, and how to turn it off. Workflow files live in `.github/workflows/`. None of them contain comments, so this page is the explanation.

## Workflows

| Workflow | Trigger | Permissions | What it does | Cost | Turn it off |
|---|---|---|---|---|---|
| `ci.yml` | pull request, push to `main` | `contents: read` | Jobs `test` (Node 18, 20, 22), `engines` (installs the optional parser, Playwright and axe-core at pinned versions, then runs the structural engine and rendered audit tests), `catalog-sync`, `contribution`, `self-check`, `dashboard` (installs the sample dashboard from its lockfile, lints and builds it). Cancels older runs on the same ref. | Free runner minutes | Remove the required checks from the ruleset, then delete the file |
| `pr.yml` | pull request, issue opened | read by default. `pr-title`: `contents: read`. `greet`: `issues: write` | `pr-title` checks the Conventional Commit title. `greet` comments on a first issue. | Free | Delete a job, or the file. Keep `pr-title` if it is a required check |
| `triage.yml` | after each `pr.yml` run on a pull request (`workflow_run`) | read by default. `pull-request`: `pull-requests: write`, `issues: write` | Applies `area:*` and `docs` labels from `.github/labeler.yml` and comments once on a contributor's first pull request. It runs from `main` with a write token and never checks out or runs pull request code. | Free | Delete the file |
| `labels.yml` | push to `main` touching `.github/labels.json`, manual | `issues: write` | Creates or updates every label in `.github/labels.json` with `gh label create --force`. Never deletes. | Free | Delete the file. Edit labels in the UI instead |
| `stale.yml` | weekly, manual | `issues: write` | Marks issues labeled `needs-repro` stale after 60 days, closes after 30 more. Skips `accepted`, `blocked`, `help wanted`, `good first issue`. Never touches pull requests. | Free | Delete the file |
| `release.yml` | push to `main` | read by default. `release-please`: `contents: write`, `pull-requests: write`. `skill-zip`: `contents: write`. `npm-publish`: `id-token: write` | Maintains the release pull request. On merge it tags, builds `floorcraft-skill-<version>.zip`, attaches it, and publishes to npm only when the variable `NPM_PUBLISH` is `true`. | Free | Delete the file to stop releases. Unset `NPM_PUBLISH` to stop npm only |
| `ai-review.yml` | pull request labeled | `contents: read`, `pull-requests: write`, `id-token: write` | Runs Claude on a pull request when a maintainer applies the `ai-review` label. | Anthropic API tokens per run. See below | Remove the `ANTHROPIC_API_KEY` secret, or delete the file |
| `upstream-watch.yml` | weekly, manual | `issues: write` | Compares the latest release of each repository in `.github/upstreams.json` with the last reviewed tag. Opens or updates one issue, and closes it when everything matches. | Free | Delete the file |
| `dependabot.yml` | Dependabot schedule | n/a | Weekly grouped updates for GitHub Actions. Monthly grouped updates for npm in `/` and `/dashboard`. Major versions are held back in `/dashboard`, where the packages have to move together; take those by hand. | Free | Delete the file |

### The `contribution` check

`node scripts/check-contribution.mjs --base origin/main` compares the catalog on the pull request with `main`. It fails when:

- an id is duplicated, malformed, or removed
- a row lacks a required field
- a new `static` rule has no `fixtures/rules/<RULE-ID>/bad.<ext>` that the detector flags, or no `good.<ext>` that it does not flag
- a new `judge` rule has no rubric entry

Rules that already exist on `main` and lack fixtures are printed as warnings. They never fail a pull request. Exit codes: 0 pass, 2 fail, 1 usage or unreadable input.

### AI review cost switch

`ai-review.yml` is the only workflow that spends money. It runs only when all of these hold:

1. Someone with write access applies the `ai-review` label. A stranger cannot apply labels, and the review action refuses to run for anyone below write access, so a triager's label starts a run that stops at once.
2. The pull request branch is in this repository, not a fork.
3. The repository secret `ANTHROPIC_API_KEY` exists.

Without the secret the job prints one line and does nothing. The job passes its own `GITHUB_TOKEN` to the action, so the Claude GitHub App does not need to be installed. Each run is capped at 12 turns. To stop all spending, delete the secret. There is no automatic trigger for fork pull requests: GitHub withholds secrets from fork runs of `pull_request`, and `anthropics/claude-code-action` skips fork pull requests unless `allow_fork_prs` is set to `"true"`. This repository does not set it.

## Pinned actions

Every action is pinned to a full commit SHA. The workflow files carry no version comments, so this table is the record. Dependabot proposes updates to the SHAs weekly.

| Action | Tag | Commit SHA |
|---|---|---|
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | v7.2.0 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/labeler` | v7.0.0 | `bf12e9b00b37c5c0ca2b87b79b2daf7891dbda13` |
| `actions/first-interaction` | v3.1.0 | `1c4688942c71f71d4f5502a26ea67c331730fa4d` |
| `actions/stale` | v11.0.0 | `4391f3da665fdf50b6810c1a66712fb9ba21aa93` |
| `googleapis/release-please-action` | v5.0.0 | `45996ed1f6d02564a971a2fa1b5860e934307cf7` |
| `anthropics/claude-code-action` | v1.0.296 (same commit as `v1`) | `d305b0f28abc435c6c13fb5a49abec683fbfc74f` |

The repository setting `sha_pinning_required` makes GitHub refuse any workflow that uses an unpinned action.

## Threat model for fork pull requests

Anyone can fork the repository and open a pull request. The pull request can change workflow files, scripts, tests and fixtures. The goal is to run checks on that code without giving it anything worth stealing.

| Risk | What stops it |
|---|---|
| A pull request runs code that reads secrets | CI runs on the `pull_request` event. For forks, GitHub gives that event a read-only token and no secrets. No job in `ci.yml` references a secret. |
| A pull request edits a workflow to leak a token | Fork runs use the fork's version of the workflow, but with the read-only token and no secrets, so there is nothing to leak. |
| A first-time contributor burns runner minutes | The repository requires approval before a first-time contributor's workflows run. |
| A privileged workflow runs pull request code | No workflow uses `pull_request_target`, which GitHub blocks on public repositories by default. Labels and the first pull request greeting come from `triage.yml`, which runs from `main` after `pr.yml` finishes. It does not check out code, run a script from the pull request, or read a file from it. The labeler reads its config from `main` through the API and looks only at the list of changed file names. |
| A pull request title or branch name injects shell | Titles are passed through an environment variable and tested with `grep`. They are never interpolated into a script. |
| A stranger starts a paid review | `ai-review.yml` needs a maintainer to apply a label, requires a same-repository branch, and does nothing without its secret. |
| A compromised action tag changes behavior | Every action is pinned to a commit SHA. |
| A token with write access sits idle | Top-level `permissions` is `contents: read` in every workflow. Jobs raise only what they need. |
| A release is cut by an outsider | Release creation runs only on pushes to `main`, which need a reviewed pull request. Tags matching `v*` are protected by a ruleset. npm publishing is off unless `NPM_PUBLISH` is `true`, and uses a short-lived OIDC token, not a stored secret. |

Residual risks:

- A maintainer who merges a pull request that edits `.github/workflows/` changes what runs on `main`. Review those files with the same care as code.
- `release-please` opens the release pull request with the default token, so GitHub holds its checks until someone with write access approves them. `release.yml` tries to approve them itself. `docs/releasing.md` covers the manual step.

## Self-improvement loop

Reports become fixtures, rules and eval cases, and releases ship the better catalog.

| Step | What happens | Automation |
|---|---|---|
| 1. Report | Someone files a `false-positive`, `missed-tell`, `rule-proposal` or `eval-case` issue with a small file. | Issue forms. `greet` welcomes first-timers. `needs-triage` is applied. |
| 2. Triage | A maintainer sets `accepted`, `needs-repro` or `needs-fixture`. Unanswered `needs-repro` issues close after 90 days. | `stale.yml` |
| 3. Fixture | The report becomes `skills/floorcraft/fixtures/rules/<RULE-ID>/bad.<ext>` and `good.<ext>`, a rubric entry for judge rules, or an eval case. | Contributor |
| 4. Rule | The catalog row is added. `node scripts/render-catalog.mjs` regenerates `patterns.json` and the references. | `catalog-sync`, `contribution` |
| 5. Check | The pull request passes `test`, `engines`, `catalog-sync`, `contribution`, `self-check`, `dashboard`, `pr-title`. The detector still fails the slop fixtures and passes the clean ones, and the eval harness dry run still grades. | `ci.yml` |
| 6. Review | Path labels are applied. A maintainer reviews, and may add `ai-review` for a first pass against the checklist. | `pr.yml`, `ai-review.yml` |
| 7. Merge | Squash merge. The title becomes the commit message. | Branch ruleset |
| 8. Release | release-please reads the commit messages, opens a release pull request with the version bump and changelog. Merging it tags the release and attaches the skill archive. | `release.yml` |
| 9. Ship | The archive, the Claude Code plugin and, when enabled, the npm package carry the new catalog. | `release.yml` |
| 10. Watch upstream | Weekly, a single issue lists tracked projects with a newer release, so changes in the formats and tools Floorcraft depends on get reviewed. | `upstream-watch.yml` |
