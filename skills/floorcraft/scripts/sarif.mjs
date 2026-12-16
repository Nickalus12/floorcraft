import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { renderRules } from "../catalog/render-rules.mjs";

const REPO_URL = "https://github.com/Nickalus12/floorcraft";
const SARIF_SCHEMA = "https://json.schemastore.org/sarif-2.1.0.json";
const SARIF_VERSION = "2.1.0";

const ALL_RULES = new Map([...patterns, ...renderRules].map((rule) => [rule.id, rule]));
ALL_RULES.set("FC-IGNORE", {
  id: "FC-IGNORE",
  tier: "floor",
  detect: "static",
  message: "Unused floorcraft-ignore directive.",
  tell: "A floorcraft-ignore comment suppresses a rule that no longer triggers on that line or file.",
  why: "Stale ignores hide intent and can mask future regressions if matching code returns.",
  fix: "Remove the stale floorcraft-ignore comment.",
});

export function packageVersion() {
  const pkgPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "package.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    if (typeof parsed.version === "string" && parsed.version) return parsed.version;
  } catch {}
  return "0.0.0";
}

function sarifLevel(tier) {
  if (tier === "floor") return "error";
  if (tier === "reflex") return "warning";
  return "note";
}

function problemSeverity(tier) {
  if (tier === "floor") return "error";
  if (tier === "reflex") return "warning";
  return "recommendation";
}

function toPosixUri(file) {
  const normalized = String(file || "").replaceAll("\\", "/").replace(/^\.\//, "");
  return normalized || "unknown";
}

function ruleDescriptor(id, fallback = {}) {
  const rule = ALL_RULES.get(id) || {
    id,
    tier: fallback.tier || "reflex",
    detect: fallback.detect || "static",
    message: fallback.message || id,
    tell: fallback.message || id,
    why: fallback.message || id,
    fix: "Inspect the reported element or line against the Floorcraft catalog.",
  };
  const tier = rule.tier || "reflex";
  const detect = rule.detect || "static";
  const shortText = rule.message || rule.tell || id;
  const fullText = rule.why || rule.tell || shortText;
  const tell = rule.tell || shortText;
  const fix = rule.fix || "";
  const helpText = fix ? `${tell}\n\nFix: ${fix}` : tell;
  const helpMarkdown = `**Tell:** ${tell}\n\n**Why:** ${fullText}${fix ? `\n\n**Fix:** ${fix}` : ""}`;
  return {
    id: rule.id,
    shortDescription: { text: shortText },
    fullDescription: { text: fullText },
    helpUri: `${REPO_URL}/blob/main/skills/floorcraft/references/floor.md`,
    help: { text: helpText, markdown: helpMarkdown },
    defaultConfiguration: { level: sarifLevel(tier) },
    properties: {
      tags: ["ui", "design-floor", tier, detect],
      "problem.severity": problemSeverity(tier),
    },
  };
}

export function detectToSarif(result, { version = packageVersion() } = {}) {
  const ruleMap = new Map();
  const results = [];
  for (const finding of result.findings || []) {
    if (!ruleMap.has(finding.id)) ruleMap.set(finding.id, ruleDescriptor(finding.id, finding));
    const line = Math.max(1, Number(finding.line) || 1);
    results.push({
      ruleId: finding.id,
      level: sarifLevel(finding.tier),
      message: { text: finding.evidence ? `${finding.message} (${finding.evidence})` : finding.message },
      locations: [
        {
          physicalLocation: {
            artifactLocation: { uri: toPosixUri(finding.file), uriBaseId: "%SRCROOT%" },
            region: { startLine: line },
          },
        },
      ],
    });
  }
  for (const ignore of result.unusedIgnores || []) {
    if (!ruleMap.has("FC-IGNORE")) ruleMap.set("FC-IGNORE", ruleDescriptor("FC-IGNORE"));
    const line = Math.max(1, Number(ignore.line) || 1);
    results.push({
      ruleId: "FC-IGNORE",
      level: "error",
      message: { text: `Unused floorcraft-ignore for ${ignore.id}.` },
      locations: [
        {
          physicalLocation: {
            artifactLocation: { uri: toPosixUri(ignore.file), uriBaseId: "%SRCROOT%" },
            region: { startLine: line },
          },
        },
      ],
    });
  }
  const errors = result.errors || [];
  return {
    $schema: SARIF_SCHEMA,
    version: SARIF_VERSION,
    runs: [
      {
        tool: {
          driver: {
            name: "Floorcraft",
            version,
            informationUri: REPO_URL,
            rules: [...ruleMap.values()],
          },
        },
        invocations: [
          {
            executionSuccessful: errors.length === 0,
            ...(errors.length
              ? {
                  toolExecutionNotifications: errors.map((err) => ({
                    level: "error",
                    message: { text: `${err.file}: ${err.message}` },
                  })),
                }
              : {}),
          },
        ],
        results,
      },
    ],
  };
}

export function renderToSarif(report, { version = packageVersion(), failures = [] } = {}) {
  const ruleMap = new Map();
  const results = [];
  for (const target of report.targets || []) {
    const uri = target.url || target.slug || "page";
    const viewport = target.viewport?.name || "";
    for (const finding of target.findings || []) {
      if (finding.waived) continue;
      if (!ruleMap.has(finding.id)) ruleMap.set(finding.id, ruleDescriptor(finding.id, { ...finding, detect: "render" }));
      const detail = finding.detail ? ` ${finding.detail}` : "";
      const selector = finding.selector || "";
      const location = {
        physicalLocation: {
          artifactLocation: { uri },
        },
      };
      if (selector) location.logicalLocations = [{ name: selector, kind: "element" }];
      results.push({
        ruleId: finding.id,
        level: sarifLevel(finding.tier),
        message: { text: `${finding.message}${detail}`.trim() },
        locations: [location],
        properties: {
          viewport,
          slug: target.slug || "",
          ...(finding.viewports ? { viewports: finding.viewports } : {}),
        },
      });
    }
  }
  return {
    $schema: SARIF_SCHEMA,
    version: SARIF_VERSION,
    runs: [
      {
        tool: {
          driver: {
            name: "Floorcraft",
            version,
            informationUri: REPO_URL,
            rules: [...ruleMap.values()],
          },
        },
        invocations: [
          {
            executionSuccessful: failures.length === 0,
            ...(failures.length
              ? {
                  toolExecutionNotifications: failures.map((msg) => ({
                    level: "error",
                    message: { text: String(msg) },
                  })),
                }
              : {}),
          },
        ],
        results,
      },
    ],
  };
}
