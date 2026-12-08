const mean = (values) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null);
const stddev = (values) => {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1));
};
const round = (value) => (value === null ? null : Math.round(value * 1000) / 1000);
const stat = (values) => {
  const clean = values.filter((value) => typeof value === "number" && Number.isFinite(value));
  return clean.length ? { mean: round(mean(clean)), stddev: round(stddev(clean)), n: clean.length } : null;
};
const finite = (value) => typeof value === "number" && Number.isFinite(value);
const RESAMPLES = 10000;

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function bootstrapMean(values, { resamples = RESAMPLES, seed = 20260101 } = {}) {
  if (values.length < 2) return null;
  const next = rng(seed);
  const means = new Float64Array(resamples);
  for (let r = 0; r < resamples; r++) {
    let sum = 0;
    for (let k = 0; k < values.length; k++) sum += values[Math.floor(next() * values.length)];
    means[r] = sum / values.length;
  }
  means.sort();
  return [round(means[Math.floor(0.025 * resamples)]), round(means[Math.min(resamples - 1, Math.floor(0.975 * resamples))])];
}

export function signTest(lifts, epsilon = 1e-9) {
  const wins = lifts.filter((value) => value > epsilon).length;
  const losses = lifts.filter((value) => value < -epsilon).length;
  const ties = lifts.length - wins - losses;
  const n = wins + losses;
  if (n === 0) return { wins, ties, losses, p: null };
  const k = Math.min(wins, losses);
  let term = 1;
  let tail = 0;
  for (let i = 0; i <= k; i++) {
    if (i > 0) term = (term * (n - i + 1)) / i;
    tail += term;
  }
  return { wins, ties, losses, p: Number(Math.min(1, (2 * tail) / 2 ** n).toPrecision(3)) };
}

export function wilson(passed, total, z = 1.96) {
  if (!total) return null;
  const p = passed / total;
  const denom = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / denom;
  return [round(Math.max(0, center - margin)), round(Math.min(1, center + margin))];
}

const delta = (a, b) => (a && b ? round(a.mean - b.mean) : null);

export function classifyAssertion(withResult, withoutResult) {
  if (!withResult || !withoutResult) return "incomplete";
  if (withResult.status === "pending" || withoutResult.status === "pending") return "pending";
  const w = withResult.passed;
  const o = withoutResult.passed;
  if (w && o) return withResult.guard ? "guard_ok" : "passes_both";
  if (!w && !o) return withResult.guard ? "guard_broken" : "fails_both";
  if (w && !o) return "skill_wins";
  return "skill_regresses";
}

function collapse(results) {
  const first = results[0];
  const graded = results.filter((result) => result.status !== "pending");
  if (graded.length === 0) return { ...first, status: "pending", passed: null };
  const passes = graded.filter((result) => result.passed).length;
  const passed = passes > graded.length / 2;
  return { ...first, status: passed ? "passed" : "failed", passed, share: round(passes / graded.length) };
}

function meanTiming(runs) {
  const out = {};
  for (const key of ["duration_ms", "total_tokens", "cost_usd"]) {
    const values = runs.map((run) => run.timing && run.timing[key]).filter(finite);
    if (values.length) out[key] = mean(values);
  }
  return Object.keys(out).length ? out : undefined;
}

function armSummary(runs) {
  const rates = runs.map((run) => run.grading.summary.pass_rate).filter(finite);
  const detector = (key) => mean(runs.map((run) => (run.grading.detector && finite(run.grading.detector[key]) ? run.grading.detector[key] : 0)));
  return {
    pass_rate: rates.length ? mean(rates) : null,
    runs: runs.length,
    pending: runs.reduce((sum, run) => sum + run.grading.summary.pending, 0),
    timing: meanTiming(runs),
    findings: { floor: round(detector("floor")), reflex: round(detector("reflex")), finish: round(detector("finish")) },
  };
}

function judgedSummary(runs) {
  const tally = { passed: 0, failed: 0, pending: 0 };
  const informational = { passed: 0, failed: 0, pending: 0 };
  const judges = {};
  const pairs = { agree: 0, total: 0 };
  for (const run of runs) {
    for (const result of run.grading.assertion_results) {
      if (result.kind !== "judge") continue;
      const target = result.informational ? informational : tally;
      target[result.status] += 1;
    }
    for (const entry of run.grading.judged || []) {
      const calls = Object.entries(entry.by_judge);
      for (const [judge, verdict] of calls) {
        judges[judge] = judges[judge] || { pass: 0, fail: 0, unsure: 0 };
        judges[judge][verdict] = (judges[judge][verdict] || 0) + 1;
      }
      const decided = calls.map(([, verdict]) => verdict).filter((verdict) => verdict === "pass" || verdict === "fail");
      for (let a = 0; a < decided.length; a++) {
        for (let b = a + 1; b < decided.length; b++) {
          pairs.total += 1;
          if (decided[a] === decided[b]) pairs.agree += 1;
        }
      }
    }
  }
  return { scored: tally, informational, by_judge: judges, agreement: pairs.total ? { pairs: pairs.total, agree: pairs.agree, rate: round(pairs.agree / pairs.total) } : null };
}

function buildStatistics(cases, groups) {
  const lifts = cases.map((item) => item.lift_exact).filter(finite);
  const sign = signTest(lifts);
  const arms = {};
  for (const arm of ["with_skill", "without_skill"]) {
    const all = [...groups.values()].flatMap((entry) => entry[arm] || []);
    let passed = 0;
    let graded = 0;
    for (const run of all) {
      passed += run.grading.summary.passed;
      graded += run.grading.summary.passed + run.grading.summary.failed;
    }
    arms[arm] = { runs: all.length, passed, graded, rate: graded ? round(passed / graded) : null, wilson95: wilson(passed, graded), judged: judgedSummary(all) };
  }
  const byRule = {};
  for (const [name, entry] of groups) {
    for (const arm of ["with_skill", "without_skill"]) {
      for (const run of entry[arm] || []) {
        for (const [rule, count] of Object.entries((run.grading.detector && run.grading.detector.by_rule) || {})) {
          byRule[rule] = byRule[rule] || { with_skill: 0, without_skill: 0 };
          byRule[rule][arm] += count;
        }
      }
    }
  }
  const tiers = {};
  for (const arm of ["with_skill", "without_skill"]) {
    tiers[arm] = { floor: 0, reflex: 0, finish: 0 };
    for (const item of cases) for (const tier of Object.keys(tiers[arm])) tiers[arm][tier] += item[arm].findings[tier];
    for (const tier of Object.keys(tiers[arm])) tiers[arm][tier] = round(tiers[arm][tier]);
  }
  const minRuns = cases.length ? Math.min(...cases.map((item) => Math.min(item.with_skill.runs, item.without_skill.runs))) : 0;
  return {
    runs_per_arm_per_case: { min: minRuns, max: cases.length ? Math.max(...cases.map((item) => Math.max(item.with_skill.runs, item.without_skill.runs))) : 0 },
    paired: {
      cases: lifts.length,
      mean_lift: lifts.length ? round(mean(lifts)) : null,
      ci95: bootstrapMean(lifts),
      ci_method: `cluster bootstrap over cases, ${RESAMPLES} resamples, percentile`,
      wins: sign.wins,
      ties: sign.ties,
      losses: sign.losses,
      sign_test_p: sign.p,
    },
    negative_lift: cases.filter((item) => item.lift_exact !== null && item.lift_exact < -1e-9).map((item) => ({ case: item.name, lift: item.lift })),
    proportions: arms,
    findings: { by_arm: tiers, by_rule: Object.fromEntries(Object.entries(byRule).sort(([a], [b]) => a.localeCompare(b))) },
  };
}

export function buildBenchmark(runs, { iteration = 1, mode = "live" } = {}) {
  const groups = new Map();
  for (const run of runs) {
    if (!groups.has(run.name)) groups.set(run.name, { with_skill: [], without_skill: [] });
    groups.get(run.name)[run.arm].push(run);
  }
  const cases = [];
  const flags = [];
  const incomplete = [];
  const complete = new Map();
  for (const [name, arms] of groups) {
    const w = arms.with_skill;
    const o = arms.without_skill;
    if (!w.length || !o.length) {
      incomplete.push(name);
      continue;
    }
    complete.set(name, arms);
    const withSummary = armSummary(w);
    const withoutSummary = armSummary(o);
    const ids = w[0].grading.assertion_results.map((result) => result.id);
    const assertions = ids.map((id) => {
      const withResult = collapse(w.map((run) => run.grading.assertion_results.find((candidate) => candidate.id === id)).filter(Boolean));
      const others = o.map((run) => run.grading.assertion_results.find((candidate) => candidate.id === id)).filter(Boolean);
      const otherResult = others.length ? collapse(others) : null;
      const verdict = withResult.informational ? "informational" : classifyAssertion(withResult, otherResult);
      if (verdict === "passes_both") flags.push({ case: name, assertion: id, flag: "passes_both", note: "passes in both arms, proves nothing about the skill" });
      if (verdict === "fails_both") flags.push({ case: name, assertion: id, flag: "fails_both", note: "fails in both arms, fix the assertion or the case" });
      if (verdict === "skill_regresses") flags.push({ case: name, assertion: id, flag: "skill_regresses", note: "passes without the skill and fails with it" });
      if (verdict === "guard_broken") flags.push({ case: name, assertion: id, flag: "guard_broken", note: "guard fails in both arms" });
      return { id, with_skill: withResult.status, without_skill: otherResult ? otherResult.status : "missing", verdict, informational: Boolean(withResult.informational) };
    });
    const exact = withSummary.pass_rate !== null && withoutSummary.pass_rate !== null ? withSummary.pass_rate - withoutSummary.pass_rate : null;
    cases.push({
      name,
      with_skill: { ...withSummary, pass_rate: withSummary.pass_rate },
      without_skill: { ...withoutSummary, pass_rate: withoutSummary.pass_rate },
      lift: exact === null ? null : round(exact),
      lift_exact: exact,
      assertions,
    });
  }
  const arm = (key) => ({
    pass_rate: stat(cases.map((item) => item[key].pass_rate)),
    time_seconds: stat(cases.map((item) => (item[key].timing && finite(item[key].timing.duration_ms) ? item[key].timing.duration_ms / 1000 : null))),
    tokens: stat(cases.map((item) => (item[key].timing && finite(item[key].timing.total_tokens) ? item[key].timing.total_tokens : null))),
    pending_assertions: cases.reduce((sum, item) => sum + item[key].pending, 0),
  });
  const withSkill = arm("with_skill");
  const withoutSkill = arm("without_skill");
  const statistics = buildStatistics(cases, complete);
  for (const item of cases) delete item.lift_exact;
  return {
    version: 2,
    iteration,
    mode,
    generatedAt: new Date().toISOString(),
    run_summary: {
      with_skill: withSkill,
      without_skill: withoutSkill,
      delta: {
        pass_rate: delta(withSkill.pass_rate, withoutSkill.pass_rate),
        time_seconds: delta(withSkill.time_seconds, withoutSkill.time_seconds),
        tokens: delta(withSkill.tokens, withoutSkill.tokens),
      },
    },
    skill_lift: delta(withSkill.pass_rate, withoutSkill.pass_rate),
    statistics,
    cases,
    flags,
    incomplete,
  };
}
