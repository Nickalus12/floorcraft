import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { install, main } from "../../../scripts/cli.mjs";
import {
  assertOutsideSkill,
  installComponent,
  searchComponents,
  skillRootFromHere,
  whoami,
} from "../scripts/twenty-first.mjs";

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

test("whoami refuses to run without API_21ST and does not call the network", async () => {
  let called = false;
  await assert.rejects(
    () => whoami({ env: {}, fetchImpl: () => { called = true; } }),
    /API_21ST is not set/,
  );
  assert.equal(called, false);
});

test("search hits the public catalog and keeps the key in the header", async () => {
  let seenUrl = "";
  let seenAuth = "";
  const fetchImpl = async (url, init) => {
    seenUrl = String(url);
    seenAuth = init.headers.Authorization;
    return jsonResponse({
      scope: "public",
      results: [{ name: "Sidebar", slug: "sidebar", author: "ada", install_ref: "ada/sidebar", description: "A shell", url: "https://21st.dev/x" }],
    });
  };
  const result = await searchComponents({ query: "collapsible dashboard sidebar", env: { API_21ST: "test-key" }, fetchImpl });
  const parsed = new URL(seenUrl);
  assert.equal(parsed.searchParams.get("scope"), "public");
  assert.equal(parsed.searchParams.get("q"), "collapsible dashboard sidebar");
  assert.equal(seenAuth, "Bearer test-key");
  assert.equal(seenUrl.includes("test-key"), false);
  assert.equal(result.results[0].installRef, "ada/sidebar");
});

test("install stops at zero retrievals without fetching source", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    return jsonResponse({ plan: "free", requestsRemaining: 0, user: { displayName: "Ada" } });
  };
  const out = path.join(os.tmpdir(), `floorcraft-out-${Date.now()}`);
  await assert.rejects(
    () => installComponent({ ref: "ada/sidebar", out, env: { API_21ST: "test-key" }, fetchImpl }),
    /remaining: 0/,
  );
  assert.equal(calls.length, 1);
  assert.match(calls[0], /\/me$/);
});

test("install writes files outside the skill and refuses to write inside it", async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-vendor-"));
  const fetchImpl = async (url) => {
    if (String(url).endsWith("/me")) return jsonResponse({ plan: "builder", requestsRemaining: 10, user: { displayName: "Ada" } });
    return jsonResponse({
      name: "Sidebar",
      author: "ada",
      install_ref: "ada/sidebar",
      dependencies: ["lucide-react"],
      files: [{ path: "sidebar.tsx", content: "export function Sidebar(){ return null }\n" }],
    });
  };
  const installed = await installComponent({ ref: "ada/sidebar", out, env: { API_21ST: "test-key" }, fetchImpl });
  assert.equal(fs.readFileSync(path.join(out, "sidebar.tsx"), "utf8").includes("function Sidebar"), true);
  assert.deepEqual(installed.dependencies, ["lucide-react"]);
  assert.throws(() => assertOutsideSkill(skillRootFromHere()), /Refusing to write/);
  await assert.rejects(
    () => installComponent({ ref: "ada/sidebar", out: path.join(skillRootFromHere(), "stolen.tsx"), env: { API_21ST: "test-key" }, fetchImpl }),
    /Refusing to write/,
  );
});

test("install copies the skill into Cursor, Claude Code, Codex, Antigravity, and Grok folders", () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-install-"));
  const written = install({ tool: "all", dest });
  for (const folder of [".cursor/skills/floorcraft", ".claude/skills/floorcraft", ".agents/skills/floorcraft", ".agent/skills/floorcraft", ".grok/skills/floorcraft"]) {
    assert.equal(fs.existsSync(path.join(dest, folder, "SKILL.md")), true, folder);
  }
  assert.equal(fs.existsSync(path.join(dest, ".cursor/rules/floorcraft.mdc")), true);
  const agentsWrites = written.filter((target) => target.endsWith(`${path.sep}.agents${path.sep}skills${path.sep}floorcraft`));
  assert.equal(agentsWrites.length, 1);
  assert.ok(written.length >= 5);
});

test("agy installs Antigravity project and global skill paths", () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-agy-"));
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-home-"));
  const project = install({ tool: "agy", dest, home });
  assert.equal(fs.existsSync(path.join(dest, ".agents/skills/floorcraft/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(dest, ".agent/skills/floorcraft/SKILL.md")), true);
  assert.equal(project.length, 2);
  const globalInstall = install({ tool: "antigravity", global: true, dest, home });
  assert.equal(fs.existsSync(path.join(home, ".gemini/config/skills/floorcraft/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(home, ".gemini/antigravity-cli/skills/floorcraft/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(dest, ".gemini/config/skills/floorcraft/SKILL.md")), false);
  assert.equal(globalInstall.length, 2);
});

test("grok installs the project skill and the global skill", () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-grok-"));
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "floorcraft-grok-home-"));
  const project = install({ tool: "grok", dest, home });
  const skill = path.join(dest, ".grok/skills/floorcraft");
  assert.equal(project.length, 1);
  assert.equal(fs.existsSync(path.join(skill, "SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(skill, "references/admin.md")), true);
  assert.equal(fs.existsSync(path.join(skill, "references/floor.md")), true);
  assert.equal(fs.existsSync(path.join(dest, ".cursor/skills/floorcraft/SKILL.md")), false);
  const globalInstall = install({ tool: "grok", global: true, dest, home });
  assert.equal(globalInstall.length, 1);
  assert.equal(fs.existsSync(path.join(home, ".grok/skills/floorcraft/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(dest, ".grok/skills/floorcraft/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(home, ".cursor/skills/floorcraft/SKILL.md")), false);
});

test("the cli prints help and detects a clean fixture", async () => {
  const logs = [];
  const code = await main(["help"], { log: (line) => logs.push(line) });
  assert.equal(code, 0);
  assert.match(logs.join("\n"), /floorcraft detect/);
  assert.match(logs.join("\n"), /grok/);
  const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), "../fixtures/clean-admin.tsx");
  const detectCode = await main(["detect", fixture], { log: () => {}, error: () => {} });
  assert.equal(detectCode, 0);
});
