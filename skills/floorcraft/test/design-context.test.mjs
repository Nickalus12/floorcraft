import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { checkDesign, fontFamilies, loadDesignContext, matchesScanPattern, normalizeHex, parseYamlSubset, resolveToken, runCli, tokenColorSet } from "../scripts/design-context.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, "..", "fixtures", "designmd");
const brand = path.join(here, "..", "fixtures", "brand");
const template = path.join(here, "..", "templates");
const dashboard = path.join(here, "..", "..", "..", "dashboard");

function run(args) {
  const out = [];
  const err = [];
  const code = runCli(args, { log: (line) => out.push(line), error: (line) => err.push(line), cwd: fixtures, exit: () => {} });
  return { code, out: out.join("\n"), err: err.join("\n") };
}

test("the yaml subset reads maps, lists, quotes, flow lists, and comments", () => {
  const { data, duplicates } = parseYamlSubset(`name: X # note
colors:
  primary: "#2F5D50"
  group:
    light: '#fff'
list:
  - one
  - section: Voice
    reason: later
flow: [a, b]
size: 14
`);
  assert.deepEqual(duplicates, []);
  assert.equal(data.name, "X");
  assert.equal(data.colors.primary, "#2F5D50");
  assert.equal(data.colors.group.light, "#fff");
  assert.deepEqual(data.list, ["one", { section: "Voice", reason: "later" }]);
  assert.deepEqual(data.flow, ["a", "b"]);
  assert.equal(data.size, 14);
});

test("the spec parser returns flattened tokens and the source", () => {
  const context = loadDesignContext(path.join(fixtures, "spec"));
  assert.equal(context.source, "spec");
  assert.equal(context.tokens.name, "Fixture spec");
  assert.equal(context.tokens.colors.primary, "#2F5D50");
  assert.equal(context.tokens.colors["brand.light"], "#ABC");
  assert.equal(context.tokens.typography.body.fontSize, "14px");
  assert.equal(context.tokens.rounded.control, "6px");
});

test("fonts derive from typography tokens and the allowlist, without generics", () => {
  const context = loadDesignContext(path.join(fixtures, "spec"));
  assert.deepEqual(context.allowFonts.slice().sort(), ["IBM Plex Mono", "Inter", "Space Grotesk"]);
  assert.deepEqual(fontFamilies('"Inter", system-ui, sans-serif'), ["Inter"]);
});

test("waived keeps working in the spec format", () => {
  const context = loadDesignContext(path.join(fixtures, "spec"));
  assert.ok(context.waived.has("FC-RADIUS-01"));
  assert.equal(context.waivers[0].reason, "the wordmark tile is a circle on purpose");
});

test("the legacy parser keeps allowFonts and waived and reports no tokens", () => {
  for (const dir of [path.join(fixtures, "legacy"), brand]) {
    const context = loadDesignContext(dir);
    assert.equal(context.source, "legacy");
    assert.deepEqual(context.allowFonts, ["Inter"]);
    assert.ok(context.waived.has("FC-RADIUS-01"));
    assert.deepEqual(context.tokens.colors, {});
  }
});

test("a missing file returns source none with empty fields", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-design-"));
  const context = loadDesignContext(dir);
  assert.equal(context.source, "none");
  assert.deepEqual(context.allowFonts, []);
  assert.equal(context.waived.size, 0);
  assert.equal(context.file, null);
});

test("the lookup walks up to a parent DESIGN.md", () => {
  const context = loadDesignContext(path.join(fixtures, "spec", "nested", "deeper"));
  assert.equal(context.source, "spec");
});

test("references and hex normalization resolve for the detector", () => {
  const context = loadDesignContext(path.join(fixtures, "spec"));
  assert.equal(resolveToken(context.tokens, "{colors.accent-alias}"), "#2F5D50");
  assert.equal(normalizeHex("#ABC"), "#aabbcc");
  assert.equal(normalizeHex("red"), null);
  const set = tokenColorSet(context.tokens);
  assert.ok(set.has("#2f5d50"));
  assert.ok(set.has("#aabbcc"));
  assert.ok(!set.has("#ffffff"));
});

test("the template, the dashboard, and the spec fixture are clean", () => {
  for (const dir of [template, dashboard, path.join(fixtures, "spec")]) {
    const context = loadDesignContext(dir);
    assert.equal(context.source, "spec");
    assert.deepEqual(checkDesign(context), []);
  }
  assert.deepEqual(loadDesignContext(template).allowFonts.slice().sort(), []);
});

test("check passes on a spec file and prints the lint command", () => {
  const result = run(["check", "spec"]);
  assert.equal(result.code, 0);
  assert.match(result.out, /format: spec/);
  assert.match(result.out, /colors 5/);
  assert.match(result.out, /npx @google\/design\.md lint .*DESIGN\.md/);
});

test("check passes on a legacy file and says so", () => {
  const result = run(["check", "legacy"]);
  assert.equal(result.code, 0);
  assert.match(result.out, /format: legacy/);
  assert.match(result.out, /waivers: FC-RADIUS-01/);
});

test("check flags a palette over ten and more than two families", () => {
  const result = run(["check", "too-many"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /palette has 11 named colors/);
  assert.match(result.out, /typography uses 3 families/);
});

test("check flags a waiver with no reason and a waiver for a floor rule", () => {
  const result = run(["check", "waiver-problems"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /FC-RADIUS-01 has no reason/);
  assert.match(result.out, /FC-COLOR-01 is a floor rule and cannot be waived/);
  assert.match(result.out, /FC-TYPE-02 is a floor rule/);
  assert.doesNotMatch(result.out, /FC-TYPE-02 has no reason/);
});

test("check flags a duplicate top-level key", () => {
  const result = run(["check", "dup-key"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /duplicate top-level key: colors/);
});

test("check exits 1 with no file and on bad usage", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-design-"));
  const missing = run(["check", dir]);
  assert.equal(missing.code, 1);
  assert.match(missing.err, /no DESIGN\.md/);
  assert.equal(run(["bogus"]).code, 1);
});

test("check --json is parseable", () => {
  const result = run(["check", "too-many", "--json"]);
  assert.equal(result.code, 2);
  const parsed = JSON.parse(result.out);
  assert.equal(parsed.source, "spec");
  assert.equal(parsed.problems.length, 2);
});

test("DESIGN.md scan include and exclude patterns parse and match paths", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-scan-"));
  try {
    fs.writeFileSync(
      path.join(dir, "DESIGN.md"),
      "---\nversion: alpha\nname: Lab\nscan:\n  include:\n    - app/tests/**\n  exclude:\n    - src/generated/**\n    - vendor/legacy.tsx\n---\n",
    );
    const ctx = loadDesignContext(dir);
    assert.deepEqual(ctx.scan.include, ["app/tests/**"]);
    assert.deepEqual(ctx.scan.exclude, ["src/generated/**", "vendor/legacy.tsx"]);
    assert.equal(matchesScanPattern("app/tests/LabPage.tsx", "app/tests/**"), true);
    assert.equal(matchesScanPattern("src/generated/ui/Table.tsx", "src/generated/**"), true);
    assert.equal(matchesScanPattern("vendor/legacy.tsx", "vendor/legacy.tsx"), true);
    assert.equal(matchesScanPattern("src/app/Page.tsx", "src/generated/**"), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
