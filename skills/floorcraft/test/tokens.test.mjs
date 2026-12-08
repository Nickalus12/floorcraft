// floorcraft-corpus
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { lintPaths, lintSource, runCli } from "../scripts/detect.mjs";
import { collectDefinitions, isPillValue, mergeTokens, normalizeTokens, resolveValue } from "../scripts/ast/tokens.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "fixtures", "tokens");
const bare = { allowFonts: [], waived: new Set() };
const parser = lintSource("const a = 1;", "probe.tsx", bare).engine === "ast";
const engines = parser ? ["regex", "ast"] : ["regex"];
const IDS = ["FC-RADIUS-01", "FC-CHROME-03", "FC-MOTION-04", "FC-CHROME-02"];

const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");

function expectedLines(source) {
  const out = [];
  source.split(/\r?\n/).forEach((line, i) => {
    if (line.includes("/*flag*/")) out.push(i + 1);
    if (line.includes("/*flag-next*/")) out.push(i + 2);
  });
  return out;
}

function reported(name, id, engine, context = bare) {
  return lintSource(read(name), name, context, { engine })
    .findings.filter((finding) => finding.id === id)
    .map((finding) => finding.line)
    .sort((a, b) => a - b);
}

const FLAGGED = [
  { file: "radius-flag.css", id: "FC-RADIUS-01" },
  { file: "radius-flag.tsx", id: "FC-RADIUS-01" },
  { file: "dot-flag.css", id: "FC-CHROME-03" },
  { file: "dot-flag.tsx", id: "FC-CHROME-03" },
  { file: "motion-flag.tsx", id: "FC-MOTION-04" },
  { file: "motion-delay-flag.tsx", id: "FC-MOTION-04" },
  { file: "motion-delay-flag.css", id: "FC-MOTION-04" },
  { file: "middot-flag.tsx", id: "FC-CHROME-02" },
  { file: "middot-flag.css", id: "FC-CHROME-02" },
];

const CLEAN = ["radius-clean.css", "radius-clean.tsx", "dot-clean.css", "dot-clean.tsx", "motion-clean.tsx", "motion-clean.css", "middot-clean.tsx", "middot-clean.css"];

for (const engine of engines) {
  for (const { file, id } of FLAGGED) {
    test(`${engine}: every marked line in ${file} is reported as ${id}`, () => {
      const expected = expectedLines(read(file));
      assert.ok(expected.length > 0);
      assert.deepEqual(reported(file, id, engine), expected);
    });
  }
  for (const file of CLEAN) {
    test(`${engine}: ${file} stays clean`, () => {
      const result = lintSource(read(file), file, bare, { engine });
      assert.deepEqual(
        result.findings.map((finding) => `${finding.id}:${finding.line} ${finding.evidence}`),
        [],
      );
    });
  }
}

test("a shared entrance class is found only when a stylesheet in the run defines it", () => {
  const usage = read("motion-shared-flag.tsx");
  assert.deepEqual(lintSource(usage, "motion-shared-flag.tsx", bare, { engine: "regex" }).findings, []);
  const tokens = collectDefinitions(read("tokens-defs.css"));
  const result = lintSource(usage, "motion-shared-flag.tsx", { ...bare, tokens }, { engine: "regex" });
  assert.deepEqual(result.findings.filter((finding) => finding.id === "FC-MOTION-04").map((finding) => finding.line), expectedLines(usage));
});

test("a token defined in one file resolves in another file of the same run", () => {
  const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || "/tmp"), "fc-tokens-"));
  try {
    fs.writeFileSync(path.join(tmp, "defs.css"), read("tokens-defs.css").replace("/* floorcraft-corpus */\n", ""));
    fs.writeFileSync(path.join(tmp, "use.css"), ".chip { padding: 2px 8px; border-radius: var(--stage-round); }\n.card { border-radius: var(--corner-soft); }\n");
    fs.writeFileSync(path.join(tmp, "use.tsx"), 'export const A = () => <div className="enter-up">a</div>;\nexport const B = () => <div className="enter-up">b</div>;\nexport const C = () => <div className="enter-up">c</div>;\n');
    const result = lintPaths([tmp], { root: tmp, engine: "regex" });
    const keys = result.findings.map((finding) => `${finding.file}:${finding.line} ${finding.id}`).sort();
    assert.deepEqual(keys, ["use.css:1 FC-RADIUS-01", "use.tsx:1 FC-MOTION-04"]);
    const alone = lintPaths([path.join(tmp, "use.css")], { root: tmp, engine: "regex" });
    assert.deepEqual(alone.findings.map((finding) => finding.id), ["FC-RADIUS-01"]);
    const unresolved = lintSource(".card { padding: 2px 8px; border-radius: var(--stage-corner); }\n", "x.css", bare, { engine: "regex" });
    assert.deepEqual(unresolved.findings, []);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("extra design tokens feed the table", () => {
  const css = ".chip { padding: 2px 8px; border-radius: var(--shape-chip); }\n";
  assert.deepEqual(lintSource(css, "x.css", bare, { engine: "regex" }).findings, []);
  for (const tokens of [{ "--shape-chip": "9999px" }, { shape: { chip: "9999px" } }, new Map([["--shape-chip", "999px"]]), [["shape-chip", "999px"]], { shape: { chip: { $value: "9999px" } } }]) {
    const found = lintSource(css, "x.css", { ...bare, tokens }, { engine: "regex" }).findings;
    assert.deepEqual(found.map((finding) => finding.id), ["FC-RADIUS-01"]);
  }
});

test("token helpers resolve chains, fallbacks and pill values", () => {
  const table = mergeTokens(normalizeTokens({ "--a": "var(--b)", "--b": "var(--c, 12px)", "--c": "9999px" }), collectDefinitions("$s: 8px;"));
  assert.equal(resolveValue("var(--a)", table), "9999px");
  assert.equal(resolveValue("var(--nope, 7px)", table), "7px");
  assert.equal(resolveValue("$s", table), "8px");
  assert.ok(isPillValue("var(--a)", table));
  assert.ok(isPillValue("var(--radius-pill)", table));
  assert.ok(!isPillValue("var(--radius-md)", table));
  assert.ok(!isPillValue("8px", table));
  assert.ok(!isPillValue("999px 0 0 999px", table));
});

test("ignores and DESIGN.md waivers still suppress the new forms", () => {
  const css = ["/* floorcraft-ignore FC-RADIUS-01 one-off pill control */", ".chip { padding: 2px 8px; border-radius: var(--radius-full); }"].join("\n");
  for (const engine of engines) {
    const ignored = lintSource(css, "x.css", bare, { engine });
    assert.deepEqual(ignored.findings, []);
    assert.deepEqual(ignored.unusedIgnores, []);
    const open = lintSource(".chip { padding: 2px 8px; border-radius: var(--radius-full); }\n", "x.css", bare, { engine });
    assert.deepEqual(open.findings.map((finding) => finding.id), ["FC-RADIUS-01"]);
    const waived = lintSource(".chip { padding: 2px 8px; border-radius: var(--radius-full); }\n", "x.css", { ...bare, waived: new Set(["FC-RADIUS-01"]) }, { engine });
    assert.deepEqual(waived.findings, []);
    const dot = lintSource('<span className="status-dot" />\n', "x.tsx", { ...bare, waived: new Set(["FC-CHROME-03"]) }, { engine });
    assert.deepEqual(dot.findings, []);
    const join = ["// floorcraft-ignore FC-CHROME-02 matches the design reference", 'const a = [x, y].join(" · ");'].join("\n");
    assert.deepEqual(lintSource(join, "x.ts", bare, { engine }).findings, []);
    const fileWide = ["// floorcraft-ignore-file FC-MOTION-04 demo page", ...[1, 2, 3].map((n) => `<li className="animate-in fade-in">${n}</li>`)].join("\n");
    assert.deepEqual(lintSource(fileWide, "x.tsx", bare, { engine }).findings, []);
  }
});

test("the structural engine does not read comments or non-rendered strings as the new forms", { skip: !parser }, () => {
  const source = [
    '// parts.join(" · ")',
    'console.log(" · ");',
    'throw new Error("a · b");',
    'export const Ok = () => <p>{[a, b].join(", ")}</p>;',
  ].join("\n");
  assert.deepEqual(lintSource(source, "x.tsx", bare, { engine: "ast" }).findings.filter((finding) => IDS.includes(finding.id)), []);
  assert.ok(lintSource(source, "x.tsx", bare, { engine: "regex" }).findings.some((finding) => finding.id === "FC-CHROME-02"));
});

test("test files do not trigger the new separator forms", () => {
  const source = 'expect(label).toBe([a, b].join(" · "));\n';
  assert.deepEqual(lintSource(source, "x.test.tsx", bare, { engine: "regex" }).findings.filter((finding) => finding.id === "FC-CHROME-02"), []);
});

test("directory scans skip the token fixtures", () => {
  const result = lintPaths([dir], { root, direct: false, engine: "regex" });
  assert.equal(result.filesScanned, 0);
  assert.deepEqual(result.findings, []);
});

test("the cli feeds the design file tokens into the radius check", () => {
  const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || "/tmp"), "fc-design-tokens-"));
  try {
    fs.writeFileSync(path.join(tmp, "chip.css"), ".chip { padding: 2px 8px; border-radius: var(--radius-chip); }\n");
    const run = () => {
      const out = [];
      runCli(["--json", "--engine", "regex", tmp], { log: (line) => out.push(line), error: () => {}, cwd: tmp });
      return JSON.parse(out.join("\n")).findings.map((finding) => finding.id);
    };
    assert.deepEqual(run(), []);
    fs.writeFileSync(path.join(tmp, "DESIGN.md"), "---\nversion: alpha\nname: Chip test\ncolors:\n  ink: \"#1D1B18\"\ntypography:\n  body:\n    fontFamily: Inter\n    fontSize: 14px\nrounded:\n  chip: 9999px\n---\n\n## Overview\n\n- Surface: admin\n");
    assert.deepEqual(run(), ["FC-RADIUS-01"]);
    const out = [];
    runCli(["--json", "--engine", "regex", path.join(tmp, "chip.css")], { log: (line) => out.push(line), error: () => {}, cwd: tmp });
    assert.deepEqual(JSON.parse(out.join("\n")).findings.map((finding) => finding.id), ["FC-RADIUS-01"]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
