# Adding a rule

This is a worked example from a report to a merged rule. The rule is invented for the walk-through. It is called `FC-ECHO-01`: a page title repeated as the first heading of the card directly beneath it. Replace the names with your own.

## Contents

- [Step 1: the report](#step-1-the-report)
- [Step 2: pick the variant](#step-2-pick-the-variant)
- [Step 3: static rule](#step-3-static-rule)
- [Step 4: judged rule](#step-4-judged-rule)
- [Step 5: rendered rule](#step-5-rendered-rule)
- [Step 6: gate and pull request](#step-6-gate-and-pull-request)
- [Step 7: review and release](#step-7-review-and-release)

## Step 1: the report

Someone opens a missed-tell issue. It carries a screenshot of an invoices page and this snippet:

```tsx
<h1>Invoices</h1>
<Card>
  <CardTitle>Invoices</CardTitle>
  <InvoiceTable />
</Card>
```

The reporter says the detector passed the file, and that two other agents produced the same pair. A triager adds `needs-fixture` and asks whether it can be written as a rule. The reporter replies with a second example. The triager moves the issue to `accepted` and adds `area:catalog` and `tier:reflex`. See [triage.md](triage.md).

If you are the reporter, you can skip ahead and open a rule proposal instead. The form asks for the same fields as the catalog row.

## Step 2: pick the variant

Choose the cheapest check that is honest about what it can see.

| Variant | Use when | `detect` | You add |
| --- | --- | --- | --- |
| Static | The tell is visible in source text or in the parsed tree, and a matcher can be wrong less than about one time in ten | `static` | A matcher in `detect.mjs` (and the structural engine if the rule needs a tree), a fixture pair |
| Judged | The tell needs a human or model to look: hierarchy, tone, whether copy is specific | `judge` | A rubric row in `catalog/rubrics.mjs`, a fixture pair as reading material |
| Rendered | The tell exists only in computed layout or pixels: overflow, tap size, contrast, overlap | `render` | A probe in the render audit, a case in the render test, a fixture page |

The title and card pair above is visible in source, so this walk-through starts static. It then shows how the same idea would look judged and rendered, because most proposals change variant during review.

## Step 3: static rule

### Add the row

One object in `skills/floorcraft/catalog/entries.mjs`. Use the next free id in the family. Check the file; do not reuse a number.

```js
{
  id: "FC-ECHO-01",
  tier: "reflex",
  surfaces: ["admin", "product"],
  detect: "static",
  message: "The card title repeats the page title directly above it.",
  tell: "An h1 and the first heading of the card beneath it carry the same words.",
  why: "The second heading tells the reader nothing new and pushes the data down one line.",
  fix: "Drop the card title, or name what the card adds, such as Open invoices.",
  exampleBad: '<h1>Invoices</h1><Card><CardTitle>Invoices</CardTitle></Card>',
  exampleGood: '<h1>Invoices</h1><Card><CardTitle>Open</CardTitle></Card>',
}
```

Every field is required. `message` is the one line the detector prints, so write it as a finding. The family prefix is the topic. If none fits, ask in the proposal before inventing one.

### Add the matcher

The matcher lives in `skills/floorcraft/scripts/detect.mjs`. The detector reads the tier and message from the catalog row, so the matcher only decides when to fire. Rules about a table, a dialog or a field are gated on the `uses` probe so a file that never renders one stays quiet. Honor `floorcraft-ignore FC-ECHO-01 reason`. Do not special-case a file to make a fixture pass.

If the tell needs the shape of the tree, such as parent and child, put it in the structural engine under `skills/floorcraft/scripts/ast/rules/` and keep a regex fallback.

### Add the fixtures

```
skills/floorcraft/fixtures/rules/FC-ECHO-01/bad.tsx
skills/floorcraft/fixtures/rules/FC-ECHO-01/good.tsx
```

`bad.tsx` fires the rule. `good.tsx` does not. Make `good.tsx` close to `bad.tsx`, so the test proves the matcher distinguishes them and does not just ignore the file. `bad.tsx` holds the tell on purpose, so begin it with a `floorcraft-corpus` marker the way `fixtures/slop-admin.tsx` does. That keeps a directory scan of the repo from reporting it. Pass the file directly to the detector to see the finding.

### Check a real codebase

Before you open the pull request, run the rule over real code and read every hit.

```bash
node scripts/cli.mjs detect path/to/your/src --json
```

Put the count in the PR: files scanned, hits, hits you judged wrong. If more than about one in ten is wrong, narrow the matcher or move the rule to `judge`.

## Step 4: judged rule

If the title match cannot be reliably told from a deliberate repeat, make the rule judged. Set `detect: "judge"` in the row and add a rubric row in `skills/floorcraft/catalog/rubrics.mjs`:

```js
{
  id: "FC-ECHO-01",
  title: "Card title repeats the page title",
  question: "Does the first heading inside a card repeat the page heading above it?",
  look: ["source", "screenshot"],
  reliability: "mixed",
  pass: ["Card headings name what the card adds to the page."],
  fail: ["A card heading has the same words as the page h1."],
  evidence: "Quote both headings with a file and line, and name the screenshot region.",
}
```

`look` says what the judge needs to see. `reliability` is honest about how far a model verdict can be trusted: `reliable` for things observable in source or pixels, `mixed` for rules that need both, `unreliable` when research shows model judges drift from people. A judged rule fails no build. It produces a verdict a person reads. Run `node scripts/cli.mjs judge list` to confirm your rubric loads.

## Step 5: rendered rule

A rendered rule needs a browser. Render rules use ids `FC-RENDER-NN` and live in `skills/floorcraft/catalog/render-rules.mjs`. They are numbered in order, so a proposal names the behavior and the maintainer assigns the number.

Add three things:

| File | What |
| --- | --- |
| `skills/floorcraft/catalog/render-rules.mjs` | The row, with `detect: "render"` |
| `skills/floorcraft/scripts/render/probes.mjs` | The probe that reads layout and returns findings |
| `skills/floorcraft/test/render-audit.test.mjs` | A case that renders `fixtures/render/broken.html` and expects the finding, and `clean.html` and expects none |

Run it with:

```bash
node scripts/cli.mjs render skills/floorcraft/fixtures/render/broken.html
```

Findings repeat per viewport (mobile 375 by 812, tablet 768 by 1024, desktop 1440 by 900). Say in the PR which viewports the rule is meant for. Rendered checks are heuristics, so list the false alarms you saw.

## Step 6: gate and pull request

Regenerate the catalog files. Never edit `patterns.json`, `patterns.md` or `references/floor.md` by hand.

```bash
node scripts/render-catalog.mjs
npm run check
```

`npm run check` runs the tests, the renderer and the contribution check. The contribution check exits 2 when a catalog row is added without its `bad` and `good` fixtures. The `catalog-sync` CI check fails when the generated files differ from the renderer's output.

Open the pull request with a title such as `feat(catalog): add FC-ECHO-01`. Fill in the rule section of the template: the id, the tier, the evidence, the real-code run.

## Step 7: review and release

Expect questions about the tier, the matcher's false alarms, and whether the fix is the same in every context. Squash merge puts your title on `main`. The next release-please release notes list the rule, and the catalog files in the release already contain it.

## Retiring or changing a rule

Ids are never reused. To retire a rule, remove its row and add the id to `skills/floorcraft/catalog/retired.json` with a one-line reason. The contribution check fails if a listed id returns. To change a tier, open an issue with new evidence first.
