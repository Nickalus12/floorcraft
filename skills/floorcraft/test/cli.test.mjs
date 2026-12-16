import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { main } from "../../../scripts/cli.mjs";

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "fc-cli-"));
}

async function run(argv, dest) {
  const out = [];
  const err = [];
  const code = await main(argv, { dest, log: (line) => out.push(line), error: (line) => err.push(line) });
  return { code, out: out.join("\n"), err: err.join("\n") };
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

test("hooks on writes the claude hook and keeps unrelated settings", async () => {
  const dir = tempDir();
  const file = path.join(dir, ".claude", "settings.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const existing = {
    permissions: { allow: ["Bash(ls)"] },
    hooks: { PostToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "echo hi" }] }], Stop: [{ hooks: [{ type: "command", command: "true" }] }] },
  };
  fs.writeFileSync(file, JSON.stringify(existing));
  const result = await run(["hooks", "on", "--tool", "claude"], dir);
  assert.equal(result.code, 0);
  const settings = readJson(file);
  assert.deepEqual(settings.permissions, existing.permissions);
  assert.deepEqual(settings.hooks.Stop, existing.hooks.Stop);
  assert.equal(settings.hooks.PostToolUse.length, 2);
  assert.equal(settings.hooks.PostToolUse[0].hooks[0].command, "echo hi");
  assert.match(settings.hooks.PostToolUse[1].hooks[0].command, /floorcraft\/scripts\/hook\.mjs/);
  assert.ok(fs.existsSync(path.join(dir, ".claude", "skills", "floorcraft", "scripts", "hook.mjs")));
});

test("hooks on is idempotent", async () => {
  const dir = tempDir();
  await run(["hooks", "on", "--tool", "claude"], dir);
  const first = fs.readFileSync(path.join(dir, ".claude", "settings.json"), "utf8");
  await run(["hooks", "on", "--tool", "claude"], dir);
  assert.equal(fs.readFileSync(path.join(dir, ".claude", "settings.json"), "utf8"), first);
});

test("hooks status reports on and off", async () => {
  const dir = tempDir();
  let result = await run(["hooks", "status", "--tool", "claude"], dir);
  assert.match(result.out, /^claude: off/);
  await run(["hooks", "on", "--tool", "claude"], dir);
  result = await run(["hooks", "status", "--tool", "claude"], dir);
  assert.match(result.out, /^claude: on/);
});

test("hooks off removes only the Floorcraft entry", async () => {
  const dir = tempDir();
  const file = path.join(dir, ".claude", "settings.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ hooks: { PostToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "echo hi" }] }] } }));
  await run(["hooks", "on", "--tool", "claude"], dir);
  await run(["hooks", "off", "--tool", "claude"], dir);
  const settings = readJson(file);
  assert.equal(settings.hooks.PostToolUse.length, 1);
  assert.equal(settings.hooks.PostToolUse[0].hooks[0].command, "echo hi");
});

test("hooks off deletes a settings file Floorcraft emptied", async () => {
  const dir = tempDir();
  await run(["hooks", "on", "--tool", "codex"], dir);
  const file = path.join(dir, ".codex", "hooks.json");
  const expectedScript = path.join(dir, ".agents", "skills", "floorcraft", "scripts", "hook.mjs").split(path.sep).join("/");
  const cmd = readJson(file).hooks.PostToolUse[0].hooks[0].command;
  assert.ok(path.isAbsolute(expectedScript));
  assert.ok(cmd.includes("floorcraft/scripts/hook.mjs"));
  assert.equal(cmd, `node "${expectedScript}"`);
  const status = await run(["hooks", "status", "--tool", "codex"], dir);
  assert.match(status.out, /^codex: on .*absolute path/m);
  await run(["hooks", "off", "--tool", "codex"], dir);
  assert.equal(fs.existsSync(file), false);
});

test("hooks rejects unknown actions, unverified tools and corrupt settings", async () => {
  const dir = tempDir();
  assert.equal((await run(["hooks", "bogus"], dir)).code, 1);
  const cursor = await run(["hooks", "on", "--tool", "cursor"], dir);
  assert.equal(cursor.code, 1);
  assert.match(cursor.err, /No verified hook format/);
  fs.mkdirSync(path.join(dir, ".claude"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".claude", "settings.json"), "{ nope");
  assert.equal((await run(["hooks", "status", "--tool", "claude"], dir)).code, 1);
});

test("wired subcommands resolve to modules that export runCli", async () => {
  const skillScripts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
  const repoScripts = path.resolve(skillScripts, "..", "..", "..", "scripts");
  const targets = { render: path.join(skillScripts, "render-audit.mjs"), judge: path.join(skillScripts, "judge.mjs"), design: path.join(skillScripts, "design-context.mjs"), evals: path.join(repoScripts, "evals.mjs") };
  for (const [command, file] of Object.entries(targets)) {
    assert.ok(fs.existsSync(file), `${command}: ${file}`);
    const mod = await import(pathToFileURL(file).href);
    assert.equal(typeof mod.runCli, "function", command);
  }
});

test("judge and design subcommands run through the wired entry", async () => {
  const dir = tempDir();
  const judge = await run(["judge", "list"], dir);
  assert.equal(judge.code, 0);
  assert.match(judge.out, /^FC-[A-Z]+-\d+ /m);
  const design = await run(["design", "help"], dir);
  assert.equal(design.code, 0);
  assert.match(design.out, /design-context\.mjs check/);
});

test("bare evals prints usage, exits 1 and starts nothing", async () => {
  const dir = tempDir();
  const result = await run(["evals"], dir);
  assert.equal(result.code, 1);
  assert.match(result.err, /--live/);
  assert.match(result.err, /--dry-run/);
  assert.equal(fs.existsSync(path.join(dir, "floorcraft-workspace")), false);
});

test("install leaves test, evals and fixtures out of every host copy", async () => {
  const dir = tempDir();
  const result = await run(["install", "--dest", dir], dir);
  assert.equal(result.code, 0);
  const hosts = [[".cursor", "skills"], [".claude", "skills"], [".agents", "skills"], [".agent", "skills"], [".grok", "skills"]];
  for (const segments of hosts) {
    const target = path.join(dir, ...segments, "floorcraft");
    assert.ok(fs.existsSync(path.join(target, "SKILL.md")), target);
    assert.ok(fs.existsSync(path.join(target, "scripts", "detect.mjs")), target);
    for (const excluded of ["test", "evals", "fixtures"]) assert.equal(fs.existsSync(path.join(target, excluded)), false, `${target}/${excluded}`);
  }
});

test("help lists the new subcommands", async () => {
  const result = await run(["help"], tempDir());
  for (const word of ["hooks on|off|status", "--engine auto|regex|ast", "--include-tests", "--sarif", "mcp", "seed", "render", "judge", "design", "evals"]) assert.ok(result.out.includes(word), word);
});

test("subcommand --help forwards to each subcommand usage and exits 0", async () => {
  const dir = tempDir();
  const cases = [
    [["detect", "--help"], /--sarif/],
    [["render", "--help"], /--storage-state/],
    [["judge", "--help"], /judge\.mjs packet/],
    [["design", "--help"], /design-context\.mjs check/],
    [["mcp", "--help"], /Model Context Protocol/],
    [["seed", "--help"], /floorcraft seed/],
    [["evals", "--help"], /--trigger/],
  ];
  for (const [argv, pattern] of cases) {
    const result = await run(argv, dir);
    assert.equal(result.code, 0, argv.join(" "));
    assert.match(result.out, pattern, argv.join(" "));
  }
  const top = await run(["--help"], dir);
  assert.equal(top.code, 0);
  assert.match(top.out, /Usage/);
});

test("codex hook resolves from git root inside a git repository and falls back outside one", async () => {
  const dir = tempDir();
  execFileSync("git", ["init", "-q"], { cwd: dir });
  const sub = path.join(dir, "packages", "web");
  fs.mkdirSync(sub, { recursive: true });
  const on = await run(["hooks", "on", "--tool", "codex"], dir);
  assert.equal(on.code, 0, on.err);
  const file = path.join(dir, ".codex", "hooks.json");
  const entry = readJson(file).hooks.PostToolUse[0].hooks[0];
  assert.equal(entry.command, 'node "$(git rev-parse --show-toplevel)/.agents/skills/floorcraft/scripts/hook.mjs"');
  assert.ok(entry.commandWindows.includes("floorcraft/scripts/hook.mjs"));
  const status = await run(["hooks", "status", "--tool", "codex"], dir);
  assert.match(status.out, /^codex: on .*git root/m);
  const target = path.join(sub, "Card.tsx");
  fs.writeFileSync(target, 'export const C = () => <div className="bg-gradient-to-r from-purple-500 to-pink-500" />;\n');
  const payload = JSON.stringify({ hook_event_name: "PostToolUse", tool_name: "Write", cwd: sub, tool_input: { file_path: target } });
  const executed = spawnSync("sh", ["-c", entry.command], { cwd: sub, input: payload, encoding: "utf8" });
  assert.equal(executed.status, 0, executed.stderr);
  assert.equal(JSON.parse(executed.stdout).decision, "block");
  await run(["hooks", "off", "--tool", "codex"], dir);
  assert.equal(fs.existsSync(file), false);
});

test("the command runs when started through a symlink, as an installed bin is", () => {
  const dir = tempDir();
  const link = path.join(dir, "floorcraft");
  fs.symlinkSync(fileURLToPath(new URL("../../../scripts/cli.mjs", import.meta.url)), link);
  const result = spawnSync(process.execPath, [link, "help"], { encoding: "utf8", timeout: 30000 });
  assert.equal(result.status, 0);
  assert.ok(result.stdout.includes("hooks on|off|status"), result.stdout);
});
