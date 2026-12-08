import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { runCli, check } from "../../../scripts/check-contribution.mjs";

const STUB_DETECTOR = `import fs from "node:fs";
export function lintPaths(targets) {
  const findings = [];
  for (const target of targets) {
    const text = fs.readFileSync(target, "utf8");
    for (const match of text.matchAll(/TRIGGER (FC-[A-Z]+-\\d+)/g)) findings.push({ id: match[1] });
  }
  return { findings, errors: [], unusedIgnores: [] };
}
`;

function row(id, extra = {}) {
  return {
    id,
    tier: "floor",
    surfaces: ["admin"],
    detect: "static",
    message: "m",
    tell: "t",
    why: "w",
    fix: "f",
    exampleBad: "b",
    exampleGood: "g",
    ...extra,
  };
}

function git(root, ...args) {
  execFileSync("git", args, { cwd: root, stdio: "ignore" });
}

function write(root, file, content) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

function makeRepo(baseRows) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fc-contrib-"));
  git(root, "init", "-q", "-b", "main");
  git(root, "config", "user.email", "t@example.invalid");
  git(root, "config", "user.name", "t");
  write(root, "skills/floorcraft/scripts/detect.mjs", STUB_DETECTOR);
  if (baseRows) write(root, "skills/floorcraft/catalog/patterns.json", JSON.stringify(baseRows));
  else write(root, "README.md", "x");
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", "base");
  return root;
}

function setCatalog(root, rows) {
  write(root, "skills/floorcraft/catalog/patterns.json", JSON.stringify(rows));
}

function fixtures(root, id, bad = `TRIGGER ${id}`, good = "ok") {
  write(root, `skills/floorcraft/fixtures/rules/${id}/bad.tsx`, bad);
  write(root, `skills/floorcraft/fixtures/rules/${id}/good.tsx`, good);
}

function run(root, args) {
  const out = [];
  const err = [];
  return runCli(args, { log: (line) => out.push(line), error: (line) => err.push(line), cwd: root, exit: () => {} }).then((code) => ({ code, out: out.join("\n"), err: err.join("\n") }));
}

test("usage errors exit 1", async () => {
  const root = makeRepo([row("FC-A-01")]);
  assert.equal((await run(root, [])).code, 1);
  assert.equal((await run(root, ["--base"])).code, 1);
  assert.equal((await run(root, ["--nope"])).code, 1);
  assert.equal((await run(root, ["--base", "no-such-ref"])).code, 1);
  assert.equal((await run(root, ["--help"])).code, 0);
});

test("unchanged catalog passes", async () => {
  const root = makeRepo([row("FC-A-01")]);
  const result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 0);
  assert.match(result.out, /0 new/);
});

test("existing rule without fixtures is a warning, not a failure", async () => {
  const root = makeRepo([row("FC-A-01")]);
  const result = await run(root, ["--base", "HEAD", "--json"]);
  assert.equal(result.code, 0);
  const report = JSON.parse(result.out);
  assert.equal(report.warnings.length, 2);
  assert.equal(report.problems.length, 0);
});

test("new static rule needs fixtures that behave", async () => {
  const root = makeRepo([row("FC-A-01")]);
  setCatalog(root, [row("FC-A-01"), row("FC-A-02")]);
  let result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /FC-A-02 \[fixture-missing\]/);

  fixtures(root, "FC-A-02");
  result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 0);
  assert.match(result.out, /1 new: FC-A-02/);

  fixtures(root, "FC-A-02", "nothing here", "ok");
  result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /\[fixture-bad\]/);

  fixtures(root, "FC-A-02", "TRIGGER FC-A-02", "TRIGGER FC-A-02");
  result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /\[fixture-good\]/);
});

test("duplicate, malformed and removed ids fail", async () => {
  const root = makeRepo([row("FC-A-01"), row("FC-A-03")]);
  setCatalog(root, [row("FC-A-01"), row("FC-A-01"), row("bad-id")]);
  const report = await check({ root, base: "HEAD" });
  const codes = report.problems.map((problem) => problem.code);
  assert.ok(codes.includes("duplicate-id"));
  assert.ok(codes.includes("id-format"));
  assert.ok(codes.includes("id-removed"));
  assert.equal(report.ok, false);
});

test("a retired id may leave the catalog and may not come back", async () => {
  const root = makeRepo([row("FC-A-01"), row("FC-A-03")]);
  write(root, "skills/floorcraft/catalog/retired.json", JSON.stringify([{ id: "FC-A-03" }]));
  setCatalog(root, [row("FC-A-01")]);
  const gone = await check({ root, base: "HEAD" });
  assert.ok(!gone.problems.some((problem) => problem.code === "id-removed"));
  setCatalog(root, [row("FC-A-01"), row("FC-A-03")]);
  const back = await check({ root, base: "HEAD" });
  assert.ok(back.problems.some((problem) => problem.code === "id-reused"));
});

test("missing fields and bad enums fail", async () => {
  const root = makeRepo([row("FC-A-01")]);
  const broken = row("FC-A-01");
  delete broken.why;
  broken.tier = "loud";
  broken.surfaces = [];
  setCatalog(root, [broken]);
  const report = await check({ root, base: "HEAD" });
  const codes = report.problems.map((problem) => problem.code).sort();
  assert.deepEqual(codes, ["field", "surfaces", "tier"]);
});

test("judge rows need no message but need a rubric when new", async () => {
  const root = makeRepo([row("FC-A-01")]);
  const judged = row("FC-J-01", { detect: "judge" });
  delete judged.message;
  setCatalog(root, [row("FC-A-01"), judged]);
  let result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 2);
  assert.match(result.out, /\[rubric-missing\]/);

  write(root, "skills/floorcraft/catalog/rubrics.mjs", 'export function rubricIds() { return ["FC-J-01"]; }\n');
  result = await run(root, ["--base", "HEAD"]);
  assert.equal(result.code, 0);
});

test("missing base catalog treats every rule as new", async () => {
  const root = makeRepo(null);
  setCatalog(root, [row("FC-A-01")]);
  fixtures(root, "FC-A-01");
  const result = await run(root, ["--base", "HEAD", "--json"]);
  assert.equal(result.code, 0);
  const report = JSON.parse(result.out);
  assert.equal(report.baseFound, false);
  assert.deepEqual(report.newRules, ["FC-A-01"]);
});

test("unreadable catalog exits 1", async () => {
  const root = makeRepo([row("FC-A-01")]);
  write(root, "skills/floorcraft/catalog/patterns.json", "{nope");
  assert.equal((await run(root, ["--base", "HEAD"])).code, 1);
  fs.rmSync(path.join(root, "skills/floorcraft/catalog/patterns.json"));
  assert.equal((await run(root, ["--base", "HEAD"])).code, 1);
});
