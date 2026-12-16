#!/usr/bin/env node
// floorcraft-corpus
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { renderRules } from "../catalog/render-rules.mjs";
import { loadAstEngine, STRUCTURAL_IDS } from "./ast/index.mjs";
import { scanForms } from "./ast/forms.mjs";
import { cssBlocks, isCardLine } from "./ast/shared.mjs";
import { scanText } from "./ast/text.mjs";
import { collectDefinitions, fromDesign, mergeTokens } from "./ast/tokens.mjs";
import { loadDesignContext, matchesScanPattern, normalizeHex, tokenColorSet } from "./design-context.mjs";
import { detectToSarif } from "./sarif.mjs";

const CODE_EXT = new Set([".html", ".css", ".scss", ".jsx", ".tsx", ".vue", ".svelte", ".astro", ".js", ".mjs", ".cjs", ".ts"]);
const CORPUS_MARKER = "floorcraft-corpus";
const SKIP_DIR = new Set(["node_modules", "dist", "build", ".git", "coverage", ".next", "out", ".svelte-kit", ".nuxt", ".output", ".turbo", ".vercel", ".floorcraft", "floorcraft-workspace"]);

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u;
const IGNORE_RE = /floorcraft-ignore\s+(FC-[A-Z0-9]+-\d+)\s+(\S(?:.*\S)?)/;
const FILE_IGNORE_RE = /floorcraft-ignore-file\s+(FC-[A-Z0-9]+-\d+)\s+(\S(?:.*\S)?)/;
const BUZZ = /\b(?:seamless(?:ly)?|supercharg(?:e[ds]?|ing)|empower(?:s|ed|ing)?|next-generation|next generation|world-class|best-in-class|industry-leading|future-proof|elevate your|unlock(?:s|ed|ing)? your|leverage your|leveraging|game-chang(?:er|ing)|cutting-edge|revolutioni[sz]e[sd]?|streamline your|to the next level|(?:all-in-one|one-stop) (?:platform|solution|shop)|at your fingertips|unleash your|AI-(?:powered|driven|enhanced)|powered by AI|meticulously|thoughtfully (?:designed|crafted))\b/i;
const METRIC_DELTA = /(?<![\w.])[+\-−]\s?\d+(?:\.\d+)?%\s*(?:from|vs\.?|versus|compared to)\s+(?:last|previous|prior)\s+(?:day|week|month|quarter|year|period)/i;
const SAMPLE_NAMES = /\bHarbor\s*(?:&|&amp;|and)\s*Pine\b|\bNorthline Press\b|\bMarlowe Books\b|\bField Note Co\b|\bCedar Supply\b|\bKinfolk Goods\b|\bNorthwind\b|\blorem ipsum\b|\bdolor sit amet\b/i;
const PLACEHOLDER = /\b(Jane Doe|John Doe|Acme(?:\s+Corp)?|Nexus Corp)\b|\btrusted by\b|m@example\.com|name:\s*["']shadcn["']/i;
const FAKE_SUCCESS = /you(?:'|’)re on the list|message sent|thanks for subscribing|successfully sent|we(?:'|’)ll be in touch/i;
const PURPLE = /purple|violet|fuchsia|indigo|#(?:7c3aed|8b5cf6|6366f1|a855f7|c084fc|4f46e5)/i;
const BLUEPINK = /\b(?:blue|cyan|sky|pink|rose)\b|#(?:3b82f6|06b6d4|ec4899|0ea5e9|22d3ee)/i;
const GRADIENT = /bg-(?:gradient-to-|linear-to-|linear-\d|radial|conic)|(?:linear|radial|conic)-gradient/;
const ICON_IMPORT = /from\s+["'](lucide(?:-[\w-]+)?|@heroicons\/[^"']+|@tabler\/icons[^"']*|@phosphor-icons\/[^"']+|phosphor-react|react-icons\/[^"']+|@fortawesome\/[^"']+|iconoir-react|@radix-ui\/react-icons|feather-icons|react-feather|@mdi\/react)["']/g;
const INTERACTIVE_CARD_TAG = /<(?:a|button|Button|input|Input|select|Select|textarea|Textarea|Link|NavLink|RouterLink|NuxtLink)\b/;

const STRICT_SEGMENTS = new Set(["__tests__", "__mocks__", "__fixtures__"]);
const STRICT_BASENAME = /(?:\.(?:test|spec|stories|story)\.[^./]+$|^test-utils\.[^/]+$)/;
const LOOSE_SEGMENTS = new Set(["test", "tests", "spec", "fixture", "fixtures", "mock", "mocks", "e2e", "stories", "cypress", "playwright", "testing", ".storybook", "seed", "seeds"]);
const LOOSE_BASENAME = /^(?:mocks?(?:[-_]data)?\.[^./]+|mock[A-Z][^/]*|seed\.[^./]+|[^/]+\.seed\.[^./]+)$/;

function splitPath(file) {
  const parts = file.split(/[\\/]+/).filter(Boolean);
  return { dirs: parts.slice(0, -1), base: parts.at(-1) ?? "" };
}

export function isStrictExcludedPath(file) {
  const { dirs, base } = splitPath(file);
  return dirs.some((part) => STRICT_SEGMENTS.has(part)) || STRICT_BASENAME.test(base);
}

export function isLooseExcludedPath(file) {
  const { dirs, base } = splitPath(file);
  return dirs.some((part) => LOOSE_SEGMENTS.has(part)) || LOOSE_BASENAME.test(base);
}

export function isExcludedPath(file) {
  return isStrictExcludedPath(file) || isLooseExcludedPath(file);
}

const SKILL_NAME_RE = /^name:\s*["']?floorcraft["']?\s*$/m;

export function isFloorcraftSkillDir(dir) {
  let head;
  try {
    head = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8").slice(0, 2000);
  } catch {
    return false;
  }
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(head);
  return Boolean(match && SKILL_NAME_RE.test(match[1]));
}

const META = new Map(patterns.filter((entry) => entry.detect === "static").map((entry) => [entry.id, entry]));

export const STATIC_IDS = [...META.keys()];

const ENGINES = new Set(["auto", "regex", "ast"]);
const STRUCTURAL_SET = new Set(STRUCTURAL_IDS);

function engineFromArgv(argv) {
  const index = argv.indexOf("--engine");
  if (index >= 0) return argv[index + 1];
  const inline = argv.find((arg) => arg.startsWith("--engine="));
  return inline ? inline.slice("--engine=".length) : process.env.FLOORCRAFT_ENGINE;
}

const astEngine = engineFromArgv(process.argv) === "regex" ? { available: false, message: "" } : await loadAstEngine();

function lineNumberAt(source, index) {
  return source.slice(0, index).split(/\r?\n/).length;
}

function isComment(line) {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("*") || t.startsWith("/*") || t.startsWith("<!--");
}

function isTokenFile(filePath, source) {
  const normal = filePath.replaceAll("\\", "/");
  if (/(?:^|[/._-])(?:tokens?|theme|themes|globals|brand|palette|colou?rs?)\.(?:css|scss|less|[cm]?[jt]s)$/i.test(normal)) {
    if (!/\.[cm]?[jt]s$/.test(normal)) return true;
    return /\bexport\s+default\s*\{|\bexport\s+(?:const|let|var)\s+[\w$]*(?:colou?rs?|palette|tokens?|theme)/i.test(source);
  }
  if (/(?:^|\/)(?:app|index|main|styles)\.(?:css|scss|less)$/i.test(normal)) {
    if (/@theme\b/.test(source)) return true;
    const props = source.match(/--[\w-]+\s*:/g);
    return Boolean(/:root\s*\{/.test(source) && props && props.length >= 2);
  }
  return false;
}

function isAdminPath(filePath) {
  return /admin|dashboard/i.test(filePath.replaceAll("\\", "/"));
}

function mentionsDefaultFont(line) {
  return /(?:font-family|--font-(?:sans|display|heading|body))\s*:[^;}]*\b(Inter|Roboto|Open Sans|Poppins|Lato|Arial)\b|font-\[['"](?:Inter|Roboto|Open Sans|Poppins|Lato|Arial)['"]\]|['"](?:Inter|Roboto|Open Sans|Poppins|Lato|Arial)['"]/.test(line);
}

function unallowedDefaultFont(line, allowedFonts) {
  for (const match of line.matchAll(/\b(Inter|Roboto|Open Sans|Poppins|Lato|Arial)\b/g)) {
    if (!allowedFonts.has(match[1].toLowerCase())) return true;
  }
  return false;
}

const PURE_BW = /#(?:fff|ffffff|000|000000)\b|oklch\(\s*(?:(?:1(?:\.0+)?|100%)|0(?:\.0+)?)\s+0\s+0(?:\s*\/\s*1(?:00%)?)?\s*\)|rgb\(\s*(?:255[\s,]+255[\s,]+255|0[\s,]+0[\s,]+0)\s*\)|hsl\(\s*0(?:deg)?[\s,]+0%[\s,]+(?:100%|0%)\s*\)/gi;

function blackWhiteHex(token) {
  if (token.startsWith("#")) return normalizeHex(token);
  if (/255|100%|\(\s*1(?:\.0+)?\s/.test(token)) return "#ffffff";
  return "#000000";
}

function hasDisallowedBlackWhite(line, allowedColors) {
  let found = false;
  PURE_BW.lastIndex = 0;
  for (const match of line.matchAll(PURE_BW)) {
    found = true;
    const hex = blackWhiteHex(match[0]);
    if (!hex || !allowedColors.has(hex)) return true;
  }
  return found && allowedColors.size === 0;
}

function iconFamilyOf(pkg) {
  if (pkg.startsWith("lucide")) return "lucide";
  if (pkg.startsWith("@heroicons/")) return "heroicons";
  if (pkg.startsWith("@tabler/")) return "tabler";
  if (pkg.includes("phosphor")) return "phosphor";
  if (pkg.startsWith("react-icons/")) return "react-icons";
  if (pkg.startsWith("@fortawesome/")) return "fortawesome";
  if (pkg === "iconoir-react") return "iconoir";
  if (pkg === "@radix-ui/react-icons") return "radix-icons";
  if (pkg.includes("feather")) return "feather";
  if (pkg === "@mdi/react") return "mdi";
  return pkg;
}

function focusReplacedCssLines(source) {
  const replaced = new Set();
  const blocks = [...cssBlocks(source)].map((block) => ({
    selector: block.selector.split(/[;`]/).pop().replace(/<\/?style[^>]*>/g, "").trim(),
    body: block.body,
    index: block.index,
    bodyStart: block.index + block.selector.length + 1,
  })).filter((block) => block.selector && !block.selector.startsWith("@"));
  const hasVisibleRing = (body) =>
    /(?<![\w-])outline\s*:\s*(?!none\b|0(?![.\d]))[^;}\n]+|(?<![\w-])box-shadow\s*:\s*(?!none\b)[^;}\n]+/.test(body);
  const ringSelectors = new Set();
  for (const block of blocks) {
    if (!hasVisibleRing(block.body)) continue;
    for (const part of block.selector.split(",")) ringSelectors.add(part.trim().replace(/\s+/g, " "));
  }
  for (const block of blocks) {
    if (!/(?<![\w-])outline\s*:\s*(?:none|0)(?![.\w])/.test(block.body)) continue;
    const parts = block.selector.split(",").map((part) => part.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (!parts.length) continue;
    const ok = parts.every((part) => {
      if (/:focus-visible\b/.test(part) && (ringSelectors.has(`${part}::after`) || ringSelectors.has(`${part}::before`) || ringSelectors.has(`${part}:after`) || ringSelectors.has(`${part}:before`))) return true;
      if (/:focus:not\(:focus-visible\)/.test(part) || /\[tabindex=["']?-1["']?\]/.test(part)) return true;
      if (!/:focus\b/.test(part) && ringSelectors.has(`${part}:focus-visible`)) return true;
      return false;
    });
    if (!ok) continue;
    const first = lineNumberAt(source, block.bodyStart);
    const last = first + block.body.split(/\r?\n/).length - 1;
    for (let n = first; n <= last; n++) replaced.add(n);
  }
  return replaced;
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

function collectLineFindings(source, filePath, allowFonts, { skip = new Set(), original = source, tokens = new Map(), allowedColors = new Set() } = {}) {
  const findings = [];
  const lines = source.split(/\r?\n/);
  const originalLines = original.split(/\r?\n/);
  const allowedFonts = new Set(allowFonts.map((font) => font.toLowerCase()));
  const tokenFile = isTokenFile(filePath, source);
  const admin = isAdminPath(filePath);
  const uses = {
    table: /<(?:table|tbody|Table|TableBody|DataTable)\b|\bColumnDef\b/.test(source),
    dialog: /<\w*Dialog|role=["'](?:alert)?dialog["']/.test(source),
    label: /<(?:label|Label|FormLabel|FormField|Field|Field\.Root|FormControl)\b|htmlFor/.test(source),
    click: source.includes("onClick"),
    test: /\.(?:test|spec)\.[a-z]+$/.test(filePath),
  };

  const add = (id, line, evidence) => {
    if (skip.has(id) || !META.has(id)) return;
    const shown = originalLines[line - 1];
    if (shown !== undefined && lines[line - 1].trim().slice(0, 180) === evidence.trim().slice(0, 180)) evidence = shown;
    findings.push({
      id,
      tier: META.get(id).tier,
      file: filePath,
      line,
      message: META.get(id).message,
      evidence: evidence.trim().slice(0, 180),
    });
  };

  const corpusFile = original.slice(0, 500).includes(CORPUS_MARKER);
  const fontFace = new Set();
  for (const block of source.matchAll(/@font-face\s*\{[^}]*\}/g)) {
    const first = lineNumberAt(source, block.index);
    const last = first + block[0].split(/\r?\n/).length - 1;
    for (let n = first; n <= last; n++) fontFace.add(n);
  }

  const focusReplaced = focusReplacedCssLines(source);
  const cardStack = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    if (isComment(line) && !IGNORE_RE.test(line)) continue;
    if (line.trim()) {
      const indent = line.match(/^(\s*)/)[1].length;
      while (cardStack.length && indent <= cardStack[cardStack.length - 1]) cardStack.pop();
      if (isCardLine(line) && !INTERACTIVE_CARD_TAG.test(line)) {
        if (cardStack.length) add("FC-NEST-01", lineNo, line);
        cardStack.push(indent);
      }
    }

    if (GRADIENT.test(line) && PURPLE.test(line) && BLUEPINK.test(line)) add("FC-COLOR-01", lineNo, line);
    if (/backdrop-blur|backdrop-filter:\s*blur/.test(line) && /bg-(?:white|black|slate|neutral|zinc|gray|stone|card|background)\/|bg-opacity-|rgba\(/.test(line) && !(/\binset-0\b/.test(line) && /\/\s*>$/.test(line.trim()))) {
      add("FC-COLOR-02", lineNo, line);
    }
    if (!tokenFile && !/--[\w-]+\s*:/.test(line) && !/mask-image/.test(line) && !(/gradient\(/.test(line) && /transparent/.test(line)) && hasDisallowedBlackWhite(line, allowedColors)) {
      add("FC-COLOR-03", lineNo, line);
    }
    if (/\b(?:bg|text|border|from|via|to|ring|fill|stroke|outline|accent)-(?:indigo|violet)-[4-7]00\b/.test(line)) add("FC-COLOR-05", lineNo, line);
    if (/bg-clip-text/.test(line) && GRADIENT.test(line)) add("FC-COLOR-08", lineNo, line);
    if (EMOJI.test(line)) add("FC-ICON-01", lineNo, line);
    if (/rounded-(?:md|lg|xl|full)/.test(line) && /bg-(?:indigo|violet|purple|fuchsia)-/.test(line) && /\b(?:p-[23]|w-10|h-10|w-12|h-12|size-10|size-12)\b/.test(line) && !/<(?:button|Button|a|Link)\b[^>]*>[^<{]*[A-Za-z]{2,}/.test(line)) {
      add("FC-ICON-02", lineNo, line);
    }
    if (/transition-all\b|transition\s*:\s*all\b/.test(line)) add("FC-MOTION-01", lineNo, line);
    if (/transition-\[(?:[^\]'"`]*\b(?:width|height|top|left)\b)/.test(line) || /transition(?:-property)?\s*:\s*[^;]*\b(?:width|height|top|left)\b/.test(line)) {
      add("FC-MOTION-02", lineNo, line);
    }
    if (/\banimate-bounce\b/.test(line) || ((/\bease-in\b(?!-out)|(?:animation(?:-name)?|transition(?:-timing-function)?)\s*:[^;]*\bbounce\b/.test(line)) && /transition|animation|ease/.test(line))) {
      add("FC-MOTION-06", lineNo, line);
    }
    if (!focusReplaced.has(lineNo) && /outline-none|outline-hidden|outline\s*:\s*(?:none|0)(?![.\w])|outline-0/.test(line)) {
      const stripped = line.replace(/(?:focus-visible|focus):outline-(?:none|hidden|0)\b/g, "");
      if (!/focus-visible|focus:outline|focus:ring|\[tabindex=["']?-1["']?\]/.test(stripped)) {
        add("FC-A11Y-01", lineNo, line);
      }
    }
    if (PLACEHOLDER.test(line) || METRIC_DELTA.test(line) || (!corpusFile && SAMPLE_NAMES.test(line))) add("FC-HONEST-01", lineNo, line);
    if (BUZZ.test(line)) add("FC-COPY-01", lineNo, line);
    if (/\b(?:Learn more|Get started)\b/i.test(line)) add("FC-COPY-03", lineNo, line);
    if (!fontFace.has(lineNo) && mentionsDefaultFont(line) && unallowedDefaultFont(line, allowedFonts)) {
      add("FC-TYPE-03", lineNo, line);
    }
    if (/→|&rarr;|->/.test(line) && /\b(?:Learn more|Get started|Read more|Continue|Submit)\b/i.test(line)) {
      add("FC-CHROME-01", lineNo, line);
    }
    if (/[A-Za-z0-9]\s·\s[A-Za-z0-9]|[A-Za-z0-9]\s&\s*middot;\s*[A-Za-z0-9]/.test(line)) {
      add("FC-CHROME-02", lineNo, line);
    }
    if (admin && /\bhero\b/.test(line)) add("FC-STRUCT-01", lineNo, line);
    if (uses.dialog && !uses.test && (/\bAre you (?:absolutely |really )?sure\?/i.test(line) || />\s*(?:Yes|No|OK|Ok|Okay|Confirm)\s*</.test(line))) {
      add("FC-ACT-02", lineNo, line);
    }
    if (/\b0[1-9]\s*\/\s*0[1-9]\b/.test(line)) add("FC-STRUCT-04", lineNo, line);
    if (/rounded-(?:3xl|4xl)|rounded-\[(?:[2-9]\d)px\]|border-radius:\s*(?:[2-9]\dpx|(?:1\.[5-9]|[2-9](?:\.\d+)?)rem)|borderRadius:\s*["']?(?:[2-9]\dpx|(?:1\.[5-9]|[2-9](?:\.\d+)?)rem)["']?/.test(line)) add("FC-RADIUS-01", lineNo, line);
  }

  for (const block of cssBlocks(source)) {
    const bodyStart = block.index + block.selector.length + 1;
    if (/backdrop-filter\s*:\s*blur\(/.test(block.body) && /background(?:-color)?\s*:[^;]*(?:rgba|hsla|oklch\([^)]*\/|color-mix)\(/i.test(block.body)) {
      const at = lineNumberAt(source, bodyStart + block.body.search(/backdrop-filter/));
      if (!findings.some((found) => found.id === "FC-COLOR-02" && found.line === at)) add("FC-COLOR-02", at, lines[at - 1] ?? "");
    }
    if (/(?:-webkit-)?background-clip\s*:\s*text\b/i.test(block.body) && GRADIENT.test(block.body)) {
      const at = lineNumberAt(source, bodyStart + block.body.search(/(?:-webkit-)?background-clip/i));
      if (!findings.some((found) => found.id === "FC-COLOR-08" && found.line === at)) add("FC-COLOR-08", at, lines[at - 1] ?? "");
    }
  }

  const iconFamilies = new Set();
  for (const match of original.matchAll(ICON_IMPORT)) {
    const family = iconFamilyOf(match[1]);
    iconFamilies.add(family);
    if (iconFamilies.size === 2) {
      const at = lineNumberAt(original, match.index);
      add("FC-ICON-03", at, originalLines[at - 1] ?? match[0]);
      break;
    }
  }

  if (/#(?:f4f1ea|f5f0e8|faf7f2)\b/i.test(source) && /#(?:d97757|c2410c|e07a5f)\b/i.test(source) && /font-family:[^;}]*(?<!sans-)serif|font-serif|Georgia|Newsreader|Fraunces/i.test(source)) {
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
  if (FAKE_SUCCESS.test(source) && !/\bfetch\s*\(|\baxios\b|action=|server action|useFormState|useActionState|useMutation|\$fetch|useFetch|use:enhance/.test(source)) {
    const index = source.search(FAKE_SUCCESS);
    add("FC-HONEST-02", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }

  for (const hit of scanText(source, filePath)) {
    if (!findings.some((found) => found.id === hit.id && found.line === hit.line)) add(hit.id, hit.line, lines[hit.line - 1] ?? "");
  }

  for (const form of scanForms({ source, filePath, tokens, isTest: uses.test })) {
    if (!findings.some((found) => found.id === form.id && found.line === form.line)) add(form.id, form.line, lines[form.line - 1] ?? "");
  }

  const headingRe = /<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g;
  for (const match of source.matchAll(headingRe)) {
    const inner = match[2];
    const emphasis = /<em\b|<i\b(?![^>]*\/>)|<[a-z][^>]*\b(?:italic|text-(?:indigo|violet|purple|pink|amber|orange|emerald|lime)-)/i.exec(inner);
    if (!emphasis) continue;
    const offset = match[0].indexOf(inner) + emphasis.index;
    const at = lineNumberAt(source, match.index + offset);
    add("FC-TYPE-02", at, lines[at - 1] ?? match[0]);
  }

  const buttonRe = /<(button|Button|IconButton)\b[\s\S]*?<\/\1>/g;
  for (const match of source.matchAll(buttonRe)) {
    const block = match[0];
    const openTag = tagAt(block, 0);
    if (/\bhidden(?:\s*=\s*\{?\s*true\s*\}?|(?=[\s/>]))|\baria-hidden(?:\s*=\s*(?:["']true["']|\{\s*true\s*\})|(?=[\s/>]))/.test(openTag)) continue;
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
  if (/variant\s*=\s*[{"']+(?:inset|floating)/.test(source) && /Sidebar/.test(source)) {
    const index = source.search(/variant\s*=\s*[{"']+(?:inset|floating)/);
    add("FC-STRUCT-06", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/href\s*=\s*["']#["']|url\s*:\s*["']#["']/.test(source)) {
    const index = source.search(/href\s*=\s*["']#["']|url\s*:\s*["']#["']/);
    add("FC-NAV-01", lineNumberAt(source, index), lines[lineNumberAt(source, index) - 1] ?? "");
  }
  if (/bg-(?:gradient|linear)-to-[trbl]/.test(source) && /from-primary/.test(source)) {
    const index = source.search(/from-primary/);
    const at = lineNumberAt(source, index);
    if (!findings.some((found) => found.id === "FC-COLOR-09" && found.line === at)) add("FC-COLOR-09", at, lines[at - 1] ?? "");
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
      if (/type\s*=\s*["']file["']/.test(tag) && /\b(?:hidden|sr-only|aria-hidden)\b/.test(tag)) continue;
      if (/aria-label\s*=|aria-labelledby\s*=|\bid\s*=|\btitle\s*=|\{\.\.\./.test(tag)) continue;
      addAt("FC-A11Y-04", match.index);
    }
  }
  if (uses.click) {
    for (const match of source.matchAll(/<(div|span|tr|td)\b/g)) {
      const tag = tagAt(source, match.index);
      if (!/\bonClick\s*=/.test(tag)) continue;
      if (/\brole\s*=|\btabIndex\s*=|\bonKey(?:Down|Up|Press)\s*=|aria-hidden|\binset-0\b|stopPropagation|\{\.\.\./.test(tag)) continue;
      const closeIdx = source.indexOf(`</${match[1]}>`, match.index + tag.length);
      if (closeIdx > 0 && /<(?:a|button|Button|Link|NavLink|RouterLink|NuxtLink|input|select|textarea|summary)\b/.test(source.slice(match.index + tag.length, closeIdx))) continue;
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

export { loadDesignContext };

function structuralFindings(analysis, source, filePath) {
  const lines = source.split(/\r?\n/);
  return analysis.findings.map(({ id, line }) => ({
    id,
    tier: META.get(id).tier,
    file: filePath,
    line,
    message: META.get(id).message,
    evidence: (lines[line - 1] ?? "").trim().slice(0, 180),
  }));
}

const MASK_SENSITIVE = /@keyframes|@font-face|outline-none|outline-hidden|outline-0|outline\s*:\s*(?:none|0)|grid-cols-[34]|repeat\(\s*[34]|animate-(?:ping|pulse)|Intl\.PluralRules|pluralize|\bplural\(|i18n\.t\(|<Trans\b|you(?:'|’)re on the list|message sent|thanks for subscribing|successfully sent|we(?:'|’)ll be in touch|onPaste|paste\.prevent|color-scheme|opacity-0|group-hover|tabIndex|tabindex|user-scalable|maximum-scale|userScalable|maximumScale|\/\*/i;

export function lintSource(source, filePath, context = { allowFonts: [], waived: new Set() }, { engine = "auto" } = {}) {
  if (!ENGINES.has(engine)) throw new Error(`Unknown engine "${engine}". Use auto, regex or ast.`);
  if (engine === "ast" && !astEngine.available) throw new Error(astEngine.message || "The structural engine is not loaded.");
  const test = /\.(?:test|spec)\.[a-z]+$/.test(filePath);
  const tokens = mergeTokens(context.tokens, collectDefinitions(source));
  const allowedColors = context.allowedColors ?? tokenColorSet(context.tokens);
  const useAst = engine !== "regex" && astEngine.available && astEngine.canParse?.(filePath);
  let analysis = null;
  let raw;
  if (useAst && !astEngine.needsStructural?.(source, filePath, { test }) && !MASK_SENSITIVE.test(source)) {
    const fast = collectLineFindings(source, filePath, context.allowFonts, { skip: STRUCTURAL_SET, tokens, allowedColors });
    if (fast.length === 0) {
      raw = fast;
    } else {
      analysis = astEngine.analyze(source, filePath, { test });
      raw = analysis
        ? [...collectLineFindings(analysis.masked, filePath, context.allowFonts, { skip: analysis.handled, original: source, tokens, allowedColors }), ...structuralFindings(analysis, source, filePath)]
        : collectLineFindings(source, filePath, context.allowFonts, { tokens, allowedColors });
    }
  } else {
    analysis = useAst ? astEngine.analyze(source, filePath, { test }) : null;
    raw = analysis
      ? [...collectLineFindings(analysis.masked, filePath, context.allowFonts, { skip: analysis.handled, original: source, tokens, allowedColors }), ...structuralFindings(analysis, source, filePath)]
      : collectLineFindings(source, filePath, context.allowFonts, { tokens, allowedColors });
  }
  const ignores = collectIgnores(source);
  const fileIds = new Set(ignores.filter((ignore) => ignore.file).map((ignore) => ignore.id));
  const waived = (finding) => finding.tier !== "floor" && context.waived.has(finding.id);
  const visible = raw.filter((finding) => !waived(finding) && !fileIds.has(finding.id));
  const lineIgnores = ignores.filter((ignore) => !ignore.file);
  const applied = applyIgnores(visible, lineIgnores);
  const unusedFileIgnores = ignores.filter((ignore) => ignore.file && !raw.some((finding) => finding.id === ignore.id && !waived(finding)));
  return {
    engine: analysis || (useAst && raw.length === 0 && !astEngine.needsStructural?.(source, filePath, { test }) && !MASK_SENSITIVE.test(source)) ? "ast" : "regex",
    findings: applied.findings,
    unusedIgnores: [...applied.unusedIgnores, ...unusedFileIgnores],
  };
}

function walk(target, out, direct = true, { includeTests = false, base = target, stats = { skipped: 0 }, scan = null, scanRoot = null } = {}) {
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    let activeScan = scan;
    let activeScanRoot = scanRoot;
    if (activeScan === null) {
      const ctx = loadDesignContext(target);
      activeScan = ctx.scan ?? { include: [], exclude: [] };
      activeScanRoot = ctx.file ? path.dirname(ctx.file) : base;
    }
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIR.has(entry.name)) continue;
        if (isFloorcraftSkillDir(full)) continue;
        walk(full, out, false, { includeTests, base, stats, scan: activeScan, scanRoot: activeScanRoot });
        continue;
      }
      if (!CODE_EXT.has(path.extname(entry.name))) continue;
      const relToBase = path.relative(base, full);
      const relToScan = path.relative(activeScanRoot || base, full);
      const forcedInclude = activeScan.include.some((pattern) => matchesScanPattern(relToScan, pattern) || matchesScanPattern(relToBase, pattern));
      const forcedExclude = !forcedInclude && activeScan.exclude.some((pattern) => matchesScanPattern(relToScan, pattern) || matchesScanPattern(relToBase, pattern));
      if (forcedExclude || (!includeTests && !forcedInclude && isExcludedPath(relToBase))) {
        stats.skipped++;
        continue;
      }
      out.push({ file: full, direct: false });
    }
    return;
  }
  if (CODE_EXT.has(path.extname(target))) out.push({ file: target, direct });
}

export function changedFiles(cwd, { includeTests = false, stats = { skipped: 0 } } = {}) {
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
    if (!CODE_EXT.has(path.extname(file)) || !fs.existsSync(file)) continue;
    if (!includeTests && isExcludedPath(part.slice(3))) {
      stats.skipped++;
      continue;
    }
    files.push(file);
  }
  return files;
}

export function lintPaths(targets, { reportUnusedIgnores = false, root = process.cwd(), direct = true, engine = "auto", includeTests = false, tokens: extraTokens, skipped: priorSkipped = 0 } = {}) {
  const files = [];
  const stats = { skipped: priorSkipped };
  const errors = [];
  for (const target of targets) {
    const resolved = path.resolve(target);
    if (!fs.existsSync(resolved)) {
      errors.push({ file: target, message: "Target does not exist." });
      continue;
    }
    try {
      walk(resolved, files, direct, { includeTests, stats });
    } catch (error) {
      errors.push({ file: target, message: error.message });
    }
  }

  const findings = [];
  const unusedIgnores = [];
  const contexts = new Map();
  const loaded = [];
  const scanTokens = new Map();
  for (const { file, direct } of files) {
    let source;
    try {
      source = fs.readFileSync(file, "utf8");
    } catch (error) {
      errors.push({ file, message: error.message });
      continue;
    }
    if (!direct && source.slice(0, 500).includes(CORPUS_MARKER)) continue;
    loaded.push({ file, source });
    for (const [name, value] of collectDefinitions(source)) scanTokens.set(name, value);
  }
  let filesScanned = 0;
  for (const { file, source } of loaded) {
    filesScanned++;
    const dir = path.dirname(file);
    if (!contexts.has(dir)) {
      const base = loadDesignContext(dir);
      contexts.set(dir, { ...base, allowedColors: tokenColorSet(base.tokens), tokens: mergeTokens(fromDesign(extraTokens), fromDesign(base.tokens), scanTokens) });
    }
    const result = lintSource(source, path.relative(root, file) || file, contexts.get(dir), { engine });
    findings.push(...result.findings);
    unusedIgnores.push(...result.unusedIgnores.map((ignore) => ({ ...ignore, file: path.relative(root, file) || file })));
  }

  return { engine: engine !== "regex" && astEngine.available ? "ast" : "regex", findings, unusedIgnores: reportUnusedIgnores ? unusedIgnores : [], errors, filesScanned, skipped: stats.skipped };
}

function skippedLine(count) {
  return `skipped ${count} test or fixture file(s); --include-tests scans them`;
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
  const reflex = result.findings.filter((finding) => finding.tier === "reflex").length;
  const finish = result.findings.length - floor - reflex;
  const finishPart = finish > 0 ? `, ${finish} finish` : "";
  console.error(`\n${result.filesScanned} file(s), ${floor} floor, ${reflex} reflex${finishPart}, ${result.unusedIgnores.length} unused ignore(s).`);
  if (result.skipped > 0) console.error(skippedLine(result.skipped));
}

function printGithub(result) {
  for (const finding of result.findings) {
    const kind = finding.tier === "floor" ? "error" : finding.tier === "reflex" ? "warning" : "notice";
    console.log(`::${kind} file=${finding.file},line=${finding.line},title=${finding.id}::${finding.message}`);
  }
  for (const ignore of result.unusedIgnores) {
    console.log(`::error file=${ignore.file},line=${ignore.line},title=FC-IGNORE::unused ignore for ${ignore.id}`);
  }
}

export function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const flags = new Set();
  const targets = [];
  let engine = "auto";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--engine") engine = argv[++i] ?? "";
    else if (arg.startsWith("--engine=")) engine = arg.slice("--engine=".length);
    else if (arg.startsWith("--") || arg === "-h") flags.add(arg);
    else targets.push(arg);
  }
  if (!ENGINES.has(engine)) {
    io.error(`error --engine: "${engine}" is not auto, regex or ast.`);
    return 1;
  }
  if (engine === "ast" && !astEngine.available) {
    io.error(`error --engine ast: ${astEngine.message}`);
    return 1;
  }
  if (flags.has("--help") || flags.has("-h")) {
    io.log("floorcraft detect [files or directories]\n  --engine auto|regex|ast\n  --json\n  --sarif\n  --github\n  --changed\n  --include-tests\n  --list-rules\n  --report-unused-ignores");
    return 0;
  }
  if (flags.has("--list-rules")) {
    const rules = [...patterns, ...renderRules.filter((rule) => !patterns.some((entry) => entry.id === rule.id))].map(({ id, tier, detect, tell }) => ({ id, tier, detect, tell }));
    if (flags.has("--json")) io.log(JSON.stringify(rules, null, 2));
    else for (const rule of rules) io.log(`${rule.id} ${rule.tier} ${rule.detect} ${rule.tell}`);
    return 0;
  }
  const changedStats = { skipped: 0 };
  if (flags.has("--changed")) {
    try {
      targets.length = 0;
      targets.push(...changedFiles(io.cwd, { includeTests: flags.has("--include-tests"), stats: changedStats }));
    } catch (error) {
      io.error(`error --changed: ${error.message.split("\n")[0]}`);
      return 1;
    }
    if (targets.length === 0) {
      const empty = { engine: "none", findings: [], unusedIgnores: [], errors: [], filesScanned: 0, skipped: changedStats.skipped };
      if (flags.has("--sarif")) io.log(JSON.stringify(detectToSarif(empty), null, 2));
      else if (flags.has("--json")) io.log(JSON.stringify(empty, null, 2));
      else {
        io.error("\n0 file(s), 0 floor, 0 reflex, 0 unused ignore(s).");
        if (changedStats.skipped > 0) io.error(skippedLine(changedStats.skipped));
      }
      return 0;
    }
  }
  if (targets.length === 0) targets.push(".");
  const result = lintPaths(targets, { reportUnusedIgnores: flags.has("--report-unused-ignores"), root: io.cwd, direct: !flags.has("--changed"), engine, includeTests: flags.has("--include-tests"), tokens: loadDesignContext(io.cwd).tokens, skipped: changedStats.skipped });
  if (flags.has("--sarif")) {
    io.log(JSON.stringify(detectToSarif(result), null, 2));
  } else if (flags.has("--json")) {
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
  const blocking = result.findings.filter((finding) => finding.tier !== "finish");
  if (blocking.length || result.unusedIgnores.length) return 2;
  return 0;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  process.exitCode = runCli();
}
