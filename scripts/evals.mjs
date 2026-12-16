#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_AGENT, runAgent } from "./evals/agent.mjs";
import { buildBenchmark } from "./evals/bench.mjs";
import { measureDiversity } from "./evals/diversity.mjs";
import { listFiles, readJson, writeJson } from "./evals/fsutil.mjs";
import { gradeRun, loadVerdictSets } from "./evals/grade.mjs";
import { validateEvals, validateTriggers } from "./evals/schema.mjs";
import { runTriggerEvals } from "./evals/trigger.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const skillRoot = path.resolve(here, "..", "skills", "floorcraft");
export const evalsRoot = path.join(skillRoot, "evals");
const ARMS = ["with_skill", "without_skill"];
const SKILL_TARGETS = [".claude/skills/floorcraft", ".agents/skills/floorcraft"];

const HELP = `floorcraft evals --dry-run | --live | --trigger | --validate | --plan [options]
  --dry-run               grade recorded outputs, no agent call
  --live                  start real agent runs (30 cases x 2 arms by default); required for live mode
  --trigger               evaluate triggers.json skill-activation precision and recall (requires --live or --plan)
  --query <substring>     filter triggers.json queries containing this text (with --trigger)
  --recorded <dir>        recorded outputs (default skills/floorcraft/evals/recorded)
  --agent <template>      agent command, placeholders {prompt} {promptFile} {cwd} {skill}
                          default: ${DEFAULT_AGENT}
  --workspace <dir>       where iteration-N is written
  --iteration <n>         iteration number (default 1)
  --runs <n>              runs per arm per case (default 1; the pilot uses 3)
  --case <name,name>      run only these cases
  --evals <file>          evals.json
  --triggers <file>       triggers.json
  --timeout <seconds>     per agent run (default 900)
  --validate              check evals.json and triggers.json, then exit
  --plan                  print the number of agent runs and exit
  --json                  print benchmark.json (or trigger-report.json) to stdout`;

export function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h") {
      flags.h = true;
      continue;
    }
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) flags[key] = true;
    else {
      flags[key] = next;
      i++;
    }
  }
  return flags;
}

function copyInputs(item, target) {
  for (const file of item.files || []) {
    const from = path.join(evalsRoot, file.from);
    const to = path.join(target, file.to);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.cpSync(from, to, { recursive: true });
  }
}

function installSkill(cwd) {
  for (const rel of SKILL_TARGETS) {
    const dest = path.join(cwd, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.cpSync(skillRoot, dest, { recursive: true, filter: (src) => path.basename(src) !== "evals" && path.basename(src) !== "test" });
  }
}

function promptFor(item, arm) {
  return arm === "with_skill" && item.invocation ? `${item.invocation} ${item.prompt}` : item.prompt;
}

function liveRun(item, arm, armDir, flags, agentRunner) {
  const outputs = path.join(armDir, "outputs");
  fs.mkdirSync(outputs, { recursive: true });
  copyInputs(item, outputs);
  if (arm === "with_skill") installSkill(outputs);
  const prompt = promptFor(item, arm);
  const promptFile = path.join(armDir, "prompt.txt");
  fs.writeFileSync(promptFile, `${prompt}\n`);
  const result = agentRunner({
    template: typeof flags.agent === "string" ? flags.agent : DEFAULT_AGENT,
    prompt,
    promptFile,
    cwd: outputs,
    skill: skillRoot,
    timeoutMs: Number(flags.timeout || 900) * 1000,
  });
  fs.writeFileSync(path.join(armDir, "transcript.txt"), result.transcript);
  const errored = Boolean(result.error) || result.status !== 0;
  if (errored) fs.writeFileSync(path.join(armDir, "agent-error.txt"), `${result.error || `exit ${result.status}`}\n${result.stderr}`);
  writeJson(path.join(armDir, "timing.json"), result.timing);
  return { timing: result.timing, errored };
}

function recordedRuns(arm, recordedDir, item) {
  const source = path.join(recordedDir, item.name, arm);
  if (!fs.existsSync(source)) return [];
  if (fs.existsSync(path.join(source, "outputs"))) return [{ index: 1, source }];
  return fs
    .readdirSync(source, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^run-\d+$/.test(entry.name) && fs.existsSync(path.join(source, entry.name, "outputs")))
    .map((entry) => ({ index: Number(entry.name.slice(4)), source: path.join(source, entry.name) }))
    .sort((a, b) => a.index - b.index);
}

function recordedRun(entry, runDir) {
  fs.mkdirSync(runDir, { recursive: true });
  fs.cpSync(entry.source, runDir, { recursive: true });
  return readJson(path.join(entry.source, "timing.json"), {});
}

export function runEvals(options, io, agentRunner = runAgent) {
  const evalsFile = options.evals || path.join(evalsRoot, "evals.json");
  const data = readJson(evalsFile);
  const errors = data ? validateEvals(data) : [`cannot read ${evalsFile}`];
  if (errors.length) {
    for (const error of errors) io.error(`evals.json: ${error}`);
    return { code: 1 };
  }
  const only = typeof options.case === "string" ? new Set(options.case.split(",")) : null;
  const cases = data.evals.filter((item) => !only || only.has(item.name));
  if (only && cases.length === 0) {
    io.error(`no case matches ${options.case}`);
    return { code: 1 };
  }
  const dry = Boolean(options["dry-run"]);
  const iteration = Number(options.iteration || 1);
  const runCount = Math.max(1, Math.floor(Number(options.runs || 1)));
  const workspace = options.workspace ? path.resolve(options.workspace) : dry ? fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-evals-")) : path.resolve("floorcraft-workspace");
  const recordedDir = options.recorded ? path.resolve(options.recorded) : path.join(evalsRoot, "recorded");
  const iterationDir = path.join(workspace, `iteration-${iteration}`);
  const runs = [];
  let agentErrors = 0;
  let recordedCount = 0;
  let syntheticCount = 0;
  const skipped = [];
  for (const item of cases) {
    const caseDir = path.join(iterationDir, `eval-${item.name}`);
    const armRuns = [];
    for (const arm of ARMS) {
      const armDir = path.join(caseDir, arm);
      fs.rmSync(armDir, { recursive: true, force: true });
      const plan = dry ? recordedRuns(arm, recordedDir, item).slice(0, options.runs ? runCount : undefined) : Array.from({ length: runCount }, (_unused, k) => ({ index: k + 1 }));
      if (plan.length === 0) {
        skipped.push(`${item.name}/${arm}`);
        continue;
      }
      for (const entry of plan) {
        const multi = dry ? plan.length > 1 : runCount > 1;
        const runDir = multi ? path.join(armDir, `run-${entry.index}`) : armDir;
        let timing;
        if (dry) {
          timing = recordedRun(entry, runDir);
          recordedCount++;
          if (readJson(path.join(runDir, "recording.json"), {})?.synthetic === true) syntheticCount++;
        } else {
          const live = liveRun(item, arm, runDir, options, agentRunner);
          timing = live.timing;
          if (live.errored) agentErrors++;
        }
        const transcriptFile = path.join(runDir, "transcript.txt");
        const transcript = fs.existsSync(transcriptFile) ? fs.readFileSync(transcriptFile, "utf8") : "";
        const judgeSets = loadVerdictSets(runDir);
        const grading = gradeRun(item.assertions, {
          outputs: path.join(runDir, "outputs"),
          transcript,
          verdicts: judgeSets.length ? judgeSets[0].verdicts : new Map(),
          judgeSets,
        });
        writeJson(path.join(runDir, "grading.json"), grading);
        armRuns.push({ name: item.name, arm, run: entry.index, grading, timing, outputs: path.join(runDir, "outputs") });
      }
    }
    if (ARMS.every((arm) => armRuns.some((run) => run.arm === arm))) runs.push(...armRuns);
  }
  const benchmark = buildBenchmark(runs, { iteration, mode: dry ? "dry-run" : "live" });
  benchmark.skipped = skipped;
  benchmark.diversity = measureDiversity(
    runs.filter((run) => run.arm === "with_skill").map((run) => run.outputs),
    [path.join(skillRoot, "examples"), path.join(skillRoot, "templates")].filter((dir) => fs.existsSync(dir)),
  );
  writeJson(path.join(iterationDir, "benchmark.json"), benchmark);
  return { code: 0, benchmark, iterationDir, agentErrors, synthetic: dry && recordedCount > 0 && syntheticCount === recordedCount };
}

function formatPct(value) {
  return value === null || value === undefined ? "n/a" : `${(value * 100).toFixed(0)}%`;
}

export function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const flags = parseArgs(argv);
  if (flags.help || flags.h) {
    io.log(HELP);
    return 0;
  }
  const evalsFile = typeof flags.evals === "string" ? flags.evals : path.join(evalsRoot, "evals.json");
  const triggersFile = typeof flags.triggers === "string" ? flags.triggers : path.join(evalsRoot, "triggers.json");
  if (flags.validate) {
    const problems = [
      ...validateEvals(readJson(evalsFile) || {}).map((error) => `evals.json: ${error}`),
      ...validateTriggers(readJson(triggersFile) || {}).map((error) => `triggers.json: ${error}`),
    ];
    for (const problem of problems) io.error(problem);
    if (!problems.length) io.log("evals.json and triggers.json are valid.");
    return problems.length ? 1 : 0;
  }
  if (flags.trigger) {
    if (!flags.plan && !flags.live) {
      io.error("trigger evaluation starts real agent runs and requires --live (or pass --plan to preview).\n" + HELP);
      return 1;
    }
    const trig = runTriggerEvals({ ...flags, triggers: triggersFile }, io, skillRoot, io.runAgent || runAgent);
    if (trig.code || flags.plan) return trig.code;
    if (flags.json) io.log(JSON.stringify(trig.report, null, 2));
    else {
      const s = trig.report.summary;
      io.log(`triggers ${s.total}  tp ${s.tp} fp ${s.fp} tn ${s.tn} fn ${s.fn}`);
      io.log(`precision ${formatPct(s.precision)}  recall ${formatPct(s.recall)}  f1 ${formatPct(s.f1)}  accuracy ${formatPct(s.accuracy)}`);
      for (const fp of trig.report.falsePositives) io.log(`fp #${fp.index}: ${fp.query} (${fp.signal})`);
      for (const fn of trig.report.falseNegatives) io.log(`fn #${fn.index}: ${fn.query}`);
      io.log(`report ${trig.reportPath}`);
    }
    if (trig.agentErrors) {
      io.error(`${trig.agentErrors} trigger run(s) errored; see agent-error.txt in each run directory`);
      return 1;
    }
    return 0;
  }
  if (flags.plan) {
    const data = readJson(evalsFile);
    if (!data) {
      io.error(`cannot read ${evalsFile}`);
      return 1;
    }
    const only = typeof flags.case === "string" ? new Set(flags.case.split(",")) : null;
    const selected = data.evals.filter((item) => !only || only.has(item.name));
    const runs = Math.max(1, Math.floor(Number(flags.runs || 1)));
    const times = runs > 1 ? ` x ${runs} runs` : "";
    io.log(`${selected.length} cases x ${ARMS.length} arms${times} = ${selected.length * ARMS.length * runs} agent runs per iteration.`);
    return 0;
  }
  if (!flags["dry-run"] && !flags.live) {
    io.error(HELP);
    return 1;
  }
  const result = runEvals({ ...flags, evals: evalsFile }, io, io.runAgent || runAgent);
  if (result.code) return result.code;
  const { benchmark, iterationDir } = result;
  if (flags.json) io.log(JSON.stringify(benchmark, null, 2));
  else {
    const summary = benchmark.run_summary;
    const stats = benchmark.statistics;
    io.log(`cases ${benchmark.cases.length}  with skill ${formatPct(summary.with_skill.pass_rate?.mean)}  without ${formatPct(summary.without_skill.pass_rate?.mean)}  lift ${benchmark.skill_lift === null ? "n/a" : `${(benchmark.skill_lift * 100).toFixed(0)} points`}`);
    const paired = stats.paired;
    const ci = paired.ci95 ? `${(paired.ci95[0] * 100).toFixed(1)} to ${(paired.ci95[1] * 100).toFixed(1)}` : "n/a";
    io.log(`paired lift ${paired.mean_lift === null ? "n/a" : `${(paired.mean_lift * 100).toFixed(1)} points`}  95% interval ${ci}  wins ${paired.wins} ties ${paired.ties} losses ${paired.losses}  sign test p ${paired.sign_test_p ?? "n/a"}`);
    for (const key of ["with_skill", "without_skill"]) {
      const arm = stats.proportions[key];
      const range = arm.wilson95 ? `${(arm.wilson95[0] * 100).toFixed(1)} to ${(arm.wilson95[1] * 100).toFixed(1)}` : "n/a";
      io.log(`${key}: ${arm.passed}/${arm.graded} assertions, ${arm.runs} run(s), Wilson 95% ${range}`);
    }
    const tiers = stats.findings.by_arm;
    for (const key of ["with_skill", "without_skill"]) io.log(`findings ${key}: floor ${tiers[key].floor} reflex ${tiers[key].reflex} finish ${tiers[key].finish}`);
    const diversity = benchmark.diversity;
    io.log(`diversity (with skill, report only): ${diversity.distinct_body_families} body families, accent hue spread ${diversity.accent_hue_spread_deg ?? "n/a"} deg, accent near an example ${diversity.share_accent_near_example ?? "n/a"}, face named in an example ${diversity.share_face_named_in_example ?? "n/a"}`);
    for (const loss of stats.negative_lift) io.log(`loss ${loss.case}: ${(loss.lift * 100).toFixed(0)} points`);
    const counts = {};
    for (const flag of benchmark.flags) counts[flag.flag] = (counts[flag.flag] || 0) + 1;
    io.log(`flags ${Object.entries(counts).map(([name, count]) => `${name} ${count}`).join("  ") || "none"}`);
    for (const flag of benchmark.flags.filter((item) => item.flag !== "passes_both")) io.log(`flag ${flag.flag} ${flag.case}/${flag.assertion}: ${flag.note}`);
    if (benchmark.skipped.length) io.log(`skipped ${benchmark.skipped.length} run(s) with no recording`);
    if (result.synthetic) io.log("synthetic recordings: this is a harness check, not a benchmark");
    io.log(`benchmark ${path.join(iterationDir, "benchmark.json")}`);
  }
  if (result.agentErrors) {
    io.error(`${result.agentErrors} agent run(s) errored; see agent-error.txt in each run directory`);
    return 1;
  }
  return 0;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) process.exitCode = runCli();
