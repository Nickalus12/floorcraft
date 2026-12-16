import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runCli, runEvals } from "../../../scripts/evals.mjs";
import { DEFAULT_AGENT, expandTemplate, parseAgentOutput, shellQuote } from "../../../scripts/evals/agent.mjs";
import { bootstrapMean, buildBenchmark, classifyAssertion, signTest, wilson } from "../../../scripts/evals/bench.mjs";
import { gradeRun, hasDirectionBlock, summarizeResults } from "../../../scripts/evals/grade.mjs";
import { circularStdDev, deltaE2000, extractTraits, measureDiversity, parseColor } from "../../../scripts/evals/diversity.mjs";
import { globToRegExp } from "../../../scripts/evals/fsutil.mjs";
import { validateEvals, validateTriggers } from "../../../scripts/evals/schema.mjs";
import { detectSkillLoad, isMaxTurnsStop, summarizeTriggers } from "../../../scripts/evals/trigger.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const evalsData = JSON.parse(fs.readFileSync(path.join(root, "evals", "evals.json"), "utf8"));
const triggers = JSON.parse(fs.readFileSync(path.join(root, "evals", "triggers.json"), "utf8"));
const fixtures = path.join(root, "fixtures");

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "fc-evals-test-"));
const put = (dir, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
};
const DIRECTION = ["Surface: admin", "Who: a clerk", "Job: find", "Dials: variance 4 / motion 2 / density 8", "Palette: paper", "Type: Inter", "Layout: shell", "Decision: no cards", "Source: existing system"].join("\n");

test("evals.json passes schema validation", () => {
  assert.deepEqual(validateEvals(evalsData), []);
  assert.equal(evalsData.evals.length, 30);
  assert.equal(new Set(evalsData.evals.map((item) => item.id)).size, 30);
});

test("evals.json covers the required case kinds and input files exist", () => {
  const kinds = evalsData.evals.map((item) => item.kind);
  assert.ok(kinds.filter((kind) => kind === "negative").length >= 2);
  assert.ok(kinds.filter((kind) => kind === "implicit").length >= 2);
  assert.ok(kinds.includes("rescue") && kinds.includes("design-system"));
  for (const item of evalsData.evals) {
    for (const file of item.files) assert.ok(fs.existsSync(path.join(root, "evals", file.from)), `${item.name}: ${file.from}`);
  }
});

test("the schema rejects broken cases", () => {
  const broken = structuredClone(evalsData);
  broken.evals[0].assertions[0].check = { type: "nope" };
  broken.evals[1].prompt = "use floorcraft please";
  broken.evals[2].id = broken.evals[3].id;
  const errors = validateEvals(broken).join("\n");
  assert.match(errors, /check\.type/);
  assert.match(errors, /implicit prompt must not name Floorcraft/);
  assert.match(errors, /unique integer/);
  assert.ok(validateEvals({ skill_name: "other", evals: [] }).length > 0);
});

test("triggers.json passes validation and is balanced", () => {
  assert.deepEqual(validateTriggers(triggers), []);
  const yes = triggers.queries.filter((item) => item.should_trigger).length;
  assert.equal(yes, triggers.queries.length - yes);
  assert.ok(validateTriggers({ skill_name: "floorcraft", queries: [{ query: "x" }] }).length > 0);
});

test("glob matching handles ** and *", () => {
  assert.ok(globToRegExp("**/*.tsx").test("a/b/c.tsx"));
  assert.ok(globToRegExp("**/*.tsx").test("c.tsx"));
  assert.ok(!globToRegExp("*.tsx").test("a/c.tsx"));
  assert.ok(globToRegExp("db/migrations/*.sql").test("db/migrations/0042.sql"));
});

test("direction block detection names what is missing", () => {
  assert.equal(hasDirectionBlock(DIRECTION).ok, true);
  const partial = hasDirectionBlock(DIRECTION.replace("Decision: no cards\n", ""));
  assert.deepEqual(partial.missing, ["Decision"]);
});

test("grader scores detector, file and direction checks on the slop and clean fixtures", () => {
  const assertions = evalsData.evals.find((item) => item.name === "rescue-slop-admin").assertions;
  const slop = tmp();
  put(slop, "src/Overview.tsx", fs.readFileSync(path.join(fixtures, "slop-admin.tsx"), "utf8").split("\n").slice(1).join("\n"));
  const bad = gradeRun(assertions, { outputs: slop, transcript: "done" });
  const byId = (grading, id) => grading.assertion_results.find((result) => result.id === id);
  assert.equal(byId(bad, "no-floor-findings").passed, false);
  assert.equal(byId(bad, "still-there").passed, true);
  assert.equal(byId(bad, "direction-block").passed, false);
  assert.equal(byId(bad, "hierarchy").status, "pending");
  assert.equal(bad.summary.informational.pending, 1);

  const good = tmp();
  put(good, "src/Overview.tsx", fs.readFileSync(path.join(fixtures, "clean-admin.tsx"), "utf8"));
  put(good, "DESIGN.md", "# Operations admin\n\nSurface admin, Inter, one accent, hairline rules, no cards.\n");
  const verdicts = new Map([["FC-JUDGE-01", { ruleId: "FC-JUDGE-01", verdict: "pass", evidence: "ok" }]]);
  const ok = gradeRun(assertions, { outputs: good, transcript: DIRECTION, verdicts });
  assert.equal(byId(ok, "no-floor-findings").passed, true);
  assert.equal(byId(ok, "direction-block").passed, true);
  assert.equal(byId(ok, "design-md").passed, true);
  assert.equal(byId(ok, "hierarchy").status, "passed");
  assert.equal(byId(ok, "hierarchy").informational, true);
  assert.equal(ok.summary.failed, 0);
  assert.equal(ok.summary.informational.passed, 1);
  const refused = gradeRun(assertions, { outputs: good, transcript: DIRECTION, verdicts: new Map([["FC-JUDGE-01", { verdict: "fail", evidence: "two primaries" }]]) });
  assert.equal(refused.summary.failed, 0);
  assert.equal(refused.summary.informational.failed, 1);
});

test("judged assertions stay pending without a verdict and ignore unsure", () => {
  const assertions = [{ id: "j", text: "judged", kind: "judge", ruleId: "FC-STATE-01" }];
  const dir = tmp();
  put(dir, "a.txt", "x");
  assert.equal(gradeRun(assertions, { outputs: dir }).assertion_results[0].status, "pending");
  const unsure = new Map([["FC-STATE-01", { verdict: "unsure", evidence: "blurry" }]]);
  assert.equal(gradeRun(assertions, { outputs: dir, verdicts: unsure }).assertion_results[0].status, "pending");
  const fail = new Map([["FC-STATE-01", { verdict: "fail", evidence: "no empty state" }]]);
  const graded = gradeRun(assertions, { outputs: dir, verdicts: fail });
  assert.equal(graded.assertion_results[0].passed, false);
  assert.equal(graded.summary.pass_rate, 0);
});

test("pass rate excludes pending assertions", () => {
  const summary = summarizeResults([{ status: "passed" }, { status: "failed" }, { status: "pending" }]);
  assert.deepEqual(summary, { passed: 1, failed: 1, pending: 1, total: 3, pass_rate: 0.5, informational: { passed: 0, failed: 0, pending: 0 } });
  const mixed = summarizeResults([{ status: "passed" }, { status: "failed", informational: true }]);
  assert.deepEqual(mixed, { passed: 1, failed: 0, pending: 0, total: 1, pass_rate: 1, informational: { passed: 0, failed: 1, pending: 0 } });
  assert.equal(summarizeResults([{ status: "pending" }]).pass_rate, null);
});

test("host skill folders are not graded as output", () => {
  const dir = tmp();
  put(dir, ".claude/skills/floorcraft/slop.tsx", '<div style={{ color: "#fff" }}>🚀</div>');
  put(dir, "notes.md", "nothing");
  const result = gradeRun([{ id: "f", text: "no findings", kind: "check", check: { type: "findings_max", tier: "any", max: 0 } }], { outputs: dir });
  assert.equal(result.assertion_results[0].passed, true);
});

const run = (name, arm, results, timing = {}) => ({
  name,
  arm,
  grading: { assertion_results: results, summary: summarizeResults(results) },
  timing,
});
const r = (id, status, guard = false) => ({ id, status, passed: status === "pending" ? null : status === "passed", guard });

test("assertion classification flags non-discriminating assertions", () => {
  assert.equal(classifyAssertion(r("a", "passed"), r("a", "passed")), "passes_both");
  assert.equal(classifyAssertion(r("a", "passed", true), r("a", "passed", true)), "guard_ok");
  assert.equal(classifyAssertion(r("a", "failed"), r("a", "failed")), "fails_both");
  assert.equal(classifyAssertion(r("a", "passed"), r("a", "failed")), "skill_wins");
  assert.equal(classifyAssertion(r("a", "failed"), r("a", "passed")), "skill_regresses");
  assert.equal(classifyAssertion(r("a", "pending"), r("a", "passed")), "pending");
});

test("lift math: with minus without, deltas for time and tokens, flags", () => {
  const runs = [
    run("one", "with_skill", [r("x", "passed"), r("y", "passed"), r("z", "passed")], { duration_ms: 60000, total_tokens: 5000 }),
    run("one", "without_skill", [r("x", "passed"), r("y", "failed"), r("z", "failed")], { duration_ms: 40000, total_tokens: 3000 }),
    run("two", "with_skill", [r("x", "passed"), r("y", "failed")], { duration_ms: 20000, total_tokens: 1000 }),
    run("two", "without_skill", [r("x", "failed"), r("y", "failed")], { duration_ms: 20000, total_tokens: 1000 }),
    run("orphan", "with_skill", [r("x", "passed")]),
  ];
  const bench = buildBenchmark(runs);
  assert.equal(bench.run_summary.with_skill.pass_rate.mean, 0.75);
  assert.equal(bench.run_summary.without_skill.pass_rate.mean, 0.167);
  assert.equal(bench.skill_lift, 0.583);
  assert.equal(bench.run_summary.delta.time_seconds, 10);
  assert.equal(bench.run_summary.delta.tokens, 1000);
  assert.equal(bench.cases.find((item) => item.name === "one").lift, 0.667);
  assert.deepEqual(bench.incomplete, ["orphan"]);
  assert.deepEqual(
    bench.flags.map((flag) => `${flag.case}/${flag.assertion}/${flag.flag}`),
    ["one/x/passes_both", "two/y/fails_both"],
  );
});

test("lift is null when timing is absent", () => {
  const bench = buildBenchmark([run("one", "with_skill", [r("x", "passed")]), run("one", "without_skill", [r("x", "failed")])]);
  assert.equal(bench.skill_lift, 1);
  assert.equal(bench.run_summary.delta.tokens, null);
});

test("agent template quoting and output parsing", () => {
  assert.equal(shellQuote("it's"), `'it'\\''s'`);
  assert.equal(expandTemplate("run {prompt} in {cwd}", { prompt: "a b", cwd: "/x" }), "run 'a b' in '/x'");
  assert.match(DEFAULT_AGENT, /^claude -p \{prompt\}/);
  const parsed = parseAgentOutput(JSON.stringify({ result: "hello", duration_ms: 1200, usage: { input_tokens: 10, output_tokens: 5 }, total_cost_usd: 0.1 }));
  assert.equal(parsed.transcript, "hello");
  assert.deepEqual(parsed.timing, { total_tokens: 15, duration_ms: 1200, cost_usd: 0.1 });
  assert.deepEqual(parseAgentOutput("plain text"), { transcript: "plain text", timing: {} });
});

test("dry run grades the recorded outputs with no agent call", () => {
  const workspace = tmp();
  const lines = [];
  const code = runCli(["--dry-run", "--workspace", workspace, "--json"], { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {} });
  assert.equal(code, 0);
  const bench = JSON.parse(lines.join("\n"));
  assert.equal(bench.mode, "dry-run");
  assert.ok(bench.cases.length >= 2);
  assert.ok(bench.skill_lift > 0);
  const rescue = bench.cases.find((item) => item.name === "rescue-slop-admin");
  assert.ok(rescue.with_skill.pass_rate > rescue.without_skill.pass_rate);
  assert.equal(rescue.with_skill.timing.total_tokens, 41000);
  const negative = bench.cases.find((item) => item.name === "negative-sql-migration");
  assert.equal(negative.lift, 0);
  assert.ok(negative.assertions.filter((entry) => entry.verdict === "guard_ok").length >= 3);
  assert.ok(bench.flags.some((flag) => flag.flag === "passes_both"));
  assert.ok(fs.existsSync(path.join(workspace, "iteration-1", "benchmark.json")));
  assert.ok(fs.existsSync(path.join(workspace, "iteration-1", "eval-rescue-slop-admin", "with_skill", "grading.json")));
  assert.equal(bench.skipped.length, 0);
  assert.equal(bench.cases.length, evalsData.evals.length);
  assert.equal(bench.version, 2);
});

test("every recorded arm is marked as a synthetic recording", () => {
  const recorded = path.join(root, "evals", "recorded");
  for (const item of evalsData.evals) {
    for (const arm of ["with_skill", "without_skill"]) {
      const base = path.join(recorded, item.name, arm);
      assert.ok(fs.existsSync(base), `${item.name}/${arm} has no recording`);
      const runs = fs.existsSync(path.join(base, "outputs")) ? [base] : fs.readdirSync(base).filter((entry) => /^run-\d+$/.test(entry)).map((entry) => path.join(base, entry));
      assert.ok(runs.length > 0, `${item.name}/${arm} has no run`);
      for (const run of runs) {
        const marker = JSON.parse(fs.readFileSync(path.join(run, "recording.json"), "utf8"));
        assert.equal(marker.synthetic, true, `${item.name}/${arm}`);
      }
    }
  }
  assert.match(fs.readFileSync(path.join(recorded, "README.md"), "utf8"), /predate the 82-row catalog/);
});

test("dry run reports paired statistics, losses and per-tier findings from the recordings", () => {
  const workspace = tmp();
  const lines = [];
  runCli(["--dry-run", "--workspace", workspace, "--json"], { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {} });
  const bench = JSON.parse(lines.join("\n"));
  const stats = bench.statistics;
  assert.equal(stats.paired.cases, 30);
  assert.equal(stats.paired.wins + stats.paired.ties + stats.paired.losses, 30);
  assert.ok(stats.paired.losses >= 1);
  assert.ok(stats.negative_lift.some((entry) => entry.case === "admin-unpinned-stack"));
  assert.ok(stats.paired.ci95[0] < stats.paired.mean_lift && stats.paired.mean_lift < stats.paired.ci95[1]);
  assert.ok(stats.proportions.with_skill.wilson95[0] <= stats.proportions.with_skill.rate);
  assert.ok(stats.findings.by_arm.without_skill.floor > stats.findings.by_arm.with_skill.floor);
  assert.ok(Object.keys(stats.findings.by_rule).length > 3);
  assert.deepEqual(stats.runs_per_arm_per_case, { min: 1, max: 3 });
  const queue = bench.cases.find((item) => item.name === "admin-support-queue");
  assert.equal(queue.with_skill.runs, 3);
  assert.deepEqual(stats.proportions.with_skill.judged.agreement, { pairs: 3, agree: 2, rate: 0.667 });
  assert.ok(stats.proportions.with_skill.judged.by_judge.second.pass > 0);
  const hierarchy = bench.cases.find((item) => item.name === "rescue-slop-admin").assertions.find((entry) => entry.id === "hierarchy");
  assert.equal(hierarchy.verdict, "informational");
});

test("dry run with --runs caps the recorded runs used", () => {
  const workspace = tmp();
  const result = runEvals({ "dry-run": true, workspace, case: "admin-support-queue", runs: "1" }, { log: () => {}, error: () => {} });
  assert.equal(result.benchmark.cases[0].with_skill.runs, 1);
});

test("sign test matches the reference points in the spec", () => {
  const lifts = (wins, losses, ties = 0) => [...Array(wins).fill(1), ...Array(losses).fill(-1), ...Array(ties).fill(0)];
  assert.ok(signTest(lifts(10, 2)).p < 0.05);
  assert.ok(signTest(lifts(9, 3)).p > 0.05);
  assert.ok(signTest(lifts(21, 9)).p < 0.05);
  assert.ok(signTest(lifts(20, 10)).p > 0.05);
  assert.equal(signTest(lifts(0, 0, 4)).p, null);
  assert.deepEqual(signTest([0.2, -0.1, 0, 0.3]), { wins: 2, ties: 1, losses: 1, p: 1 });
});

test("Wilson interval and cluster bootstrap behave", () => {
  const [low, high] = wilson(8, 10);
  assert.ok(low > 0.4 && low < 0.5 && high > 0.9 && high < 0.98);
  assert.equal(wilson(0, 0), null);
  const values = [0.1, 0.3, 0.2, 0.5, 0.4, 0.3, 0.2, 0.6];
  const ci = bootstrapMean(values);
  assert.deepEqual(ci, bootstrapMean(values));
  assert.ok(ci[0] < 0.325 && ci[1] > 0.325 && ci[0] > 0.1 && ci[1] < 0.6);
  assert.equal(bootstrapMean([0.2]), null);
});

test("multiple runs per case average into the case score and collapse per assertion", () => {
  const runs = [
    run("c", "with_skill", [r("x", "passed"), r("y", "passed")]),
    run("c", "with_skill", [r("x", "passed"), r("y", "failed")]),
    run("c", "with_skill", [r("x", "failed"), r("y", "failed")]),
    run("c", "without_skill", [r("x", "failed"), r("y", "failed")]),
    run("c", "without_skill", [r("x", "failed"), r("y", "failed")]),
  ];
  const bench = buildBenchmark(runs);
  const item = bench.cases[0];
  assert.equal(item.with_skill.runs, 3);
  assert.equal(item.without_skill.runs, 2);
  assert.equal(item.with_skill.pass_rate, 0.5);
  assert.equal(item.lift, 0.5);
  assert.deepEqual(item.assertions.map((entry) => entry.verdict), ["skill_wins", "fails_both"]);
});

test("findings_max can filter by rule and direction_block can require extra keys", () => {
  const dir = tmp();
  put(dir, "a.tsx", '<div style={{ color: "#fff" }}>🚀</div>');
  const base = { id: "a", text: "t", kind: "check" };
  const ruleOnly = gradeRun([{ ...base, check: { type: "findings_max", tier: "any", rule: "FC-ICON-01", max: 0 } }, { ...base, id: "b", check: { type: "findings_max", tier: "any", rule: "FC-COLOR-04", max: 0 } }], { outputs: dir });
  assert.equal(ruleOnly.assertion_results[0].passed, false);
  assert.match(ruleOnly.assertion_results[0].evidence, /FC-ICON-01/);
  assert.equal(ruleOnly.assertion_results[1].passed, true);
  const withRequire = { ...base, check: { type: "direction_block", require: ["Rejected"] } };
  assert.equal(gradeRun([withRequire], { outputs: dir, transcript: DIRECTION }).assertion_results[0].passed, false);
  assert.equal(gradeRun([withRequire], { outputs: dir, transcript: `${DIRECTION}\nRejected: cards` }).assertion_results[0].passed, true);
  assert.equal(hasDirectionBlock(DIRECTION, ["Rejected"]).ok, false);
});

test("schema accepts informational, rule and require and rejects bad shapes", () => {
  const next = structuredClone(evalsData);
  next.evals[0].assertions[0].informational = "yes";
  next.evals[1].assertions[0].check.rule = 4;
  const guard = next.evals.find((item) => item.kind === "negative").assertions.find((assertion) => assertion.guard);
  guard.informational = true;
  const dirCheck = next.evals.find((item) => item.assertions.some((assertion) => assertion.check && assertion.check.type === "direction_block")).assertions.find((assertion) => assertion.check && assertion.check.type === "direction_block");
  dirCheck.check.require = "Rejected";
  const errors = validateEvals(next).join("\n");
  assert.match(errors, /informational must be boolean/);
  assert.match(errors, /rule must be non-empty text/);
  assert.match(errors, /guard cannot be informational/);
  assert.match(errors, /require must be an array/);
  assert.ok(validateEvals({ ...evalsData, evals: evalsData.evals.slice(0, 11) }).some((error) => /12 to 40/.test(error)));
});

test("the F.1 replacements and the Lanternfish rename landed", () => {
  const text = JSON.stringify(evalsData);
  assert.ok(!text.includes("nine-line"));
  assert.ok(!text.includes("Northwind"));
  const byName = (name) => evalsData.evals.find((item) => item.name === name);
  const judged = (name) => Object.fromEntries(byName(name).assertions.filter((assertion) => assertion.kind === "judge").map((assertion) => [assertion.id, assertion.ruleId]));
  assert.deepEqual(judged("admin-invoice-ledger"), { "empty-row": "FC-STATE-03", "empty-copy": "FC-STATE-01" });
  assert.deepEqual(judged("admin-users-table"), { "empty-row": "FC-STATE-03", "error-state": "FC-STATE-07" });
  assert.deepEqual(judged("product-onboarding-checklist"), { hierarchy: "FC-CHROME-04" });
  assert.deepEqual(judged("product-billing-settings"), { "pending-state": "FC-STATE-02", "destructive-quiet": "FC-ACT-04" });
  assert.deepEqual(judged("marketing-devtool-landing"), { "point-of-view": "FC-JUDGE-04" });
  assert.deepEqual(judged("rescue-slop-admin"), { hierarchy: "FC-JUDGE-01" });
  assert.deepEqual(judged("rescue-slop-table"), { "empty-row": "FC-STATE-03" });
  assert.ok(byName("rescue-slop-admin").assertions.find((assertion) => assertion.id === "hierarchy").informational);
  assert.ok(byName("design-system-tokens-win").prompt.includes("Lanternfish"));
  for (const file of ["ui.tsx", "DESIGN.md"]) assert.ok(fs.readFileSync(path.join(root, "evals", "files", "brand-project", file), "utf8").includes("Lanternfish"));
});

test("the new cases cover the synthesis plan", () => {
  const kinds = evalsData.evals.reduce((count, item) => ({ ...count, [item.kind]: (count[item.kind] || 0) + 1 }), {});
  assert.ok(kinds.negative >= 5 && kinds.rescue >= 3 && kinds["direct-only"] >= 2);
  const prompts = evalsData.evals.slice(12).map((item) => item.prompt);
  assert.ok(prompts.some((prompt) => /whatever stack/.test(prompt)));
  assert.ok(prompts.some((prompt) => /#0f4c5c/.test(prompt)));
  for (const name of ["admin-invoice-ledger", "admin-support-queue", "admin-warehouse-stock", "rescue-echo-admin", "negative-csv-cli"]) assert.ok(evalsData.evals.some((item) => item.name === name), name);
});

test("trigger set carries the near-miss negatives", () => {
  assert.equal(triggers.queries.length, 30);
  const no = triggers.queries.filter((item) => !item.should_trigger).map((item) => item.query);
  assert.ok(no.includes("add a /dashboard endpoint that returns JSON stats"));
  assert.ok(no.includes("fix the CSS build error in webpack config"));
});

test("every rule id an assertion cites is a catalog, rendered or rubric id", async () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog", "patterns.json"), "utf8"));
  const { rubricIds } = await import(pathToFileURL(path.join(root, "catalog", "rubrics.mjs")).href);
  const { renderRules } = await import(pathToFileURL(path.join(root, "catalog", "render-rules.mjs")).href);
  const known = new Set([...catalog.map((row) => row.id), ...rubricIds(), ...renderRules.map((row) => row.id)]);
  const cited = new Set();
  for (const item of evalsData.evals) {
    for (const assertion of item.assertions) {
      if (assertion.ruleId) cited.add(assertion.ruleId);
      if (assertion.check && assertion.check.rule) cited.add(assertion.check.rule);
    }
  }
  const missing = [...cited].filter((id) => !known.has(id));
  assert.deepEqual(missing, []);
});

test("dry run honors --case and fails on an unknown case", () => {
  const workspace = tmp();
  const errors = [];
  const io = { log: () => {}, error: (line) => errors.push(line), cwd: workspace, exit: () => {} };
  assert.equal(runCli(["--dry-run", "--workspace", workspace, "--case", "missing"], io), 1);
  const result = runEvals({ "dry-run": true, workspace, case: "rescue-slop-admin" }, io);
  assert.equal(result.benchmark.cases.length, 1);
});

test("validate and plan subcommands", () => {
  const lines = [];
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: process.cwd(), exit: () => {} };
  assert.equal(runCli(["--validate"], io), 0);
  assert.equal(runCli(["--plan"], io), 0);
  assert.match(lines.join("\n"), /30 cases x 2 arms = 60 agent runs/);
  lines.length = 0;
  assert.equal(runCli(["--plan", "--case", "admin-invoice-ledger,admin-support-queue,admin-warehouse-stock,rescue-echo-admin,negative-csv-cli", "--runs", "3"], io), 0);
  assert.match(lines.join("\n"), /5 cases x 2 arms x 3 runs = 30 agent runs/);
});

test("diversity helpers match the CIEDE2000 reference vectors and read traits", () => {
  assert.equal(deltaE2000([50, 2.6772, -79.7751], [50, 0, -82.7485]).toFixed(4), "2.0425");
  assert.equal(deltaE2000([50, 2.5, 0], [73, 25, -18]).toFixed(4), "27.1492");
  assert.ok(deltaE2000(parseColor("#0f4c5c"), parseColor("#0f4c5c")) < 1e-9);
  assert.ok(deltaE2000(parseColor("#0f4c5c"), parseColor("#e36414")) > 40);
  assert.ok(circularStdDev([350, 10]) < circularStdDev([0, 120, 240]));
  const traits = extractTraits(":root { --accent: oklch(46% 0.13 250); --paper: #f6f4ee; } body { font-family: Barlow, sans-serif; } code { font-family: ui-monospace, Menlo, monospace; }");
  assert.equal(traits.body, "Barlow");
  assert.equal(traits.mono, "Menlo");
  assert.ok(traits.accent && traits.paper);
});

test("diversity is reported on the dry run and flags a copied example palette", () => {
  const workspace = tmp();
  const result = runEvals({ "dry-run": true, workspace }, { log: () => {}, error: () => {} });
  assert.ok(result.benchmark.diversity.accents_read > 5);
  assert.ok(result.benchmark.diversity.distinct_body_families >= 1);
  const copy = tmp();
  put(copy, "a.css", ":root { --accent: #0f4c5c; }");
  const examples = tmp();
  put(examples, "e.css", ":root { --accent: #0f4d5d; }");
  const far = tmp();
  put(far, "e.css", ":root { --accent: #e36414; }");
  assert.equal(measureDiversity([copy], [examples]).share_accent_near_example, 1);
  assert.equal(measureDiversity([copy], [far]).share_accent_near_example, 0);
});

function fakeAgent(outcome) {
  const calls = [];
  const runner = (args) => {
    calls.push(args);
    return { command: "fake", status: outcome.status, error: outcome.error || null, stderr: outcome.stderr || "", transcript: "stub", timing: { duration_ms: 1 } };
  };
  return { calls, runner };
}

test("bare evals prints usage and exits 1 without calling an agent", () => {
  const lines = [];
  const fake = fakeAgent({ status: 0 });
  const workspace = tmp();
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {}, runAgent: fake.runner };
  assert.equal(runCli([], io), 1);
  assert.equal(runCli(["--workspace", workspace, "--case", "rescue-slop-admin"], io), 1);
  assert.equal(fake.calls.length, 0);
  assert.match(lines.join("\n"), /--live/);
  assert.equal(fs.existsSync(path.join(workspace, "iteration-1")), false);
});

test("--live runs the injected agent and exits 1 with a count when runs error", () => {
  const workspace = tmp();
  const lines = [];
  const fake = fakeAgent({ status: 1, stderr: "login expired" });
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {}, runAgent: fake.runner };
  const code = runCli(["--live", "--workspace", workspace, "--case", "rescue-slop-admin"], io);
  assert.equal(code, 1);
  assert.equal(fake.calls.length, 2);
  assert.match(lines.join("\n"), /2 agent run\(s\) errored/);
  assert.ok(fs.existsSync(path.join(workspace, "iteration-1", "eval-rescue-slop-admin", "with_skill", "agent-error.txt")));
});

test("--live exits 0 when every injected agent run succeeds", () => {
  const workspace = tmp();
  const fake = fakeAgent({ status: 0 });
  const io = { log: () => {}, error: () => {}, cwd: workspace, exit: () => {}, runAgent: fake.runner };
  assert.equal(runCli(["--live", "--workspace", workspace, "--case", "rescue-slop-admin"], io), 0);
  assert.equal(fake.calls.length, 2);
});

test("dry run says synthetic recordings are a harness check, not a benchmark", () => {
  const workspace = tmp();
  const lines = [];
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {} };
  assert.equal(runCli(["--dry-run", "--workspace", workspace], io), 0);
  assert.ok(lines.includes("synthetic recordings: this is a harness check, not a benchmark"));
});

test("detectSkillLoad recognizes Skill and Read tool calls without false-firing on echoed prompt text", () => {
  const skillCall = JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Skill", input: { skill: "floorcraft" } }] } });
  assert.equal(detectSkillLoad(skillCall).triggered, true);
  const readCall = JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Read", input: { file_path: ".claude/skills/floorcraft/SKILL.md" } }] } });
  assert.equal(detectSkillLoad(readCall).triggered, true);
  const echoed = JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text: "You asked to use floorcraft to critique this pricing page." }] } });
  assert.equal(detectSkillLoad(echoed).triggered, false);
  const other = JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Read", input: { file_path: "src/orders.ts" } }] } });
  assert.equal(detectSkillLoad(other).triggered, false);
  assert.equal(detectSkillLoad("<command-name>/floorcraft</command-name>").triggered, true);
  assert.equal(isMaxTurnsStop(JSON.stringify({ type: "result", subtype: "error_max_turns" })), true);
  assert.equal(isMaxTurnsStop(JSON.stringify({ type: "result", subtype: "success" })), false);
});

test("trigger runner summarizes precision/recall, guards --live, plans, and runs with mock agent", () => {
  const summary = summarizeTriggers([
    { index: 1, run: 1, query: "a", should_trigger: true, triggered: true, signal: "Skill(floorcraft)" },
    { index: 2, run: 1, query: "b", should_trigger: true, triggered: false, signal: null },
    { index: 3, run: 1, query: "c", should_trigger: false, triggered: true, signal: "Skill(floorcraft)" },
    { index: 4, run: 1, query: "d", should_trigger: false, triggered: false, signal: null },
  ]);
  assert.equal(summary.precision, 0.5);
  assert.equal(summary.recall, 0.5);
  assert.equal(summary.f1, 0.5);
  assert.equal(summary.falsePositives.length, 1);
  assert.equal(summary.falseNegatives.length, 1);

  const workspace = tmp();
  const lines = [];
  const fake = fakeAgent({ status: 0 });
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {}, runAgent: fake.runner };
  assert.equal(runCli(["--trigger"], io), 1);
  assert.equal(fake.calls.length, 0);

  lines.length = 0;
  assert.equal(runCli(["--trigger", "--plan"], io), 0);
  assert.match(lines.join("\n"), /30 trigger queries \(15 positive, 15 negative\)/);

  const mockRunner = ({ prompt }) => {
    const load = /dashboard|polish/i.test(prompt);
    const rawStdout = load
      ? JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Skill", input: { skill: "floorcraft" } }] } })
      : JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text: "Done." }] } });
    return { command: "mock", status: 0, error: null, stderr: "", rawStdout, transcript: rawStdout, timing: { duration_ms: 5 } };
  };
  const out = [];
  const code = runCli(["--trigger", "--live", "--query", "dashboard", "--workspace", workspace, "--json"], {
    log: (line) => out.push(line),
    error: () => {},
    cwd: workspace,
    exit: () => {},
    runAgent: mockRunner,
  });
  assert.equal(code, 0);
  const report = JSON.parse(out.join("\n"));
  assert.equal(report.summary.total, 2);
  assert.equal(report.summary.tp, 1);
  assert.equal(report.summary.fp, 1);
});

test("dry run omits the synthetic line when a recording is not synthetic", () => {
  const workspace = tmp();
  const recorded = tmp();
  fs.cpSync(path.join(root, "evals", "recorded", "rescue-slop-admin"), path.join(recorded, "rescue-slop-admin"), { recursive: true });
  const lines = [];
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: workspace, exit: () => {} };
  const marked = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "recording.json") marked.push(full);
    }
  };
  walk(recorded);
  fs.writeFileSync(marked[0], JSON.stringify({ synthetic: false }));
  assert.equal(runCli(["--dry-run", "--workspace", workspace, "--recorded", recorded, "--case", "rescue-slop-admin"], io), 0);
  assert.equal(lines.some((line) => line.startsWith("synthetic recordings")), false);
});

test("hasDirectionBlock accepts bold-colon keys and transcript checks also inspect DESIGN.md", () => {
  const bold = "- **Surface:** admin\n- **Who:** ops\n- **Job:** triage\n- **Dials:** 4/2/8\n- **Palette:** slate\n- **Type:** IBM Plex\n- **Layout:** table\n- **Decision:** compact\n- **Source:** existing\n";
  assert.equal(hasDirectionBlock(bold).ok, true);
  const dir = tmp();
  put(dir, "DESIGN.md", "---\nversion: alpha\nname: Ledger\n---\n\n## Overview\n\n- Surface: admin\n");
  const graded = gradeRun(
    [{ id: "surface-admin", text: "Surface admin", kind: "check", check: { type: "file_matches", path: "transcript", pattern: "^\\s*(?:[-*]\\s*)?\\**Surface\\**\\s*:\\s*admin", flags: "mi" } }],
    { outputs: dir, transcript: "Wrote DESIGN.md and src/App.tsx." },
  );
  assert.equal(graded.assertion_results[0].passed, true);
});
