import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { buildFiles, writeFiles, runCli } from "../../../scripts/render-catalog.mjs";

const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const referencesDir = path.join(skillDir, "references");
const FIELDS = ["id", "tier", "surfaces", "detect", "tell", "why", "fix", "exampleBad", "exampleGood"];
const SURFACES = new Set(["admin", "product", "marketing"]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const full = path.join(dir, item.name);
    return item.isDirectory() ? walk(full) : [full];
  });
}

function slug(heading) {
  return heading.toLowerCase().replace(/[^a-z0-9 _-]/g, "").trim().replace(/ /g, "-");
}

function headingSlugs(file) {
  return new Set(
    fs
      .readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => /^#{1,6} /.test(line))
      .map((line) => slug(line.replace(/^#+ /, ""))),
  );
}

test("every row has every field with the right shape", () => {
  for (const entry of patterns) {
    for (const field of FIELDS) {
      assert.ok(entry[field] !== undefined && entry[field] !== "", `${entry.id} lacks ${field}`);
    }
    assert.ok(["floor", "reflex", "finish"].includes(entry.tier), `${entry.id} tier`);
    assert.ok(["static", "judge", "render"].includes(entry.detect), `${entry.id} detect`);
    assert.ok(Array.isArray(entry.surfaces) && entry.surfaces.length > 0, `${entry.id} surfaces`);
    for (const surface of entry.surfaces) assert.ok(SURFACES.has(surface), `${entry.id} surface ${surface}`);
    for (const field of ["tell", "why", "fix", "exampleBad", "exampleGood"]) {
      assert.equal(typeof entry[field], "string", `${entry.id} ${field}`);
    }
    if (entry.detect === "static") assert.ok(entry.message, `${entry.id} is static and has no message`);
  }
});

test("ids are unique and well formed", () => {
  const seen = new Set();
  for (const entry of patterns) {
    assert.match(entry.id, /^FC-[A-Z0-9]+-\d{2}$/, entry.id);
    assert.ok(!seen.has(entry.id), `duplicate ${entry.id}`);
    assert.ok(!entry.id.startsWith("FC-RENDER-"), `${entry.id} belongs in render-rules.mjs`);
    seen.add(entry.id);
  }
});

test("generated files match entries.mjs", async () => {
  const files = await buildFiles({ patterns, skillDir });
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "fc-catalog-"));
  try {
    fs.cpSync(path.join(skillDir, "catalog"), path.join(temp, "catalog"), { recursive: true });
    fs.cpSync(referencesDir, path.join(temp, "references"), { recursive: true });
    await writeFiles(files, temp);
    for (const relative of Object.keys(files)) {
      assert.equal(fs.readFileSync(path.join(temp, relative), "utf8"), fs.readFileSync(path.join(skillDir, relative), "utf8"), `${relative} is stale; run npm run render-catalog`);
    }
    assert.deepEqual(JSON.parse(files["catalog/patterns.json"]), JSON.parse(JSON.stringify(patterns)));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test("the index lists every rule and every link resolves", () => {
  const index = path.join(referencesDir, "floor.md");
  const text = fs.readFileSync(index, "utf8");
  for (const entry of patterns) assert.ok(text.includes(`[${entry.id}](floor/${entry.tier}.md#${entry.id.toLowerCase()})`), `${entry.id} missing from the index`);
  const owned = ["usability.md", "motion.md", "commands/polish.md"].map((name) => path.join(referencesDir, name));
  const files = [index, ...owned, ...walk(path.join(referencesDir, "floor")).filter((file) => file.endsWith(".md"))];
  for (const file of files) {
    const body = fs.readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
    for (const match of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      const [target, hash] = match[1].split("#");
      if (/^[a-z]+:/.test(target)) continue;
      const resolved = target ? path.resolve(path.dirname(file), target) : file;
      assert.ok(fs.existsSync(resolved), `${path.relative(skillDir, file)} links to missing ${match[1]}`);
      if (hash && resolved.endsWith(".md")) assert.ok(headingSlugs(resolved).has(hash), `${path.relative(skillDir, file)} links to missing heading ${match[1]}`);
    }
  }
});

test("each tier file holds its rules and opens with a table of contents", () => {
  for (const tier of ["floor", "reflex", "finish"]) {
    const text = fs.readFileSync(path.join(referencesDir, "floor", `${tier}.md`), "utf8");
    assert.match(text, /^## Contents$/m, `${tier}.md has no contents`);
    for (const entry of patterns.filter((row) => row.tier === tier)) assert.ok(text.includes(`\n## ${entry.id}\n`), `${entry.id} missing from ${tier}.md`);
  }
});

test("no reference file over 300 lines lacks a table of contents", () => {
  for (const file of walk(referencesDir).filter((name) => name.endsWith(".md"))) {
    const text = fs.readFileSync(file, "utf8");
    if (text.split("\n").length <= 300) continue;
    assert.match(text, /^#{1,3} (Contents|Table of contents)$/im, `${path.relative(skillDir, file)} needs a table of contents`);
  }
});

test("the index folds in optional render rules and rubrics when they exist", async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "fc-stub-"));
  try {
    fs.mkdirSync(path.join(temp, "catalog"), { recursive: true });
    fs.mkdirSync(path.join(temp, "references"), { recursive: true });
    fs.copyFileSync(path.join(skillDir, "catalog", "entries.mjs"), path.join(temp, "catalog", "entries.mjs"));
    fs.writeFileSync(path.join(temp, "catalog", "render-rules.mjs"), `export const renderRules = [{ id: "FC-RENDER-01", tier: "reflex", detect: "render", tell: "Horizontal scroll at 375px." }];\n`);
    fs.writeFileSync(path.join(temp, "catalog", "rubrics.mjs"), `export const rubrics = [{ ruleId: "FC-NAV-02", question: "Does a refresh keep the filter?" }];\n`);
    fs.writeFileSync(path.join(temp, "references", "rendered.md"), "# Rendered\n");
    const files = await buildFiles({ skillDir: temp });
    const index = files["references/floor.md"];
    assert.match(index, /\[FC-RENDER-01\]\(rendered\.md\) \| reflex \| render \| no \| Horizontal scroll/);
    assert.match(index, /\[FC-NAV-02\]\([^)]*\) \| reflex \| judge \| yes \|/);
    assert.match(index, /\| Id \| Tier \| Check \| Rubric \| Tell \|/);
    const out = [];
    const code = await runCli(["--skill-dir", temp], { log: (line) => out.push(line), error: (line) => out.push(line), cwd: temp, exit: () => {} });
    assert.equal(code, 0, out.join("\n"));
    assert.ok(fs.existsSync(path.join(temp, "references", "floor", "finish.md")));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test("without the optional modules the index has no rubric column", async () => {
  const files = await buildFiles({ patterns, skillDir });
  if (fs.existsSync(path.join(skillDir, "catalog", "rubrics.mjs"))) return;
  assert.doesNotMatch(files["references/floor.md"], /\| Rubric \|/);
});
