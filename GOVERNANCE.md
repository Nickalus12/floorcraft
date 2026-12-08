# Governance

## Today

Floorcraft has one maintainer, [@Nickalus12](https://github.com/Nickalus12). The maintainer owns the catalog, merges pull requests, cuts releases and decides scope. This page says how those decisions are made so that contributors know what to expect, and so the project can grow past one person.

## How decisions are made

| Decision | Who decides | How |
| --- | --- | --- |
| Whether a rule is added, and its tier | Maintainer | By the evidence rules in [CONTRIBUTING.md](CONTRIBUTING.md). Reasoning is written in the issue or PR |
| Whether a rule is changed or retired | Maintainer | New evidence in an issue first. Ids are never reused |
| Scope: what Floorcraft is and is not | Maintainer | Floorcraft is a floor, not a look. A theme, a dealt aesthetic or a second component library is out of scope |
| A change to the detector contract or the catalog row shape | Maintainer, after discussion | Open a discussion first. These changes break users |
| Releases | Release automation, approved by the maintainer | Cut from PR titles. See [docs/releasing.md](docs/releasing.md) |
| Conduct reports | Maintainer | See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) |

Disagreement is welcome. If you think a decision is wrong, say so in the issue with evidence. A decision that changes because of new evidence is working as intended. Decisions that are made in a private message are written back into the issue.

## Roles

| Role | What they do | Permissions |
| --- | --- | --- |
| Contributor | Reports, proposes, writes code and docs | None needed |
| Triager | Applies labels, asks for repros, closes duplicates and questions per [triage.md](docs/contributing/triage.md) | Triage |
| Co-maintainer | Reviews and merges, shares release duty | Write, and a seat in CODEOWNERS |

## Becoming a triager

Contribute for a while: several accepted reports, or a few merged pull requests, and some useful comments on other people's issues. Then ask in a discussion, or ask the maintainer privately through GitHub. A triager is added by invitation and can step down any time.

## Becoming a co-maintainer

Co-maintainers are chosen from triagers who have shipped rules or fixes that held up, and whose review comments match the project's evidence bar. The maintainer proposes, and the invitation is recorded in a public discussion. A co-maintainer who has been inactive for six months is moved to emeritus with thanks.

## When there is more than one maintainer

Rule additions need one maintainer's approval. Changes to the catalog row shape, the detector contract, this file or the code of conduct need two, or the lead's approval when there are only two. If maintainers disagree, the lead maintainer decides and writes down why.

## Changing this document

Open a pull request. Governance changes stay open for at least a week.
