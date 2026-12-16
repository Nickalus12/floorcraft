import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { handleMessage, TOOLS } from "../scripts/mcp.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(root, "..", "..");

test("MCP initialize negotiates protocol version and advertises tools", async () => {
  const res = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25" } });
  assert.equal(res.id, 1);
  assert.equal(res.result.protocolVersion, "2025-11-25");
  assert.equal(res.result.serverInfo.name, "floorcraft");
  assert.ok(res.result.capabilities.tools);

  const older = await handleMessage({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "2024-11-05" } });
  assert.equal(older.result.protocolVersion, "2024-11-05");

  const unknown = await handleMessage({ jsonrpc: "2.0", id: 3, method: "initialize", params: { protocolVersion: "1999-01-01" } });
  assert.equal(unknown.result.protocolVersion, "2025-11-25");

  assert.equal(await handleMessage({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
  assert.deepEqual((await handleMessage({ jsonrpc: "2.0", id: 4, method: "ping" })).result, {});
});

test("MCP tools/list returns all 7 tools with annotations and schemas", async () => {
  const res = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/list" });
  assert.equal(res.result.tools.length, TOOLS.length);
  assert.equal(res.result.tools.length, 7);
  for (const tool of res.result.tools) {
    assert.ok(tool.name.startsWith("floorcraft_"));
    assert.ok(tool.inputSchema && tool.inputSchema.type === "object");
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
  }
});

test("MCP tools/call executes detect, list_rules, seed, design_check, judge_packet, and judge_verify", async () => {
  const listed = await handleMessage({ jsonrpc: "2.0", id: 10, method: "tools/call", params: { name: "floorcraft_list_rules", arguments: { tier: "floor", detect: "static" } } });
  assert.ok(listed.result.structuredContent.count >= 15);
  assert.ok(listed.result.structuredContent.rules.every((rule) => rule.tier === "floor" && rule.detect === "static"));

  const detected = await handleMessage({
    jsonrpc: "2.0",
    id: 11,
    method: "tools/call",
    params: { name: "floorcraft_detect", arguments: { source: `<button className="outline-none transition-all">Save</button>`, filename: "a.tsx" } },
  });
  const ids = detected.result.structuredContent.findings.map((f) => f.id).sort();
  assert.deepEqual(ids, ["FC-A11Y-01", "FC-MOTION-01"]);

  const sarif = await handleMessage({
    jsonrpc: "2.0",
    id: 12,
    method: "tools/call",
    params: { name: "floorcraft_detect", arguments: { source: `<button className="outline-none">Save</button>`, filename: "a.tsx", format: "sarif" } },
  });
  assert.equal(sarif.result.structuredContent.version, "2.1.0");
  assert.equal(sarif.result.structuredContent.runs[0].results[0].ruleId, "FC-A11Y-01");

  const seeded = await handleMessage({
    jsonrpc: "2.0",
    id: 13,
    method: "tools/call",
    params: { name: "floorcraft_seed", arguments: { surface: "admin", from: "Warehouse Ops", count: 3 } },
  });
  assert.equal(seeded.result.structuredContent.directions.length, 3);
  assert.equal(seeded.result.structuredContent.deterministic, true);

  const missingDesign = await handleMessage({
    jsonrpc: "2.0",
    id: 14,
    method: "tools/call",
    params: { name: "floorcraft_design_check", arguments: { dir: os.tmpdir() } },
  });
  assert.equal(missingDesign.result.isError, true);

  const validDesign = await handleMessage({
    jsonrpc: "2.0",
    id: 15,
    method: "tools/call",
    params: { name: "floorcraft_design_check", arguments: { dir: path.join(repoRoot, "dashboard") } },
  });
  assert.equal(validDesign.result.structuredContent.ok, true);

  const packet = await handleMessage({
    jsonrpc: "2.0",
    id: 16,
    method: "tools/call",
    params: { name: "floorcraft_judge_packet", arguments: { src: [path.join(root, "fixtures", "judge", "src")], surface: "admin" } },
  });
  assert.ok(Array.isArray(packet.result.structuredContent.rubrics));

  const verified = await handleMessage({
    jsonrpc: "2.0",
    id: 17,
    method: "tools/call",
    params: {
      name: "floorcraft_judge_verify",
      arguments: { verdictsFile: path.join(root, "fixtures", "judge", "verdicts-clean.json"), strict: true },
    },
  });
  assert.equal(verified.result.structuredContent.ok, true);
});

test("MCP protocol errors use JSON-RPC error codes", async () => {
  const unknownMethod = await handleMessage({ jsonrpc: "2.0", id: 20, method: "bogus/method" });
  assert.equal(unknownMethod.error.code, -32601);

  const badTool = await handleMessage({ jsonrpc: "2.0", id: 21, method: "tools/call", params: { name: "nope" } });
  assert.equal(badTool.error.code, -32602);

  const badReq = await handleMessage({ id: 22, method: "ping" });
  assert.equal(badReq.error.code, -32600);
});

test("MCP stdio child process speaks newline-delimited JSON and exits 0 on EOF", async () => {
  const child = spawn(process.execPath, [path.join(repoRoot, "scripts", "cli.mjs"), "mcp"], { cwd: repoRoot });
  const stdout = [];
  const stderr = [];
  child.stdout.on("data", (chunk) => stdout.push(chunk));
  child.stderr.on("data", (chunk) => stderr.push(chunk));
  const messages = [
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25" } }),
    JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
    "not valid json",
  ];
  child.stdin.write(`${messages.join("\n")}\n`);
  child.stdin.end();
  const code = await new Promise((resolve) => child.on("close", resolve));
  assert.equal(code, 0, Buffer.concat(stderr).toString("utf8"));
  const lines = Buffer.concat(stdout).toString("utf8").trim().split("\n").map((line) => JSON.parse(line));
  assert.equal(lines.length, 3);
  assert.equal(lines[0].id, 1);
  assert.equal(lines[0].result.protocolVersion, "2025-11-25");
  assert.equal(lines[1].id, 2);
  assert.equal(lines[1].result.tools.length, 7);
  assert.equal(lines[2].error.code, -32700);
});
