// floorcraft-corpus
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { changedFiles, lintPaths, lintSource, loadDesignContext, runCli, STATIC_IDS } from "../scripts/detect.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = path.join(root, "fixtures");
const bare = { allowFonts: [], waived: new Set() };
const idsOf = (source, file = "widget.tsx", context = bare) => lintSource(source, file, context).findings.map((finding) => finding.id);

test("the slop fixtures trip every static rule", () => {
  const result = lintPaths([path.join(fixtures, "slop-admin.tsx"), path.join(fixtures, "slop-table.tsx")], { root });
  const ids = new Set(result.findings.map((finding) => finding.id));
  const missing = STATIC_IDS.filter((id) => !ids.has(id));
  assert.deepEqual(missing, [], `missing ${missing.join(", ")}\nfound ${[...ids].sort().join(", ")}`);
  assert.equal(result.errors.length, 0);
  for (const finding of result.findings) assert.ok(finding.message, `${finding.id} has no message`);
});

test("the clean fixtures pass", () => {
  const result = lintPaths([path.join(fixtures, "clean-admin.tsx"), path.join(fixtures, "clean-table.tsx")], { root });
  assert.equal(result.filesScanned, 2);
  assert.deepEqual(
    result.findings.map((finding) => `${finding.id} ${finding.evidence}`),
    [],
  );
});

test("an icon-only component button needs a name", () => {
  assert.deepEqual(idsOf(`<Button size="icon" onClick={() => remove(id)}><Trash2 /></Button>`), ["FC-A11Y-02"]);
  assert.deepEqual(idsOf(`<Button size="icon"><Trash2 /><span className="sr-only">Delete invoice</span></Button>`), []);
  assert.deepEqual(idsOf(`<Button aria-label="Delete invoice" size="icon"><Trash2 /></Button>`), []);
});

test("a check mark is not an emoji icon", () => {
  assert.deepEqual(idsOf(`<td>✓</td>`), []);
  assert.deepEqual(idsOf(`<td>✅</td>`), ["FC-ICON-01"]);
});

test("a component table counts as the table in an admin grid", () => {
  const grid = `<div className="grid grid-cols-4" />`;
  assert.ok(idsOf(grid, "app/admin/page.tsx").includes("FC-STRUCT-05"));
  assert.ok(!idsOf(`${grid}\n<DataTable columns={columns} data={rows} />`, "app/admin/page.tsx").includes("FC-STRUCT-05"));
});

test("a waiver covers a reflex rule and never a floor rule", () => {
  const context = { allowFonts: [], waived: new Set(["FC-MOTION-01", "FC-RADIUS-01"]) };
  assert.deepEqual(idsOf(`<div className="rounded-3xl transition-all" />`, "widget.tsx", context), ["FC-MOTION-01"]);
});

test("admin rules stay quiet when the wrapper carries the name or the guard", () => {
  assert.deepEqual(idsOf(`<FormField name="email" />\n<input name="email" />`), []);
  assert.deepEqual(idsOf(`<input aria-label="Search invoices" />`), []);
  assert.deepEqual(idsOf(`<tr onClick={() => open(row)} role="link" tabIndex={0} />`), []);
  assert.deepEqual(idsOf(`<Checkbox checked={agreed} />`), []);
  assert.deepEqual(idsOf(`<td onClick={(event) => event.stopPropagation()} />`), []);
  assert.deepEqual(idsOf(`<div className="fixed inset-0" onClick={close} />`), []);
  assert.deepEqual(idsOf(`<input className={className} {...props} />`), []);
  assert.deepEqual(idsOf(`<td>No</td>`), []);
  assert.deepEqual(
    idsOf(`<AlertDialogAction onClick={() => api.invoices.delete(id)}>Delete invoice</AlertDialogAction>`),
    [],
  );
});

test("list-rules prints the catalog", () => {
  const out = [];
  const code = runCli(["--list-rules", "--json"], { log: (line) => out.push(line), error: () => {}, cwd: root });
  assert.equal(code, 0);
  assert.deepEqual(
    JSON.parse(out.join("\n")).map((rule) => rule.id),
    patterns.map((entry) => entry.id),
  );
});

test("changed lists only code files git reports", () => {
  const files = changedFiles(root);
  assert.ok(Array.isArray(files));
  for (const file of files) assert.ok(fs.existsSync(file));
  const corpus = path.join(fixtures, "slop-admin.tsx");
  assert.ok(lintPaths([corpus], { root }).findings.length > 0);
  assert.equal(lintPaths([corpus], { root, direct: false }).findings.length, 0);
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

test("a file ignore covers the primitive and a stale one is unused", () => {
  const source = `// floorcraft-ignore-file FC-MOTION-02 the sidebar primitive animates its own width\n<aside className="transition-[width]" />`;
  const used = lintSource(source, "components/ui/sidebar.tsx", { allowFonts: [], waived: new Set() });
  assert.equal(used.findings.length, 0);
  assert.equal(used.unusedIgnores.length, 0);
  const stale = lintSource(`// floorcraft-ignore-file FC-COLOR-01 nothing here\n<div />`, "page.tsx", { allowFonts: [], waived: new Set() });
  assert.equal(stale.unusedIgnores.length, 1);
  assert.equal(stale.unusedIgnores[0].id, "FC-COLOR-01");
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
  assert.ok(ids.length >= 45 && ids.length <= 60);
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
