# Roadmap

These items come from gaps found while building the current release. They are not promises and have no dates. Each links to an issue once the issue is open. Pick one up by commenting on the issue.

## Render audit

- The remaining exceptions in WCAG 2.5.8 for `FC-RENDER-05`: an equivalent control elsewhere on the page, and targets that are essential. (Inline, user-agent and spacing exceptions are applied.)
- Multi-step interaction journeys (hover layout shift via CDP `CSS.forcePseudoState`, interactive modal/tab flows).

## Judge and evals

- Full 30-case x 3-run live benchmark across multiple model families, then tuning of the heuristic checks.

## Distribution

- A live check of the Codex `apply_patch` hook payload in a live Codex session.
- Automated npm publish once npm Trusted Publisher and `NPM_PUBLISH=true` are enabled.

## Components

- Document how a 21st registry URL receives its key (`#14`).

## Community

- Fixture and rule contributions from outside the project. The goal of the issue forms is that most new rules start as a stranger's report.
- Each release ships the improved catalog, and the release notes name the reports that led to each new rule.
