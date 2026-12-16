#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";

const CATALOG = "skills/floorcraft/catalog/patterns.json";
const RENDER_RULES = "skills/floorcraft/catalog/render-rules.mjs";
const RUBRICS = "skills/floorcraft/catalog/rubrics.mjs";
const DETECTOR = "skills/floorcraft/scripts/detect.mjs";
const FIXTURES = "skills/floorcraft/fixtures/rules";
const RETIRED = "skills/floorcraft/catalog/retired.json";
const ID_PATTERN = /^FC-[A-Z][A-Z0-9]*-\d{2,}$/;
const TIERS = ["floor", "reflex", "finish"];
const DETECTS = ["static", "judge", "render"];
const SURFACES = ["admin", "product", "marketing"];
const TEXT_FIELDS = ["tell", "why", "fix", "exampleBad", "exampleGood"];

const HELP = `floorcraft check-contribution --base <ref> [--json] [--root <dir>]
  --base <ref>   git ref the catalog is compared against (required)
  --json         print the report as JSON
  --root <dir>   repository root (default: current directory)
exit 0 pass, 2 fail, 1 usage or unreadable input`;

function readRetired(root) {
  const file = path.join(root, RETIRED);
  if (!fs.existsSync(file)) return new Set();
  const list = JSON.parse(fs.readFileSync(file, "utf8"));
  return new Set((Array.isArray(list) ? list : []).map((entry) => (typeof entry === "string" ? entry : entry?.id)).filter(Boolean));
}

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") flags.json = true;
    else if (arg === "--help" || arg === "-h") flags.help = true;
    else if (arg === "--base" || arg === "--root") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) throw new Error(`${arg} needs a value`);
      flags[arg.slice(2)] = value;
      i++;
    } else throw new Error(`unknown argument ${arg}`);
  }
  return flags;
}

function gitShow(root, ref, file) {
  try {
    return execFileSync("git", ["show", `${ref}:${file}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

function refExists(root, ref) {
  try {
    execFileSync("git", ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { cwd: root, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function readRows(text, label) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${error.message}`);
  }
  if (!Array.isArray(data)) throw new Error(`${label} is not an array`);
  return data;
}

function idsFromRenderSource(text) {
  return text ? [...text.matchAll(/\bid:\s*["'](FC-[A-Z0-9]+-\d+)["']/g)].map((match) => match[1]) : [];
}

async function importOptional(root, file, name) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return null;
  try {
    const mod = await import(`${pathToFileURL(full).href}?t=${Date.now()}`);
    return mod[name] ?? null;
  } catch {
    return null;
  }
}

function checkShape(row, index, problems) {
  const label = typeof row?.id === "string" ? row.id : `row ${index}`;
  if (!row || typeof row !== "object") {
    problems.push({ id: label, code: "shape", message: "row is not an object" });
    return;
  }
  if (typeof row.id !== "string" || !ID_PATTERN.test(row.id)) {
    problems.push({ id: label, code: "id-format", message: `id must look like FC-<AREA>-NN, got ${JSON.stringify(row.id)}` });
  }
  if (!TIERS.includes(row.tier)) problems.push({ id: label, code: "tier", message: `tier must be one of ${TIERS.join(", ")}` });
  if (!DETECTS.includes(row.detect)) problems.push({ id: label, code: "detect", message: `detect must be one of ${DETECTS.join(", ")}` });
  if (!Array.isArray(row.surfaces) || row.surfaces.length === 0 || row.surfaces.some((surface) => !SURFACES.includes(surface))) {
    problems.push({ id: label, code: "surfaces", message: `surfaces must be a non-empty list drawn from ${SURFACES.join(", ")}` });
  }
  for (const field of TEXT_FIELDS) {
    if (typeof row[field] !== "string" || row[field].trim() === "") problems.push({ id: label, code: "field", message: `missing ${field}` });
  }
  if ((row.detect === "static" || row.detect === "render") && (typeof row.message !== "string" || row.message.trim() === "")) {
    problems.push({ id: label, code: "field", message: `missing message (required for ${row.detect} rows)` });
  }
}

function findFixture(root, id, stem) {
  const dir = path.join(root, FIXTURES, id);
  if (!fs.existsSync(dir)) return { dir, file: null };
  const match = fs.readdirSync(dir).filter((name) => name.startsWith(`${stem}.`)).sort()[0];
  return { dir, file: match ? path.join(dir, match) : null };
}

async function loadLint(root) {
  const full = path.join(root, DETECTOR);
  if (!fs.existsSync(full)) return null;
  try {
    const mod = await import(`${pathToFileURL(full).href}?t=${Date.now()}`);
    return typeof mod.lintPaths === "function" ? mod.lintPaths : null;
  } catch {
    return null;
  }
}

function detectedIds(lintPaths, file, root) {
  const result = lintPaths([file], { root, direct: true });
  if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("; "));
  return new Set(result.findings.map((finding) => finding.id));
}

export async function check({ root, base }) {
  const problems = [];
  const warnings = [];
  const newIds = [];

  const headPath = path.join(root, CATALOG);
  if (!fs.existsSync(headPath)) throw new Error(`${CATALOG} not found under ${root}`);
  const headRows = readRows(fs.readFileSync(headPath, "utf8"), CATALOG);

  const renderRules = (await importOptional(root, RENDER_RULES, "renderRules")) || [];
  const rows = [...headRows, ...renderRules.filter((rule) => !headRows.some((row) => row.id === rule.id))];

  const baseText = gitShow(root, base, CATALOG);
  const baseRows = baseText === null ? [] : readRows(baseText, `${CATALOG} at ${base}`);
  const baseIds = new Set([...baseRows.map((row) => row.id), ...idsFromRenderSource(gitShow(root, base, RENDER_RULES))]);

  rows.forEach((row, index) => checkShape(row, index, problems));

  const seen = new Set();
  for (const row of rows) {
    if (typeof row?.id !== "string") continue;
    if (seen.has(row.id)) problems.push({ id: row.id, code: "duplicate-id", message: "id appears more than once" });
    seen.add(row.id);
  }

  const retired = readRetired(root);
  for (const id of baseIds) {
    if (!seen.has(id) && !retired.has(id)) problems.push({ id, code: "id-removed", message: `id existed at the base ref and is gone. Ids are never reused. To retire one, list it in ${RETIRED}.` });
  }
  for (const id of retired) {
    if (seen.has(id)) problems.push({ id, code: "id-reused", message: `id is listed in ${RETIRED} and is back in the catalog. Retired ids are never reused.` });
  }

  const lintPaths = await loadLint(root);
  const rubricIds = await importOptional(root, RUBRICS, "rubricIds");
  const rubrics = typeof rubricIds === "function" ? new Set(rubricIds()) : null;

  for (const row of rows) {
    if (typeof row?.id !== "string" || !ID_PATTERN.test(row.id)) continue;
    const isNew = !baseIds.has(row.id);
    const report = (code, message) => {
      if (isNew) problems.push({ id: row.id, code, message });
      else warnings.push({ id: row.id, code, message });
    };
    if (isNew) newIds.push(row.id);

    if (row.detect === "static") {
      const bad = findFixture(root, row.id, "bad");
      const good = findFixture(root, row.id, "good");
      if (!bad.file) report("fixture-missing", `add ${FIXTURES}/${row.id}/bad.<ext> that triggers the rule`);
      if (!good.file) report("fixture-missing", `add ${FIXTURES}/${row.id}/good.<ext> that does not trigger the rule`);
      if (bad.file && good.file) {
        if (!lintPaths) {
          problems.push({ id: row.id, code: "detector", message: `cannot load ${DETECTOR}` });
        } else {
          try {
            if (!detectedIds(lintPaths, bad.file, root).has(row.id)) report("fixture-bad", `${path.relative(root, bad.file)} does not make the detector report ${row.id}`);
            if (detectedIds(lintPaths, good.file, root).has(row.id)) report("fixture-good", `${path.relative(root, good.file)} makes the detector report ${row.id}`);
          } catch (error) {
            problems.push({ id: row.id, code: "detector", message: error.message });
          }
        }
      }
    } else if (row.detect === "judge") {
      if (rubrics === null) report("rubric-missing", `${RUBRICS} could not be loaded, so ${row.id} cannot be matched to a rubric`);
      else if (!rubrics.has(row.id)) report("rubric-missing", `add a rubric entry for ${row.id} in ${RUBRICS}`);
    }
  }

  return {
    base,
    baseFound: baseText !== null,
    rows: rows.length,
    newRules: newIds,
    problems,
    warnings,
    ok: problems.length === 0,
  };
}

function printReport(report, io) {
  io.log(`base ${report.base}${report.baseFound ? "" : " (no catalog there, every rule counts as new)"}`);
  io.log(`${report.rows} rule(s), ${report.newRules.length} new${report.newRules.length ? `: ${report.newRules.join(", ")}` : ""}`);
  for (const problem of report.problems) io.log(`fail ${problem.id} [${problem.code}] ${problem.message}`);
  if (report.warnings.length) {
    io.log(`${report.warnings.length} coverage warning(s) on existing rules:`);
    for (const warning of report.warnings.slice(0, 8)) io.log(`warn ${warning.id} [${warning.code}] ${warning.message}`);
    if (report.warnings.length > 8) io.log(`and ${report.warnings.length - 8} more, see --json`);
  }
  io.log(report.ok ? "contribution check passed" : `contribution check failed with ${report.problems.length} problem(s)`);
}

export async function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  let flags;
  try {
    flags = parseArgs(argv);
  } catch (error) {
    io.error(`${error.message}\n${HELP}`);
    return 1;
  }
  if (flags.help) {
    io.log(HELP);
    return 0;
  }
  if (!flags.base) {
    io.error(`--base is required\n${HELP}`);
    return 1;
  }
  const root = path.resolve(io.cwd, flags.root || ".");
  if (!refExists(root, flags.base)) {
    io.error(`base ref ${flags.base} not found in ${root}. In CI, fetch it first.`);
    return 1;
  }
  let report;
  try {
    report = await check({ root, base: flags.base });
  } catch (error) {
    io.error(`error: ${error.message}`);
    return 1;
  }
  if (flags.json) io.log(JSON.stringify(report, null, 2));
  else printReport(report, io);
  return report.ok ? 0 : 2;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) process.exit(await runCli());
