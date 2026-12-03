#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { patterns } from "../skills/floorcraft/catalog/entries.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogDir = path.join(root, "skills", "floorcraft", "catalog");
const referencesDir = path.join(root, "skills", "floorcraft", "references");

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

const grouped = ["floor", "reflex", "finish"]
  .map((tier) => {
    const items = patterns.filter((entry) => entry.tier === tier);
    return `## ${tier[0].toUpperCase()}${tier.slice(1)}\n\n${items.map(section).join("\n")}`;
  })
  .join("\n");

const patternsMd = `# Floorcraft pattern catalog

${patterns.length} rules. Floor never ships. Reflex can be waived in DESIGN.md with a reason. Finish is answered in critique and does not fail the detector.

Static rules are enforced by \`floorcraft detect\`. Judge rules are read during \`audit\` and \`critique\`.

${grouped}`;

const floorMd = `# Rules

Read this when you are building or reviewing. The short list in SKILL.md is the floor only. Existing project tokens override a rule when DESIGN.md allowlists the exception.

${grouped}`;

fs.mkdirSync(catalogDir, { recursive: true });
fs.mkdirSync(referencesDir, { recursive: true });
fs.writeFileSync(path.join(catalogDir, "patterns.json"), `${JSON.stringify(patterns, null, 2)}\n`);
fs.writeFileSync(path.join(catalogDir, "patterns.md"), patternsMd);
fs.writeFileSync(path.join(referencesDir, "floor.md"), floorMd);
console.log(`wrote ${patterns.length} rules`);
