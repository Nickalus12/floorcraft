import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { evaluate, isUiPath, parseHookInput, runCli } from "../scripts/hook.mjs";

const hookScript = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "hook.mjs");

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "fc-hook-"));
}

function writePayload(cwd, file, extra = {}) {
  return JSON.stringify({
    session_id: "abc123",
    transcript_path: "/home/user/.claude/projects/x/t.jsonl",
    cwd,
    permission_mode: "default",
    hook_event_name: "PostToolUse",
    tool_name: "Write",
    tool_input: { file_path: file, content: "x" },
    tool_response: { filePath: file, type: "create" },
    tool_use_id: "toolu_01ABC123",
    duration_ms: 12,
    ...extra,
  });
}

const SLOP = 'export const A = () => <div className="bg-gradient-to-r from-purple-500 to-pink-500">Seamless</div>;\n';

test("isUiPath accepts UI extensions and rejects the rest", () => {
  assert.equal(isUiPath("/a/b.tsx"), true);
  assert.equal(isUiPath("/a/b.CSS"), true);
  assert.equal(isUiPath("/a/b.py"), false);
  assert.equal(isUiPath("/a/b.json"), false);
  assert.equal(isUiPath("/a/node_modules/x/b.tsx"), false);
  assert.equal(isUiPath(undefined), false);
});

test("parseHookInput reads a documented Write payload", () => {
  const parsed = parseHookInput(writePayload("/proj", "/proj/src/a.tsx"));
  assert.deepEqual(parsed.files, ["/proj/src/a.tsx"]);
  assert.equal(parsed.cwd, "/proj");
});

test("parseHookInput resolves relative paths against cwd and reads apply_patch headers", () => {
  const patch = "*** Begin Patch\n*** Update File: src/a.tsx\n@@\n-a\n+b\n*** Add File: src/b.css\n+x\n*** End Patch";
  const parsed = parseHookInput(JSON.stringify({ hook_event_name: "PostToolUse", tool_name: "apply_patch", cwd: "/proj", tool_input: { command: patch } }));
  assert.deepEqual(parsed.files, ["/proj/src/a.tsx", "/proj/src/b.css"]);
});

test("parseHookInput returns null for garbage and other events", () => {
  assert.equal(parseHookInput("not json"), null);
  assert.equal(parseHookInput("42"), null);
  assert.equal(parseHookInput(JSON.stringify({ hook_event_name: "PreToolUse", tool_input: { file_path: "/a.tsx" } })), null);
});

test("non-UI files return before the detector loads", async () => {
  const dir = tempDir();
  const file = path.join(dir, "notes.py");
  fs.writeFileSync(file, "print(1)\n");
  assert.equal(await evaluate(writePayload(dir, file)), null);
});

test("floor findings block and reflex findings are advisory", async () => {
  const dir = tempDir();
  const file = path.join(dir, "a.tsx");
  fs.writeFileSync(file, SLOP);
  const out = await evaluate(writePayload(dir, file));
  assert.ok(out);
  const result = (await import("../scripts/detect.mjs")).lintPaths([file], { root: dir });
  const hasFloor = result.findings.some((finding) => finding.tier === "floor");
  const hasReflex = result.findings.some((finding) => finding.tier !== "floor");
  assert.equal(out.decision === "block", hasFloor);
  assert.equal(Boolean(out.hookSpecificOutput), hasReflex);
  assert.ok(result.findings.length > 0);
});

test("edited test and story files are not linted, ambiguous directory names are", async () => {
  const dir = tempDir();
  for (const name of ["a.test.tsx", "__mocks__/a.tsx", "__tests__/a.tsx", "a.stories.svelte", "a.spec.vue"]) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, SLOP);
    assert.equal(await evaluate(writePayload(dir, file)), null, name);
  }
  for (const name of ["a.tsx", "app/fixtures/page.tsx", "app/(lab)/tests/[id]/page.tsx", "Card-preview.tsx", "mocks/a.tsx"]) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, SLOP);
    assert.ok(await evaluate(writePayload(dir, file)), name);
  }
});

test("hook messages name the SKILL.md sections", async () => {
  const dir = tempDir();
  const file = path.join(dir, "a.tsx");
  fs.writeFileSync(file, SLOP);
  const out = await evaluate(writePayload(dir, file));
  const text = `${out.reason ?? ""}${out.hookSpecificOutput?.additionalContext ?? ""}`;
  assert.match(text, /The detector covers the rest|Build to these targets/);
});

test("clean files and missing files stay silent", async () => {
  const dir = tempDir();
  const file = path.join(dir, "clean.tsx");
  fs.writeFileSync(file, "export const A = () => <main>Orders</main>;\n");
  assert.equal(await evaluate(writePayload(dir, file)), null);
  assert.equal(await evaluate(writePayload(dir, path.join(dir, "gone.tsx"))), null);
});

test("runCli never throws and prints nothing for unknown input", async () => {
  const lines = [];
  assert.equal(await runCli([], { stdin: "garbage", log: (line) => lines.push(line) }), 0);
  assert.equal(await runCli([], { stdin: "", log: (line) => lines.push(line) }), 0);
  assert.deepEqual(lines, []);
});

test("the script run as a process reads stdin and exits 0", () => {
  const dir = tempDir();
  const file = path.join(dir, "a.tsx");
  fs.writeFileSync(file, SLOP);
  const run = spawnSync(process.execPath, [hookScript], { input: writePayload(dir, file), encoding: "utf8" });
  assert.equal(run.status, 0);
  if (run.stdout.trim()) JSON.parse(run.stdout);
  const quiet = spawnSync(process.execPath, [hookScript], { input: "{", encoding: "utf8" });
  assert.equal(quiet.status, 0);
  assert.equal(quiet.stdout, "");
});

test("hook resolves CSS custom property tokens from project stylesheets", async () => {
  const dir = tempDir();
  fs.mkdirSync(path.join(dir, "src"), { recursive: true });
  fs.writeFileSync(path.join(dir, "src", "globals.css"), ":root { --radius-chip: 9999px; }\n");
  const file = path.join(dir, "src", "Filter.tsx");
  fs.writeFileSync(file, 'export const F = () => <button className="rounded-[var(--radius-chip)]">Open</button>;\n');
  const out = await evaluate(writePayload(dir, file));
  assert.ok(out?.hookSpecificOutput?.additionalContext?.includes("FC-RADIUS-01"));
});
