import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { RELIABILITY, rubricById, rubricIds, rubrics } from "../catalog/rubrics.mjs";
import { buildPacket, hasLocator, runCli, verifyVerdicts } from "../scripts/judge.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fx = path.join(root, "fixtures", "judge");

function run(argv, cwd = root) {
  const out = [];
  const err = [];
  const code = runCli(argv, { log: (m) => out.push(m), error: (m) => err.push(m), cwd, exit: () => {} });
  return { code, out: out.join("\n"), err: err.join("\n") };
}

test("every judged catalog id has a rubric", () => {
  const judged = patterns.filter((entry) => entry.detect === "judge").map((entry) => entry.id);
  assert.ok(judged.length >= 11);
  const ids = new Set(rubricIds());
  assert.deepEqual(judged.filter((id) => !ids.has(id)), []);
  for (const rubric of rubrics) {
    assert.ok(rubric.question && rubric.pass.length && rubric.fail.length && rubric.evidence, rubric.id);
    assert.ok(RELIABILITY[rubric.reliability], rubric.id);
    assert.ok(rubric.look.every((item) => ["source", "screenshot"].includes(item)), rubric.id);
  }
  assert.ok(rubrics.filter((rubric) => /^FC-JUDGE-\d\d$/.test(rubric.id)).length >= 4);
});

test("packet builds from the fixture report and source", () => {
  const packet = buildPacket({ renderDir: path.join(fx, "render"), renderExplicit: true, src: [path.join(fx, "src")], cwd: root });
  assert.equal(packet.version, 1);
  assert.equal(packet.rubrics.length, rubrics.length);
  assert.equal(packet.render.targets, 3);
  assert.equal(packet.renderFindings.length, 1);
  const icon = packet.rubrics.find((item) => item.id === "FC-ICON-03");
  assert.equal(icon.screenshots.length, 0);
  assert.match(icon.sources[0].excerpt, /lucide-react/);
  const chrome = packet.rubrics.find((item) => item.id === "FC-CHROME-04");
  assert.equal(chrome.screenshots.length, 3);
  assert.ok(chrome.screenshots.every((shot) => shot.exists));
  assert.equal(chrome.answerSchema.properties.ruleId.const, "FC-CHROME-04");
  assert.match(chrome.prompt, /Any no fails the rubric/);
  assert.equal(chrome.atoms.length, 2);
});

test("packet without a render notes the gap", () => {
  const packet = buildPacket({ renderDir: path.join(fx, "nope"), src: [path.join(fx, "src")], cwd: root });
  assert.equal(packet.render, null);
  assert.ok(packet.warnings.length > 0);
  const chrome = packet.rubrics.find((item) => item.id === "FC-CHROME-04");
  assert.ok(chrome.gaps.includes("no screenshots in this packet"));
});

test("packet cli writes a file and rejects a missing explicit render", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-judge-"));
  try {
    const out = path.join(dir, "packet.json");
    const ok = run(["packet", "--render", path.join(fx, "render"), "--src", path.join(fx, "src"), "--surface", "admin", "--out", out]);
    assert.equal(ok.code, 0, ok.err);
    const packet = JSON.parse(fs.readFileSync(out, "utf8"));
    assert.equal(packet.surface, "admin");
    assert.ok(packet.rubrics.length > 0);
    const bad = run(["packet", "--render", path.join(dir, "missing")]);
    assert.equal(bad.code, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("verify accepts a good file and prints a summary", () => {
  const result = run(["verify", path.join(fx, "verdicts-good.json")]);
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /7 verdict\(s\): 1 pass, 5 fail, 1 unsure, 0 invalid/);
  assert.match(result.out, /unanswered:/);
});

test("verify rejects missing evidence and unknown ids", () => {
  const missing = run(["verify", path.join(fx, "verdicts-no-evidence.json")]);
  assert.equal(missing.code, 1);
  assert.match(missing.err, /evidence is missing/);
  const unknown = run(["verify", path.join(fx, "verdicts-unknown-rule.json")]);
  assert.equal(unknown.code, 1);
  assert.match(unknown.err, /unknown rule id/);
});

test("verify rejects duplicates, bad verdicts, and unreadable files", () => {
  const entry = { ruleId: "FC-ICON-03", verdict: "maybe", evidence: "src/a.tsx:1 import lucide-react", screenshot: null };
  const report = verifyVerdicts({ version: 1, verdicts: [entry, { ...entry, verdict: "pass" }] });
  assert.ok(report.errors.some((error) => /verdict must be/.test(error)));
  assert.ok(report.errors.some((error) => /duplicate/.test(error)));
  assert.equal(run(["verify", path.join(fx, "absent.json")]).code, 1);
  assert.equal(run(["verify"]).code, 1);
});

test("strict exits 2 on a fail and 0 on a clean file", () => {
  assert.equal(run(["verify", path.join(fx, "verdicts-good.json"), "--strict"]).code, 2);
  assert.equal(run(["verify", path.join(fx, "verdicts-clean.json"), "--strict"]).code, 0);
  assert.equal(run(["verify", path.join(fx, "verdicts-clean.json")]).code, 0);
});

test("list and unknown commands", () => {
  assert.match(run(["list"]).out, /FC-JUDGE-04 unreliable/);
  assert.equal(run(["bogus"]).code, 1);
});

const FINAL_JUDGED = [
  "FC-NAV-02", "FC-STATE-04", "FC-STATE-05", "FC-ACT-03", "FC-ACT-04", "FC-ACT-05", "FC-ACT-06", "FC-A11Y-07", "FC-A11Y-09", "FC-COLOR-10",
  "FC-COPY-07", "FC-DATA-04", "FC-COPY-04", "FC-COPY-05", "FC-A11Y-03", "FC-CHROME-04", "FC-ICON-03", "FC-DATA-01", "FC-STATE-01", "FC-STATE-02",
  "FC-TYPE-06", "FC-LAYOUT-01", "FC-STATE-03", "FC-STATE-06", "FC-STATE-07", "FC-A11Y-10", "FC-DATA-02", "FC-TYPE-07", "FC-CHROME-05",
];

test("all 29 final judged rows have atomic rubrics", () => {
  assert.equal(FINAL_JUDGED.length, 29);
  for (const id of FINAL_JUDGED) {
    const rubric = rubricById(id);
    assert.ok(rubric, id);
    assert.ok(rubric.atoms.length >= 1 && rubric.atoms.length <= 3, id);
    for (const item of rubric.atoms) assert.ok(item.ask && item.yes && item.no, id);
    assert.equal(rubric.question, rubric.atoms.map((item) => item.ask).join(" "));
    assert.equal(rubric.fail.length, rubric.atoms.length);
  }
  assert.deepEqual(rubricById("FC-A11Y-03").atoms.length, 2);
});

test("holistic questions are retagged and never gate", () => {
  assert.equal(rubricById("FC-JUDGE-01").reliability, "mixed");
  assert.equal(rubricById("FC-JUDGE-01").anchors.length, 3);
  assert.equal(rubricById("FC-JUDGE-02").countsOnly, true);
  assert.equal(rubricById("FC-JUDGE-03").reliability, "mixed");
  assert.equal(rubricById("FC-JUDGE-04").rankOnly, true);
  for (const id of ["FC-JUDGE-01", "FC-JUDGE-02", "FC-JUDGE-03", "FC-JUDGE-04"]) assert.equal(rubricById(id).gate, false, id);
  assert.match(rubricById("FC-JUDGE-02").note, /Do not judge\. Report the counts\./);
});

test("locator check accepts selectors, file:line and element numbers only", () => {
  assert.ok(hasLocator("src/a.tsx:12 button"));
  assert.ok(hasLocator("element #14 in elements-desktop.json"));
  assert.ok(hasLocator("th.sortable has no aria-sort"));
  assert.ok(hasLocator("input[type=text] lacks a label"));
  assert.ok(!hasLocator("top-right of the table"));
  assert.ok(!hasLocator("the header in file.tsx somewhere"));
});

function entry(overrides) {
  return { ruleId: "FC-ICON-03", verdict: "fail", evidence: "src/a.tsx:1 imports two icon packages", screenshot: null, fix: "Drop the tabler import and use lucide-react in src/a.tsx.", ...overrides };
}

function errorsOf(...entries) {
  return verifyVerdicts({ version: 1, verdicts: entries }).errors;
}

test("a fail needs a locator and a fix", () => {
  assert.deepEqual(errorsOf(entry({})), []);
  assert.ok(errorsOf(entry({ evidence: "the icons in the top-right of the table are mixed" })).some((error) => /selector, a file:line/.test(error)));
  assert.ok(errorsOf(entry({ fix: undefined })).some((error) => /needs a fix/.test(error)));
  assert.deepEqual(errorsOf(entry({ verdict: "pass", fix: undefined, evidence: "all icons come from lucide-react across the files" })), []);
});

test("a fail lists at most three instances", () => {
  const many = entry({ evidence: "src/a.tsx:1 src/a.tsx:2 src/a.tsx:3 src/a.tsx:4 import other packages" });
  assert.ok(errorsOf(many).some((error) => /at most 3/.test(error)));
  assert.deepEqual(errorsOf(entry({ evidence: "src/a.tsx:1 src/a.tsx:2 src/a.tsx:3 and 4 more like it" })), []);
  assert.ok(errorsOf(entry({ instances: [1, 2, 3, 4] })).some((error) => /instances/.test(error)));
});

test("atoms on a verdict must agree with the verdict", () => {
  const yes = [{ index: 1, answer: "yes" }, { index: 2, answer: "yes" }];
  const one = [{ index: 1, answer: "yes" }, { index: 2, answer: "no", evidence: "src/a.tsx:2" }];
  assert.deepEqual(errorsOf(entry({ atoms: one })), []);
  assert.ok(errorsOf(entry({ atoms: yes })).some((error) => /at least one atom answered no/.test(error)));
  assert.ok(errorsOf(entry({ verdict: "pass", fix: undefined, atoms: one })).some((error) => /every atom answered yes/.test(error)));
  assert.ok(errorsOf(entry({ atoms: [{ index: 9, answer: "no" }] })).some((error) => /atom index/.test(error)));
  assert.ok(errorsOf(entry({ atoms: [{ index: 1, answer: "maybe" }] })).some((error) => /answer must be/.test(error)));
});

test("no screenshot means no visual verdict", () => {
  const visual = { ruleId: "FC-CHROME-04", evidence: "src/a.tsx:9 two bg-accent buttons in the header", fix: "Give Export a border style in src/a.tsx." };
  assert.ok(errorsOf({ ...visual, verdict: "fail", screenshot: null }).some((error) => /no screenshot/.test(error)));
  assert.ok(errorsOf({ ...visual, verdict: "pass", screenshot: null }).some((error) => /no screenshot/.test(error)));
  assert.deepEqual(errorsOf({ ...visual, verdict: "unsure", screenshot: null, fix: undefined }), []);
  assert.deepEqual(errorsOf({ ...visual, verdict: "fail", screenshot: "invoices-desktop.png" }), []);
  const packet = { rubrics: [{ id: "FC-CHROME-04", screenshots: [] }] };
  const report = verifyVerdicts({ version: 1, verdicts: [{ ...visual, verdict: "fail", screenshot: "invoices-desktop.png" }] }, { packet });
  assert.ok(report.errors.some((error) => /packet has no screenshot/.test(error)));
});

test("counts-only and rank-only rubrics answer unsure", () => {
  const counted = { ruleId: "FC-JUDGE-02", verdict: "unsure", screenshot: null, evidence: "no model verdict. 6 rows visible at desktop, 3 padding values, 0 load animations" };
  assert.deepEqual(errorsOf(counted), []);
  assert.ok(errorsOf({ ...counted, verdict: "pass" }).some((error) => /counts or ranks only/.test(error)));
  assert.ok(errorsOf({ ...counted, evidence: "the density looks right for admin" }).some((error) => /no model verdict/.test(error)));
  assert.ok(errorsOf({ ruleId: "FC-JUDGE-04", verdict: "pass", screenshot: "invoices-desktop.png", evidence: "unique serif headings in src/a.tsx:3" }).some((error) => /ranks only/.test(error)));
});

test("anchored scores and the gate", () => {
  const base = { ruleId: "FC-JUDGE-01", screenshot: "invoices-desktop.png", evidence: "button #3 and button #4 share bg-accent at src/a.tsx:9", fix: "Make button #4 a bordered button in src/a.tsx." };
  assert.deepEqual(errorsOf({ ...base, verdict: "fail", score: 0 }), []);
  assert.ok(errorsOf({ ...base, verdict: "fail" }).some((error) => /needs a score/.test(error)));
  assert.ok(errorsOf({ ...base, verdict: "fail", score: 2 }).some((error) => /score 0 or 1/.test(error)));
  const file = path.join(os.tmpdir(), `fc-judge-gate-${process.pid}.json`);
  try {
    fs.writeFileSync(file, JSON.stringify({ version: 1, verdicts: [{ ...base, verdict: "fail", score: 0 }] }));
    const result = run(["verify", file, "--strict"]);
    assert.equal(result.code, 0, result.err);
    assert.match(result.out, /never a gate/);
  } finally {
    fs.rmSync(file, { force: true });
  }
});

test("packet carries atoms, prefilter lines and counts", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fc-judge-src-"));
  try {
    fs.writeFileSync(path.join(dir, "a.tsx"), [
      "export const A = () => (",
      "  <section className=\"p-6 animate-fade\">",
      "    <h1>Carrier accounts</h1>",
      "    <p>Manage all your carrier accounts in one place.</p>",
      "    <Stat delta=\"+12%\" />",
      "    <Sparkline /><Sparkline />",
      "    <p>Something went wrong.</p>",
      "    <p>No orders match your search</p>",
      "  </section>",
      ");",
    ].join("\n"));
    const packet = buildPacket({ renderDir: path.join(dir, "none"), src: [dir], cwd: dir });
    const lineOf = (id) => packet.rubrics.find((item) => item.id === id).sources[0].excerpt;
    assert.match(lineOf("FC-COPY-07"), /Manage all your carrier accounts/);
    assert.match(lineOf("FC-DATA-04"), /delta="\+12%"|Sparkline/);
    assert.match(lineOf("FC-STATE-07"), /Something went wrong/);
    assert.match(lineOf("FC-STATE-01"), /No orders match your search/);
    const density = packet.rubrics.find((item) => item.id === "FC-JUDGE-02");
    assert.deepEqual(density.counts.loadAnimations, ["a.tsx:2"]);
    assert.ok(density.counts.sectionPaddingValues.includes("p-6"));
    assert.equal(density.counts.rowsVisibleDesktop, null);
    const visual = packet.rubrics.find((item) => item.id === "FC-CHROME-04");
    assert.equal(visual.visualVerdict, "unsure");
    assert.equal(packet.rubrics.find((item) => item.id === "FC-JUDGE-04").gate, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a fail on the fixture file needs a fix", () => {
  const data = JSON.parse(fs.readFileSync(path.join(fx, "verdicts-good.json"), "utf8"));
  delete data.verdicts[0].fix;
  assert.ok(verifyVerdicts(data).errors.some((error) => /needs a fix/.test(error)));
});
