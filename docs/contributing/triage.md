# Triage

This page is for maintainers and triagers. It says how an issue moves from `needs-triage` to `accepted`, and what each label means.

## Labels

| Group | Labels | Set by |
| --- | --- | --- |
| Type | `bug`, `false-positive`, `missed-tell`, `rule-proposal`, `eval-case`, `docs`, `enhancement`, `question` | The issue form sets it. A triager corrects it |
| Area | `area:catalog`, `area:detector`, `area:render`, `area:judge`, `area:evals`, `area:skill`, `area:design-md`, `area:dist`, `area:components`, `area:ci` | Triager. The labeler sets it on pull requests |
| Status | `needs-triage`, `needs-repro`, `needs-fixture`, `accepted`, `good first issue`, `help wanted`, `blocked` | Triager |
| Tier | `tier:floor`, `tier:reflex`, `tier:finish` | Triager, on rule work only |

Every form applies one type label and `needs-triage`.

## The flow

1. A new issue arrives with its type label and `needs-triage`.
2. A triager reads it within a few days and does one of the following.

| Finding | Action | Status label |
| --- | --- | --- |
| It is a question | Move it to Discussions and close the issue with a link | none |
| It duplicates another issue | Close it with a link to the original | none |
| It is outside the project (a theme, a second component library, a look) | Close it with a short reason referencing the review section of CONTRIBUTING.md | none |
| A bug without steps, a version or a command | Ask for them | `needs-repro` |
| A missed tell or a rule proposal with no code or image | Ask for an example | `needs-fixture` |
| Real and clear | Add an area label, and a tier label when it is rule work | `accepted` |

3. Remove `needs-triage` whenever you add any other status label.
4. When the reporter answers, return the issue to step 2. Remove `needs-repro` or `needs-fixture` when the gap is filled.
5. An issue with `needs-repro` and no reply for 60 days gets one reminder from `stale.yml`, and is closed after 30 more days of silence. Reopen it if the reporter returns. `needs-fixture` issues are never closed automatically.

## Deciding by type

| Type | Accept when | Typical next step |
| --- | --- | --- |
| `missed-tell` | There is a concrete example and a reason it reads as machine-made | Becomes a rule proposal, a rubric row, or a render rule |
| `false-positive` | The flagged code is reproducible and the rule's own `why` does not apply | Narrow the matcher, add a `good` fixture, or move the rule to `judge` |
| `rule-proposal` | All catalog row fields are filled, there are two instances, and a check is imaginable | Pick the variant (static, judged, rendered) per [adding-a-rule.md](adding-a-rule.md) |
| `eval-case` | The prompt is realistic and the checks separate good from slop | Add to `skills/floorcraft/evals/evals.json` |
| `bug` | Reproduced, or the report is specific enough to reproduce | Fix |
| `docs`, `enhancement` | It serves a stranger arriving at the repo | Fix, or mark `help wanted` |

A false alarm outranks a missed tell. A rule that cries wolf costs trust with every user, so triage `false-positive` reports first.

## Tier labels

Use the tier question from CONTRIBUTING.md: if a careful human did this, would you still call it a mistake. Put the tier on the issue early so the contributor writes the right fixture. A tier can change in review, and the reporter should hear why.

## Good first issues

Add `good first issue` only when all of these hold: one area, one or two files, a stated way to verify, and no design decision left open. Write the files and the verify command into the issue body. An issue that fails the test is `help wanted` instead.

## Blocked

Add `blocked` with a comment that names what is blocking: another issue, a release, an upstream spec. Remove it when the cause clears.

## Pull requests

The labeler adds area labels. Check three things before review: the title is a Conventional Commit, the change is one thing, and the gate commands were run (`npm run check`). For catalog changes, read the real-code run in the PR and ask for it if it is missing.

## Becoming a triager

See [GOVERNANCE.md](../../GOVERNANCE.md).
