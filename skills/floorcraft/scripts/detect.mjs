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

import fs from "node:fs";
import path from "node:path";

const CODE_EXT = new Set([".html", ".css", ".scss", ".jsx", ".tsx", ".vue", ".svelte", ".js", ".mjs", ".cjs", ".ts"]);
const CORPUS_MARKER = "floorcraft-corpus";
const SKIP_DIR = new Set(["node_modules", "dist", "build", ".git", "coverage"]);

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;
const IGNORE_RE = /floorcraft-ignore\s+(FC-[A-Z]+-\d+)\s+(\S(?:.*\S)?)/;
const FILE_IGNORE_RE = /floorcraft-ignore-file\s+(FC-[A-Z]+-\d+)\s+(\S(?:.*\S)?)/;
const BUZZ = /\b(seamless|supercharge|empower|next-generation|next generation|world-class|best-in-class|industry-leading|future-proof|elevate your|unlock your)\b/i;
const PLACEHOLDER = /\b(Jane Doe|John Doe|Acme(?:\s+Corp)?|Nexus Corp)\b|\btrusted by\b|m@example\.com|name:\s*["']shadcn["']/i;
const FAKE_SUCCESS = /you(?:'|’)re on the list|message sent|thanks for subscribing|successfully sent|we(?:'|’)ll be in touch/i;
const PURPLE = /purple|violet|fuchsia|indigo|#(?:7c3aed|8b5cf6|6366f1|a855f7|c084fc|4f46e5)/i;
const BLUEPINK = /\b(?:blue|cyan|sky|pink|rose)\b|#(?:3b82f6|06b6d4|ec4899|0ea5e9|22d3ee)/i;
const GRADIENT = /bg-gradient-to-|linear-gradient|radial-gradient/;

export const STATIC_IDS = [
  "FC-COLOR-01",
  "FC-COLOR-02",
  "FC-COLOR-03",
  "FC-COLOR-04",
  "FC-COLOR-05",
  "FC-COLOR-06",
  "FC-COLOR-07",
  "FC-COLOR-08",
  "FC-ICON-01",
  "FC-ICON-02",
  "FC-NEST-01",
  "FC-MOTION-01",
  "FC-MOTION-02",
  "FC-MOTION-03",
  "FC-MOTION-04",
  "FC-MOTION-05",
  "FC-MOTION-06",
  "FC-A11Y-01",
  "FC-A11Y-02",
  "FC-HONEST-01",
  "FC-HONEST-02",
  "FC-COPY-01",
  "FC-COPY-02",
  "FC-COPY-03",
  "FC-TYPE-01",
  "FC-TYPE-02",
  "FC-TYPE-03",
  "FC-TYPE-04",
  "FC-TYPE-05",
  "FC-CHROME-01",
  "FC-CHROME-02",
  "FC-CHROME-03",
  "FC-STRUCT-01",
  "FC-STRUCT-02",
  "FC-STRUCT-03",
  "FC-STRUCT-04",
  "FC-STRUCT-05",
  "FC-RADIUS-01",
  "FC-STRUCT-06",
  "FC-NAV-01",
  "FC-COLOR-09",
];

const TIER = {
  "FC-COLOR-01": "floor",
  "FC-COLOR-02": "floor",
  "FC-COLOR-03": "floor",
  "FC-ICON-01": "floor",
  "FC-NEST-01": "floor",
  "FC-MOTION-01": "floor",
  "FC-MOTION-02": "floor",
  "FC-MOTION-03": "floor",
  "FC-A11Y-01": "floor",
  "FC-A11Y-02": "floor",
  "FC-HONEST-01": "floor",
  "FC-HONEST-02": "floor",
  "FC-COPY-01": "floor",
  "FC-TYPE-01": "floor",
  "FC-TYPE-02": "floor",
  "FC-CHROME-01": "floor",
  "FC-CHROME-02": "floor",
  "FC-STRUCT-01": "floor",
};

const MESSAGE = {
  "FC-COLOR-01": "Purple-family gradient. Pick one solid accent.",
  "FC-COLOR-02": "Frosted glass used as a surface. Use a solid fill.",
  "FC-COLOR-03": "Pure #fff or #000 outside a token file. Tint it, or define it as a token.",
  "FC-COLOR-04": "Glow or an oversized shadow. Use a hairline or a small offset shadow.",
  "FC-COLOR-05": "Framework indigo or violet used as the brand color.",
  "FC-COLOR-06": "Cream paper, serif, and terracotta are all present. Move one axis unless the brand asks for this.",
  "FC-COLOR-07": "Near-black field with a single acid accent. Choose it on purpose or change it.",
  "FC-COLOR-08": "Gradient text. Set the words in one solid color.",
  "FC-ICON-01": "Emoji used as an icon. Use one icon set.",
  "FC-ICON-02": "Icon sitting in a colored tile. Use the icon alone, or a hairline.",
  "FC-NEST-01": "A card inside a card. Keep one container.",
  "FC-MOTION-01": "transition: all. List the properties.",
  "FC-MOTION-02": "Animating width, height, top, or left. Use transform and opacity.",
  "FC-MOTION-03": "Keyframes with no prefers-reduced-motion fallback in this file.",
  "FC-MOTION-04": "Repeated load-in fades. One orchestrated moment is enough, and admin screens usually need none.",
  "FC-MOTION-05": "The same hover lift on more than one element.",
  "FC-MOTION-06": "ease-in or bounce on UI motion. Use ease-out.",
  "FC-A11Y-01": "Outline removed without a :focus-visible replacement on the same class.",
  "FC-A11Y-02": "Icon-only button with no accessible name.",
  "FC-HONEST-01": "Placeholder person, company, scaffold identity, or a trusted-by claim. Use a real fact or label it as sample.",
  "FC-STRUCT-06": "Inset or floating sidebar. Use the plain sidebar variant unless the product chose a floating shell.",
  "FC-NAV-01": "A navigation href or url of \"#\". Point it at a real route.",
  "FC-COLOR-09": "A primary-tinted gradient wash on a card. Use a solid surface.",
  "FC-HONEST-02": "Success copy with no request in this file.",
  "FC-COPY-01": "Buzzword copy. Say what the control or the screen does.",
  "FC-COPY-02": "Eyebrow label. Start with the heading.",
  "FC-COPY-03": "Filler secondary action. Name the real next step, or drop it.",
  "FC-TYPE-01": "Tracked small-caps label. Use the body face, a step smaller, sentence case.",
  "FC-TYPE-02": "One emphasized word inside a heading. Set the whole heading one way.",
  "FC-TYPE-03": "Inter or another default face, and it is not on the allowlist.",
  "FC-TYPE-04": "Monospace used as a costume on a label. Reserve mono for code and figures.",
  "FC-TYPE-05": "More than two font families in this file.",
  "FC-CHROME-01": "An arrow glued to the action. The verb is the label.",
  "FC-CHROME-02": "Middle-dot meta string. Use a line break, a column, or a real separator.",
  "FC-CHROME-03": "Decorative status dot. Write the status, or use a real state indicator with a name.",
  "FC-STRUCT-01": "Marketing hero inside an admin or dashboard file.",
  "FC-STRUCT-02": "Four equal columns. An admin page needs one primary figure, then the breakdown.",
  "FC-STRUCT-03": "Three equal icon-over-title columns.",
  "FC-STRUCT-04": "Numbered 01 / 02 markers on content that is not marked as a sequence.",
  "FC-STRUCT-05": "Admin page is a metric grid and has no table or list.",
  "FC-RADIUS-01": "Very large radius. Controls stay near 6–10px. Surfaces stay quieter than pills.",
};

function tierOf(id) {
  return TIER[id] ?? "reflex";
}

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

function collectLineFindings(source, filePath, allowFonts) {
  const findings = [];
  const lines = source.split(/\r?\n/);
  const tokenFile = isTokenFile(filePath);
  const admin = isAdminPath(filePath);

  const add = (id, line, evidence) => {
    findings.push({
      id,
      tier: tierOf(id),
      file: filePath,
      line,
      message: MESSAGE[id],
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
    if (admin && (/\bhero\b/.test(line) || /min-h-screen/.test(line))) add("FC-STRUCT-01", lineNo, line);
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

  const buttonRe = /<button\b[\s\S]*?<\/button>/g;
  for (const match of source.matchAll(buttonRe)) {
    const block = match[0];
    const visible = block.replace(/<[^>]+>/g, "").replace(/\s+/g, "");
    const named = /aria-label\s*=|aria-labelledby\s*=/.test(block);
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
  if (admin && /grid-cols-4/.test(source) && !/<table\b|role=["']table["']/.test(source)) {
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
  const visible = raw.filter((finding) => !context.waived.has(finding.id) && !fileIds.has(finding.id));
  const lineIgnores = ignores.filter((ignore) => !ignore.file);
  const applied = applyIgnores(visible, lineIgnores);
  const unusedFileIgnores = ignores.filter((ignore) => ignore.file && !raw.some((finding) => finding.id === ignore.id && !context.waived.has(finding.id)));
  return {
    findings: applied.findings,
    unusedIgnores: [...applied.unusedIgnores, ...unusedFileIgnores],
  };
}

function isCorpusFile(file) {
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const buf = Buffer.alloc(500);
    const read = fs.readSync(fd, buf, 0, 500, 0);
    return buf.subarray(0, read).toString("utf8").includes(CORPUS_MARKER);
  } catch {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function walk(target, out) {
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (SKIP_DIR.has(entry.name)) continue;
        walk(path.join(target, entry.name), out);
        continue;
      }
      if (!CODE_EXT.has(path.extname(entry.name))) continue;
      const file = path.join(target, entry.name);
      if (isCorpusFile(file)) continue;
      out.push(file);
    }
    return;
  }
  if (CODE_EXT.has(path.extname(target))) out.push(target);
}

export function lintPaths(targets, { reportUnusedIgnores = false, root = process.cwd() } = {}) {
  const files = [];
  const errors = [];
  for (const target of targets) {
    const resolved = path.resolve(target);
    if (!fs.existsSync(resolved)) {
      errors.push({ file: target, message: "Target does not exist." });
      continue;
    }
    try {
      walk(resolved, files);
    } catch (error) {
      errors.push({ file: target, message: error.message });
    }
  }

  const findings = [];
  const unusedIgnores = [];
  for (const file of files) {
    let source;
    try {
      source = fs.readFileSync(file, "utf8");
    } catch (error) {
      errors.push({ file, message: error.message });
      continue;
    }
    const context = loadDesignContext(path.dirname(file));
    const result = lintSource(source, path.relative(root, file) || file, context);
    findings.push(...result.findings);
    unusedIgnores.push(...result.unusedIgnores.map((ignore) => ({ ...ignore, file: path.relative(root, file) || file })));
  }

  return { findings, unusedIgnores: reportUnusedIgnores ? unusedIgnores : [], errors, filesScanned: files.length };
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
    io.log("floorcraft detect [files or directories]\n  --json\n  --github\n  --report-unused-ignores");
    return 0;
  }
  if (targets.length === 0) targets.push(".");
  const result = lintPaths(targets, { reportUnusedIgnores: flags.has("--report-unused-ignores"), root: io.cwd });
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
