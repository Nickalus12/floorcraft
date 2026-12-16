#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runCli as detectCli } from "../skills/floorcraft/scripts/detect.mjs";
import { runCli as twentyFirstCli } from "../skills/floorcraft/scripts/twenty-first.mjs";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillSource = path.join(packageRoot, "skills", "floorcraft");
const ruleSource = path.join(packageRoot, ".cursor", "rules", "floorcraft.mdc");

const TOOLS = {
  cursor: { project: [[".cursor", "skills"]], global: [[".cursor", "skills"]], rule: [".cursor", "rules"] },
  claude: { project: [[".claude", "skills"]], global: [[".claude", "skills"]] },
  codex: { project: [[".agents", "skills"]], global: [[".agents", "skills"]] },
  antigravity: {
    project: [[".agents", "skills"], [".agent", "skills"]],
    global: [[".gemini", "config", "skills"], [".gemini", "antigravity-cli", "skills"]],
  },
  grok: { project: [[".grok", "skills"]], global: [[".grok", "skills"]] },
};

const EXCLUDED_FROM_INSTALL = new Set(["test", "evals", "fixtures"]);

const TOOL_ALIASES = { agy: "antigravity" };

function gitTopLevel(dir) {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null;
  } catch {
    return null;
  }
}

function codexHookEntry(base) {
  const absScript = path.join(base, ".agents", "skills", "floorcraft", "scripts", "hook.mjs").split(path.sep).join("/");
  const absCmd = `node "${absScript}"`;
  const top = gitTopLevel(base);
  if (top) {
    const relBase = path.relative(fs.realpathSync(top), fs.realpathSync(base));
    if (!relBase.startsWith("..") && !path.isAbsolute(relBase)) {
      const relScript = path.join(relBase, ".agents", "skills", "floorcraft", "scripts", "hook.mjs").split(path.sep).join("/");
      return { type: "command", command: `node "$(git rev-parse --show-toplevel)/${relScript}"`, commandWindows: absCmd, timeout: 30 };
    }
  }
  return { type: "command", command: absCmd, timeout: 30 };
}

const HOOK_MARKER = "floorcraft/scripts/hook.mjs";
const HOOK_HOSTS = {
  claude: {
    file: [".claude", "settings.json"],
    script: [".claude", "skills", "floorcraft", "scripts", "hook.mjs"],
    entry: () => ({ type: "command", command: 'node "${CLAUDE_PROJECT_DIR}/.claude/skills/floorcraft/scripts/hook.mjs"', timeout: 30 }),
    matcher: "Write|Edit|MultiEdit",
  },
  codex: {
    file: [".codex", "hooks.json"],
    script: [".agents", "skills", "floorcraft", "scripts", "hook.mjs"],
    entry: codexHookEntry,
    matcher: "apply_patch|Edit|Write",
  },
};

const SUBCOMMANDS = {
  render: ["skills", "floorcraft", "scripts", "render-audit.mjs"],
  judge: ["skills", "floorcraft", "scripts", "judge.mjs"],
  design: ["skills", "floorcraft", "scripts", "design-context.mjs"],
  mcp: ["skills", "floorcraft", "scripts", "mcp.mjs"],
  seed: ["skills", "floorcraft", "scripts", "seed.mjs"],
  evals: ["scripts", "evals.mjs"],
};

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) out[key] = true;
      else {
        out[key] = next;
        i++;
      }
    } else out._.push(arg);
  }
  return out;
}

function copySkill(destination) {
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(skillSource, destination, { recursive: true, filter: (source) => !EXCLUDED_FROM_INSTALL.has(path.relative(skillSource, source)) });
}

function resolveTool(name) {
  return TOOL_ALIASES[name] || name;
}

export function install({ tool = "all", global = false, dest = process.cwd(), home = os.homedir() } = {}) {
  const selected = tool === "all" ? Object.keys(TOOLS) : [resolveTool(tool)];
  const written = [];
  const seen = new Set();
  const base = global ? home : path.resolve(dest);
  for (const name of selected) {
    const spec = TOOLS[name];
    if (!spec) throw new Error(`Unknown tool "${tool}". Use cursor, claude, codex, antigravity, agy, grok, or all.`);
    const groups = global ? spec.global : spec.project;
    for (const segments of groups) {
      const target = path.join(base, ...segments, "floorcraft");
      if (seen.has(target)) continue;
      seen.add(target);
      copySkill(target);
      written.push(target);
    }
    if (!global && name === "cursor" && spec.rule && fs.existsSync(ruleSource)) {
      const ruleDest = path.join(base, ...spec.rule, "floorcraft.mdc");
      fs.mkdirSync(path.dirname(ruleDest), { recursive: true });
      fs.copyFileSync(ruleSource, ruleDest);
      written.push(ruleDest);
    }
  }
  return written;
}

function readJson(file) {
  if (!fs.existsSync(file)) return {};
  const parsed = JSON.parse(fs.readFileSync(file, "utf8") || "{}");
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error(`${file} is not a JSON object.`);
  return parsed;
}

function isOurs(handler) {
  return typeof handler?.command === "string" && handler.command.includes(HOOK_MARKER);
}

function stripOurs(settings) {
  const groups = settings.hooks?.PostToolUse;
  if (!Array.isArray(groups)) return false;
  let removed = false;
  const kept = [];
  for (const group of groups) {
    const handlers = Array.isArray(group?.hooks) ? group.hooks : null;
    if (!handlers) {
      kept.push(group);
      continue;
    }
    const rest = handlers.filter((handler) => !isOurs(handler));
    if (rest.length !== handlers.length) removed = true;
    if (rest.length) kept.push({ ...group, hooks: rest });
  }
  if (!removed) return false;
  if (kept.length) settings.hooks.PostToolUse = kept;
  else delete settings.hooks.PostToolUse;
  if (!Object.keys(settings.hooks).length) delete settings.hooks;
  return true;
}

function installedHandler(settings) {
  const groups = settings.hooks?.PostToolUse;
  if (!Array.isArray(groups)) return null;
  for (const group of groups) {
    if (!Array.isArray(group?.hooks)) continue;
    const found = group.hooks.find(isOurs);
    if (found) return found;
  }
  return null;
}

function writeSettings(file, settings) {
  if (!Object.keys(settings).length) {
    fs.rmSync(file, { force: true });
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);
}

export function hooks({ action, tool = "all", dest = process.cwd() } = {}) {
  const names = tool === "all" ? Object.keys(HOOK_HOSTS) : [resolveTool(tool)];
  const base = path.resolve(dest);
  const lines = [];
  for (const name of names) {
    const host = HOOK_HOSTS[name];
    if (!host) throw new Error(`No verified hook format for "${tool}". Use claude, codex, or all.`);
    const file = path.join(base, ...host.file);
    const settings = readJson(file);
    if (action === "status") {
      const handler = installedHandler(settings);
      const on = Boolean(handler);
      const mode = on && name === "codex" ? (handler.command.includes("git rev-parse --show-toplevel") ? ", git root" : ", absolute path") : "";
      lines.push(`${name}: ${on ? "on" : "off"} (${file}${mode})`);
      continue;
    }
    stripOurs(settings);
    if (action === "on") {
      const script = path.join(base, ...host.script);
      if (!fs.existsSync(script)) install({ tool: name, dest: base });
      const entry = host.entry(base);
      settings.hooks = settings.hooks && typeof settings.hooks === "object" ? settings.hooks : {};
      const groups = Array.isArray(settings.hooks.PostToolUse) ? settings.hooks.PostToolUse : [];
      groups.push({ matcher: host.matcher, hooks: [entry] });
      settings.hooks.PostToolUse = groups;
      writeSettings(file, settings);
      lines.push(`${name}: on (${file})`);
    } else {
      writeSettings(file, settings);
      lines.push(`${name}: off (${file})`);
    }
  }
  return lines;
}

async function runSubcommand(command, argv, io) {
  const target = path.join(packageRoot, ...SUBCOMMANDS[command]);
  if (!fs.existsSync(target)) {
    io.error(`floorcraft ${command} is not available in this build: ${path.relative(packageRoot, target)} is missing.`);
    return 1;
  }
  const mod = await import(pathToFileURL(target).href);
  if (typeof mod.runCli !== "function") {
    io.error(`floorcraft ${command} is not available in this build: ${path.relative(packageRoot, target)} exports no runCli.`);
    return 1;
  }
  const code = await mod.runCli(argv, { log: io.log, error: io.error, cwd: io.cwd, exit: (value) => value });
  return Number.isInteger(code) ? code : 0;
}

function help() {
  return `Floorcraft: a design floor for AI coding agents.

Usage
  floorcraft install [--tool cursor|claude|codex|antigravity|agy|grok|all] [--global] [--dest dir]
  floorcraft detect [paths] [--engine auto|regex|ast] [--include-tests] [--json] [--sarif] [--github] [--changed] [--list-rules] [--report-unused-ignores]
  floorcraft hooks on|off|status [--tool claude|codex|all] [--dest dir]
  floorcraft mcp               start stdio MCP server (protocol 2025-11-25)
  floorcraft seed [args]       generate anti-convergence OKLCH & type direction seeds
  floorcraft render [args]     rendered audit (needs the render module)
  floorcraft judge [args]      rubric judge (needs the judge module)
  floorcraft design [args]     DESIGN.md context tools
  floorcraft evals --dry-run|--live|--trigger|--validate|--plan   grade recordings, or run real agents with --live
  floorcraft search --q "collapsible dashboard sidebar"
  floorcraft whoami
  floorcraft install-component --ref username/slug --out <project dir>

From a clone, the same commands are: node scripts/cli.mjs <command>
API_21ST is read from the environment. It is never written to disk.
`;
}

export async function main(argv = process.argv.slice(2), deps = {}) {
  const args = parseArgs(argv);
  const command = args._[0];
  const log = deps.log ?? console.log;
  const error = deps.error ?? console.error;
  const delegatesHelp = Boolean(command && (command === "detect" || SUBCOMMANDS[command]));
  if (!command || command === "help" || (!delegatesHelp && (args.help || argv.includes("-h")))) {
    log(help());
    return 0;
  }
  if (command === "install") {
    try {
      const written = install({
        tool: args.tool || "all",
        global: Boolean(args.global),
        dest: args.dest || deps.dest || process.cwd(),
        home: deps.home || os.homedir(),
      });
      log("Installed Floorcraft:");
      for (const file of written) log(`  ${file}`);
      log("\nNext: tell the agent \"Use Floorcraft. Direct this screen, then build it.\"");
      return 0;
    } catch (err) {
      error(err.message);
      return 1;
    }
  }
  if (command === "hooks") {
    const action = args._[1];
    if (!["on", "off", "status"].includes(action)) {
      error("Usage: floorcraft hooks on|off|status [--tool claude|codex|all] [--dest dir]");
      return 1;
    }
    try {
      for (const line of hooks({ action, tool: args.tool || "all", dest: args.dest || deps.dest || process.cwd() })) log(line);
      return 0;
    } catch (err) {
      error(err.message);
      return 1;
    }
  }
  if (SUBCOMMANDS[command]) {
    try {
      return await runSubcommand(command, argv.slice(1), { log, error, cwd: deps.dest || process.cwd() });
    } catch (err) {
      error(`floorcraft ${command} failed: ${err.message}`);
      return 1;
    }
  }
  if (command === "detect") {
    return detectCli(argv.slice(1), {
      log,
      error,
      cwd: deps.dest || process.cwd(),
      exit: (code) => code,
    });
  }
  if (command === "search") {
    return twentyFirstCli(["search", ...argv.slice(1)], { log, error, env: deps.env, fetchImpl: deps.fetchImpl });
  }
  if (command === "whoami") {
    return twentyFirstCli(["whoami"], { log, error, env: deps.env, fetchImpl: deps.fetchImpl });
  }
  if (command === "install-component") {
    return twentyFirstCli(["install", ...argv.slice(1)], { log, error, env: deps.env, fetchImpl: deps.fetchImpl });
  }
  error(`Unknown command "${command}".\n${help()}`);
  return 1;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  main().then((code) => {
    process.exitCode = code;
  });
}
