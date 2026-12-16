import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";

const TOKEN_KEYS = ["colors", "typography", "rounded", "spacing", "motion", "components"];
const SPEC_KEYS = new Set(["version", "name", "description", "omitted", ...TOKEN_KEYS]);
const TYPE_PROPS = new Set(["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "fontFeature", "fontVariation"]);
const GENERIC_FAMILIES = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace", "ui-rounded", "emoji", "math", "fangsong", "inherit", "initial"]);
const MAX_COLORS = 10;
const MAX_FAMILIES = 2;
const LINT_COMMAND = "npx @google/design.md lint";

function stripComment(raw) {
  let quote = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "#" && (i === 0 || /\s/.test(raw[i - 1]))) return raw.slice(0, i);
  }
  return raw;
}

function scalar(text) {
  const value = text.trim();
  if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.at(-1) === value[0]) return value.slice(1, -1);
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    return inner ? inner.split(",").map(scalar) : [];
  }
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}

function splitKey(text) {
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ":" && (i === text.length - 1 || /\s/.test(text[i + 1]))) {
      return [scalar(text.slice(0, i)), text.slice(i + 1).trim()];
    }
  }
  return null;
}

function prepare(text) {
  return text
    .split(/\r?\n/)
    .map((raw) => ({ indent: raw.match(/^ */)[0].length, text: stripComment(raw).trim() }))
    .filter((line) => line.text);
}

function parseNode(lines, start, indent, duplicates, top) {
  const isList = lines[start].text === "-" || lines[start].text.startsWith("- ");
  let i = start;
  if (isList) {
    const list = [];
    while (i < lines.length && lines[i].indent === indent && (lines[i].text === "-" || lines[i].text.startsWith("- "))) {
      const rest = lines[i].text.slice(1).trim();
      if (rest && splitKey(rest)) {
        const copy = lines.slice();
        copy[i] = { indent: indent + 2, text: rest };
        const [value, next] = parseNode(copy, i, indent + 2, duplicates, false);
        list.push(value);
        i = next;
      } else {
        list.push(scalar(rest));
        i++;
      }
    }
    return [list, i];
  }
  const map = {};
  while (i < lines.length && lines[i].indent === indent) {
    const pair = splitKey(lines[i].text);
    if (!pair) {
      i++;
      continue;
    }
    const [key, rest] = pair;
    if (Object.hasOwn(map, key) && top) duplicates.push(key);
    i++;
    if (rest) map[key] = scalar(rest);
    else if (i < lines.length && lines[i].indent > indent) {
      const [value, next] = parseNode(lines, i, lines[i].indent, duplicates, false);
      map[key] = value;
      i = next;
    } else map[key] = "";
  }
  return [map, i];
}

export function parseYamlSubset(text) {
  const lines = prepare(text);
  const duplicates = [];
  if (lines.length === 0) return { data: {}, duplicates };
  const [data] = parseNode(lines, 0, lines[0].indent, duplicates, true);
  return { data: data && typeof data === "object" && !Array.isArray(data) ? data : {}, duplicates };
}

function extractYaml(text) {
  const blocks = [];
  let body = text;
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (front) {
    blocks.push(front[1]);
    body = text.slice(front[0].length);
  }
  for (const match of body.matchAll(/^```ya?ml[ \t]*\r?\n([\s\S]*?)^```/gm)) blocks.push(match[1]);
  return { blocks, body };
}

function flatten(node, prefix, isLeaf, out) {
  if (node === null || typeof node !== "object" || Array.isArray(node) || isLeaf(node)) {
    if (prefix) out[prefix] = node;
    return out;
  }
  for (const [key, value] of Object.entries(node)) flatten(value, prefix ? `${prefix}.${key}` : key, isLeaf, out);
  return out;
}

const typographyLeaf = (node) => Object.keys(node).some((key) => TYPE_PROPS.has(key));
const motionLeaf = (node) => ["duration", "delay", "timingFunction"].some((key) => key in node);
const primitiveLeaf = () => false;

function buildTokens(data) {
  const tokens = {
    name: typeof data.name === "string" ? data.name : "",
    description: typeof data.description === "string" ? data.description : "",
    omitted: Array.isArray(data.omitted) ? data.omitted : [],
    colors: flatten(data.colors ?? {}, "", primitiveLeaf, {}),
    typography: flatten(data.typography ?? {}, "", typographyLeaf, {}),
    spacing: flatten(data.spacing ?? {}, "", primitiveLeaf, {}),
    rounded: flatten(data.rounded ?? {}, "", primitiveLeaf, {}),
    motion: flatten(data.motion ?? {}, "", motionLeaf, {}),
    components: data.components && typeof data.components === "object" ? data.components : {},
  };
  return tokens;
}

function emptyTokens() {
  return buildTokens({});
}

export function resolveToken(tokens, value, depth = 0) {
  if (typeof value !== "string" || depth > 10) return value;
  const ref = value.match(/^\{([^}]+)\}$/);
  if (!ref) return value;
  const [group, ...rest] = ref[1].split(".");
  const table = tokens[group];
  if (!table || typeof table !== "object") return undefined;
  return resolveToken(tokens, table[rest.join(".")], depth + 1);
}

export function normalizeHex(value) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length <= 4) hex = [...hex].map((ch) => ch + ch).join("");
  return `#${hex}`;
}

export function tokenColorSet(tokens) {
  const set = new Set();
  for (const value of Object.values(tokens?.colors ?? {})) {
    const hex = normalizeHex(resolveToken(tokens, value));
    if (hex) {
      set.add(hex);
      if (hex.length === 9 && hex.endsWith("ff")) set.add(hex.slice(0, 7));
    }
  }
  return set;
}

export function fontFamilies(value) {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((part) => part.trim().replace(/^["']|["']$/g, ""))
    .filter((part) => part && !GENERIC_FAMILIES.has(part.toLowerCase()));
}

function section(text, title) {
  const heading = new RegExp(`^## ${title}[ \\t]*$`, "m");
  const found = text.match(heading);
  if (!found) return null;
  const rest = text.slice(found.index + found[0].length);
  const next = rest.search(/^## /m);
  return next === -1 ? rest : rest.slice(0, next);
}

function parseWaivers(text) {
  const body = section(text, "Waivers");
  const waivers = [];
  if (!body) return waivers;
  for (const match of body.matchAll(/^-\s*(FC-[A-Z]+-\d+)\b[ \t]*[:—–-]?[ \t]*(.*)$/gm)) {
    const reason = match[2].trim();
    waivers.push({ id: match[1], reason: /^<.*>$/.test(reason) ? "" : reason });
  }
  return waivers;
}

function stringList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item || "").trim()).filter(Boolean);
}

export function matchesScanPattern(relPath, pattern) {
  const file = String(relPath || "").replaceAll("\\", "/").replace(/^\.\//, "");
  const norm = String(pattern || "").replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "");
  if (!norm) return false;
  if (file === norm || file.startsWith(`${norm}/`)) return true;
  const escaped = norm
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*\//g, "\0GS\0")
    .replace(/\*\*/g, "\0G\0")
    .replace(/\*/g, "[^/]*")
    .replaceAll("\0GS\0", "(?:.*/)?")
    .replaceAll("\0G\0", ".*");
  return new RegExp(`^${escaped}$`).test(file);
}

function parseScan(data) {
  const raw = data?.scan && typeof data.scan === "object" && !Array.isArray(data.scan) ? data.scan : {};
  return {
    include: stringList(raw.include),
    exclude: stringList(raw.exclude),
  };
}

function parseText(text) {
  const { blocks, body } = extractYaml(text);
  const data = {};
  const duplicates = [];
  for (const block of blocks) {
    const parsed = parseYamlSubset(block);
    for (const key of parsed.duplicates) duplicates.push(key);
    for (const [key, value] of Object.entries(parsed.data)) {
      if (Object.hasOwn(data, key)) duplicates.push(key);
      data[key] = value;
    }
  }
  const spec = Object.keys(data).some((key) => SPEC_KEYS.has(key));
  const allowFonts = [];
  const allow = section(body, "Allowlist") ?? "";
  for (const match of allow.matchAll(/^-\s*font:\s*(.+)$/gm)) {
    const family = match[1].trim();
    if (!/^<.*>$/.test(family)) allowFonts.push(family);
  }
  const waivers = parseWaivers(body);
  const tokens = spec ? buildTokens(data) : emptyTokens();
  for (const props of Object.values(tokens.typography)) {
    for (const family of fontFamilies(props?.fontFamily)) if (!allowFonts.includes(family)) allowFonts.push(family);
  }
  const headings = [...body.matchAll(/^## (.+?)[ \t]*$/gm)].map((match) => match[1]);
  return { source: spec ? "spec" : "legacy", allowFonts, waivers, tokens, scan: parseScan(data), duplicates, headings };
}

export function loadDesignContext(startDir) {
  let dir = startDir;
  const seen = new Set();
  while (dir && !seen.has(dir)) {
    seen.add(dir);
    const design = path.join(dir, "DESIGN.md");
    if (fs.existsSync(design)) {
      const parsed = parseText(fs.readFileSync(design, "utf8"));
      return {
        allowFonts: parsed.allowFonts,
        waived: new Set(parsed.waivers.map((waiver) => waiver.id)),
        tokens: parsed.tokens,
        scan: parsed.scan,
        source: parsed.source,
        waivers: parsed.waivers,
        file: design,
        duplicates: parsed.duplicates,
        headings: parsed.headings,
      };
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return { allowFonts: [], waived: new Set(), tokens: emptyTokens(), scan: { include: [], exclude: [] }, source: "none", waivers: [], file: null, duplicates: [], headings: [] };
}

const FLOOR_IDS = new Set(patterns.filter((rule) => rule.tier === "floor").map((rule) => rule.id));

export function checkDesign(context) {
  const problems = [];
  const { tokens } = context;
  const named = Object.entries(tokens.colors).filter(([, value]) => !(typeof value === "string" && value.startsWith("{")));
  if (named.length > MAX_COLORS) problems.push(`palette has ${named.length} named colors, the limit is ${MAX_COLORS}`);
  const families = new Set();
  for (const props of Object.values(tokens.typography)) for (const family of fontFamilies(props?.fontFamily)) families.add(family);
  if (families.size > MAX_FAMILIES) problems.push(`typography uses ${families.size} families (${[...families].join(", ")}), the limit is ${MAX_FAMILIES}`);
  for (const waiver of context.waivers) {
    if (FLOOR_IDS.has(waiver.id)) problems.push(`${waiver.id} is a floor rule and cannot be waived`);
    if (!waiver.reason) problems.push(`${waiver.id} has no reason`);
  }
  for (const key of context.duplicates) problems.push(`duplicate top-level key: ${key}`);
  return problems;
}

export function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const flags = new Set(argv.filter((arg) => arg.startsWith("--")));
  const args = argv.filter((arg) => !arg.startsWith("--"));
  if (flags.has("--help") || args[0] === "help" || args.includes("-h")) {
    io.log("design-context.mjs check [dir]\n  --json");
    return 0;
  }
  if (args[0] !== "check") {
    io.error("usage: design-context.mjs check [dir]");
    return 1;
  }
  const dir = path.resolve(io.cwd, args[1] ?? ".");
  const context = loadDesignContext(dir);
  if (!context.file) {
    io.error(`no DESIGN.md found from ${dir} upward`);
    return 1;
  }
  const problems = checkDesign(context);
  const counts = Object.fromEntries(["colors", "typography", "spacing", "rounded", "motion"].map((key) => [key, Object.keys(context.tokens[key]).length]));
  const lint = `${LINT_COMMAND} ${context.file}`;
  if (flags.has("--json")) {
    io.log(JSON.stringify({ file: context.file, source: context.source, counts, allowFonts: context.allowFonts, waivers: context.waivers, problems, lint }, null, 2));
  } else {
    io.log(`file: ${context.file}`);
    io.log(`format: ${context.source}`);
    io.log(`tokens: ${Object.entries(counts).map(([key, count]) => `${key} ${count}`).join(", ")}`);
    io.log(`allowed fonts: ${context.allowFonts.join(", ") || "none"}`);
    io.log(`waivers: ${context.waivers.length ? context.waivers.map((waiver) => waiver.id).join(", ") : "none"}`);
    if (context.source === "legacy") io.log("legacy format: no tokens. Migrate with references/design-md.md.");
    for (const problem of problems) io.log(`problem: ${problem}`);
    io.log(`full spec lint: ${lint}`);
  }
  return problems.length ? 2 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = runCli();
}
