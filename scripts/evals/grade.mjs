import fs from "node:fs";
import path from "node:path";
import { lintPaths } from "../../skills/floorcraft/scripts/detect.mjs";
import { DIRECTION_KEYS } from "./schema.mjs";
import { listFiles, matchFiles, readJson } from "./fsutil.mjs";

const TEXT_EXT = /\.(md|txt|tsx|jsx|ts|js|mjs|css|scss|html|vue|svelte|json|sql)$/;

function readSources(outputs, transcript) {
  const files = listFiles(outputs);
  const sources = files.filter((file) => TEXT_EXT.test(file)).map((file) => ({ name: file, text: fs.readFileSync(path.join(outputs, file), "utf8") }));
  if (transcript) sources.push({ name: "transcript", text: transcript });
  return { files, sources };
}

export function hasDirectionBlock(text, extra = []) {
  const missing = [...DIRECTION_KEYS, ...extra].filter((key) => !new RegExp(`^\\s*(?:[-*]\\s*)?\\**${key}(?::\\**|\\**\\s*:)`, "m").test(text));
  return { ok: missing.length === 0, missing };
}

function runCheck(check, ctx) {
  const { outputs, files, sources, findings } = ctx;
  switch (check.type) {
    case "findings_max": {
      const byTier = check.tier === "any" ? findings : findings.filter((finding) => finding.tier === check.tier);
      const hits = check.rule ? byTier.filter((finding) => finding.id === check.rule) : byTier;
      const ids = [...new Set(hits.map((finding) => finding.id))].sort().join(", ");
      const label = check.rule ? `${check.rule} (${check.tier})` : check.tier;
      return { passed: hits.length <= check.max, evidence: `${hits.length} ${label} finding(s)${ids ? `: ${ids}` : ""}` };
    }
    case "file_exists": {
      const found = matchFiles(files, check.path).filter((file) => fs.statSync(path.join(outputs, file)).size > 0);
      return { passed: found.length > 0, evidence: found.length ? `found ${found.slice(0, 5).join(", ")}` : `no non-empty file matches ${check.path}` };
    }
    case "file_absent": {
      const found = matchFiles(files, check.path);
      return { passed: found.length === 0, evidence: found.length ? `unexpected ${found.slice(0, 5).join(", ")}` : `nothing matches ${check.path}` };
    }
    case "file_matches":
    case "file_not_matches": {
      const names = new Set(check.path === "transcript" ? ["transcript", ...matchFiles(files, "**/DESIGN.md")] : matchFiles(files, check.path));
      const re = new RegExp(check.pattern, check.flags || "");
      const hits = sources.filter((source) => names.has(source.name) && re.test(source.text)).map((source) => source.name);
      const want = check.type === "file_matches";
      return {
        passed: want ? hits.length > 0 : hits.length === 0,
        evidence: names.size === 0 && want ? `no file matches ${check.path}` : hits.length ? `/${check.pattern}/ in ${hits.slice(0, 5).join(", ")}` : `/${check.pattern}/ not found in ${names.size} file(s)`,
      };
    }
    case "direction_block": {
      let best = { ok: false, missing: [...DIRECTION_KEYS, ...(check.require || [])], name: "" };
      for (const source of sources.filter((item) => item.name === "transcript" || /\.md$/.test(item.name))) {
        const result = hasDirectionBlock(source.text, check.require || []);
        if (result.ok) return { passed: true, evidence: `direction block in ${source.name}` };
        if (result.missing.length < best.missing.length) best = { ...result, name: source.name };
      }
      return { passed: false, evidence: best.name ? `${best.name} is missing ${best.missing.join(", ")}` : "no transcript or markdown to read" };
    }
    case "design_md_written": {
      const found = matchFiles(files, "**/DESIGN.md").filter((file) => fs.statSync(path.join(outputs, file)).size > 40);
      return { passed: found.length > 0, evidence: found.length ? `found ${found[0]}` : "no DESIGN.md with content" };
    }
    case "design_md_preserved": {
      const file = matchFiles(files, "**/DESIGN.md")[0];
      if (!file) return { passed: false, evidence: "DESIGN.md is gone" };
      const text = fs.readFileSync(path.join(outputs, file), "utf8");
      const missing = check.contains.filter((needle) => !text.includes(needle));
      return { passed: missing.length === 0, evidence: missing.length ? `lost ${missing.join(", ")}` : "original entries intact" };
    }
    default:
      return { passed: false, evidence: `unknown check ${check.type}` };
  }
}

export function loadVerdicts(file) {
  const data = readJson(file);
  if (!data || data.version !== 1 || !Array.isArray(data.verdicts)) return new Map();
  return new Map(data.verdicts.map((verdict) => [verdict.ruleId, verdict]));
}

export function loadVerdictSets(dir) {
  const sets = [];
  if (!fs.existsSync(dir)) return sets;
  for (const name of fs.readdirSync(dir).sort()) {
    const match = /^verdicts(?:\.([\w.-]+))?\.json$/.exec(name);
    if (!match) continue;
    const data = readJson(path.join(dir, name));
    if (!data || data.version !== 1 || !Array.isArray(data.verdicts)) continue;
    sets.push({ judge: data.judge || match[1] || "default", primary: !match[1], verdicts: new Map(data.verdicts.map((verdict) => [verdict.ruleId, verdict])) });
  }
  return sets.sort((a, b) => Number(b.primary) - Number(a.primary));
}

export function gradeRun(assertions, { outputs, transcript = "", verdicts = new Map(), judgeSets = [] }) {
  const { files, sources } = readSources(outputs, transcript);
  const lint = lintPaths(files.map((file) => path.join(outputs, file)), { root: outputs });
  const findings = lint.findings;
  const ctx = { outputs, files, sources, findings };
  const results = assertions.map((assertion) => {
    const base = { id: assertion.id, text: assertion.text, kind: assertion.kind, guard: Boolean(assertion.guard), informational: Boolean(assertion.informational) };
    if (assertion.kind === "judge") {
      const verdict = verdicts.get(assertion.ruleId);
      if (!verdict || verdict.verdict === "unsure") {
        return { ...base, status: "pending", passed: null, evidence: verdict ? `unsure: ${verdict.evidence || ""}` : "awaiting verdict" };
      }
      return { ...base, status: verdict.verdict === "pass" ? "passed" : "failed", passed: verdict.verdict === "pass", evidence: verdict.evidence || "" };
    }
    const outcome = runCheck(assertion.check, ctx);
    return { ...base, status: outcome.passed ? "passed" : "failed", passed: outcome.passed, evidence: outcome.evidence };
  });
  const judged = assertions
    .filter((assertion) => assertion.kind === "judge" && judgeSets.length > 0)
    .map((assertion) => ({
      id: assertion.id,
      ruleId: assertion.ruleId,
      by_judge: Object.fromEntries(judgeSets.map((set) => [set.judge, set.verdicts.has(assertion.ruleId) ? set.verdicts.get(assertion.ruleId).verdict : "unsure"])),
    }));
  return {
    assertion_results: results,
    ...(judged.length ? { judged } : {}),
    summary: summarizeResults(results),
    detector: detectorSummary(lint, findings),
  };
}

function detectorSummary(lint, findings) {
  const byRule = {};
  for (const finding of findings) byRule[finding.id] = (byRule[finding.id] || 0) + 1;
  return {
    filesScanned: lint.filesScanned,
    floor: findings.filter((finding) => finding.tier === "floor").length,
    reflex: findings.filter((finding) => finding.tier === "reflex").length,
    finish: findings.filter((finding) => finding.tier === "finish").length,
    by_rule: Object.fromEntries(Object.entries(byRule).sort(([a], [b]) => a.localeCompare(b))),
  };
}

export function summarizeResults(results) {
  const scored = results.filter((result) => !result.informational);
  const info = results.filter((result) => result.informational);
  const count = (list, status) => list.filter((result) => result.status === status).length;
  const passed = count(scored, "passed");
  const failed = count(scored, "failed");
  const pending = count(scored, "pending");
  const graded = passed + failed;
  return {
    passed,
    failed,
    pending,
    total: scored.length,
    pass_rate: graded === 0 ? null : passed / graded,
    informational: { passed: count(info, "passed"), failed: count(info, "failed"), pending: count(info, "pending") },
  };
}
