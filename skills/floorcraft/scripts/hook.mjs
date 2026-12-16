#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const UI_EXT = new Set([".html", ".css", ".scss", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const PATCH_FILE = /^\*\*\* (?:Add|Update) File: (.+?)\s*$/gm;
const MAX_REPORT = 40;
const TOKEN_CANDIDATES = [
  "globals.css",
  "tokens.css",
  "theme.css",
  "variables.css",
  "src/globals.css",
  "src/index.css",
  "src/app/globals.css",
  "app/globals.css",
  "styles/globals.css",
  "styles/tokens.css",
  "src/styles/globals.css",
  "src/styles/tokens.css",
];

function projectTokenFiles(cwd) {
  const found = new Set();
  try {
    const componentsPath = path.join(cwd, "components.json");
    if (fs.existsSync(componentsPath)) {
      const css = JSON.parse(fs.readFileSync(componentsPath, "utf8"))?.tailwind?.css;
      if (typeof css === "string" && css.trim()) {
        const resolved = path.resolve(cwd, css);
        if (fs.existsSync(resolved)) found.add(resolved);
      }
    }
  } catch {}
  for (const rel of TOKEN_CANDIDATES) {
    const full = path.join(cwd, rel);
    if (fs.existsSync(full)) found.add(full);
  }
  return [...found];
}

export function isUiPath(file) {
  if (typeof file !== "string" || !file) return false;
  if (file.split(/[\\/]/).includes("node_modules")) return false;
  return UI_EXT.has(path.extname(file).toLowerCase());
}

export function parseHookInput(raw) {
  let payload;
  try {
    payload = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  const event = payload.hook_event_name;
  if (event && event !== "PostToolUse") return null;
  const input = payload.tool_input;
  const files = [];
  if (input && typeof input === "object") {
    for (const key of ["file_path", "path"]) {
      if (typeof input[key] === "string") files.push(input[key]);
    }
    const patch = typeof input.command === "string" ? input.command : typeof input.patch === "string" ? input.patch : "";
    if (patch.includes("*** ")) {
      for (const match of patch.matchAll(PATCH_FILE)) files.push(match[1]);
    }
  }
  const cwd = typeof payload.cwd === "string" && payload.cwd ? payload.cwd : process.cwd();
  const resolved = [...new Set(files.map((file) => path.resolve(cwd, file)))];
  return { cwd, tool: payload.tool_name, files: resolved };
}

function format(findings) {
  return findings
    .slice(0, MAX_REPORT)
    .map((finding) => `${finding.file}:${finding.line} ${finding.id} ${finding.message}`)
    .join("\n");
}

export async function evaluate(raw) {
  const parsed = parseHookInput(raw);
  if (!parsed) return null;
  const files = parsed.files.filter((file) => isUiPath(file) && fs.existsSync(file));
  if (!files.length) return null;
  const [{ isStrictExcludedPath, lintPaths }, { collectDefinitions }] = await Promise.all([
    import("./detect.mjs"),
    import("./ast/tokens.mjs"),
  ]);
  const scanned = files.filter((file) => !isStrictExcludedPath(path.relative(parsed.cwd, file)));
  if (!scanned.length) return null;
  const projectTokens = new Map();
  for (const tokenFile of projectTokenFiles(parsed.cwd)) {
    try {
      for (const [name, value] of collectDefinitions(fs.readFileSync(tokenFile, "utf8"))) projectTokens.set(name, value);
    } catch {}
  }
  const result = lintPaths(scanned, { root: parsed.cwd, direct: true, tokens: projectTokens.size ? projectTokens : undefined });
  const floor = result.findings.filter((finding) => finding.tier === "floor");
  const reflex = result.findings.filter((finding) => finding.tier === "reflex");
  if (!floor.length && !reflex.length) return null;
  const out = {};
  if (floor.length) {
    out.decision = "block";
    out.reason = `Floorcraft floor findings in the file you just edited. Fix them in this turn, or add a floorcraft-ignore comment with a reason. SKILL.md, "The detector covers the rest", lists what the detector checks.\n${format(floor)}`;
  }
  if (reflex.length) {
    out.hookSpecificOutput = {
      hookEventName: "PostToolUse",
      additionalContext: `Floorcraft reflex findings (advisory). Fix them, or waive in DESIGN.md with a reason. SKILL.md, "Build to these targets", says what to build instead.\n${format(reflex)}`,
    };
  }
  return out;
}

function readStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve("");
    const chunks = [];
    process.stdin.on("data", (chunk) => chunks.push(chunk));
    process.stdin.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    process.stdin.on("error", () => resolve(""));
  });
}

export async function runCli(argv = process.argv.slice(2), io = {}) {
  const log = io.log ?? console.log;
  try {
    const raw = io.stdin !== undefined ? io.stdin : await readStdin();
    if (!raw || !raw.trim()) return 0;
    const out = await evaluate(raw);
    if (out) log(JSON.stringify(out));
  } catch {
    return 0;
  }
  return 0;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  runCli().then((code) => {
    process.exitCode = code;
  });
}
