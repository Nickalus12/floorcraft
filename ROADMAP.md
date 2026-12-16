# Roadmap

These items come from gaps found while building the current release. They are not promises and have no dates. Each links to an issue once the issue is open. Pick one up by commenting on the issue.

## Detector

- Project-level scan paths. Directory scans skip test, fixture, mock, seed and story paths by name, which removed most of the noise `FC-HONEST-01` made on one large real codebase. A name cannot tell a `tests/` route in a lab product from a test folder, so the next step is an include and exclude list in `DESIGN.md`.
- Speed of the structural engine. It takes about 14 ms per file, so a whole-repo CI run on a large tree is slow. It is fine for `--changed` and the hook.
- Checkbox detection through helpers for `FC-A11Y-06`.

## Render audit

- The remaining exceptions in WCAG 2.5.8 for `FC-RENDER-05`: an equivalent control elsewhere on the page, and targets that are essential. (Inline, user-agent and spacing exceptions are applied.)
- Testing against a real app and pages behind a login.

## Judge and evals

- A trigger runner for `triggers.json`. The cases are validated, but nothing runs them against a host.
- A first live benchmark iteration, then tuning of the heuristic checks.
- Repeated runs per case, so the spread means something.

## Distribution

- Cursor hooks: Cursor's `afterFileEdit` cannot return feedback to the model and `postToolUse` currently ignores `additional_context` on built-in tools; an MCP server is the clean path for Cursor and other hosts.
- A live check of the Codex `apply_patch` payload.

## Components

- Document how a 21st registry URL receives its key.

## Community

- Fixture and rule contributions from outside the project. The goal of the issue forms is that most new rules start as a stranger's report.
- Each release ships the improved catalog, and the release notes name the reports that led to each new rule.
