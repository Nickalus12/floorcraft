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
  cursor: { project: [".cursor", "skills"], global: [".cursor", "skills"], rule: [".cursor", "rules"] },
  claude: { project: [".claude", "skills"], global: [".claude", "skills"] },
  codex: { project: [".agents", "skills"], global: [".agents", "skills"] },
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
  fs.cpSync(skillSource, destination, { recursive: true });
}

export function install({ tool = "all", global = false, dest = process.cwd() } = {}) {
  const selected = tool === "all" ? Object.keys(TOOLS) : [tool];
  const written = [];
  for (const name of selected) {
    const spec = TOOLS[name];
    if (!spec) throw new Error(`Unknown tool "${name}". Use cursor, claude, codex, or all.`);
    const base = global ? os.homedir() : path.resolve(dest);
    const segments = global ? spec.global : spec.project;
    const target = path.join(base, ...segments, "floorcraft");
    copySkill(target);
    written.push(target);
    if (name === "cursor" && spec.rule && fs.existsSync(ruleSource)) {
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
  floorcraft install [--tool cursor|claude|codex|all] [--global] [--dest dir]
  floorcraft detect [paths] [--json] [--github] [--report-unused-ignores]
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
