import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { detectToSarif, renderToSarif } from "../scripts/sarif.mjs";
import { runCli as detectCli } from "../scripts/detect.mjs";
import { generateSeed, HUE_BUCKETS, runCli as seedCli } from "../scripts/seed.mjs";

test("detectToSarif produces valid SARIF 2.1.0 without security-severity", () => {
  const sarif = detectToSarif({
    findings: [
      { id: "FC-A11Y-01", tier: "floor", file: "src\\Button.tsx", line: 12, message: "Focus outline removed.", evidence: "outline-none" },
      { id: "FC-RADIUS-01", tier: "reflex", file: "./src/Card.tsx", line: 4, message: "Large radius.", evidence: "rounded-3xl" },
      { id: "FC-ICON-03", tier: "finish", file: "src/Nav.tsx", line: 2, message: "Icons from more than one set.", evidence: "tabler" },
    ],
    unusedIgnores: [{ id: "FC-COLOR-01", file: "src/Hero.tsx", line: 7 }],
    errors: [],
  });
  assert.equal(sarif.version, "2.1.0");
  const run = sarif.runs[0];
  assert.equal(run.tool.driver.name, "Floorcraft");
  assert.equal(run.invocations[0].executionSuccessful, true);
  assert.equal(run.results.length, 4);
  const ruleIds = new Set(run.tool.driver.rules.map((r) => r.id));
  for (const res of run.results) assert.ok(ruleIds.has(res.ruleId), res.ruleId);
  for (const rule of run.tool.driver.rules) {
    assert.ok(rule.shortDescription?.text);
    assert.ok(rule.fullDescription?.text);
    assert.ok(rule.help?.text);
    assert.ok(rule.help?.markdown);
    assert.ok(!Object.hasOwn(rule.properties, "security-severity"));
    assert.ok(["error", "warning", "recommendation"].includes(rule.properties["problem.severity"]));
  }
  assert.equal(run.results[0].level, "error");
  assert.equal(run.results[0].locations[0].physicalLocation.artifactLocation.uri, "src/Button.tsx");
  assert.equal(run.results[0].locations[0].physicalLocation.artifactLocation.uriBaseId, "%SRCROOT%");
  assert.equal(run.results[1].level, "warning");
  assert.equal(run.results[1].locations[0].physicalLocation.artifactLocation.uri, "src/Card.tsx");
  assert.equal(run.results[2].level, "note");
  assert.equal(run.results[3].ruleId, "FC-IGNORE");
});

test("detectToSarif emits clean empty results and marks executionSuccessful false on errors", () => {
  const clean = detectToSarif({ findings: [], unusedIgnores: [], errors: [] });
  assert.deepEqual(clean.runs[0].results, []);
  assert.equal(clean.runs[0].invocations[0].executionSuccessful, true);

  const failed = detectToSarif({ findings: [], unusedIgnores: [], errors: [{ file: "missing.tsx", message: "Target does not exist." }] });
  assert.equal(failed.runs[0].invocations[0].executionSuccessful, false);
  assert.equal(failed.runs[0].invocations[0].toolExecutionNotifications.length, 1);
});

test("renderToSarif skips waived findings and includes selectors and viewports", () => {
  const sarif = renderToSarif({
    targets: [
      {
        url: "http://localhost:3000/orders",
        slug: "orders",
        viewport: { name: "mobile" },
        findings: [
          { id: "FC-RENDER-01", tier: "floor", message: "Low contrast", selector: "p.muted", detail: "ratio 2.1" },
          { id: "FC-RENDER-05", tier: "reflex", message: "Small target", selector: "button.x", detail: "16x16", waived: true, waiver: "toolbar" },
        ],
      },
    ],
  });
  assert.equal(sarif.runs[0].results.length, 1);
  assert.equal(sarif.runs[0].results[0].ruleId, "FC-RENDER-01");
  assert.equal(sarif.runs[0].results[0].locations[0].logicalLocations[0].name, "p.muted");
  assert.equal(sarif.runs[0].results[0].properties.viewport, "mobile");
});

test("detect CLI --sarif prints valid SARIF 2.1.0", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-sarif-cli-"));
  try {
    const file = path.join(dir, "bad.tsx");
    fs.writeFileSync(file, `export const B = () => <button className="outline-none">Save</button>;\n`);
    const out = [];
    const code = detectCli(["--sarif", file], { log: (line) => out.push(line), error: () => {}, cwd: dir });
    assert.equal(code, 2);
    const parsed = JSON.parse(out.join("\n"));
    assert.equal(parsed.version, "2.1.0");
    assert.equal(parsed.runs[0].results[0].ruleId, "FC-A11Y-01");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("generateSeed returns deterministic spaced OKLCH buckets and distinct type classes", () => {
  assert.equal(HUE_BUCKETS.length, 12);
  const a = generateSeed({ surface: "admin", from: "Freight Dispatch", count: 3 });
  const b = generateSeed({ surface: "admin", from: "Freight Dispatch", count: 3 });
  assert.deepEqual(a, b);
  assert.equal(a.directions.length, 3);
  assert.equal(a.directions[0].colorPlan, "restrained");
  assert.equal(a.directions[0].theme, "light");
  const typeIds = new Set(a.directions.map((d) => d.typeClass.id));
  assert.equal(typeIds.size, 3);
  const hues = a.directions.map((d) => d.hueBucket.hue);
  for (let i = 0; i < hues.length; i++) {
    for (let j = i + 1; j < hues.length; j++) {
      const diff = Math.abs(hues[i] - hues[j]) % 360;
      const dist = diff > 180 ? 360 - diff : diff;
      assert.ok(dist >= 90, `hues ${hues[i]} and ${hues[j]} too close (${dist})`);
    }
  }
});

test("generateSeed respects avoidHues and historyFile", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-seed-"));
  try {
    const historyFile = path.join(dir, "history.json");
    const first = generateSeed({ surface: "product", count: 3, from: "A", historyFile });
    const firstBuckets = new Set(first.directions.map((d) => d.hueBucket.index));
    const second = generateSeed({ surface: "product", count: 3, from: "A", historyFile });
    for (const d of second.directions) assert.ok(!firstBuckets.has(d.hueBucket.index));

    const avoided = generateSeed({ surface: "marketing", count: 2, avoidHues: [15, 45, 75] });
    for (const d of avoided.directions) assert.ok(![15, 45, 75].includes(d.hueBucket.hue));

    const out = [];
    assert.equal(seedCli(["--surface", "admin", "--from", "Orders", "--json"], { log: (line) => out.push(line), error: () => {}, cwd: dir }), 0);
    assert.equal(JSON.parse(out.join("\n")).directions.length, 3);
    assert.equal(seedCli(["--surface", "bogus"], { log: () => {}, error: () => {}, cwd: dir }), 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
