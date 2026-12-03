# Contributing

Floorcraft stays useful if the catalog stays small enough to enforce and specific enough to catch the next default. Add a rule when you have seen the tell more than once, from more than one model.

## A new pattern

1. Add one object to `skills/floorcraft/catalog/entries.mjs`.
2. Use the next free id in that family: `FC-COLOR-09`, not a reused number. Retired ids stay retired. Write the old id in this file if you retire one.
3. Set `tier` to `floor`, `reflex`, or `finish`. Floor is for something no serious product screen does by accident. Reflex is a default a model falls into, and `DESIGN.md` can waive it. Finish is craft. It does not fail the detector.
4. Set `detect` to `static` only when `skills/floorcraft/scripts/detect.mjs` can see it without a browser. Otherwise `judge`.
5. Run `node scripts/render-catalog.mjs` so `patterns.json`, `patterns.md`, and `references/floor.md` update.
6. If the rule is static, add the tell to `fixtures/slop-admin.tsx` and keep `fixtures/clean-admin.tsx` clean. The test requires every static id to fire on the slop fixture and none on the clean one.
7. Mention the id in `SKILL.md` only when it is floor. Reflex and finish stay in the catalog so the skill file stays short.

Write the tell, the reason, and the fix in your own words. Do not paste a paragraph from another skill. Credit the idea in `SOURCES.md` if you got it from somewhere.

## A new surface

A surface is a dial preset plus the rules that change, plus one worked example.

1. Add the preset to the table in `SKILL.md` and to `references/commands/direct.md` if the inference changes.
2. Add an example under `skills/floorcraft/examples/`.
3. Do not import another skill's page anatomy. Marketing rules that punish density, such as a minimum section gap or a word budget, do not become admin rules.

## A detector rule

A static rule needs a failing line and a passing line. A rule with no fixture stays `judge`. Update `STATIC_IDS` in `detect.mjs` and the message map. Run:

```bash
node --test skills/floorcraft/test/*.test.mjs
```

Ignore comments look like `floorcraft-ignore FC-ID reason`. A new rule should honor them. Do not special-case a file to make the fixture pass.

## Versioning

`package.json` and the `version` field in `skills/floorcraft/SKILL.md` match. Note the change in `CHANGELOG.md` under Unreleased, then move it to a version when you cut one.

## Review

A change that adds a theme, a dealt aesthetic, or a second component library is out of scope. Floorcraft is a floor. It is not a look.
