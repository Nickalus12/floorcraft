# Releasing

Releases are cut by release-please from Conventional Commit messages on `main`. The maintainer merges one pull request. Everything else runs.

## How a release happens

| Step | Who | What |
|---|---|---|
| 1 | Contributors | Open pull requests with titles like `feat(catalog): add FC-TYPE-08` or `fix(detector): ignore comments`. Squash merge makes the title the commit message. |
| 2 | `release.yml` | On every push to `main`, release-please updates a single pull request titled like `chore(main): release 0.5.0`. It edits the version files and `CHANGELOG.md`. |
| 3 | Maintainer | Reads the release pull request and merges it. This is the only click. |
| 4 | `release.yml` | release-please creates the tag `v<version>` and the GitHub Release. |
| 5 | `release.yml` | The `skill-zip` job builds `floorcraft-skill-<version>.zip` and a `.sha256` file and attaches both to the release. |
| 6 | `release.yml` | The `npm-publish` job runs only when the repository variable `NPM_PUBLISH` is `true`. |

The version bump follows the commits since the last release. While the version is below 1.0.0, `feat` raises the minor number and `fix` raises the patch number. A `!` after the type, or a `BREAKING CHANGE:` footer, also raises the minor number before 1.0.0. `docs`, `chore`, `ci`, `test` and `style` commits do not trigger a release by themselves.

## Versions that stay in step

`release-please-config.json` lists the files that carry the version.

| File | Field | How it is updated |
|---|---|---|
| `package.json` | `version` | release-please `node` release type |
| `.claude-plugin/plugin.json` | `version` | `extra-files`, JSON path `$.version` |
| `.claude-plugin/marketplace.json` | `plugins[0].version` | `extra-files`, JSON path `$.plugins[0].version` |
| `skills/floorcraft/SKILL.md` | frontmatter `version` | `extra-files`, generic updater. The `version:` line must end with the marker `# x-release-please-version` |
| `.release-please-manifest.json` | `"."` | release-please itself |

The `self-check` job in `ci.yml` fails when these disagree, so a hand edit that drifts is caught before a release.

## Release pull requests and CI

release-please opens the release pull request with the default `GITHUB_TOKEN`. GitHub holds the workflow runs of a pull request opened that way until someone with write access approves them, so the required checks start in a waiting state. `release.yml` tries to approve those runs itself right after release-please opens or updates the pull request. If the checks still show as waiting, open the pull request and click "Approve and run workflows", or run `gh api -X POST repos/Nickalus12/floorcraft/actions/runs/<run id>/approve` for each waiting run.

If you store a fine-grained token or a GitHub App token as the secret `RELEASE_PLEASE_TOKEN` (`contents: write` and `pull-requests: write` on this repository only), `release.yml` uses it, the pull request triggers the checks in the normal way, and the approval step is skipped.

## The skill archive

The archive holds `skills/floorcraft` as a top-level `floorcraft/` folder. It leaves out `test/`, `evals/` and `fixtures/`, which a user of the skill does not need. Unzip it into the skills directory of any agent host that reads the Agent Skills format.

## Turning on npm publishing from releases

The package `floorcraft` is on npm. Version 0.5.0 was published by hand on 2026-12-08, which claimed the name. Releases do not publish yet: the `npm-publish` job stays off until the variable below is set. To turn it on:

1. On npmjs.com open the package, then Settings, then Trusted Publisher, and choose GitHub Actions. Enter the owner, the repository name, and the workflow filename `release.yml`. Leave the environment blank. Values are case sensitive, and npm does not check them when you save: a mismatch shows up only at publish time. A new trusted publisher configuration must be used for a successful publish within 2 days or it expires.
2. In the repository, set the variable: `gh variable set NPM_PUBLISH --body true`.
3. Merge the next release pull request. The `npm-publish` job runs on a GitHub-hosted runner with `id-token: write`, Node 24 and an npm CLI of 11.5.1 or later. It publishes with a short-lived OIDC token, so no npm token is stored. Provenance is attached because the repository and package are public.

A release that merges while the variable is unset is not on npm. Publish that version by hand from its tag with `npm publish --access public`, or let the next release carry the change.

A first publish of a new name shows a `0.0.0-stage` placeholder on the registry for a few minutes before the real version appears.

To stop publishing, unset the variable: `gh variable delete NPM_PUBLISH`. The archive and release keep working.

## Maintainer checklist

| When | Do |
|---|---|
| A release pull request appears | Read the changelog entry. Edit the pull request title or body if a commit message was unclear, then merge. |
| A release did not start | Check that the merged commits include a `feat` or `fix`. Check the `release` run on `main`. |
| Versions disagree | Fix the file that drifted in a normal pull request. `self-check` names the values. |
| Release pull request checks are waiting | Click "Approve and run workflows" on the pull request. The `release` run on `main` tries this itself; read its last step if it did not. |
