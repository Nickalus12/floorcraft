// floorcraft-corpus
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { renderRules } from "../catalog/render-rules.mjs";
import { changedFiles, isExcludedPath, isLooseExcludedPath, isStrictExcludedPath, lintPaths, lintSource, loadDesignContext, runCli, STATIC_IDS } from "../scripts/detect.mjs";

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
  const grid = `<div className="grid grid-cols-4"><Card>12</Card><Card>7</Card><Card>31</Card><Card>4</Card></div>`;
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
    [...patterns, ...renderRules].map((entry) => entry.id),
  );
  assert.equal(patterns.length + renderRules.length, 97);
  const text = [];
  assert.equal(runCli(["--list-rules"], { log: (line) => text.push(line), error: () => {}, cwd: root }), 0);
  assert.equal(text.length, 97);
  assert.ok(text.some((line) => line.startsWith("FC-RENDER-10 ")));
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
    result.findings.map((finding) => finding.id).filter((id) => id !== "FC-HONEST-01"),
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
  const corpus = directory.findings.filter((finding) => /(?:^|[\\/])(?:slop-[\w-]+\.tsx|ast[\\/]|rules[\\/]|tokens[\\/])/.test(finding.file));
  assert.deepEqual(corpus, []);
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
  assert.ok(ids.length >= 45 && ids.length <= 120);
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

test("an ignore names rules whose ids carry digits", () => {
  const source = `// floorcraft-ignore FC-A11Y-02 the tooltip wrapper supplies the name\n<Button size="icon"><Trash2 /></Button>`;
  for (const engine of ["regex", "auto"]) {
    const result = lintSource(source, "widget.tsx", bare, { engine });
    assert.equal(result.findings.length, 0, engine);
    assert.equal(result.unusedIgnores.length, 0, engine);
  }
});

test("the regex engine can be forced and an unknown engine is refused", () => {
  assert.equal(lintSource(`<div className="transition-all" />`, "widget.tsx", bare, { engine: "regex" }).engine, "regex");
  assert.throws(() => lintSource("<div />", "widget.tsx", bare, { engine: "bogus" }), /auto, regex or ast/);
});

const ENGINES = ["regex", "auto"];

function expectIds(cases, id) {
  for (const engine of ENGINES) {
    for (const [source, file, want] of cases) {
      const found = lintSource(source, file, bare, { engine }).findings.some((finding) => finding.id === id);
      assert.equal(found, want, `${engine} ${id} ${file} ${source}`);
    }
  }
}

test("strict and loose exclusions split unambiguous names from ambiguous ones", () => {
  for (const file of ["src/__tests__/Queue.test.tsx", "src/__mocks__/api.ts", "src/__fixtures__/a.ts", "components/StockTable.stories.tsx", "ui/Button.stories.svelte", "ui/Card.stories.vue", "src/a.spec.ts", "src/test-utils.tsx"]) {
    assert.equal(isStrictExcludedPath(file), true, file);
    assert.equal(isExcludedPath(file), true, file);
  }
  for (const file of ["app/fixtures/page.tsx", "app/(lab)/tests/[id]/page.tsx", "src/features/e2e/KeyBadge.tsx", "ui/Card-preview.tsx", "app/preview/page.tsx", "src/mock-interview/page.tsx", "src/components/mock-ups.tsx"]) {
    assert.equal(isStrictExcludedPath(file), false, file);
  }
  for (const file of ["app/fixtures/orders.ts", "src/mocks/handlers.ts", "src/mockData.ts", "spec/a.ts", "src/fixture/a.ts", "src/mock/a.ts", "cypress/support/a.ts", "src/testing/a.ts", "src/stories/Button.tsx", "playwright/a.ts", "e2e/a.ts", "tests/a.ts", ".storybook/preview.tsx", "seed/data.tsx", "db/seeds/users.ts", "src/users.seed.ts", "src/seed.ts"]) {
    assert.equal(isLooseExcludedPath(file), true, file);
    assert.equal(isExcludedPath(file), true, file);
  }
  for (const file of ["src/testimonials/Quote.tsx", "src/Latest.tsx", "app/contest/page.tsx", "src/mockup-shell/Frame.tsx", "src/EmailPreview.tsx", "ui/Card-preview.tsx", "app/preview/page.tsx", "src/MockupCard.tsx", "seedling/Card.tsx", "src/seedlings/Tree.tsx"]) {
    assert.equal(isExcludedPath(file), false, file);
  }
});

test("a directory walk skips excluded paths unless asked, counts them, and a direct path is always scanned", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-exclude-"));
  try {
    const bad = `export const A = () => <div className="transition-all" />;\n`;
    for (const file of ["src/Real.tsx", "src/__tests__/Queue.test.tsx", "src/mocks/handlers.tsx", "src/testimonials/Quote.tsx", "ui/Card-preview.tsx"]) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), bad);
    }
    const names = (options) =>
      lintPaths([dir], { root: dir, ...options })
        .findings.map((finding) => finding.file.replaceAll("\\", "/"))
        .sort();
    assert.deepEqual(names({}), ["src/Real.tsx", "src/testimonials/Quote.tsx", "ui/Card-preview.tsx"]);
    assert.equal(names({ includeTests: true }).length, 5);
    assert.equal(lintPaths([dir], { root: dir }).skipped, 2);
    assert.equal(lintPaths([dir], { root: dir, includeTests: true }).skipped, 0);
    assert.equal(lintPaths([path.join(dir, "src/__tests__/Queue.test.tsx")], { root: dir }).findings.length, 1);
    const out = [];
    const err = [];
    const io = { log: (line) => out.push(line), error: (line) => err.push(line), cwd: dir };
    assert.equal(runCli(["--json", dir], io), 2);
    const parsed = JSON.parse(out.join("\n"));
    assert.equal(parsed.findings.length, 3);
    assert.equal(parsed.skipped, 2);
    out.length = 0;
    assert.equal(runCli(["--json", "--include-tests", dir], io), 2);
    const all = JSON.parse(out.join("\n"));
    assert.equal(all.findings.length, 5);
    assert.equal(all.skipped, 0);
    err.length = 0;
    runCli([dir], io);
    assert.ok(err.some((line) => line.includes("skipped 2 test or fixture file(s); --include-tests scans them")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a directory whose files are all skipped says so", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-allskip-"));
  try {
    fs.mkdirSync(path.join(dir, "tests"), { recursive: true });
    fs.writeFileSync(path.join(dir, "tests", "a.tsx"), `export const A = () => <div className="transition-all" />;\n`);
    const err = [];
    assert.equal(runCli([dir], { log: () => {}, error: (line) => err.push(line), cwd: dir }), 0);
    assert.ok(err.join("\n").includes("0 file(s)"));
    assert.ok(err.join("\n").includes("skipped 1 test or fixture file(s)"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("build output directories are not scanned", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-build-"));
  try {
    const bad = `export const A = () => <div className="transition-all" />;\n`;
    for (const sub of [".next", "out", ".svelte-kit", ".nuxt", ".output", ".turbo", ".vercel", ".floorcraft", "floorcraft-workspace"]) {
      fs.mkdirSync(path.join(dir, sub), { recursive: true });
      fs.writeFileSync(path.join(dir, sub, "a.tsx"), bad);
    }
    const result = lintPaths([dir], { root: dir });
    assert.equal(result.filesScanned, 0);
    assert.equal(result.skipped, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("an installed copy of the skill is skipped inside a walk but scanned when passed directly", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-installed-"));
  try {
    const bad = `export const A = () => <div className="transition-all" />;\n`;
    const skill = path.join(dir, ".claude", "skills", "floorcraft");
    fs.mkdirSync(path.join(skill, "scripts"), { recursive: true });
    fs.writeFileSync(path.join(skill, "SKILL.md"), "---\nname: floorcraft\ndescription: x\n---\n# Floorcraft\n");
    fs.writeFileSync(path.join(skill, "scripts", "a.tsx"), bad);
    const other = path.join(dir, ".claude", "skills", "other");
    fs.mkdirSync(other, { recursive: true });
    fs.writeFileSync(path.join(other, "SKILL.md"), "---\nname: other\ndescription: x\n---\n");
    fs.writeFileSync(path.join(other, "b.tsx"), bad);
    fs.writeFileSync(path.join(dir, "app.tsx"), bad);
    const walked = lintPaths([dir], { root: dir });
    assert.deepEqual(walked.findings.map((finding) => finding.file.replaceAll("\\", "/")).sort(), [".claude/skills/other/b.tsx", "app.tsx"]);
    assert.equal(walked.skipped, 0);
    const direct = lintPaths([skill], { root: dir });
    assert.equal(direct.findings.length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("detect runs through a symlink into a directory whose name has a space", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-link-"));
  try {
    const spaced = path.join(dir, "with space");
    fs.mkdirSync(spaced);
    const link = path.join(spaced, "floorcraft");
    fs.symlinkSync(root, link, "dir");
    const out = execFileSync(process.execPath, [path.join(link, "scripts", "detect.mjs"), "--list-rules"], { encoding: "utf8" });
    assert.equal(out.trim().split("\n").length, patterns.length + renderRules.length);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("FC-COLOR-04 ignores spread-only rings and transparent stops", () => {
  expectIds(
    [
      [`<div className="shadow-2xl" />`, "a.tsx", true],
      [`.a { box-shadow: 0 20px 60px rgba(0,0,0,.4); }`, "a.css", true],
      [`.a { box-shadow: 0 0 24px var(--accent); }`, "a.css", true],
      [`.a { box-shadow: 0 0 0 2px var(--ring); }`, "a.css", false],
      [`.a { box-shadow: 0 0 0 1px var(--line), 0 0 0 3px var(--focus); }`, "a.css", false],
      [`@keyframes glow { from { box-shadow: 0 0 0 0 transparent; } to { opacity: 1; } }\n@media (prefers-reduced-motion: reduce) { * { animation: none; } }`, "a.css", false],
    ],
    "FC-COLOR-04",
  );
});

test("FC-A11Y-01 accepts the focus-visible and programmatic focus patterns", () => {
  expectIds(
    [
      [`button { outline: none; }`, "a.css", true],
      [`<button className="outline-none">Save</button>`, "a.tsx", true],
      [`.link:focus { outline: 0; }`, "a.css", true],
      [`:focus:not(:focus-visible) { outline: none; }`, "a.css", false],
      [`[tabindex="-1"]:focus { outline: none; }`, "a.css", false],
      [`<button className="outline-none focus-visible:ring-2">Save</button>`, "a.tsx", false],
    ],
    "FC-A11Y-01",
  );
});

test("FC-COLOR-03 skips token files, masks and fades", () => {
  expectIds(
    [
      [`<p style={{ color: "#fff" }}>x</p>`, "Card.tsx", true],
      [`.a { background: #000; }`, "page.module.css", true],
      [`export const palette = { ink: "#000" };`, "src/brand.ts", false],
      [`.a { mask-image: linear-gradient(#000, transparent); }`, "a.css", false],
      [`.a { background: linear-gradient(#fff, transparent); }`, "a.css", false],
      [`:root { --paper: #fff; }`, "theme.css", false],
      [`const a = { ink: "#000" };`, "src/brand.ts", true],
    ],
    "FC-COLOR-03",
  );
});

test("FC-COPY-02 reports the element, not the class definition", () => {
  expectIds(
    [
      [`<p className="eyebrow">Overview</p><h1>Fleet</h1>`, "a.tsx", true],
      [`<span className="kicker">Reports</span><h2>Reports</h2>`, "a.tsx", true],
      [`<Eyebrow>Q3</Eyebrow><h2>Quarter</h2>`, "a.tsx", true],
      [`.eyebrow { font-size: 12px; }`, "a.css", false],
      [`h2:not(.eyebrow) { margin: 0; }`, "a.css", false],
      [`<p className="text-sm">3 connected</p><h1>Fleet</h1>`, "a.tsx", false],
    ],
    "FC-COPY-02",
  );
});

test("FC-TYPE-03 skips @font-face blocks", () => {
  expectIds(
    [
      [`@font-face { font-family: "Inter"; src: url(a.woff2); }`, "a.css", false],
      [`body { font-family: "Inter", sans-serif; }`, "a.css", true],
    ],
    "FC-TYPE-03",
  );
});

test("FC-TYPE-04 allows mono on figures and code, and flags it on labels", () => {
  expectIds(
    [
      [`<a className="font-mono uppercase tracking-wide">Docs</a>`, "a.tsx", true],
      [`<h2 className="font-mono">Settings</h2>`, "a.tsx", true],
      [`<label className="font-mono">Email</label>`, "a.tsx", true],
      [`<table><tbody><tr><td className="font-mono">{row.sku}</td></tr></tbody></table>`, "a.tsx", false],
      [`<span className="timer font-mono">00:12</span>`, "a.tsx", false],
      [`<code className="font-mono">PO-20931</code>`, "a.tsx", false],
    ],
    "FC-TYPE-04",
  );
});

const CARDS = (n) => Array.from({ length: n }, (_, i) => `<Card>{v${i}}</Card>`).join("");

test("FC-COPY-08 flags a greeting used as a title", () => {
  expectIds(
    [
      [`<h1>Welcome back, {user.name}</h1>`, "app/page.tsx", true],
      ["<PageHeader title={`Good morning, ${name}`} />", "app/page.tsx", true],
      [`const label = hour < 12 ? "Good morning" : "Good afternoon";`, "app/page.tsx", true],
      [`<p>Here’s what’s happening today.</p>`, "app/page.tsx", true],
      [`<h1>Welcome back, {user.name}</h1>`, "app/login/page.tsx", false],
      [`<h1>Welcome back</h1>`, "app/page.tsx", false],
      [`<h2>Hello world example</h2>`, "app/page.tsx", false],
      [`<MenuItem>Hi, {name}</MenuItem>`, "app/page.tsx", false],
    ],
    "FC-COPY-08",
  );
});

test("FC-COPY-09 flags exclamations, successfully and apologies", () => {
  expectIds(
    [
      [`toast.success("Label printed successfully");`, "a.tsx", true],
      [`<h2>All caught up!</h2>`, "a.tsx", true],
      [`toast.error("Oops, try again");`, "a.tsx", true],
      [`toast.success("Changes saved.");`, "a.tsx", false],
      [`if (!ready) return null;`, "a.tsx", false],
      [`<p>Troubleshooting the oops handler</p>`, "a.tsx", false],
      [`const ok = a !== "b" && !done;`, "a.tsx", false],
    ],
    "FC-COPY-09",
  );
});

test("FC-COPY-10 flags a count with a fixed plural", () => {
  expectIds(
    [
      [`<span>{rows.length} results</span>`, "a.tsx", true],
      [`<p>{count} members</p>`, "a.tsx", true],
      [`<table><tbody><tr><td>{stops.size} stops</td></tr></tbody></table>`, "a.tsx", true],
      [`<span>{n} {n === 1 ? "item" : "items"}</span>`, "a.tsx", false],
      [`<p>{t("members", { count })}</p>`, "a.tsx", false],
      [`<td>{total} USD</td>`, "a.tsx", false],
    ],
    "FC-COPY-10",
  );
});

test("FC-MOTION-07 flags a count-up on mount", () => {
  expectIds(
    [
      [`<CountUp end={total} duration={1.2} />`, "a.tsx", true],
      [`<NumberTicker value={queued} />`, "a.tsx", true],
      [`<AnimatedNumber value={n} durationMs={320} />`, "a.tsx", true],
      [`<AnimatedNumber value={n} durationMs={0} />`, "a.tsx", false],
      [`<NumberFlow value={n} />`, "a.tsx", false],
      [`<Counter count={3} />`, "a.tsx", false],
      [`<StockTicker symbol="ACME" />`, "a.tsx", false],
    ],
    "FC-MOTION-07",
  );
});

test("FC-CHROME-06 flags an edge stripe on a rounded card", () => {
  expectIds(
    [
      [`<div className="rounded-lg border-l-4 border-sky-500 p-4">x</div>`, "a.tsx", true],
      [`.notice { border-radius: 8px; border-left: 4px solid var(--accent); }`, "a.css", true],
      [`.panel { border-radius: 6px; box-shadow: inset 4px 0 0 var(--brand); }`, "a.css", true],
      [`tr.selected td { box-shadow: inset 2px 0 0 var(--accent); }`, "a.css", false],
      [`.event { border-radius: 4px; border-left: 3px solid var(--source-color); }`, "a.css", false],
      [`blockquote { border-left: 3px solid var(--line); }`, "a.css", false],
    ],
    "FC-CHROME-06",
  );
});

test("FC-CHROME-06 flags an inset stripe layer inside a multi-layer shadow", () => {
  expectIds(
    [
      [`.tank { border-radius: 8px; }\n.tank[data-flag="temp"] { box-shadow: inset 3px 0 0 var(--temp), 0 1px 2px rgba(0, 0, 0, 0.08); }`, "a.css", true],
      [`.card { border-radius: 8px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08), inset 4px 0 0 oklch(0.6 0.2 30); }`, "a.css", true],
      [`.card { border-radius: 8px; box-shadow: inset 0 0 0 1px var(--line), 0 1px 2px rgba(0, 0, 0, 0.08); }`, "a.css", false],
      [`.card { border-radius: 8px; box-shadow: inset 4px 0 6px var(--shade), 0 1px 2px rgba(0, 0, 0, 0.08); }`, "a.css", false],
      [`.card { box-shadow: inset 4px 0 0 var(--brand), 0 1px 2px rgba(0, 0, 0, 0.08); }`, "a.css", false],
      [`.row { border-radius: 4px; }\n.row[aria-selected="true"] { box-shadow: inset 3px 0 0 var(--accent), 0 1px 2px rgba(0, 0, 0, 0.08); }`, "a.css", false],
    ],
    "FC-CHROME-06",
  );
  for (const engine of ENGINES) {
    const bad = lintPaths([path.join(fixtures, "rules", "FC-CHROME-06", "bad-layered.tsx")], { root, engine }).findings.map((finding) => finding.id);
    const good = lintPaths([path.join(fixtures, "rules", "FC-CHROME-06", "good-layered.tsx")], { root, engine }).findings.map((finding) => finding.id);
    assert.ok(bad.includes("FC-CHROME-06"), `${engine} layered bad`);
    assert.ok(!good.includes("FC-CHROME-06"), `${engine} layered good`);
  }
});

test("FC-MOTION-05 flags a hover lift on something inert", () => {
  expectIds(
    [
      [`<div className="rounded-md border p-4 hover:-translate-y-1">Late shipments</div>`, "a.tsx", true],
      [`<article className="hover:scale-105 hover:shadow-xl">x</article>`, "a.tsx", true],
      [`.tile:hover { transform: translateY(-2px); }`, "a.css", true],
      [`<a href="/x" className="hover:-translate-y-0.5">x</a>`, "a.tsx", false],
      [`<Card onClick={open} className="hover:shadow-md">x</Card>`, "a.tsx", false],
      [`tr:hover { background: var(--hover); }`, "a.css", false],
      [`<Link to="/a">\n<div className="hover:scale-105">x</div>\n</Link>`, "a.tsx", false],
      [`.btn:hover { transform: scale(1.02); }`, "a.css", false],
    ],
    "FC-MOTION-05",
  );
});

test("FC-STRUCT-05 flags equal metric tiles with nothing to scan", () => {
  expectIds(
    [
      [`<div className="grid grid-cols-4">${CARDS(4)}</div>`, "app/page.tsx", true],
      [`<div className="grid gap-4 md:grid-cols-3"><Stat>{a}</Stat><Stat>{b}</Stat><Stat>{c}</Stat></div>`, "app/page.tsx", true],
      [`<style>{\`.kpis { display: grid; grid-template-columns: repeat(4, 1fr); }\`}</style><div className="kpis"><div className="kpi">12</div><div className="kpi">7</div><div className="kpi">31</div><div className="kpi">4</div></div>`, "app/page.tsx", true],
      [`<div className="grid grid-cols-4">${CARDS(4)}</div><Table />`, "app/page.tsx", false],
      [`<div className="grid grid-cols-4"><img src="a" /><img src="b" /><img src="c" /><img src="d" /></div>`, "app/page.tsx", false],
      [`<div className="grid grid-cols-4"><label>A<input /></label><label>B<input /></label><label>C<input /></label><label>D<input /></label></div>`, "app/page.tsx", false],
      [`<div className="grid grid-cols-4">${CARDS(2)}</div>`, "app/page.tsx", false],
    ],
    "FC-STRUCT-05",
  );
  expectIds([[`<div className="grid grid-cols-4">${CARDS(4)}</div>`, "app/page.tsx", false]], "FC-STRUCT-02");
});

test("FC-HONEST-01 flags an invented delta and copied sample names", () => {
  expectIds(
    [
      [`<p>+20.1% from last month</p>`, "a.tsx", true],
      [`<Stat delta="+12% vs last week" />`, "a.tsx", true],
      [`const d = "−4.5% compared to prior period";`, "a.tsx", true],
      [`<td>Harbor & Pine</td>`, "a.tsx", true],
      [`const row = { name: "Northwind Traders" };`, "a.tsx", true],
      [`<p>Lorem ipsum dolor sit amet</p>`, "a.tsx", true],
      ["<p>{`${delta}% from last month`}</p>", "a.tsx", false],
      [`<p>{pct} vs last week</p>`, "a.tsx", false],
      [`<p>Up 6% from April.</p>`, "a.tsx", false],
      [`<td>Harbour Pine Lumber</td>`, "a.tsx", false],
      [`import { north } from "./wind";`, "a.tsx", false],
      [`// floorcraft-corpus\n<td>Harbor & Pine</td>`, "a.tsx", false],
    ],
    "FC-HONEST-01",
  );
});

test("FC-TYPE-01 flags tracked caps labels", () => {
  expectIds(
    [
      [`.eyebrow { text-transform: uppercase; letter-spacing: .12em; }`, "a.css", true],
      [`<p className="text-xs uppercase tracking-widest">Open</p>`, "a.tsx", true],
      [`.meta { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }`, "a.css", true],
      [`<kbd className="uppercase">k</kbd>`, "a.tsx", false],
      [`abbr { text-transform: uppercase; }`, "a.css", false],
      [`th { text-transform: uppercase; }`, "a.css", false],
    ],
    "FC-TYPE-01",
  );
});

test("FC-COLOR-09 flags gradient bars and meters", () => {
  expectIds(
    [
      [`.progress-fill { background: linear-gradient(90deg, var(--a), var(--b)); }`, "a.css", true],
      [`<div role="progressbar" className="bg-gradient-to-r from-primary to-primary/60 h-2" />`, "a.tsx", true],
      [`.meter-bar { background: linear-gradient(to right, #4ade80, #22c55e); }`, "a.css", true],
      [`.progress-fill { background: var(--accent); }`, "a.css", false],
      [`.track { mask-image: linear-gradient(90deg, #000, transparent); }`, "a.css", false],
      [`.shimmer { background: linear-gradient(90deg, #eee, #f8f8f8, #eee); }`, "a.css", false],
      [`.sidebar { background: linear-gradient(90deg, #eee, #fff); }`, "a.css", false],
    ],
    "FC-COLOR-09",
  );
});

test("FC-COPY-03 flags filler control labels", () => {
  expectIds(
    [
      [`<button>Submit</button>`, "a.tsx", true],
      [`<a href="/docs">Click here</a>`, "a.tsx", true],
      [`<p>Read the guide <a href="/g">here</a></p>`, "a.tsx", true],
      [`<button>Submit timesheet</button>`, "a.tsx", false],
      [`<button>Continue</button>`, "a.tsx", false],
      [`<p>Click here to expand is not a label</p>`, "a.tsx", false],
    ],
    "FC-COPY-03",
  );
});

test("FC-COPY-01 flags more filler phrases", () => {
  expectIds(
    [
      [`<p>AI-powered routing for your fleet</p>`, "a.tsx", true],
      [`<h2>Take dispatch to the next level</h2>`, "a.tsx", true],
      [`<p>Your all-in-one platform</p>`, "a.tsx", true],
      [`<p>Leverage ratio: 2.1</p>`, "a.tsx", false],
      [`<p>Routes are planned by a model; check them before dispatch.</p>`, "a.tsx", false],
      [`<td>Cutting edge radius</td>`, "a.tsx", false],
    ],
    "FC-COPY-01",
  );
});

test("FC-COLOR-06 does not read sans-serif as serif", () => {
  const palette = `.a { background: #F4F1EA; color: #D97757; }\n`;
  expectIds(
    [
      [`${palette}.b { font-family: Georgia, serif; }`, "a.css", true],
      [`${palette}<p className="font-serif">x</p>`, "a.tsx", true],
      [`${palette}.b { font-family: Fraunces, system-ui; }`, "a.css", true],
      [`${palette}.b { font-family: "Source Sans 3", sans-serif; }`, "a.css", false],
      [`.b { font-family: Georgia, serif; }`, "a.css", false],
      [`.a { color: #D97757; }`, "a.css", false],
    ],
    "FC-COLOR-06",
  );
});

const NEW_IDS = ["FC-COPY-08", "FC-COPY-09", "FC-COPY-10", "FC-MOTION-07", "FC-CHROME-06"];

test("every new static rule has a failing and a passing fixture", () => {
  for (const id of NEW_IDS) {
    for (const engine of ENGINES) {
      const bad = lintPaths([path.join(fixtures, "rules", id, "bad.tsx")], { root, engine }).findings.map((finding) => finding.id);
      const good = lintPaths([path.join(fixtures, "rules", id, "good.tsx")], { root, engine }).findings.map((finding) => finding.id);
      assert.ok(bad.includes(id), `${engine} ${id} bad`);
      assert.ok(!good.includes(id), `${engine} ${id} good`);
    }
  }
});

test("the slop fixture trips the new rules and the retired rule is gone", () => {
  const ids = new Set(lintPaths([path.join(fixtures, "slop-admin.tsx")], { root }).findings.map((finding) => finding.id));
  for (const id of [...NEW_IDS, "FC-MOTION-05", "FC-STRUCT-05", "FC-HONEST-01"]) assert.ok(ids.has(id), id);
  assert.ok(!ids.has("FC-STRUCT-02"));
});

test("DESIGN.md color tokens exempt matching hex values from FC-COLOR-03", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-color-tokens-"));
  try {
    fs.writeFileSync(path.join(dir, "DESIGN.md"), "---\nversion: alpha\nname: Mono\ncolors:\n  surface: \"#ffffff\"\n---\n");
    fs.writeFileSync(path.join(dir, "Card.tsx"), `export const C = () => <div style={{ background: "#fff", color: "#000" }}>x</div>;\n`);
    const hits = lintPaths([path.join(dir, "Card.tsx")], { root: dir }).findings.filter((finding) => finding.id === "FC-COLOR-03");
    assert.equal(hits.length, 1);
    fs.writeFileSync(path.join(dir, "PureWhite.tsx"), `export const W = () => <div style={{ background: "#fff" }}>x</div>;\n`);
    const clean = lintPaths([path.join(dir, "PureWhite.tsx")], { root: dir }).findings.filter((finding) => finding.id === "FC-COLOR-03");
    assert.equal(clean.length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("FC-TYPE-03 handles allowFonts metacharacters and checks every default font on a line", () => {
  const context = { allowFonts: ["Inter", "Font (Pro)+"], waived: new Set() };
  assert.deepEqual(idsOf(`body { font-family: "Inter", sans-serif; }`, "a.css", context), []);
  assert.deepEqual(idsOf(`body { font-family: "Inter", "Roboto", sans-serif; }`, "a.css", context), ["FC-TYPE-03"]);
});

test("FC-TYPE-02 does not double-report or flag a whole italic heading", () => {
  for (const engine of ENGINES) {
    assert.deepEqual(lintSource(`<h1 className="italic">Quarterly report</h1>`, "a.tsx", bare, { engine }).findings.map((finding) => finding.id), [], engine);
    assert.deepEqual(lintSource(`<h1>Ship <em>faster</em> today</h1>`, "a.tsx", bare, { engine }).findings.map((finding) => finding.id), ["FC-TYPE-02"], engine);
  }
});

test("every static rule has a passing and failing per-rule fixture under both engines", () => {
  for (const id of STATIC_IDS) {
    const folder = path.join(fixtures, "rules", id);
    const files = fs.readdirSync(folder);
    const bad = path.join(folder, files.find((name) => name.startsWith("bad.")));
    const good = path.join(folder, files.find((name) => name.startsWith("good.")));
    for (const engine of ENGINES) {
      assert.ok(lintPaths([bad], { root, direct: true, engine }).findings.some((finding) => finding.id === id), `${engine} ${id} bad`);
      assert.ok(!lintPaths([good], { root, direct: true, engine }).findings.some((finding) => finding.id === id), `${engine} ${id} good`);
    }
  }
});

test("modern Tailwind v4, Base UI, Vue, Svelte, Astro and real-world bug fixes hold", () => {
  expectIds(
    [
      [`<button className="focus-visible:outline-none">Save</button>`, "a.tsx", true],
      [`<button className="outline-hidden">Save</button>`, "a.tsx", true],
      [`<button className="outline-hidden focus-visible:ring-2">Save</button>`, "a.tsx", false],
      [`a:focus-visible {\n  outline: none;\n}\na:focus-visible::after {\n  outline: 2px solid var(--focus);\n}`, "a.css", false],
      [`button {\n  outline: none;\n}\nbutton:focus-visible {\n  outline: 2px solid var(--focus);\n}`, "a.css", false],
    ],
    "FC-A11Y-01",
  );
  expectIds(
    [
      [`<span className="animate-bounce">New</span>`, "a.tsx", true],
      [`.bounce-rate { transition: opacity 150ms ease-out; }`, "a.css", false],
    ],
    "FC-MOTION-06",
  );
  expectIds(
    [
      [`<div className="mt-3 flex h-2 overflow-hidden rounded-full bg-field" role="img" aria-label="40% used" />`, "a.tsx", false],
      [`<span className="h-0.5 w-2 rounded-full bg-accent" />`, "a.tsx", false],
      [`<span className="h-2 w-2 rounded-full bg-neg" />\nSync delayed`, "a.tsx", false],
    ],
    "FC-CHROME-03",
  );
  expectIds(
    [
      [`<nav><ul><li>Orders</li></ul></nav><div className="grid grid-cols-4">${CARDS(4)}</div>`, "app/page.tsx", true],
      [`const table = useTable(opts);\n<div className="grid grid-cols-4">${CARDS(4)}</div>`, "app/page.tsx", false],
    ],
    "FC-STRUCT-05",
  );
  expectIds(
    [
      [`<div className="rounded-lg border-l-4 border-l-sky-500 p-4">x</div>`, "a.tsx", true],
      [`<div className="rounded-lg border-l-4 border-l-primary p-4">x</div>`, "a.tsx", true],
    ],
    "FC-CHROME-06",
  );
  expectIds(
    [
      [`<h1 className="text-4xl uppercase tracking-[-0.02em]">Dispatch</h1>`, "a.tsx", false],
      [`<span className="text-xs uppercase tracking-widest">Dispatch</span>`, "a.tsx", true],
    ],
    "FC-TYPE-01",
  );
  expectIds(
    [
      [`<button className="rounded-md bg-indigo-600 p-2">Save</button>`, "a.tsx", false],
      [`<div className="rounded-lg bg-indigo-100 size-10"><Bell /></div>`, "a.tsx", true],
    ],
    "FC-ICON-02",
  );
  expectIds(
    [
      [`<div className="rounded-xl border p-6">\n  <a href="/" className="rounded-xl border px-4 py-2">Log in</a>\n</div>`, "a.tsx", false],
      [`<div className="rounded-xl border p-6">\n  <button className="rounded-xl border px-4 py-2">Save</button>\n</div>`, "a.tsx", false],
    ],
    "FC-NEST-01",
  );
  expectIds(
    [
      [`<div className="hover:-translate-y-1" render={<a href="/x" />}>Open</div>`, "a.tsx", false],
      [`<div class="hover:-translate-y-1" @click="open">Open</div>`, "a.vue", false],
      [`<div class="hover:-translate-y-1" on:click={open}>Open</div>`, "a.svelte", false],
      [`<RouterLink to="/x" class="hover:-translate-y-1">Open</RouterLink>`, "a.vue", false],
    ],
    "FC-MOTION-05",
  );
  expectIds(
    [
      [`const [state, action] = useActionState(save, null);\n<p>Message sent</p>`, "a.tsx", false],
      [`const m = useMutation(save);\n<p>Thanks for subscribing</p>`, "a.tsx", false],
    ],
    "FC-HONEST-02",
  );
  expectIds(
    [
      [`const name = event.name.split("·").pop();`, "a.tsx", false],
    ],
    "FC-CHROME-02",
  );
  expectIds(
    [
      [`<div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />`, "a.tsx", false],
      [`.card {\n  backdrop-filter: blur(12px);\n  background: rgba(255, 255, 255, 0.4);\n}`, "a.css", true],
    ],
    "FC-COLOR-02",
  );
  expectIds(
    [
      [`<div style={{ color: "oklch(1 0 0)" }}>x</div>`, "a.tsx", true],
      [`<div style={{ color: "rgb(0, 0, 0)" }}>x</div>`, "a.tsx", true],
      [`@theme {\n  --color-paper: #ffffff;\n  --color-ink: #000000;\n}`, "src/index.css", false],
    ],
    "FC-COLOR-03",
  );
  expectIds(
    [
      [`.bar { background: repeating-linear-gradient(90deg, var(--c) 0 2px, transparent 2px 5px); }`, "a.css", false],
      [`<div role="progressbar" className="bg-linear-to-r from-primary to-primary/60 h-2" />`, "a.tsx", true],
    ],
    "FC-COLOR-09",
  );
  expectIds(
    [
      [`{count > 1 && <Chip>{count} accounts</Chip>}`, "a.tsx", false],
      ["const s = `${rows.length} checks`;", "a.tsx", true],
      [`const a = n === 1 ? "x" : "xs";\n\n\n<span>{rows.length} loans</span>`, "a.tsx", true],
    ],
    "FC-COPY-10",
  );
  expectIds(
    [
      [`--font-sans: -apple-system, Roboto, sans-serif;`, "a.css", true],
    ],
    "FC-TYPE-03",
  );
  expectIds(
    [
      [`<div className="rounded-4xl p-4">x</div>`, "a.astro", true],
    ],
    "FC-RADIUS-01",
  );
  expectIds(
    [
      [`<tr onClick={() => open(row)}><td><button type="button" onClick={() => open(row)}>Open</button></td></tr>`, "a.tsx", false],
    ],
    "FC-A11Y-05",
  );
  expectIds(
    [
      [`<button type="submit" hidden aria-hidden tabIndex={-1} />`, "a.tsx", false],
    ],
    "FC-A11Y-02",
  );
  expectIds(
    [
      [`<Field.Root name="email"><input name="email" /></Field.Root>`, "a.tsx", false],
      [`<input type="file" className="sr-only" aria-hidden />`, "a.tsx", false],
    ],
    "FC-A11Y-04",
  );
  const iconOnly = lintSource(`import { Bell } from "lucide-react";\nimport { IconBell } from "@tabler/icons-react";\nexport const X = () => <Bell />;`, "a.tsx", bare);
  assert.deepEqual(iconOnly.findings.map((finding) => finding.id), ["FC-ICON-03"]);
  assert.equal(iconOnly.findings[0].tier, "finish");
});

test("finish-only static findings exit 0 in CLI", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-finish-cli-"));
  try {
    const file = path.join(dir, "icons.tsx");
    fs.writeFileSync(file, `import { Bell } from "lucide-react";\nimport { IconBell } from "@tabler/icons-react";\nexport const X = () => <Bell />;\n`);
    const out = [];
    const err = [];
    const code = runCli([file], { log: (line) => out.push(line), error: (line) => err.push(line), cwd: dir });
    assert.equal(code, 0);
    assert.match(out.join("\n"), /FC-ICON-03/);
    assert.match(err.join("\n"), /1 finish/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("DESIGN.md scan include and exclude override directory walk defaults", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-scan-walk-"));
  try {
    const bad = `export const A = () => <div className="transition-all" />;\n`;
    fs.writeFileSync(
      path.join(dir, "DESIGN.md"),
      "---\nversion: alpha\nname: Lab\nscan:\n  include:\n    - app/tests/**\n  exclude:\n    - src/generated/**\n---\n",
    );
    for (const file of ["app/tests/Lab.tsx", "src/generated/Gen.tsx", "src/App.tsx", "src/mocks/m.tsx"]) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), bad);
    }
    const result = lintPaths([dir], { root: dir });
    const files = result.findings.map((f) => f.file.replaceAll("\\", "/")).sort();
    assert.deepEqual(files, ["app/tests/Lab.tsx", "src/App.tsx"]);
    assert.equal(result.skipped, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
