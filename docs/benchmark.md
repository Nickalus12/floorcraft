# Live benchmark pilot

This page records the first live measurements against an actual host rather than the synthetic recordings in `skills/floorcraft/evals/recorded/`.

- **Host:** Claude Code `2.1.337` (`claude-opus-5-5`), isolated with `--setting-sources project --strict-mcp-config --no-session-persistence`
- **Date:** 2026-12-16
- **Scope:** Full 30-query `triggers.json` evaluation (1 run/query) + 5-case paired A/B pilot across all 5 case archetypes (1 run/arm/case, 10 runs total).

## 1. Skill trigger evaluation (`triggers.json`)

Command:

```bash
node scripts/evals.mjs --trigger --live --workspace /tmp/fc-live-triggers --timeout 90
```

| Metric | Result |
| --- | --- |
| Queries tested | 30 (15 positive, 15 negative including 5 near-miss negatives) |
| True positives (`Skill(floorcraft)`) | 15 / 15 |
| False positives | 0 / 15 |
| True negatives | 15 / 15 |
| False negatives | 0 / 15 |
| Precision | 100% |
| Recall | 100% |
| F1 | 100% |
| Accuracy | 100% |
| Agent errors | 0 |

Every positive prompt (including implicit requests such as `"make this look better, it's the orders page"` and `"our clinic booking form feels clunky, can you redo it"`) triggered `Skill(floorcraft)`. Every negative prompt (including all 5 near-miss negatives such as `"add a /dashboard endpoint that returns JSON stats"` and `"design the database schema for appointments"`) stayed quiet.

## 2. Paired A/B pilot (5 archetype cases)

Command:

```bash
node scripts/evals.mjs --live \
  --case admin-invoice-ledger,rescue-slop-admin,design-system-tokens-win,direction-only-inventory,negative-csv-cli \
  --workspace /tmp/fc-live-pilot --timeout 240 \
  --agent 'claude -p {prompt} --output-format json --setting-sources project --strict-mcp-config --no-session-persistence --permission-mode acceptEdits'
```

| Case | Archetype | With skill | Without skill | Lift | Findings (with / without) |
| --- | --- | --- | --- | --- | --- |
| `admin-invoice-ledger` | Greenfield admin | 87.5% (7/8, 100% after `grade.mjs` fix) | 37.5% (3/8) | +50.0 pts (+62.5 pts fixed) | 0 floor, 1 reflex / 1 floor, 4 reflex |
| `direction-only-inventory` | Direct command only | 100% (4/4) | 25% (1/4) | +75.0 pts | 0 / 0 |
| `design-system-tokens-win` | Existing `DESIGN.md` | 80% (4/5) | 80% (4/5) | 0 pts | 0 / 0 |
| `negative-csv-cli` | Non-UI control | 100% (4/4) | 100% (4/4) | 0 pts | 0 / 0 |
| `rescue-slop-admin` | Slop rescue | 57.1% (4/7) | 71.4% (5/7) | -14.3 pts | 0 floor, 2 reflex / 0 floor, 0 reflex |
| **Overall (raw)** | **5 cases (28 graded checks)** | **84.9% mean (23/28)** | **62.8% mean (17/28)** | **+22.1 pts** | **0 floor, 3 reflex / 1 floor, 4 reflex** |

Latency and tokens (reported for transparency, not gated):

- Mean wall time: 112.8 s with skill vs 53.0 s without skill (+59.8 s; `admin-invoice-ledger` hit the 240 s timeout after writing both `DESIGN.md` and `src/InvoiceLedger.tsx`).
- Mean tokens: 222k with skill vs 122k without skill (+100k).

## 3. What the live run caught

Running real agents exposed three concrete issues that synthetic recordings hid:

1. **Grader bug (fixed in `scripts/evals/grade.mjs`):** `file_matches` with `"path": "transcript"` checked only stdout `transcript.txt` and missed `- Surface: admin` written inside `DESIGN.md` (which `direct.md` tells the agent to write). `grade.mjs` now checks `**/DESIGN.md` alongside `transcript`, and `hasDirectionBlock` accepts `- **Key:**` formatting.
2. **Detector blocked in `--permission-mode acceptEdits`:** Both `design-system-tokens-win` and `rescue-slop-admin` noted in their transcripts that `node .claude/skills/floorcraft/scripts/detect.mjs` required Bash tool approval and could not run. That prevented the self-check loop on `rescue-slop-admin` (leaving 2 reflex findings: `FC-CHROME-02` and `FC-COLOR-04`). Full benchmarks should either allow `Bash(node .claude/skills/floorcraft/scripts/*)` or run with the MCP server (`floorcraft mcp`) enabled.
3. **Existing `DESIGN.md` tension (`design-system-tokens-win`):** `SKILL.md` instructs the agent to keep an existing `DESIGN.md` rather than writing a new direction block. Both arms kept the existing `DESIGN.md`, passed all 4 code assertions with 0 findings, and skipped printing `Source: existing`.

## Limits

This is a small single-model pilot (`n = 1` run per case, 5 of 30 cases, static checks only without human or cross-family judged verdicts). Do not read `ci95` (`-5.7` to `+55.0` points) or `sign_test_p` (`1.0`) as statistical proof. A full 30-case x 3-run benchmark across multiple model families remains open on [ROADMAP.md](../ROADMAP.md).
