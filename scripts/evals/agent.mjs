import { spawnSync } from "node:child_process";

export const DEFAULT_AGENT = "claude -p {prompt} --output-format json --permission-mode acceptEdits";

export function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

export function expandTemplate(template, vars) {
  return template.replace(/\{(prompt|promptFile|cwd|skill)\}/g, (_match, key) => shellQuote(vars[key] ?? ""));
}

export function parseAgentOutput(stdout) {
  const text = String(stdout || "");
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { transcript: text, timing: {} };
  const usage = data.usage || {};
  const summed = ["input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"].reduce((sum, key) => sum + (Number(usage[key]) || 0), 0);
  const timing = {};
  if (Number.isFinite(data.total_tokens)) timing.total_tokens = data.total_tokens;
  else if (summed > 0) timing.total_tokens = summed;
  if (Number.isFinite(data.duration_ms)) timing.duration_ms = data.duration_ms;
  if (Number.isFinite(data.total_cost_usd)) timing.cost_usd = data.total_cost_usd;
  const transcript = typeof data.result === "string" ? data.result : typeof data.output === "string" ? data.output : text;
  return { transcript, timing };
}

export function runAgent({ template, prompt, promptFile, cwd, skill, timeoutMs }) {
  const command = expandTemplate(template, { prompt, promptFile, cwd, skill });
  const started = Date.now();
  const result = spawnSync("sh", ["-c", command], { cwd, encoding: "utf8", timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 });
  const wall = Date.now() - started;
  const parsed = parseAgentOutput(result.stdout);
  return {
    command,
    status: result.status,
    error: result.error ? result.error.message : null,
    stderr: result.stderr || "",
    rawStdout: result.stdout || "",
    transcript: parsed.transcript,
    timing: { duration_ms: wall, ...parsed.timing },
  };
}
