import { cssBlocks } from "./shared.mjs";
const CUSTOM_DEF = /["']?(--[A-Za-z0-9_-]+)["']?\s*:\s*([^;{}]+)/g;
const SCSS_DEF = /(?:^|[\s;{])(\$[A-Za-z0-9_-]+)\s*:\s*([^;{}]+)/g;
const PILL_WORD = /(?:^|-)(?:full|pill|pilled|round|circle|capsule|max|infinity)$/;

function cleanValue(raw) {
  return raw
    .replace(/!important/gi, "")
    .replace(/,\s*$/, "")
    .replace(/^\s*["'`]|["'`]\s*$/g, "")
    .trim();
}

function normalizeName(name) {
  if (name.startsWith("--") || name.startsWith("$")) return name;
  return `--${name}`;
}

function flatten(input, prefix, out) {
  if (input === null || input === undefined) return;
  if (typeof input === "string" || typeof input === "number") {
    if (prefix) out.set(normalizeName(prefix), String(input));
    return;
  }
  if (typeof input !== "object") return;
  if (!Array.isArray(input) && ("$value" in input || "value" in input) && prefix) {
    flatten(input.$value ?? input.value, prefix, out);
    return;
  }
  if (Array.isArray(input)) {
    for (const entry of input) {
      if (Array.isArray(entry) && entry.length === 2) flatten(entry[1], prefix ? `${prefix}-${entry[0]}` : String(entry[0]), out);
      else if (entry && typeof entry === "object" && "name" in entry) flatten(entry.value ?? entry.$value, prefix ? `${prefix}-${entry.name}` : String(entry.name), out);
    }
    return;
  }
  const entries = input instanceof Map ? input.entries() : Object.entries(input);
  for (const [key, value] of entries) flatten(value, prefix ? `${prefix}-${key}` : String(key), out);
}

export function normalizeTokens(extra) {
  const out = new Map();
  flatten(extra, "", out);
  return out;
}

const OVERLAY = /menu|popover|popup|dialog|modal|toast|tooltip|dropdown|sheet|drawer|overlay|backdrop|snackbar|banner|flyout|combobox|listbox|select/i;
const STATE = /^(?:is|has)-|^(?:active|open|visible|show|shown|selected|current|pressed|expanded|checked|disabled)$/;
const KEYFRAME_NAME = /(?:fade|slide|rise|reveal|appear|enter|pop|[-_]in$|^in$)/i;

function keyframeBodies(source) {
  const bodies = new Map();
  for (const match of source.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let depth = 1;
    let i = match.index + match[0].length;
    const from = i;
    while (i < source.length && depth > 0) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
      i++;
    }
    bodies.set(match[1], source.slice(from, i - 1));
  }
  return bodies;
}

function entranceKeyframe(name, bodies) {
  const body = bodies.get(name);
  if (body !== undefined && /(?:from|0%)\s*\{[^}]*opacity\s*:\s*0(?![\d.])/.test(body)) return true;
  return KEYFRAME_NAME.test(name);
}

export function collectEntranceClasses(source) {
  const out = new Map();
  if (!source.includes("animation")) return out;
  const bodies = keyframeBodies(source);
  for (const block of cssBlocks(source)) {
    const selector = block.selector.replace(/^[\s\S]*;/, "").trim();
    if (!selector || selector.startsWith("@") || /[:[]/.test(selector.replace(/::?(?:before|after)/g, ""))) continue;
    for (const anim of block.body.matchAll(/(?<![\w-])animation(?:-name)?\s*:\s*([^;}\n]+)/g)) {
      const value = anim[1];
      if (/infinite/.test(value)) continue;
      const names = [...value.replace(/var\([^)]*\)/g, "").matchAll(/(?<![\w.-])([A-Za-z_][\w-]*)(?![\w(-])/g)].map((m) => m[1]);
      if (!names.some((name) => (bodies.has(name) || KEYFRAME_NAME.test(name)) && entranceKeyframe(name, bodies))) continue;
      for (const part of selector.split(",")) {
        const compound = part.trim().match(/^(?:\.[A-Za-z_][\w-]*)+$/);
        if (!compound) continue;
        const last = compound[0].split(".").pop();
        if (!OVERLAY.test(last) && !STATE.test(last)) out.set(`.${last}`, "entrance");
      }
    }
  }
  return out;
}

export function collectDefinitions(source) {
  const out = new Map();
  for (const [name, value] of collectEntranceClasses(source)) out.set(name, value);
  if (!source.includes("--") && !source.includes("$")) return out;
  for (const line of source.split(/\r?\n/)) {
    if (line.includes("--")) {
      for (const match of line.matchAll(CUSTOM_DEF)) {
        const value = cleanValue(match[2]);
        if (value) out.set(match[1], value);
      }
    }
    if (line.includes("$")) {
      for (const match of line.matchAll(SCSS_DEF)) {
        const value = cleanValue(match[2]);
        if (value) out.set(match[1], value);
      }
    }
  }
  return out;
}

const DESIGN_GROUPS = [
  ["rounded", ["radius", "rounded"]],
  ["colors", ["color", "colors"]],
  ["spacing", ["spacing", "space"]],
];

export function fromDesign(tokens) {
  const designed = tokens && typeof tokens === "object" && !(tokens instanceof Map) && !Array.isArray(tokens) && "rounded" in tokens && "colors" in tokens && "typography" in tokens;
  if (!designed) return tokens;
  const out = new Map();
  for (const [group, prefixes] of DESIGN_GROUPS) {
    for (const [key, value] of Object.entries(tokens[group] ?? {})) {
      if (typeof value !== "string" && typeof value !== "number") continue;
      const name = key.replaceAll(".", "-");
      for (const prefix of prefixes) out.set(`--${prefix}-${name}`, String(value));
    }
  }
  return out;
}

export function mergeTokens(...tables) {
  const out = new Map();
  for (const table of tables) {
    if (!table) continue;
    const entries = table instanceof Map ? table : normalizeTokens(table);
    for (const [name, value] of entries) out.set(name, value);
  }
  return out;
}

const VAR_RE = /var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g;
const THEME_RE = /theme\(\s*["']?(?:borderRadius|radius|rounded)[.-]([\w-]+)["']?\s*\)/g;

export function resolveValue(raw, table, depth = 0) {
  let value = String(raw).replace(THEME_RE, (_m, name) => `var(--radius-${name})`);
  if (depth > 6) return value;
  value = value.replace(VAR_RE, (whole, name, fallback) => {
    if (table.has(name)) return resolveValue(table.get(name), table, depth + 1);
    if (fallback !== undefined && fallback.trim()) return resolveValue(fallback.trim(), table, depth + 1);
    return whole;
  });
  value = value.replace(/\$[A-Za-z0-9_-]+/g, (name) => (table.has(name) ? resolveValue(table.get(name), table, depth + 1) : name));
  return value;
}

function pillPart(part) {
  if (/^(?:full|pill|round|circle|capsule|max|infinity|9999)$/.test(part)) return true;
  if (part === "50%") return true;
  const num = part.match(/^(\d+(?:\.\d+)?)(px|rem|em|vmax|vmin|vw|vh)?$/);
  if (num) {
    const n = Number(num[1]);
    const unit = num[2] ?? "px";
    if (unit === "px") return n >= 100;
    if (unit === "rem" || unit === "em") return n >= 6.25;
    return n >= 50;
  }
  const named = part.match(/^var\(\s*(--[A-Za-z0-9_-]+)/);
  if (named) return PILL_WORD.test(named[1].slice(2));
  const scss = part.match(/^\$([A-Za-z0-9_-]+)$/);
  if (scss) return PILL_WORD.test(scss[1]);
  return false;
}

export function isPillValue(raw, table) {
  let value = resolveValue(raw, table).trim().toLowerCase();
  if (!value || value.includes("${")) return false;
  if (/calc\(\s*(?:infinity|1e\d+|9{3,})/.test(value)) return true;
  value = value.replace(/calc\([^)]*\)/g, "x");
  const parts = value.split(/\s*\/\s*|\s+/).filter(Boolean);
  if (!parts.length) return false;
  return parts.every(pillPart);
}

export function isFiftyPercent(raw, table) {
  const value = resolveValue(raw, table).trim().toLowerCase();
  return value === "50%" || value === "50% 50%";
}
