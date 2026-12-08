# Roadmap

These items come from gaps found while building the current release. They are not promises and have no dates. Each links to an issue once the issue is open. Pick one up by commenting on the issue.

## Detector

- Project-level scan paths. Directory scans now skip test, fixture, mock and story paths by name, which removed most of the noise `FC-HONEST-01` made on one large real codebase. A name cannot tell a `tests/` route in a lab product from a test folder, so the next step is an include and exclude list in `DESIGN.md`.
- Speed of the structural engine. It takes about 14 ms per file, so a whole-repo CI run on a large tree is slow. It is fine for `--changed` and the hook.
- Closer scope for `FC-A11Y-04`. It currently excuses a bare input if any label appears in the same component, and does not match `htmlFor` to the input.
- Checkbox detection through helpers for `FC-A11Y-06`.

## Render audit

- The exceptions in WCAG 2.5.8 for `FC-RENDER-05`: the spacing exception, an equivalent control elsewhere on the page, and targets that are essential or set by the browser.
- DESIGN.md waivers honored by render findings.
- Testing against a real app, `http` targets, `--routes` and `--json` output.
- Pages behind a login.

## Judge and evals

- The eight judged assertions in `evals.json` cite rule ids that do not describe what the assertion tests. Point each at the right rubric.
- A trigger runner for `triggers.json`. The cases are validated, but nothing runs them against a host.
- A first live benchmark iteration, then tuning of the heuristic checks.
- Repeated runs per case, so the spread means something.

## Distribution

- A Cursor hook installer. The hook exists for Claude Code and Codex. Cursor's hook documentation needs to be checked first.
- A Codex hook command that works from a subdirectory.
- A live check of the Codex `apply_patch` payload.

## Components

- Verify the shadcn MCP tool names against a running host, and name them in the generate reference.
- Document how a 21st registry URL receives its key.

## Community

- Fixture and rule contributions from outside the project. The goal of the issue forms is that most new rules start as a stranger's report.
- Each release ships the improved catalog, and the release notes name the reports that led to each new rule.
