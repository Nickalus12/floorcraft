#!/usr/bin/env node
/**
 * floorcraft — install the skill, run the detector, search 21st.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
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

const TOOL_ALIASES = { agy: "antigravity" };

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
  fs.cpSync(skillSource, destination, { recursive: true });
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

function help() {
  return `Floorcraft — surface-aware design floor for AI agents.

Usage
  floorcraft install [--tool cursor|claude|codex|antigravity|agy|grok|all] [--global] [--dest dir]
  floorcraft detect [paths] [--json] [--github] [--changed] [--list-rules] [--report-unused-ignores]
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
  if (!command || command === "help" || args.help) {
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

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().then((code) => process.exit(code));
}
