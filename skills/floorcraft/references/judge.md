# Judged rules

Twenty-nine catalog rules are `detect: "judge"`, and five more questions (`FC-JUDGE-01` to `FC-JUDGE-05`) cover what no single rule can. The detector cannot answer them. You answer them from a packet, with evidence, and the answers are written to a file. This is the same pass critique and audit run.

Each rubric is a short list of atomic yes or no questions. Any `no` fails the rubric, all `yes` passes it, and any question you cannot answer makes it `unsure`.

The rubrics live in `catalog/rubrics.mjs`. List them with `node <skill>/scripts/judge.mjs list`.

## Run a judged pass

1. Render when you can. `node <skill>/scripts/render-audit.mjs <url>` writes `.floorcraft/render/report.json` and one PNG per viewport. Skip this step when there is no running app. The pass then runs on source alone.
2. Build the packet.

   ```
   node <skill>/scripts/judge.mjs packet --render .floorcraft/render --src src app --surface admin --out .floorcraft/judge/packet.json
   ```

   The command makes no model call. `--surface` drops rubrics that do not apply to that surface and is optional.
3. Read the packet. Each rubric has a prompt with numbered questions, source excerpts with line numbers, screenshot paths, an element map name when the render wrote one, and an answer schema. Excerpts include lines a pre-filter flagged, such as `something went wrong` strings, filtered-empty literals, subtitles that share a noun with their heading, and literal `+N%` deltas. The flags are hints for you to read. They are never findings.
4. Open the screenshots a rubric lists. Look at the region the rubric names. Read the excerpt, and open the full file when the excerpt cuts off the element you need.
5. Write `.floorcraft/judge/verdicts.json`:

   ```
   { "version": 1, "verdicts": [
     { "ruleId": "FC-ICON-03", "verdict": "fail",
       "evidence": "src/app.tsx:1-2 imports lucide-react and @tabler/icons-react",
       "fix": "Import the file icon from lucide-react in src/app.tsx and drop the tabler import.",
       "atoms": [{ "index": 1, "answer": "no", "evidence": "src/app.tsx:1-2" }],
       "screenshot": null }
   ] }
   ```

6. Verify.

   ```
   node <skill>/scripts/judge.mjs verify .floorcraft/judge/verdicts.json
   ```

   Add `--packet .floorcraft/judge/packet.json` to also reject a pass or fail on a rubric whose packet holds no screenshot. Fix every `invalid` line and run it again. Unanswered rubrics are listed, not rejected.

## What a verdict needs

| Field | Rule |
|---|---|
| `ruleId` | A catalog id or an `FC-JUDGE-NN` id from the packet. One verdict per id. |
| `verdict` | `pass`, `fail`, or `unsure`. |
| `evidence` | Quote what you checked. A `fail` must cite a CSS selector, a `file:line`, or an element number `#n` from the render report's `elements-<viewport>.json`. Region prose such as "top-right of the table" is rejected. |
| `fix` | Required on a `fail`: one sentence naming the element and the change. |
| `atoms` | Optional. `[{ "index", "answer": "yes" or "no" or "unsure", "evidence" }]`. A `pass` needs every answer `yes`. A `fail` needs at least one `no`. |
| `score` | Anchored rubrics only (`FC-JUDGE-01`, `FC-JUDGE-03`): 0, 1 or 2. Two is a pass. |
| `screenshot` | The file name from the packet, or `null` for source-only rubrics. |

List at most three failing instances per rubric. Write "and N more like it" in the third.

A verdict with empty or token evidence is rejected. A rubric whose `look` includes a screenshot needs one for a `pass` or `fail`. With no screenshot the answer is `unsure`.

## Recording unsure

Answer `unsure` when the packet cannot show the answer: no screenshot, an excerpt that stops mid-component, a state the render never reached, or two readings that both fit. Put the missing input in `evidence`, for example "filtered-empty state is not rendered; need ?status=none". Do not guess a pass to close the list. An `unsure` never fails a gate.

## How far to trust a verdict

Floorcraft has not measured its own judge. The tags describe the kind of question, using what published benchmarks found for similar questions. Atomic binary criteria with code and video reached 86.7% agreement with people in WebVR, against about 64% with no rubric. An anchored 22-criterion rubric reached 76.58% against 65.6% for a holistic score in FigmaEval.

| Tag | Meaning | Rubrics |
|---|---|---|
| reliable | Answerable from source or from one rendered property. Another reader with the same files reaches the same answer. | `FC-NAV-02`, `FC-STATE-02` to `FC-STATE-05`, `FC-STATE-06`, `FC-STATE-07`, `FC-ACT-03`, `FC-ACT-05`, `FC-ACT-06`, `FC-A11Y-03`, `FC-A11Y-07`, `FC-A11Y-09`, `FC-A11Y-10`, `FC-COLOR-10`, `FC-COPY-04`, `FC-COPY-07`, `FC-ICON-03`, `FC-DATA-02`, `FC-TYPE-06`, `FC-TYPE-07`, `FC-LAYOUT-01`, `FC-STATE-01`, `FC-JUDGE-05` |
| mixed | Needs source and a screenshot together. Quote both. Answer `unsure` when either is missing. | `FC-ACT-04`, `FC-COPY-05`, `FC-CHROME-04`, `FC-CHROME-05`, `FC-DATA-01`, `FC-DATA-04`, `FC-JUDGE-01`, `FC-JUDGE-03` |
| unreliable | Model judges score near chance on questions like this. Report what you counted. Never a gate. | `FC-JUDGE-02`, `FC-JUDGE-04` |

`FC-JUDGE-01` is anchored 0, 1, 2 and never gates. `FC-JUDGE-02` reports counts only: rows visible at desktop, section padding values and load animations. Its verdict is always `unsure`, and the evidence starts with "no model verdict". `FC-JUDGE-03` counts first from the render metrics and the source, with thresholds that are a convention. `FC-JUDGE-04` ranks candidates against each other in evals. Its verdict here is always `unsure`. `FC-JUDGE-05` asks, for each line of the direction (Palette, Type, Layout, Decision), whether the code builds what the line claims.

Model judges are useful for questions with an observable answer: is there an `aria-sort`, does every error sit beside its field, does the subtitle add a fact. They are weak at taste. In published comparisons they agree with people on visual hierarchy only a little above chance, near chance on ease of use and comfort, and they prefer whichever of two options they see first. So Floorcraft asks atomic questions, demands a selector, a `file:line`, or an element number for every failure, answers unsure when the screenshot is missing, and never gates on hierarchy, density, or distinctiveness. See `docs/research.md`.

## What the judge must not be trusted for

| Do not trust it for | Source |
|---|---|
| Ease of use, comfort, clarity | UIJudge: near chance |
| Hierarchy as a gate | UIJudge: 54 to 61% pairwise, Spearman -0.06 |
| Predicting what people will do or prefer | UIJudge; WebUIProof (an interaction agent agrees with people 80 to 87%, a vision score alone is gameable) |
| Preferring one of two similar designs | DesignPref, WiserUI |
| Locating a defect without numbered elements | UICrit |
| Functional claims from a screenshot (that a button works, a filter filters) | WebVR, WebUIProof |
| A score from vision alone as a gate | WebUIProof |
| Distinctiveness as quality | UIJudge; Tuch (prototypical reads as beautiful) |
| Its own stated rationale | Theater (inferred to apply to judge rationales as well as generators') |

## Pairwise comparison

Pairwise calls run only in the evals A/B, never in an audit. Ask both orders and count a win only when both agree, otherwise a tie. Send pairs the judge calls close, and a 10% random sample, to a person. Use at least two judges from a model family other than the generator's, three passes each, and report each judge's result and their agreement. The family rule is inferred from the wider judge literature, not measured in these UI papers.

## Gates

Finish rules do not block. `verify` exits 0 when the file is valid. `verify --strict` exits 2 when a verdict is `fail` on a rubric that gates, for a team that wants it. The mixed holistic questions and the unreliable ones never gate. An invalid file exits 1.
