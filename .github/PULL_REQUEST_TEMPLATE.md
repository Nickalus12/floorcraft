## What and why

Closes #

## Checklist

- [ ] The PR title is a Conventional Commit, for example `fix(detector): ...` or `docs: ...`
- [ ] `npm run check` passes locally (`npm test`, `node scripts/render-catalog.mjs`, `node scripts/check-contribution.mjs --base origin/main`)
- [ ] Generated files (`patterns.json`, `patterns.md`, `references/floor.md`) were regenerated, not edited by hand
- [ ] No comments were added to source files

## Catalog changes only

Skip this section unless the PR adds or changes a rule.

- Rule id and tier:
- Variant: static, judged or rendered
- [ ] `fixtures/rules/<RULE-ID>/bad.<ext>` fires the rule and `good.<ext>` does not
- [ ] A judged rule has a rubric row, and a rendered rule has a case in the render test
- [ ] I ran the rule over real code. Files scanned, hits, hits that were wrong:
- Evidence or source for the rule:

## AI assistance

- [ ] No AI tool wrote any of this
- [ ] An AI tool helped. Tool and model:

I ran the gate myself and read the whole diff.
