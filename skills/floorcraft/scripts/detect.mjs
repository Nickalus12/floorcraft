#!/usr/bin/env node
// floorcraft-corpus
/**
 * Floorcraft static detector. Node 18+, no dependencies.
 *
 * Exit 0: no findings.
 * Exit 2: floor or reflex findings, or unused ignores when requested.
 * Exit 1: a target could not be read.
 *
 * Floor findings are errors. Reflex findings are warnings. Both fail the run
 * until the line is fixed, ignored with a reason, or waived in DESIGN.md.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { patterns } from "../catalog/entries.mjs";

const CODE_EXT = new Set([".html", ".css", ".scss", ".jsx", ".tsx", ".vue", ".svelte", ".js", ".mjs", ".cjs", ".ts"]);
const CORPUS_MARKER = "floorcraft-corpus";
const SKIP_DIR = new Set(["node_modules", "dist", "build", ".git", "coverage"]);

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u;
const IGNORE_RE = /floorcraft-ignore\s+(FC-[A-Z]+-\d+)\s+(\S(?:.*\S)?)/;
const FILE_IGNORE_RE = /floorcraft-ignore-file\s+(FC-[A-Z]+-\d+)\s+(\S(?:.*\S)?)/;
const BUZZ = /\b(seamless|supercharge|empower|next-generation|next generation|world-class|best-in-class|industry-leading|future-proof|elevate your|unlock your)\b/i;
const PLACEHOLDER = /\b(Jane Doe|John Doe|Acme(?:\s+Corp)?|Nexus Corp)\b|\btrusted by\b|m@example\.com|name:\s*["']shadcn["']/i;
const FAKE_SUCCESS = /you(?:'|’)re on the list|message sent|thanks for subscribing|successfully sent|we(?:'|’)ll be in touch/i;
const PURPLE = /purple|violet|fuchsia|indigo|#(?:7c3aed|8b5cf6|6366f1|a855f7|c084fc|4f46e5)/i;
const BLUEPINK = /\b(?:blue|cyan|sky|pink|rose)\b|#(?:3b82f6|06b6d4|ec4899|0ea5e9|22d3ee)/i;
const GRADIENT = /bg-gradient-to-|linear-gradient|radial-gradient/;

const META = new Map(patterns.filter((entry) => entry.detect === "static").map((entry) => [entry.id, entry]));

export const STATIC_IDS = [...META.keys()];

function lineNumberAt(source, index) {
  return source.slice(0, index).split(/\r?\n/).length;
}

function isComment(line) {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("*") || t.startsWith("/*") || t.startsWith("<!--");
}

function isTokenFile(filePath) {
  return /(?:^|\/)(tokens|theme|globals)\.(css|scss)$/.test(filePath.replaceAll("\\", "/"));
}

function isAdminPath(filePath) {
  return /admin|dashboard/i.test(filePath.replaceAll("\\", "/"));
}

function isCardLine(line) {
  const rounded = /rounded-(?:xl|2xl|3xl|\[(?:1[2-9]|[2-9]\d))/.test(line) || /border-radius:\s*(?:1[2-9]|[2-9]\d)px/.test(line);
  const surface = /border|shadow|bg-white|bg-card|bg-background/.test(line);
  return rounded && surface;
}

function fontAllowed(line, allowFonts) {
  if (allowFonts.some((font) => new RegExp(`\\b${font}\\b`, "i").test(line) && /floorcraft-allow-font/i.test(line))) {
    return true;
  }
  return false;
}

function mentionsDefaultFont(line) {
  return /font-family:[^;}]*\b(Inter|Roboto|Open Sans|Poppins|Lato|Arial)\b|font-\[['"](?:Inter|Roboto|Open Sans|Poppins|Lato|Arial)['"]\]|['"](?:Inter|Roboto|Open Sans|Poppins|Lato|Arial)['"]/.test(line);
}

function tagAt(source, start) {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (char === "{") depth++;
    else if (char === "}") depth--;
    else if (char === ">" && depth <= 0) return source.slice(start, i + 1);
  }
  return source.slice(start);
}

function collectLineFindings(source, filePath, allowFonts) {
  const findings = [];
  const lines = source.split(/\r?\n/);
  const tokenFile = isTokenFile(filePath);
  const admin = isAdminPath(filePath);
  const uses = {
    table: /<(?:table|tbody|Table|TableBody|DataTable)\b|\bColumnDef\b/.test(source),
    dialog: /<\w*Dialog|role=["'](?:alert)?dialog["']/.test(source),
    label: /<(?:label|Label|FormLabel|FormField|Field)\b|htmlFor/.test(source),
    click: source.includes("onClick"),
    test: /\.(?:test|spec)\.[a-z]+$/.test(filePath),
  };

  const add = (id, line, evidence) => {
    findings.push({
      id,
      tier: META.get(id).tier,
      file: filePath,
      line,
      message: META.get(id).message,
      evidence: evidence.trim().slice(0, 180),
    });
  };

  const cardStack = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    if (isComment(line) && !IGNORE_RE.test(line)) continue;
    const indent = line.match(/^(\s*)/)[1].length;
    while (cardStack.length && indent <= cardStack[cardStack.length - 1]) cardStack.pop();
    if (isCardLine(line)) {
      if (cardStack.length) add("FC-NEST-01", lineNo, line);
      cardStack.push(indent);
    }

    if (GRADIENT.test(line) && PURPLE.test(line) && BLUEPINK.test(line)) add("FC-COLOR-01", lineNo, line);
    if (/backdrop-blur|backdrop-filter:\s*blur/.test(line) && /bg-(?:white|black|slate|neutral)\/|bg-opacity-|rgba\(/.test(line)) {
      add("FC-COLOR-02", lineNo, line);
    }
    if (!tokenFile && /#(?:fff|ffffff|000|000000)\b/i.test(line) && !/--[\w-]+\s*:/.test(line)) {
      add("FC-COLOR-03", lineNo, line);
    }
    if (/shadow-2xl|shadow-\[0_0|box-shadow:\s*0\s+0/.test(line)) add("FC-COLOR-04", lineNo, line);
    if (/\b(?:bg|text|border|from|to|ring)-(?:indigo|violet)-[4-7]00\b/.test(line)) add("FC-COLOR-05", lineNo, line);
    if (/bg-clip-text/.test(line) && GRADIENT.test(line)) add("FC-COLOR-08", lineNo, line);
    if (EMOJI.test(line)) add("FC-ICON-01", lineNo, line);
    if (/rounded-(?:md|lg|xl|full)/.test(line) && /bg-(?:indigo|violet|purple|fuchsia)-/.test(line) && /\b(?:p-[23]|w-10|h-10|w-12|h-12)\b/.test(line)) {
      add("FC-ICON-02", lineNo, line);
    }
    if (/transition-all\b|transition\s*:\s*all\b/.test(line)) add("FC-MOTION-01", lineNo, line);
    if (/transition-\[(?:[^\]'"`]*\b(?:width|height|top|left)\b)/.test(line) || /transition(?:-property)?\s*:\s*[^;]*\b(?:width|height|top|left)\b/.test(line)) {
      add("FC-MOTION-02", lineNo, line);
    }
    if (/\bease-in\b(?!-out)|animate-bounce|\bbounce\b/.test(line) && /transition|animation|ease/.test(line)) {
      add("FC-MOTION-06", lineNo, line);
    }
    if (/outline-none|outline\s*:\s*none|outline-0/.test(line) && !/focus-visible|focus:outline|focus:ring/.test(line)) {
      add("FC-A11Y-01", lineNo, line);
    }
    if (PLACEHOLDER.test(line)) add("FC-HONEST-01", lineNo, line);
    if (BUZZ.test(line)) add("FC-COPY-01", lineNo, line);
    if (/\beyebrow\b/.test(line)) add("FC-COPY-02", lineNo, line);
    if (/\b(?:Learn more|Get started)\b/.test(line)) add("FC-COPY-03", lineNo, line);
    if (/uppercase/.test(line) && /tracking-(?:widest|wider|\[[0-9.]+em\])|letter-spacing:\s*0\.(?:0[4-9]|[1-9])/.test(line) && /text-xs|text-\[1[0-4]px\]|font-size:\s*1[0-4]px/.test(line)) {
      add("FC-TYPE-01", lineNo, line);
    }
    if (/<h[1-3]\b[^>]*>[^<]*<\/h[1-3]>/.test(line) && (/<em\b|<i\b/.test(line) || /italic/.test(line) || /text-(?:indigo|violet|purple|pink|amber|orange|emerald|lime)-/.test(line))) {
      add("FC-TYPE-02", lineNo, line);
    }
    if (mentionsDefaultFont(line) && !fontAllowed(line, allowFonts) && !allowFonts.some((font) => new RegExp(`\\b${font}\\b`, "i").test(line) && allowFonts.includes(font))) {
      const named = line.match(/\b(Inter|Roboto|Open Sans|Poppins|Lato|Arial)\b/);
      if (named && !allowFonts.some((font) => font.toLowerCase() === named[1].toLowerCase())) {
        add("FC-TYPE-03", lineNo, line);
      }
    }
    if (/font-mono|font-family:[^;}]*\bmono\b|JetBrains Mono/.test(line) && /uppercase|tracking-/.test(line)) {
      add("FC-TYPE-04", lineNo, line);
    }
    if (/→|&rarr;|->/.test(line) && /\b(?:Learn more|Get started|Read more|Continue|Submit)\b/.test(line)) {
      add("FC-CHROME-01", lineNo, line);
    }
    if (/[A-Za-z0-9]\s·\s[A-Za-z0-9]|[A-Za-z0-9]\s&\s*middot;\s*[A-Za-z0-9]/.test(line)) {
      add("FC-CHROME-02", lineNo, line);
    }
    if (/\b[wh]-2\b/.test(line) && /rounded-full/.test(line) && /bg-/.test(line)) {
      add("FC-CHROME-03", lineNo, line);
    }
    if (admin && /\bhero\b/.test(line)) add("FC-STRUCT-01", lineNo, line);
    if (uses.dialog && !uses.test && (/\bAre you (?:absolutely |really )?sure\?/i.test(line) || />\s*(?:Yes|No|OK|Ok|Okay|Confirm)\s*</.test(line))) {
      add("FC-ACT-02", lineNo, line);
    }
    if (/grid-cols-4/.test(line)) add("FC-STRUCT-02", lineNo, line);
    if (/\b0[1-9]\s*\/\s*0[1-9]\b/.test(line)) add("FC-STRUCT-04", lineNo, line);
    if (/rounded-3xl|rounded-\[(?:[2-9]\d)px\]|border-radius:\s*(?:[2-9]\d)px/.test(line)) add("FC-RADIUS-01", lineNo, line);
  }

  if (/#(?:f4f1ea|f5f0e8|faf7f2)\b/i.test(source) && /#(?:d97757|c2410c|e07a5f)\b/i.test(source) && /font-family:[^;}]*serif|font-serif|Georgia|Newsreader|Fraunces/i.test(source)) {
    const index = source.search(/#(?:f4f1ea|f5f0e8|faf7f2)\b/i);
    add("FC-COLOR-06", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/#(?:0b0b0b|111111|0a0a0a)\b/i.test(source) && /#(?:ccff00|b4ff39|d9ff4a|a3e635)\b/i.test(source)) {
    const index = source.search(/#(?:ccff00|b4ff39|d9ff4a|a3e635)\b/i);
    add("FC-COLOR-07", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/@keyframes/.test(source) && !/prefers-reduced-motion/.test(source)) {
    const index = source.search(/@keyframes/);
    add("FC-MOTION-03", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  const loadIns = source.match(/fade-in-up|animate-fade|slide-in-from-bottom/g);
  if (loadIns && loadIns.length >= 3) {
    const index = source.search(/fade-in-up|animate-fade|slide-in-from-bottom/);
    add("FC-MOTION-04", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  const lifts = source.match(/hover:-translate-y|hover:scale-1/g);
  if (lifts && lifts.length >= 2) {
    const index = source.search(/hover:-translate-y|hover:scale-1/);
    add("FC-MOTION-05", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (FAKE_SUCCESS.test(source) && !/\bfetch\s*\(|\baxios\b|action=|server action|useFormState/.test(source)) {
    const index = source.search(FAKE_SUCCESS);
    add("FC-HONEST-02", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }

  const headingRe = /<h[1-3]\b[\s\S]*?<\/h[1-3]>/g;
  for (const match of source.matchAll(headingRe)) {
    const block = match[0];
    const emphasized = /<em\b|<i\b/.test(block) || /italic/.test(block) || /text-(?:indigo|violet|purple|pink|amber|orange|emerald|lime)-/.test(block);
    if (!emphasized) continue;
    const inner = block.search(/<em\b|<i\b|italic|text-(?:indigo|violet|purple|pink|amber|orange|emerald|lime)-/);
    add("FC-TYPE-02", lineNumberAt(source, match.index + Math.max(inner, 0)), block.split(/\r?\n/).pop() ?? block);
  }

  const buttonRe = /<(button|Button|IconButton)\b[\s\S]*?<\/\1>/g;
  for (const match of source.matchAll(buttonRe)) {
    const block = match[0];
    const visible = block.replace(/=>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, "");
    const named = /aria-label\s*=|aria-labelledby\s*=|\btitle\s*=|sr-only/.test(block);
    const onlyEmoji = visible.length > 0 && [...visible].every((char) => EMOJI.test(char));
    if (!named && (visible.length === 0 || onlyEmoji)) {
      add("FC-A11Y-02", lineNumberAt(source, match.index), block.split(/\r?\n/)[0]);
    }
  }

  const families = new Set();
  for (const match of source.matchAll(/font-family:\s*([^;}{]+)/g)) {
    const first = match[1].split(",")[0].replace(/['"]/g, "").trim();
    if (first && !/^(inherit|initial|unset)$/i.test(first) && !first.startsWith("var(")) families.add(first.toLowerCase());
  }
  for (const match of source.matchAll(/font-\[['"]([^'"]+)['"]\]/g)) families.add(match[1].toLowerCase());
  if (families.size > 2) {
    add("FC-TYPE-05", 1, `families: ${[...families].join(", ")}`);
  }

  if (admin && /grid-cols-3/.test(source)) {
    const tiles = source.match(/rounded-(?:lg|xl|full)[^"'\n]*bg-(?:indigo|violet|purple|fuchsia)-/g);
    if (tiles && tiles.length >= 3) {
      const index = source.search(/grid-cols-3/);
      add("FC-STRUCT-03", lineNumberAt(source, Math.max(index, 0)), lines[lineNumberAt(source, Math.max(index, 0)) - 1] ?? "");
    }
  }
  if (admin && /grid-cols-4/.test(source) && !/<(?:table|Table|DataTable|ul|ol)\b|role=["'](?:table|list)["']/.test(source)) {
    const index = source.search(/grid-cols-4/);
    add("FC-STRUCT-05", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/variant\s*=\s*[{"']+(?:inset|floating)/.test(source) && /Sidebar/.test(source)) {
    const index = source.search(/variant\s*=\s*[{"']+(?:inset|floating)/);
    add("FC-STRUCT-06", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/href\s*=\s*["']#["']|url\s*:\s*["']#["']/.test(source)) {
    const index = source.search(/href\s*=\s*["']#["']|url\s*:\s*["']#["']/);
    add("FC-NAV-01", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/bg-gradient-to-[trbl]/.test(source) && /from-primary/.test(source)) {
    const index = source.search(/from-primary/);
    add("FC-COLOR-09", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }

  const addAt = (id, index) => {
    const lineNo = lineNumberAt(source, index);
    add(id, lineNo, lines[lineNo - 1] ?? "");
  };
  if (uses.test) return findings;
  if (!uses.label) {
    for (const match of source.matchAll(/<(?:input|textarea)\b/g)) {
      const tag = tagAt(source, match.index);
      if (/type\s*=\s*["'](?:hidden|submit|button|reset|image)["']/.test(tag)) continue;
      if (/aria-label\s*=|aria-labelledby\s*=|\bid\s*=|\btitle\s*=|\{\.\.\./.test(tag)) continue;
      addAt("FC-A11Y-04", match.index);
    }
  }
  if (uses.click) {
    for (const match of source.matchAll(/<(?:div|span|tr|td)\b/g)) {
      const tag = tagAt(source, match.index);
      if (!/\bonClick\s*=/.test(tag)) continue;
      if (/\brole\s*=|\btabIndex\s*=|\bonKey(?:Down|Up|Press)\s*=|aria-hidden|\binset-0\b|stopPropagation|\{\.\.\./.test(tag)) continue;
      addAt("FC-A11Y-05", match.index);
    }
  }
  if (uses.table) {
    for (const match of source.matchAll(/<Checkbox\b/g)) {
      const tag = tagAt(source, match.index);
      if (/aria-label\s*=|aria-labelledby\s*=|\bid\s*=|\{\.\.\./.test(tag)) continue;
      addAt("FC-A11Y-06", match.index);
    }
  }
  const destructive = source.search(/\bon(?:Click|Select|Submit)\s*=\s*\{[^}\n]*(?:[dD]elete|[rR]emove|[dD]estroy)/);
  if (
    destructive >= 0 &&
    /\bfetch\s*\(|\bmutate(?:Async)?\s*\(|\.delete\s*\(|method:\s*["']DELETE["']/.test(source) &&
    !/Dialog|[cC]onfirm|[uU]ndo/.test(source)
  ) {
    addAt("FC-ACT-01", destructive);
  }

  return findings;
}

function collectIgnores(source) {
  const ignores = [];
  const lines = source.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const fileMatch = lines[i].match(FILE_IGNORE_RE);
    if (fileMatch) {
      ignores.push({ id: fileMatch[1], reason: fileMatch[2], line: i + 1, file: true });
      continue;
    }
    const match = lines[i].match(IGNORE_RE);
    if (!match) continue;
    ignores.push({ id: match[1], reason: match[2], line: i + 1, file: false });
  }
  return ignores;
}

function applyIgnores(findings, ignores) {
  const suppressed = new Set();
  const used = new Set();
  for (const finding of findings) {
    ignores.forEach((ignore, index) => {
      if (ignore.id !== finding.id) return;
      if (finding.line === ignore.line || finding.line === ignore.line + 1) {
        suppressed.add(finding);
        used.add(index);
      }
    });
  }
  return {
    findings: findings.filter((finding) => !suppressed.has(finding)),
    unusedIgnores: ignores.filter((_, index) => !used.has(index)),
  };
}

export function loadDesignContext(startDir) {
  const allowFonts = [];
  const waived = new Set();
  let dir = startDir;
  const seen = new Set();
  while (dir && !seen.has(dir)) {
    seen.add(dir);
    const design = path.join(dir, "DESIGN.md");
    if (fs.existsSync(design)) {
      const text = fs.readFileSync(design, "utf8");
      const allow = text.split(/^## Allowlist\s*$/m)[1]?.split(/^## /m)[0] ?? "";
      for (const match of allow.matchAll(/^-\s*font:\s*(.+)$/gm)) {
        allowFonts.push(match[1].trim());
      }
      const waivers = text.split(/^## Waivers\s*$/m)[1]?.split(/^## /m)[0] ?? "";
      for (const match of waivers.matchAll(/^-\s*(FC-[A-Z]+-\d+)\b/gm)) waived.add(match[1]);
      break;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return { allowFonts, waived };
}

export function lintSource(source, filePath, context = { allowFonts: [], waived: new Set() }) {
  const raw = collectLineFindings(source, filePath, context.allowFonts);
  const ignores = collectIgnores(source);
  const fileIds = new Set(ignores.filter((ignore) => ignore.file).map((ignore) => ignore.id));
  const waived = (finding) => finding.tier !== "floor" && context.waived.has(finding.id);
  const visible = raw.filter((finding) => !waived(finding) && !fileIds.has(finding.id));
  const lineIgnores = ignores.filter((ignore) => !ignore.file);
  const applied = applyIgnores(visible, lineIgnores);
  const unusedFileIgnores = ignores.filter((ignore) => ignore.file && !raw.some((finding) => finding.id === ignore.id && !waived(finding)));
  return {
    findings: applied.findings,
    unusedIgnores: [...applied.unusedIgnores, ...unusedFileIgnores],
  };
}

function walk(target, out, direct = true) {
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (SKIP_DIR.has(entry.name)) continue;
        walk(path.join(target, entry.name), out, false);
        continue;
      }
      if (CODE_EXT.has(path.extname(entry.name))) out.push({ file: path.join(target, entry.name), direct: false });
    }
    return;
  }
  if (CODE_EXT.has(path.extname(target))) out.push({ file: target, direct });
}

export function changedFiles(cwd) {
  const out = execFileSync("git", ["status", "--porcelain", "-z", "--untracked-files=all"], { cwd, encoding: "utf8" });
  const top = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8" }).trim();
  const files = [];
  const parts = out.split("\0");
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.length < 4) continue;
    const status = part.slice(0, 2);
    if (status[0] === "R" || status[0] === "C") i++;
    if (status.includes("D")) continue;
    const file = path.join(top, part.slice(3));
    if (CODE_EXT.has(path.extname(file)) && fs.existsSync(file)) files.push(file);
  }
  return files;
}

export function lintPaths(targets, { reportUnusedIgnores = false, root = process.cwd(), direct = true } = {}) {
  const files = [];
  const errors = [];
  for (const target of targets) {
    const resolved = path.resolve(target);
    if (!fs.existsSync(resolved)) {
      errors.push({ file: target, message: "Target does not exist." });
      continue;
    }
    try {
      walk(resolved, files, direct);
    } catch (error) {
      errors.push({ file: target, message: error.message });
    }
  }

  const findings = [];
  const unusedIgnores = [];
  const contexts = new Map();
  let filesScanned = 0;
  for (const { file, direct } of files) {
    let source;
    try {
      source = fs.readFileSync(file, "utf8");
    } catch (error) {
      errors.push({ file, message: error.message });
      continue;
    }
    if (!direct && source.slice(0, 500).includes(CORPUS_MARKER)) continue;
    filesScanned++;
    const dir = path.dirname(file);
    if (!contexts.has(dir)) contexts.set(dir, loadDesignContext(dir));
    const result = lintSource(source, path.relative(root, file) || file, contexts.get(dir));
    findings.push(...result.findings);
    unusedIgnores.push(...result.unusedIgnores.map((ignore) => ({ ...ignore, file: path.relative(root, file) || file })));
  }

  return { findings, unusedIgnores: reportUnusedIgnores ? unusedIgnores : [], errors, filesScanned };
}

function printText(result) {
  for (const error of result.errors) {
    console.error(`error ${error.file}: ${error.message}`);
  }
  const sorted = [...result.findings].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.id.localeCompare(b.id));
  for (const finding of sorted) {
    console.log(`${finding.file}:${finding.line} ${finding.tier} ${finding.id} ${finding.message}`);
  }
  for (const ignore of result.unusedIgnores) {
    console.log(`${ignore.file}:${ignore.line} floor FC-IGNORE unused ignore for ${ignore.id}`);
  }
  const floor = result.findings.filter((finding) => finding.tier === "floor").length;
  const reflex = result.findings.length - floor;
  console.error(`\n${result.filesScanned} file(s), ${floor} floor, ${reflex} reflex, ${result.unusedIgnores.length} unused ignore(s).`);
}

function printGithub(result) {
  for (const finding of result.findings) {
    const kind = finding.tier === "floor" ? "error" : "warning";
    console.log(`::${kind} file=${finding.file},line=${finding.line},title=${finding.id}::${finding.message}`);
  }
  for (const ignore of result.unusedIgnores) {
    console.log(`::error file=${ignore.file},line=${ignore.line},title=FC-IGNORE::unused ignore for ${ignore.id}`);
  }
}

export function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const flags = new Set();
  const targets = [];
  for (const arg of argv) {
    if (arg.startsWith("--")) flags.add(arg);
    else targets.push(arg);
  }
  if (flags.has("--help") || flags.has("-h")) {
    io.log("floorcraft detect [files or directories]\n  --json\n  --github\n  --changed\n  --list-rules\n  --report-unused-ignores");
    return 0;
  }
  if (flags.has("--list-rules")) {
    const rules = patterns.map(({ id, tier, detect, tell }) => ({ id, tier, detect, tell }));
    if (flags.has("--json")) io.log(JSON.stringify(rules, null, 2));
    else for (const rule of rules) io.log(`${rule.id} ${rule.tier} ${rule.detect} ${rule.tell}`);
    return 0;
  }
  if (flags.has("--changed")) {
    try {
      targets.length = 0;
      targets.push(...changedFiles(io.cwd));
    } catch (error) {
      io.error(`error --changed: ${error.message.split("\n")[0]}`);
      return 1;
    }
    if (targets.length === 0) {
      io.error("\n0 file(s), 0 floor, 0 reflex, 0 unused ignore(s).");
      return 0;
    }
  }
  if (targets.length === 0) targets.push(".");
  const result = lintPaths(targets, { reportUnusedIgnores: flags.has("--report-unused-ignores"), root: io.cwd, direct: !flags.has("--changed") });
  if (flags.has("--json")) {
    io.log(JSON.stringify(result, (_key, value) => (value instanceof Set ? [...value] : value), 2));
  } else if (flags.has("--github")) {
    const original = console.log;
    console.log = io.log;
    printGithub(result);
    console.log = original;
  } else {
    const originalLog = console.log;
    const originalError = console.error;
    console.log = io.log;
    console.error = io.error;
    printText(result);
    console.log = originalLog;
    console.error = originalError;
  }
  if (result.errors.length) return 1;
  if (result.findings.length || result.unusedIgnores.length) return 2;
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  process.exit(runCli());
}
