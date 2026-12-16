// floorcraft-corpus
import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { lintPaths, lintSource, runCli, STATIC_IDS } from "../scripts/detect.mjs";
import { STRUCTURAL_IDS } from "../scripts/ast/index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = path.join(root, "fixtures");
const parser = await import("@ast-grep/napi").then(
  () => true,
  () => false,
);
const skip = parser ? false : "@ast-grep/napi is not importable; install it with npm install --no-save @ast-grep/napi";
const bare = { allowFonts: [], waived: new Set() };

const keys = (file, engine) =>
  lintPaths([path.join(fixtures, "ast", file)], { root, engine })
    .findings.map((finding) => `${finding.id}:${finding.line}`)
    .sort();

const CASES = [
  { file: "icon-button.tsx", regex: [], ast: ["FC-A11Y-02:5", "FC-A11Y-02:8"], why: "icons chosen by a conditional and an empty self-closing button" },
  { file: "comments-and-strings.tsx", regex: ["FC-A11Y-02:9", "FC-COPY-01:6", "FC-COPY-03:5", "FC-COPY-03:6", "FC-COPY-03:8", "FC-MOTION-01:3"], ast: [], why: "comments, errors, logs and test ids are not rendered" },
  { file: "labels.tsx", regex: [], ast: ["FC-A11Y-04:13", "FC-A11Y-04:7"], why: "an unlabeled sibling input and an input in another component are both caught" },
  { file: "labels-attribute-text.tsx", regex: ["FC-A11Y-04:3"], ast: [], why: "a greater-than sign inside an attribute string" },
  { file: "clickable.tsx", regex: ["FC-A11Y-05:11"], ast: ["FC-A11Y-05:8"], why: "keyboard words inside a title string, and a greater-than sign in an attribute" },
  { file: "checkbox.tsx", regex: ["FC-A11Y-06:21", "FC-A11Y-06:27", "FC-A11Y-06:9"], ast: ["FC-A11Y-06:27", "FC-A11Y-06:9"], why: "a checkbox outside any table is not a row checkbox, while a helper used in a table cell is" },
  { file: "nesting.tsx", regex: [], ast: ["FC-NEST-01:11", "FC-NEST-01:4"], why: "cards nested on one line, and a class list split across lines" },
  { file: "delete-action.tsx", regex: ["FC-ACT-01:9"], ast: ["FC-ACT-01:9"], why: "a delete that reaches fetch through a local function" },
  { file: "delete-action-commented.tsx", regex: [], ast: ["FC-ACT-01:4"], why: "a comment about a dialog is not a dialog" },
  { file: "delete-action-example.tsx", regex: ["FC-ACT-01:3"], ast: [], why: "handler text inside a string is not a handler" },
  { file: "delete-action-local.tsx", regex: ["FC-ACT-01:7"], ast: [], why: "a client-only remove handler in a file that also fetches" },
  { file: "heading-emphasis.tsx", regex: ["FC-COLOR-05:12", "FC-TYPE-02:10"], ast: ["FC-COLOR-05:12", "FC-TYPE-02:10"], why: "a word in heading text, an icon font tag, and a plain colored heading" },
  { file: "reflex-negatives.tsx", regex: [], ast: [], why: "spread rings, fades, focus-visible patterns, font-face and figures are not tells" },
  {
    file: "reflex-positives.tsx",
    regex: ["FC-A11Y-01:15", "FC-A11Y-01:7", "FC-COLOR-03:6", "FC-COLOR-04:14", "FC-COLOR-04:5", "FC-COPY-02:8", "FC-TYPE-01:12", "FC-TYPE-04:10", "FC-TYPE-04:11", "FC-TYPE-04:12"],
    ast: ["FC-A11Y-01:15", "FC-A11Y-01:7", "FC-COLOR-03:6", "FC-COLOR-04:14", "FC-COLOR-04:5", "FC-COPY-02:8", "FC-TYPE-01:12", "FC-TYPE-04:10", "FC-TYPE-04:11", "FC-TYPE-04:12"],
    why: "heavy shadows, pure white, bare outline removal, eyebrows and mono on labels",
  },
  { file: "copy-motion-negatives.tsx", regex: [], ast: [], why: "a greeting without a name, a plural handled, a zero-duration counter, links, selected rows and quotes" },
  {
    file: "copy-motion-positives.tsx",
    regex: ["FC-CHROME-06:10", "FC-CHROME-06:13", "FC-COPY-08:5", "FC-COPY-09:6", "FC-COPY-09:7", "FC-COPY-10:8", "FC-MOTION-05:11", "FC-MOTION-05:14", "FC-MOTION-07:9"],
    ast: ["FC-CHROME-06:10", "FC-CHROME-06:13", "FC-COPY-08:5", "FC-COPY-09:6", "FC-COPY-09:7", "FC-COPY-10:8", "FC-MOTION-05:11", "FC-MOTION-05:14", "FC-MOTION-07:9"],
    why: "greeting, exclamation, apology, fixed plural, count-up, edge stripe and inert hover lift",
  },
  { file: "metric-grid-negatives.tsx", regex: [], ast: [], why: "a photo grid and a form grid are not metric tiles" },
  { file: "metric-grid-positives.tsx", regex: ["FC-STRUCT-05:5"], ast: ["FC-STRUCT-05:5"], why: "four cards in a grid and nothing to scan" },
  { file: "widening-negatives.tsx", regex: [], ast: [], why: "a template delta, a month name, a bare uppercase key, plain bars and sans-serif are not tells" },
  {
    file: "widening-positives.tsx",
    regex: ["FC-COLOR-09:10", "FC-COLOR-09:12", "FC-COPY-01:9", "FC-COPY-03:8", "FC-HONEST-01:5", "FC-TYPE-01:13", "FC-TYPE-01:7"],
    ast: ["FC-COLOR-09:10", "FC-COLOR-09:12", "FC-COPY-01:9", "FC-COPY-03:8", "FC-HONEST-01:5", "FC-TYPE-01:13", "FC-TYPE-01:7"],
    why: "an invented delta, sample copy, tracked caps, filler label, buzz phrase and gradient meters",
  },
];

test("the regex engine runs without a parser and keeps its known errors", () => {
  for (const { file, regex } of CASES) assert.deepEqual(keys(file, "regex"), regex, file);
});

for (const { file, ast, why } of CASES) {
  test(`structural engine: ${file} (${why})`, { skip }, () => {
    assert.deepEqual(keys(file, "ast"), ast);
  });
}

test("structural engine reports every floor finding the regex engine reports on the shared fixtures", { skip }, () => {
  for (const name of ["slop-admin.tsx", "slop-table.tsx", "clean-admin.tsx", "clean-table.tsx", "unused-ignore.tsx"]) {
    const file = path.join(fixtures, name);
    const regex = lintPaths([file], { root, engine: "regex" }).findings.filter((finding) => finding.tier === "floor");
    const ast = new Set(lintPaths([file], { root, engine: "ast" }).findings.map((finding) => `${finding.id}:${finding.line}`));
    const missing = regex.map((finding) => `${finding.id}:${finding.line}`).filter((key) => !ast.has(key));
    assert.deepEqual(missing, [], name);
  }
});

test("the structural engine trips every static rule the slop fixtures trip", { skip }, () => {
  const result = lintPaths([path.join(fixtures, "slop-admin.tsx"), path.join(fixtures, "slop-table.tsx")], { root, engine: "ast" });
  const ids = new Set(result.findings.map((finding) => finding.id));
  assert.deepEqual(STATIC_IDS.filter((id) => !ids.has(id)), []);
  assert.equal(result.engine, "ast");
});

test("the structural matchers cover the rules the lane promised", () => {
  for (const id of ["FC-A11Y-02", "FC-A11Y-04", "FC-A11Y-05", "FC-A11Y-06", "FC-NEST-01", "FC-ACT-01", "FC-TYPE-02"]) {
    assert.ok(STRUCTURAL_IDS.includes(id), id);
  }
});

test("an icon button names itself on any line and by an sr-only child", { skip }, () => {
  const ids = (source) => lintSource(source, "widget.tsx", bare, { engine: "ast" }).findings.map((finding) => finding.id);
  assert.deepEqual(ids(`<Button\n  size="icon"\n  aria-label="Delete"\n><Trash2 /></Button>`), []);
  assert.deepEqual(ids(`<Button size="icon"><Trash2 /><span className="sr-only">Delete</span></Button>`), []);
  assert.deepEqual(ids(`<Button size="icon"><Trash2 /></Button>`), ["FC-A11Y-02"]);
});

test("ignores and waivers behave the same under the structural engine", { skip }, () => {
  const source = `// floorcraft-ignore FC-A11Y-02 the label arrives from the tooltip wrapper\n<Button size="icon"><Trash2 /></Button>`;
  const result = lintSource(source, "widget.tsx", bare, { engine: "ast" });
  assert.equal(result.findings.length, 0);
  assert.equal(result.unusedIgnores.length, 0);
  const waived = lintSource(`<div className="rounded-3xl" />`, "widget.tsx", { allowFonts: [], waived: new Set(["FC-RADIUS-01"]) }, { engine: "ast" });
  assert.equal(waived.findings.length, 0);
});

test("a file the parser cannot read falls back to the regex rules", { skip }, () => {
  const result = lintSource(`<div className="transition-all" `, "broken.tsx", bare, { engine: "auto" });
  assert.equal(result.engine, "regex");
  assert.deepEqual(result.findings.map((finding) => finding.id), ["FC-MOTION-01"]);
});

test("the cli reports the engine and rejects an unknown one", () => {
  const out = [];
  const err = [];
  const io = { log: (line) => out.push(line), error: (line) => err.push(line), cwd: root };
  const target = path.join(fixtures, "slop-admin.tsx");
  assert.equal(runCli(["--engine", "regex", "--json", target], io), 2);
  assert.equal(JSON.parse(out.join("\n")).engine, "regex");
  assert.equal(runCli(["--engine=bogus", target], io), 1);
  assert.match(err.join("\n"), /auto, regex or ast/);
});

test("--engine ast needs the parser and says how to install it", { skip: parser ? "the parser is installed" : false }, () => {
  const err = [];
  assert.equal(runCli(["--engine", "ast", path.join(fixtures, "slop-admin.tsx")], { log: () => {}, error: (line) => err.push(line), cwd: root }), 1);
  assert.match(err.join("\n"), /npm install --no-save @ast-grep\/napi/);
});

test("--engine ast reports the structural engine in json", { skip }, () => {
  const out = [];
  const code = runCli(["--engine", "ast", "--json", path.join(fixtures, "slop-admin.tsx")], { log: (line) => out.push(line), error: () => {}, cwd: root });
  assert.equal(code, 2);
  assert.equal(JSON.parse(out.join("\n")).engine, "ast");
});

test("measured false alarms stay fixed in the structural engine", { skip }, () => {
  const ids = (source, file = "widget.tsx") => lintSource(source, file, bare, { engine: "ast" }).findings.map((finding) => finding.id);
  assert.deepEqual(ids(`<IconButton icon="close" label="Remove file" onClick={remove} />`), []);
  assert.deepEqual(ids(`<IconButton icon="close" onClick={remove} />`), ["FC-A11Y-02"]);
  assert.deepEqual(ids(`<Close render={<Button size="icon" />}><X /><span className="sr-only">Close</span></Close>`), []);
  assert.deepEqual(ids(`const next = new Map(old);\nconst go = () => <button onClick={() => next.delete(id)}>Pin</button>;\nfetch("/x");`), []);
  assert.deepEqual(ids(`it("shows the row", () => {\n  const row = { name: "Jane Doe" };\n});`, "row.test.tsx"), ["FC-HONEST-01"]);
  assert.deepEqual(ids(`throw new Error("Jane Doe is missing");`), []);
  assert.deepEqual(ids(`<h1 className="italic">Quarterly report</h1>`), []);
  assert.deepEqual(ids(`function F() { return <form><label htmlFor="a">A</label><input id="a" /><input id="b" /></form>; }`), ["FC-A11Y-04"]);
  assert.deepEqual(ids(`function F() { return <form><label>A<input /></label></form>; }`), []);
  assert.deepEqual(ids(`function F() { const id = useId(); return <form><label htmlFor={id}>A</label><input id={id} /></form>; }`), []);
  assert.deepEqual(ids(`function renderPick(row) { return <Checkbox checked={row.selected} />; }\nexport const cols = [{ id: "s", cell: ({ row }) => renderPick(row) }];`), ["FC-A11Y-06"]);
  assert.deepEqual(ids(`function SettingsPick({ checked }) { return <Checkbox checked={checked} />; }\nexport function Prefs() { return <form><SettingsPick checked /></form>; }`), []);
  assert.deepEqual(ids(`<Button children={<Trash2 />} />`), ["FC-A11Y-02"]);
  assert.deepEqual(ids(`<Button children="Save" />`), []);
});
