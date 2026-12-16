#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const defaultSkillDir = path.join(root, "skills", "floorcraft");
const TIERS = ["floor", "reflex", "finish"];

const TIER_BLURB = {
  floor: "Floor rules never ship. A waiver in DESIGN.md does not cover them.",
  reflex: "Reflex rules are defaults a model falls into. DESIGN.md can waive one with a reason.",
  finish: "Finish rules are craft. They are answered in critique and do not fail the detector.",
};

const cap = (text) => `${text[0].toUpperCase()}${text.slice(1)}`;
const cell = (text) => String(text).replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const anchor = (id) => id.toLowerCase();

function section(entry) {
  return `## ${entry.id}

**Tier.** ${entry.tier}. **Surfaces.** ${entry.surfaces.join(", ")}. **Check.** ${entry.detect}.

**Tell.** ${entry.tell}

**Why.** ${entry.why}

**Fix.** ${entry.fix}

Bad:

\`\`\`
${entry.exampleBad}
\`\`\`

Good:

\`\`\`
${entry.exampleGood}
\`\`\`
`;
}

function grouped(patterns) {
  return TIERS.map((tier) => {
    const items = patterns.filter((entry) => entry.tier === tier);
    return `## ${cap(tier)}\n\n${items.map(section).join("\n")}`;
  }).join("\n");
}

function renderEntry(row) {
  return section({
    tier: "reflex",
    surfaces: [],
    detect: "render",
    tell: row.message || "",
    why: "",
    fix: "",
    exampleBad: "",
    exampleGood: "",
    ...row,
  });
}

function renderSection(rows) {
  if (!rows.length) return "";
  return `\n## Rendered rules\n\nThese ${rows.length} rules need a browser. \`scripts/render-audit.mjs\` checks them. They are listed here so this file covers every rule. They are defined in \`catalog/render-rules.mjs\`, not in \`patterns.json\`.\n\n${rows.map(renderEntry).join("\n")}`;
}

function tierFile(tier, items) {
  const toc = items.map((entry) => `- [${entry.id}](#${anchor(entry.id)}) ${cell(entry.tell)}`).join("\n");
  return `# ${cap(tier)} rules

${TIER_BLURB[tier]} ${items.length} rules. The index is [../floor.md](../floor.md).

## Contents

${toc}

${items.map(section).join("\n")}`;
}

async function loadOptional(catalogDir, name, log) {
  const file = path.join(catalogDir, name);
  if (!fs.existsSync(file)) return null;
  try {
    return await import(pathToFileURL(file).href);
  } catch (error) {
    log(`skipped ${name}: ${error.message.split("\n")[0]}`);
    return null;
  }
}

function firstCollection(mod) {
  if (!mod) return null;
  for (const key of ["renderRules", "rules", "rubrics", "default", "patterns"]) {
    if (mod[key] && typeof mod[key] === "object") return mod[key];
  }
  for (const value of Object.values(mod)) {
    if (value && typeof value === "object") return value;
  }
  return null;
}

function renderRows(mod) {
  const collection = firstCollection(mod);
  if (!Array.isArray(collection)) return [];
  return collection.filter((row) => row && typeof row.id === "string");
}

function rubricIds(mod) {
  const collection = firstCollection(mod);
  if (!collection) return new Set();
  if (Array.isArray(collection)) return new Set(collection.map((row) => row.ruleId || row.id).filter(Boolean));
  return new Set(Object.keys(collection));
}

function indexFile({ patterns, extraRows, rubrics, renderedExists, judgeExists }) {
  const hasRubrics = rubrics !== null;
  const head = hasRubrics ? "| Id | Tier | Check | Rubric | Tell |\n|---|---|---|---|---|" : "| Id | Tier | Check | Tell |\n|---|---|---|---|";
  const link = (entry) => `[${entry.id}](floor/${entry.tier}.md#${anchor(entry.id)})`;
  const line = (label, id, tier, check, tell) =>
    hasRubrics
      ? `| ${label} | ${tier} | ${check} | ${rubrics.has(id) ? "yes" : "no"} | ${cell(tell)} |`
      : `| ${label} | ${tier} | ${check} | ${cell(tell)} |`;
  const rows = patterns.map((entry) => line(link(entry), entry.id, entry.tier, entry.detect, entry.tell));
  const extra = extraRows.map((entry) =>
    line(renderedExists ? `[${entry.id}](rendered.md)` : entry.id, entry.id, entry.tier || "reflex", entry.detect || "render", entry.tell || entry.message || ""),
  );
  const all = [...patterns, ...extraRows];
  const counts = TIERS.map((tier) => `${all.filter((entry) => (entry.tier || "reflex") === tier).length} ${tier}`).join(", ");
  const byCheck = ["static", "judge", "render"]
    .map((kind) => {
      const n = all.filter((entry) => (entry.detect || "render") === kind).length;
      return n ? `${n} ${kind === "render" ? "rendered" : kind}` : null;
    })
    .filter(Boolean)
    .join(", ");
  const files = TIERS.map((tier) => `- [floor/${tier}.md](floor/${tier}.md): ${TIER_BLURB[tier]}`).join("\n");
  const more = [
    renderedExists ? "- [rendered.md](rendered.md): rules that need a browser." : null,
    judgeExists ? "- [judge.md](judge.md): how judge rules become verdicts." : null,
    hasRubrics ? "- `catalog/rubrics.mjs`: the yes or no question the judge asks for each rule." : null,
  ].filter(Boolean);
  return `# Rules

This is the index. Do not read the whole catalog. Find the rule in the table, then open its section in the tier file. Existing project tokens override a rule when DESIGN.md allowlists the exception.

${all.length} rules: ${counts} (${byCheck}).

## How tiers work

| Tier | Meaning | Detector |
|---|---|---|
| floor | Never ships. Not waivable. | Fails the run. |
| reflex | A default models reach for. Fix it or waive it in DESIGN.md with a reason. | Fails the run unless waived. |
| finish | Craft. Answered in critique. | Does not fail. |

Check says who finds it. Static is the detector. Judge is a reader of the screen or the code during audit and critique. Render needs a browser.

## Files

${[files, ...more].join("\n")}

## Every rule

${head}
${[...rows, ...extra].join("\n")}
`;
}

export async function buildFiles({ patterns, skillDir = defaultSkillDir, log = () => {} } = {}) {
  const list = patterns || (await import(pathToFileURL(path.join(skillDir, "catalog", "entries.mjs")).href)).patterns;
  const catalogDir = path.join(skillDir, "catalog");
  const renderMod = await loadOptional(catalogDir, "render-rules.mjs", log);
  const rubricMod = await loadOptional(catalogDir, "rubrics.mjs", log);
  const extraRows = renderRows(renderMod).filter((row) => !list.some((entry) => entry.id === row.id));
  const rubrics = rubricMod ? rubricIds(rubricMod) : null;
  const referencesDir = path.join(skillDir, "references");
  const files = {
    "catalog/patterns.json": `${JSON.stringify(list, null, 2)}\n`,
    "catalog/patterns.md": `# Floorcraft pattern catalog

${list.length + extraRows.length} rules, ${list.length} in \`patterns.json\` and ${extraRows.length} rendered. Floor never ships. Reflex can be waived in DESIGN.md with a reason. Finish is answered in critique and does not fail the detector.

Static rules are enforced by \`floorcraft detect\`. Judge rules are read during \`audit\` and \`critique\`.

${grouped(list)}${renderSection(extraRows)}`,
    "references/floor.md": indexFile({
      patterns: list,
      extraRows,
      rubrics,
      renderedExists: fs.existsSync(path.join(referencesDir, "rendered.md")),
      judgeExists: fs.existsSync(path.join(referencesDir, "judge.md")),
    }),
  };
  for (const tier of TIERS) {
    files[`references/floor/${tier}.md`] = tierFile(tier, list.filter((entry) => entry.tier === tier));
  }
  return files;
}

export async function writeFiles(files, skillDir) {
  for (const [relative, content] of Object.entries(files)) {
    const target = path.join(skillDir, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

export async function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const dirIndex = argv.indexOf("--skill-dir");
  const skillDir = dirIndex >= 0 ? path.resolve(io.cwd, argv[dirIndex + 1]) : defaultSkillDir;
  try {
    const files = await buildFiles({ skillDir, log: io.log });
    await writeFiles(files, skillDir);
    const { patterns } = await import(pathToFileURL(path.join(skillDir, "catalog", "entries.mjs")).href);
    io.log(`wrote ${patterns.length} rules`);
    return 0;
  } catch (error) {
    io.error(`error: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await runCli();
}
