# Recorded outputs

Every entry here is a synthetic recording. A person wrote the files and transcripts to exercise the harness in `--dry-run`; no model produced them. Each arm directory carries a `recording.json` with `"synthetic": true`, and its `timing.json` carries the same flag. Lift numbers computed from these prove the grader and the statistics work. They say nothing about the skill.

The first three entries (rescue-slop-admin, admin-invoice-ledger, negative-sql-migration) predate the 82-row catalog. Their outputs are left as recorded, so the newer rules may flag them.

Layout: `<case>/<arm>/outputs/`, `transcript.txt`, `timing.json`, optional `verdicts.json` and `verdicts.<judge>.json`. A case with several runs per arm uses `<case>/<arm>/run-N/` instead.
