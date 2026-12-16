import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runAgent } from "./agent.mjs";
import { readJson, writeJson } from "./fsutil.mjs";
import { validateTriggers } from "./schema.mjs";

export const DEFAULT_TRIGGER_AGENT = "claude -p {prompt} --output-format stream-json --verbose --setting-sources project --strict-mcp-config --no-session-persistence --max-turns 3 --permission-mode plan";
const SKILL_TARGETS = [".claude/skills/floorcraft", ".agents/skills/floorcraft"];

export function isMaxTurnsStop(rawOutput) {
  for (const line of String(rawOutput || "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const ev = JSON.parse(trimmed);
      if (ev?.type === "result" && ev?.subtype === "error_max_turns") return true;
    } catch {}
  }
  return false;
}

function escapeRe(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesSkillName(value, skillName) {
  if (typeof value !== "string") return false;
  const escaped = escapeRe(skillName);
  return new RegExp(`(?:^|[:/])${escaped}(?:$|:)`, "i").test(value.trim());
}

function matchesSkillFile(value, skillName) {
  if (typeof value !== "string") return false;
  const escaped = escapeRe(skillName);
  return new RegExp(`(?:^|[\\\\/])${escaped}[\\\\/]SKILL\\.md$`, "i").test(value.trim());
}

function inspectEvent(event, skillName) {
  if (!event || typeof event !== "object") return { triggered: false, signal: null };
  const inspectBlock = (block) => {
    if (!block || typeof block !== "object") return null;
    if (block.type === "tool_use" || block.type === "function_call") {
      const name = String(block.name || "");
      const input = block.input || block.arguments || {};
      if (/^Skill$/i.test(name)) {
        const target = input.skill || input.name || "";
        if (matchesSkillName(target, skillName)) return `Skill(${target})`;
      }
      if (/^(?:Read|read_file|view_file)$/i.test(name)) {
        const file = input.file_path || input.path || "";
        if (matchesSkillFile(file, skillName)) return `Read(${file})`;
      }
    }
    return null;
  };
  const direct = inspectBlock(event);
  if (direct) return { triggered: true, signal: direct };
  const content = event.message?.content || event.content;
  if (Array.isArray(content)) {
    for (const block of content) {
      const hit = inspectBlock(block);
      if (hit) return { triggered: true, signal: hit };
    }
  }
  if (event.type === "tool_use" && event.tool_name) {
    const hit = inspectBlock({ type: "tool_use", name: event.tool_name, input: event.tool_input });
    if (hit) return { triggered: true, signal: hit };
  }
  return { triggered: false, signal: null };
}

export function detectSkillLoad(rawOutput, skillName = "floorcraft") {
  const text = String(rawOutput || "");
  if (!text.trim()) return { triggered: false, signal: null };
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  let parsedJsonEvents = 0;
  for (const line of lines) {
    let parsed = null;
    try {
      parsed = JSON.parse(line);
    } catch {
      continue;
    }
    parsedJsonEvents++;
    const hit = inspectEvent(parsed, skillName);
    if (hit.triggered) return hit;
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        const nested = inspectEvent(item, skillName);
        if (nested.triggered) return nested;
      }
    }
  }
  if (parsedJsonEvents === 0) {
    const escaped = escapeRe(skillName);
    const skillTag = new RegExp(`<command-name>\\s*/?${escaped}\\s*</command-name>|Loading skill:\\s*${escaped}\\b|skills[\\\\/]${escaped}[\\\\/]SKILL\\.md`, "i");
    const match = skillTag.exec(text);
    if (match) return { triggered: true, signal: match[0] };
  }
  return { triggered: false, signal: null };
}

function installSkill(cwd, skillRoot) {
  for (const rel of SKILL_TARGETS) {
    const dest = path.join(cwd, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.cpSync(skillRoot, dest, { recursive: true, filter: (src) => path.basename(src) !== "evals" && path.basename(src) !== "test" && path.basename(src) !== "fixtures" });
  }
}

export function summarizeTriggers(results) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  const falsePositives = [];
  const falseNegatives = [];
  for (const item of results) {
    if (item.should_trigger && item.triggered) tp++;
    else if (!item.should_trigger && item.triggered) {
      fp++;
      falsePositives.push(item);
    } else if (!item.should_trigger && !item.triggered) tn++;
    else {
      fn++;
      falseNegatives.push(item);
    }
  }
  const total = tp + fp + tn + fn;
  const precision = tp + fp > 0 ? tp / (tp + fp) : null;
  const recall = tp + fn > 0 ? tp / (tp + fn) : null;
  const f1 = precision !== null && recall !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null;
  const accuracy = total > 0 ? (tp + tn) / total : null;
  return { total, tp, fp, tn, fn, precision, recall, f1, accuracy, falsePositives, falseNegatives };
}

export function runTriggerEvals(options, io, skillRoot, agentRunner = runAgent) {
  const triggersFile = options.triggers;
  const data = readJson(triggersFile);
  const errors = data ? validateTriggers(data) : [`cannot read ${triggersFile}`];
  if (errors.length) {
    for (const error of errors) io.error(`triggers.json: ${error}`);
    return { code: 1 };
  }
  const filter = typeof options.query === "string" ? options.query.toLowerCase() : null;
  const selected = data.queries.filter((item) => !filter || item.query.toLowerCase().includes(filter));
  if (filter && selected.length === 0) {
    io.error(`no trigger query matches "${options.query}"`);
    return { code: 1 };
  }
  const runsPerQuery = Math.max(1, Math.floor(Number(options.runs || 1)));
  if (options.plan) {
    const pos = selected.filter((q) => q.should_trigger).length;
    const neg = selected.length - pos;
    const times = runsPerQuery > 1 ? ` x ${runsPerQuery} runs` : "";
    io.log(`${selected.length} trigger queries (${pos} positive, ${neg} negative)${times} = ${selected.length * runsPerQuery} agent runs.`);
    return { code: 0, planned: selected.length * runsPerQuery };
  }
  const workspace = options.workspace ? path.resolve(options.workspace) : fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-triggers-"));
  const template = typeof options.agent === "string" ? options.agent : DEFAULT_TRIGGER_AGENT;
  const timeoutMs = Number(options.timeout || 120) * 1000;
  const results = [];
  let agentErrors = 0;

  for (let i = 0; i < selected.length; i++) {
    const item = selected[i];
    for (let r = 1; r <= runsPerQuery; r++) {
      const runDir = path.join(workspace, `q-${String(i + 1).padStart(2, "0")}-run-${r}`);
      const sandbox = path.join(runDir, "sandbox");
      fs.mkdirSync(sandbox, { recursive: true });
      installSkill(sandbox, skillRoot);
      const promptFile = path.join(runDir, "prompt.txt");
      fs.writeFileSync(promptFile, `${item.query}\n`);
      const res = agentRunner({
        template,
        prompt: item.query,
        promptFile,
        cwd: sandbox,
        skill: skillRoot,
        timeoutMs,
      });
      const raw = res.rawStdout ?? res.transcript ?? "";
      fs.writeFileSync(path.join(runDir, "transcript.txt"), raw);
      const maxTurns = isMaxTurnsStop(raw);
      const errored = Boolean(res.error) || (res.status !== 0 && res.status !== null && !maxTurns);
      if (errored) {
        agentErrors++;
        fs.writeFileSync(path.join(runDir, "agent-error.txt"), `${res.error || `exit ${res.status}`}\n${res.stderr || ""}`);
      }
      const detected = detectSkillLoad(raw, data.skill_name || "floorcraft");
      results.push({
        index: i + 1,
        run: r,
        query: item.query,
        should_trigger: item.should_trigger,
        triggered: detected.triggered,
        signal: detected.signal,
        errored,
        duration_ms: res.timing?.duration_ms ?? null,
      });
    }
  }

  const summary = summarizeTriggers(results);
  const report = {
    version: 1,
    generatedAt: new Date().toISOString(),
    skill_name: data.skill_name,
    runsPerQuery,
    summary: {
      total: summary.total,
      tp: summary.tp,
      fp: summary.fp,
      tn: summary.tn,
      fn: summary.fn,
      precision: summary.precision,
      recall: summary.recall,
      f1: summary.f1,
      accuracy: summary.accuracy,
    },
    falsePositives: summary.falsePositives.map(({ index, run, query, signal }) => ({ index, run, query, signal })),
    falseNegatives: summary.falseNegatives.map(({ index, run, query }) => ({ index, run, query })),
    results,
  };
  const reportPath = path.join(workspace, "trigger-report.json");
  writeJson(reportPath, report);
  return { code: 0, report, reportPath, agentErrors };
}
