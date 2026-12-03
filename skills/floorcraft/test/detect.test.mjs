// floorcraft-corpus
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { lintPaths, lintSource, loadDesignContext, STATIC_IDS } from "../scripts/detect.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = path.join(root, "fixtures");

test("slop admin fixture trips every static rule", () => {
  const result = lintPaths([path.join(fixtures, "slop-admin.tsx")], { root });
  const ids = new Set(result.findings.map((finding) => finding.id));
  const missing = STATIC_IDS.filter((id) => !ids.has(id));
  assert.deepEqual(missing, [], `missing ${missing.join(", ")}\nfound ${[...ids].sort().join(", ")}`);
  assert.equal(result.errors.length, 0);
});

test("clean admin fixture passes", () => {
  const result = lintPaths([path.join(fixtures, "clean-admin.tsx")], { root });
  assert.deepEqual(
    result.findings.map((finding) => `${finding.id} ${finding.evidence}`),
    [],
  );
});

test("allowlisted Inter and a waived radius pass", () => {
  const result = lintPaths([path.join(fixtures, "brand")], { root });
  assert.deepEqual(
    result.findings.map((finding) => finding.id),
    [],
  );
  const context = loadDesignContext(path.join(fixtures, "brand"));
  assert.ok(context.allowFonts.includes("Inter"));
  assert.ok(context.waived.has("FC-RADIUS-01"));
});

test("a stale ignore fails the unused-ignore report", () => {
  const quiet = lintPaths([path.join(fixtures, "unused-ignore.tsx")], { root });
  assert.equal(quiet.unusedIgnores.length, 0);
  const reported = lintPaths([path.join(fixtures, "unused-ignore.tsx")], { root, reportUnusedIgnores: true });
  assert.equal(reported.unusedIgnores.length, 1);
  assert.equal(reported.unusedIgnores[0].id, "FC-COLOR-01");
});

test("an ignore suppresses the next line and counts as used", () => {
  const source = `// floorcraft-ignore FC-MOTION-01 this transition is temporary\n<div className="transition-all" />`;
  const result = lintSource(source, "widget.tsx", { allowFonts: [], waived: new Set() });
  assert.equal(result.findings.length, 0);
  assert.equal(result.unusedIgnores.length, 0);
});

test("a directory scan skips corpus files, a direct path does not", () => {
  const directory = lintPaths([fixtures], { root });
  assert.equal(directory.findings.length, 0);
  const direct = lintPaths([path.join(fixtures, "slop-admin.tsx")], { root });
  assert.ok(direct.findings.length > 0);
});

test("missing targets are an error", () => {
  const result = lintPaths([path.join(fixtures, "no-such-file.tsx")], { root });
  assert.equal(result.errors.length, 1);
});

test("catalog static ids match the detector", () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog", "patterns.json"), "utf8"));
  assert.deepEqual(catalog, patterns);
  const staticIds = catalog.filter((entry) => entry.detect === "static").map((entry) => entry.id);
  assert.deepEqual([...staticIds].sort(), [...STATIC_IDS].sort());
  const ids = catalog.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length >= 45 && ids.length <= 50);
  for (const entry of catalog) {
    assert.ok(["floor", "reflex", "finish"].includes(entry.tier));
    assert.ok(entry.tell && entry.fix && entry.why);
    assert.ok(Array.isArray(entry.surfaces) && entry.surfaces.length > 0);
  }
  const markdown = fs.readFileSync(path.join(root, "catalog", "patterns.md"), "utf8");
  const floor = fs.readFileSync(path.join(root, "references", "floor.md"), "utf8");
  for (const id of ids) {
    assert.ok(markdown.includes(id), `patterns.md missing ${id}`);
    assert.ok(floor.includes(id), `floor.md missing ${id}`);
  }
});
