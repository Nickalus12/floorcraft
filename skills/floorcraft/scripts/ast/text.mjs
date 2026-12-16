import { cssBlocks, lineIndex } from "./shared.mjs";

const blank = (text) => text.replace(/[^\r\n]/g, " ");

export function scrub(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/^[ \t]*\/\/.*$/gm, blank)
    .replace(/^[ \t]*(?:import\b|\}\s*from\b|export\s+(?:\*|\{[^}\n]*\})\s*from\b)[^\n]*$/gm, blank);
}

export function tagEnd(source, start) {
  let depth = 0;
  let quote = null;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "{") depth++;
    else if (char === "}") depth--;
    else if (char === ">" && depth <= 0) return i + 1;
  }
  return source.length;
}

const VOID = new Set(["img", "input", "br", "hr", "meta", "link", "source", "area", "base", "col", "embed", "track", "wbr"]);

export function buildNodes(source) {
  const nodes = [];
  const stack = [];
  const re = /<(\/?)([A-Za-z][\w.:-]*)/g;
  let match;
  while ((match = re.exec(source))) {
    const closing = match[1] === "/";
    if (!closing && /[\w$.)\]]/.test(source[match.index - 1] ?? "")) continue;
    if (closing) {
      let depth = stack.length - 1;
      while (depth >= 0 && stack[depth].name !== match[2]) depth--;
      if (depth < 0) continue;
      const node = stack[depth];
      node.innerEnd = match.index;
      stack.length = depth;
      continue;
    }
    const end = tagEnd(source, match.index);
    const text = source.slice(match.index, end);
    const parent = stack.at(-1) ?? null;
    const node = { name: match[2], start: match.index, end, text, parent, kids: [], innerStart: end, innerEnd: source.length };
    parent?.kids.push(node);
    nodes.push(node);
    if (/\/>\s*$/.test(text) || VOID.has(node.name.toLowerCase())) node.innerEnd = end;
    else stack.push(node);
    re.lastIndex = end;
  }
  return nodes;
}

function attrValue(text, names) {
  const re = new RegExp(`(?:^|[\\s:])(?:${names})\\s*=\\s*`, "g");
  let found;
  const out = [];
  while ((found = re.exec(text))) {
    let i = found.index + found[0].length;
    const open = text[i];
    if (open === '"' || open === "'") {
      const close = text.indexOf(open, i + 1);
      out.push(text.slice(i + 1, close < 0 ? text.length : close));
    } else if (open === "{") {
      let depth = 0;
      let quote = null;
      const from = i;
      for (; i < text.length; i++) {
        const char = text[i];
        if (quote) {
          if (char === quote) quote = null;
          continue;
        }
        if (char === '"' || char === "'" || char === "`") quote = char;
        else if (char === "{") depth++;
        else if (char === "}" && --depth === 0) break;
      }
      out.push(text.slice(from + 1, i));
    }
  }
  return out.join(" ");
}

export const classOf = (node) => attrValue(node.text, "className|class");

function unitPx(raw, unit) {
  const value = Number.parseFloat(raw);
  return unit === "rem" || unit === "em" ? value * 16 : value;
}

function heavyShadow(value) {
  return value.split(/,(?![^(]*\))/).some((layer) => {
    const cleaned = layer.replace(/\([^)]*\)/g, " ").replace(/#[0-9a-f]+/gi, " ").replace(/\binset\b/g, " ");
    const nums = [...cleaned.matchAll(/(-?\d*\.?\d+)(px|rem|em)?(?![\w-])/g)].map((found) => unitPx(found[1], found[2]));
    if (nums.length < 2) return false;
    const [x, y, blur = 0] = nums;
    return blur >= 40 || (x === 0 && y === 0 && blur >= 12);
  });
}

export function shadowFindings(lines) {
  const out = [];
  lines.forEach((line, i) => {
    let hit = /shadow-2xl/.test(line);
    for (const found of line.matchAll(/shadow-\[([^\]]+)\]/g)) if (heavyShadow(found[1].replaceAll("_", " "))) hit = true;
    for (const found of line.matchAll(/box-shadow\s*:\s*([^;}\n]*)/g)) if (heavyShadow(found[1])) hit = true;
    if (hit) out.push({ id: "FC-COLOR-04", line: i + 1 });
  });
  return out;
}

const EYEBROW_CLASS = /(?:^|[^\w-])(?:eyebrow|kicker)(?![\w-])|(?:styles|classes|css)\.(?:eyebrow|kicker)\b/;

export function eyebrowFindings(source, nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    if (/^(?:Eyebrow|Kicker)$/.test(node.name) || EYEBROW_CLASS.test(classOf(node))) out.push({ id: "FC-COPY-02", line: lineOf(node.start) });
  }
  return out;
}

const MONO_OK_TAG = /^(?:code|kbd|samp|pre)$/i;
const MONO_LABEL_TAG = /^(?:a|h[1-6]|label|button|legend|summary|th|li|nav|Link|NavLink|Button|Label|CardTitle|CardDescription|DialogTitle|SheetTitle)$/;
const MONO_OK_CLASS = /num|amount|price|timer|code|sku|(?:^|[^a-z])id(?:[^a-z]|$)/i;
const MONO_CELL = /^(?:td|th|TableCell|TableHead|Td|Th|Cell)$/;
const IDENTIFIER_CONTENT = /^\s*(?:\{[^{}]*(?:id|sku|num|no|code|ref|key|hash|uuid|number|serial|tracking)\b[^{}]*\}|[A-Z]{1,6}[-_ ]?\d[\w-]*|#?\d[\d.,:/-]*|[\w-]*\d[\w-]*)\s*$/i;

export function monoFindings(source, nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    const tokens = classOf(node).split(/\s+/).filter(Boolean);
    if (!tokens.some((token) => /(?:^|:)font-mono$/.test(token))) continue;
    if (MONO_OK_TAG.test(node.name)) continue;
    const rest = tokens.filter((token) => !/font-mono$/.test(token));
    if (rest.some((token) => MONO_OK_CLASS.test(token))) continue;
    const styled = rest.some((token) => /(?:^|:)uppercase$|(?:^|:)tracking-/.test(token));
    if (!styled && !MONO_LABEL_TAG.test(node.name)) continue;
    const inner = source.slice(node.innerStart, Math.min(node.innerEnd, node.innerStart + 160));
    if (MONO_CELL.test(node.name) && IDENTIFIER_CONTENT.test(inner.replace(/<[^>]*>/g, ""))) continue;
    out.push({ id: "FC-TYPE-04", line: lineOf(node.start) });
  }
  return out;
}

export function cssRules(source, lineOf) {
  const rules = [];
  for (const block of cssBlocks(source)) {
    const raw = block.selector;
    const selector = raw.split(/[;`]/).pop().replace(/<\/?style[^>]*>/g, "").trim();
    if (!selector || /^@/.test(selector)) continue;
    const bodyStart = block.index + raw.length + 1;
    rules.push({ selector, body: block.body, start: block.index + raw.lastIndexOf(selector), bodyStart });
  }
  return rules;
}

export function cssMonoFindings(rules, lineOf) {
  const out = [];
  for (const rule of rules) {
    if (!/font-family\s*:[^;]*(?:\bmono\b|monospace|JetBrains Mono)/i.test(rule.body)) continue;
    if (!/text-transform\s*:\s*uppercase|letter-spacing\s*:\s*0?\.0[4-9]|letter-spacing\s*:\s*0?\.[1-9]/i.test(rule.body)) continue;
    if (/(?:^|[\s,>+~])(?:code|kbd|samp|pre)\b/.test(rule.selector) || MONO_OK_CLASS.test(rule.selector)) continue;
    out.push({ id: "FC-TYPE-04", line: lineOf(rule.start) });
  }
  return out;
}

const GREETING = /^\s*(?:welcome back|good (?:morning|afternoon|evening)|hello|hi|hey)\b[^<]*(?:,|\{|\$\{)/i;
const GREETING_TITLE = /^(?:Page\w*|\w*Header|\w*Heading)$/;
const AUTH_PATH = /(?:^|[\\/])(?:auth|login|signin|sign-in)(?:[\\/]|\.[^\\/]*$|$)/i;

export function greetingFindings(source, nodes, lineOf, filePath) {
  const out = [];
  const authPath = AUTH_PATH.test(filePath);
  if (!authPath) {
    for (const node of nodes) {
      if (/^h[12]$/.test(node.name) && GREETING.test(source.slice(node.innerStart, node.innerEnd))) out.push({ id: "FC-COPY-08", line: lineOf(node.innerStart) });
      if (GREETING_TITLE.test(node.name)) {
        const value = attrValue(node.text, "title|heading").replace(/^\s*[{"'`]+/, "");
        if (value && GREETING.test(value)) out.push({ id: "FC-COPY-08", line: lineOf(node.start) });
      }
    }
  }
  for (const match of source.matchAll(/(["'`])Good (?:morning|afternoon|evening)\1/g)) out.push({ id: "FC-COPY-08", line: lineOf(match.index) });
  for (const match of source.matchAll(/here(?:'|’|&apos;)s what(?:'|’|&apos;)s (?:happening|going on)/gi)) out.push({ id: "FC-COPY-08", line: lineOf(match.index) });
  return out;
}

export function exclaimFindings(source, lineOf) {
  const out = [];
  const add = (index) => out.push({ id: "FC-COPY-09", line: lineOf(index) });
  for (const match of source.matchAll(/\b(?:toast|notify|snackbar|showToast|addToast|message)(?:\.\w+)?\(\s*["'`][^"'`]*(?:\bsuccessfully\b|\bsuccess!|!\s*["'`])/gi)) add(match.index);
  for (const match of source.matchAll(/(?<![=-])>\s*[A-Z][^<>{}]{2,80}[a-z]!\s*</g)) add(match.index + match[0].search(/[A-Z]/));
  for (const match of source.matchAll(/(?:["'`]|(?<![=-])>)\s*(?:oops|whoops|uh[- ]oh|sorry)\b/gi)) add(match.index);
  return out;
}

const FILE_PLURAL_GUARD = /Intl\.PluralRules|plural\(|pluralize|\bt\(|i18n\.t\(|<Trans\b/;
const LOCAL_PLURAL_GUARD = /(?:===|!==|>|>=|<|<=)\s*1\s*(?:\?|&&)/;
const UNIT_WORDS = /^(?:days|hours|minutes|seconds)$/;

export function pluralFindings(source, lineOf) {
  if (FILE_PLURAL_GUARD.test(source)) return [];
  const lines = source.split(/\r?\n/);
  const out = [];
  for (const match of source.matchAll(/\$?\{[^{}]*(?:\.length|[cC]ount|[tT]otal|\.size)\s*\}\s+([a-z]{3,}s)\b/g)) {
    const word = match[1];
    if (/(?:ss|us|is)$/.test(word) || /^(?:usd|eur|gbp)$/.test(word)) continue;
    if (UNIT_WORDS.test(word) && /(?:^|[^\d.])(?:[2-9]|\d{2,})\s*$/.test(source.slice(Math.max(0, match.index - 12), match.index))) continue;
    const line = lineOf(match.index);
    const local = lines.slice(Math.max(0, line - 2), line + 1).join("\n");
    if (LOCAL_PLURAL_GUARD.test(local)) continue;
    out.push({ id: "FC-COPY-10", line });
  }
  return out;
}

const COUNT_EXACT = /^(?:CountUp|NumberTicker|AnimatedNumber|AnimatedCounter)$/;
const COUNT_LIKE = /^\w*(?:CountUp|TweenNumber|Tween\w*Number|Ticker)$/;

export function countUpFindings(source, nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    const exact = COUNT_EXACT.test(node.name);
    if (!exact && !COUNT_LIKE.test(node.name)) continue;
    if (/\b(?:duration|durationMs|ms)\s*=\s*(?:\{\s*0\s*\}|["']0["'])/.test(node.text)) continue;
    if (!exact && !/\b(?:value|end|to)\s*=/.test(node.text)) continue;
    out.push({ id: "FC-MOTION-07", line: lineOf(node.start) });
  }
  if (/\buse(?:CountUp|Tween)\(/.test(source) && /<[A-Za-z]/.test(source)) {
    for (const match of source.matchAll(/\buse(?:CountUp|Tween)\(/g)) out.push({ id: "FC-MOTION-07", line: lineOf(match.index) });
  }
  return out;
}

const STRIPE_SKIP = /selected|active|current|aria-|data-|invalid|error|warning|danger|status|unread|blockquote|quote|cal|event/;
const STRIPE_BORDER = /border-(?:left|right|inline-start|inline-end)\s*:\s*(?:[3-9](?:\.\d+)?px|0\.[2-9]\d*rem)\s+solid\s+(?!transparent)/;
const STRIPE_SHADOW = /box-shadow\s*:[^;]*inset\s+-?[3-9](?:\.\d+)?px\s+0\s+0/;

const STRIPE_SKIP_STATE = /selected|active|current|invalid|error|warning|danger|status|unread|blockquote|quote|cal|event/;
const STRIPE_LENGTH = /^-?(?:\d+\.?\d*|\.\d+)(?:px)?$/;

function splitTop(value, separator) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (depth === 0 && (separator === "," ? ch === "," : /\s/.test(ch))) {
      parts.push(value.slice(from, i));
      from = i + 1;
    }
  }
  parts.push(value.slice(from));
  return parts.map((part) => part.trim()).filter(Boolean);
}

function insetStripeLayer(layer) {
  const terms = splitTop(layer, " ");
  if (!terms.some((term) => term.toLowerCase() === "inset")) return false;
  const lengths = terms.filter((term) => STRIPE_LENGTH.test(term)).map((term) => parseFloat(term));
  const color = terms.filter((term) => term.toLowerCase() !== "inset" && !STRIPE_LENGTH.test(term));
  if (lengths.length < 2 || lengths.length > 4 || color.length !== 1) return false;
  if (/^(?:transparent|none)$/i.test(color[0])) return false;
  const x = Math.abs(lengths[0]);
  return x >= 3 && x <= 6 && lengths[1] === 0 && (lengths[2] ?? 0) === 0;
}

function layeredInsetStripe(body) {
  for (const match of body.matchAll(/(?<![\w-])box-shadow\s*:\s*([^;}]*)/g)) {
    const layers = splitTop(match[1], ",");
    if (layers.length > 1 && layers.some(insetStripeLayer)) return true;
  }
  return false;
}

function baseSelector(selector) {
  return selector.replace(/\[[^\]]*\]|:{1,2}[\w-]+(?:\([^)]*\))?/g, "").trim();
}

function relaxedSelector(selector) {
  return selector.replace(/\[(data-[\w-]+)([^\]]*)\]/g, (all, name, rest) => (STRIPE_SKIP_STATE.test(name.slice(5) + rest) ? all : ""));
}

export function stripeFindings(nodes, rules, lineOf) {
  const out = [];
  const rounded = new Set();
  for (const rule of rules) {
    if (/border-radius/.test(rule.body)) for (const part of rule.selector.split(",")) rounded.add(baseSelector(part));
  }
  for (const rule of rules) {
    const border = STRIPE_BORDER.test(rule.body);
    const shadow = !border && (STRIPE_SHADOW.test(rule.body) || layeredInsetStripe(rule.body));
    if (!border && !shadow) continue;
    if (!/border-radius/.test(rule.body) && !(shadow && rule.selector.split(",").some((part) => rounded.has(baseSelector(part))))) continue;
    const selector = shadow ? relaxedSelector(rule.selector) : rule.selector;
    if (STRIPE_SKIP.test(selector) || /(?:^|[\s,>+~])(?:blockquote|tr|td)\b/.test(selector)) continue;
    out.push({ id: "FC-CHROME-06", line: lineOf(rule.start) });
  }
  for (const node of nodes) {
    const classes = classOf(node);
    if (!classes || STRIPE_SKIP.test(classes) || /^(?:blockquote|tr|td)$/.test(node.name)) continue;
    if (node.name === "li" && /aria-selected/.test(node.text)) continue;
    if (/\bborder-[lsre]-(?:4|8|\[[3-9]px\])(?![\w-])/.test(classes) && /(?:^|\s)rounded(?:-[\w/[\]]+)?(?=\s|$)/.test(classes) && /(?:^|\s)border-(?:[lsre]-)?(?:[a-z]+-\d{2,3}|\[var\(--[\w-]+\)\]|primary|accent|destructive)(?=\s|$)/.test(classes)) {
      out.push({ id: "FC-CHROME-06", line: lineOf(node.start) });
    }
  }
  return out;
}

const LIFT = /(?<![\w-])hover:(?:-?translate-[xy]-|scale-|-?translate-\[|shadow-(?:md|lg|xl|2xl))/;
const LIFT_SKIP_TAG = /^(?:a|button|Link|NavLink|RouterLink|NuxtLink|label|summary|input|select)$/;
const LIFT_SKIP_PROPS = /\bonClick\b|\bhref\b|\bto=|role=["']?(?:button|link)|\btabIndex\b|\basChild\b|\brender\s*=|@click(?:\.\w+)*=|v-on:click|on:click|\bonclick\s*=|\{\.\.\./;
const LIFT_CSS_SKIP = /(?:^|[^\w-])a(?![\w-])|button|btn|link|\[role|tab|menu|option|summary|label|clickable|interactive/;

export function hoverLiftFindings(source, nodes, rules, lineOf) {
  const out = [];
  const lines = source.split(/\r?\n/);
  for (const node of nodes) {
    if (LIFT_SKIP_TAG.test(node.name) || !LIFT.test(classOf(node)) || LIFT_SKIP_PROPS.test(node.text)) continue;
    const line = lineOf(node.start);
    const before = `${lines.slice(Math.max(0, line - 7), line - 1).join("\n")}\n${lines[line - 1].slice(0, node.start - source.lastIndexOf("\n", node.start - 1) - 1)}`;
    const opened = (before.match(/<(?:a|Link|button)\b/g) ?? []).length;
    const closed = (before.match(/<\/(?:a|Link|button)>/g) ?? []).length;
    if (opened > closed) continue;
    out.push({ id: "FC-MOTION-05", line });
  }
  for (const rule of rules) {
    if (!/:hover/.test(rule.selector) || LIFT_CSS_SKIP.test(rule.selector)) continue;
    if (/(?:^|[;\s])(?:transform|translate|scale)\s*:/.test(rule.body) || /box-shadow\s*:\s*(?!none)\S/.test(rule.body)) out.push({ id: "FC-MOTION-05", line: lineOf(rule.start) });
  }
  return out;
}

const GRID_CLASS = /(?:^|[\s"'`])(?:(?:sm|md|lg|xl|2xl):)?grid-cols-[34](?![\w-])/;
const GRID_GUARD_TABLE = /<(?:table|Table|DataTable|List)\b|role=["'](?:grid|table|list)["']|useReactTable|useTable/;
const GRID_GUARD_LIST = /<(?:ul|ol)\b/;
const METRIC_TAG = /^(?:Card|Stat|StatCard|Metric|KPI)$/;
const MARKETING_PATH = /(?:^|[\\/])(?:marketing|landing|pricing|about|blog|docs|home)(?:[\\/]|\.[^\\/]*$|$)/i;

function holdsFigure(source, node) {
  const text = source.slice(node.innerStart, node.innerEnd).replace(/<[^>]*>/g, " ").trim();
  const tokens = text.split(/\s+/).filter(Boolean);
  return tokens.length > 0 && tokens.length <= 4 && tokens.some((token) => /\d|^\{/.test(token));
}

export function gridFindings(source, nodes, rules, lineOf, filePath) {
  if (GRID_GUARD_TABLE.test(source) || MARKETING_PATH.test(filePath)) return [];
  const mainBody = source.replace(/<(?:nav|aside)\b[\s\S]*?<\/(?:nav|aside)>/gi, "");
  if (GRID_GUARD_LIST.test(mainBody)) return [];
  const gridClasses = new Set();
  for (const rule of rules) {
    if (!/grid-template-columns\s*:\s*repeat\(\s*[34]\b/.test(rule.body)) continue;
    for (const found of rule.selector.matchAll(/\.([\w-]+)/g)) gridClasses.add(found[1]);
  }
  const out = [];
  for (const node of nodes) {
    const classes = classOf(node);
    const tokens = classes.split(/\s+/);
    const grid = GRID_CLASS.test(classes) || /(?:grid-template-columns|gridTemplateColumns)[^]*?repeat\(\s*[34]\b/.test(node.text) || tokens.some((token) => gridClasses.has(token));
    if (!grid || node.kids.length < 3) continue;
    const metric = (kid) => METRIC_TAG.test(kid.name) || /(?:^|[\s_-])(?:kpi|stat|metric)/i.test(classOf(kid)) || (/^(?:article|div)$/.test(kid.name) && holdsFigure(source, kid));
    if (node.kids.every(metric)) out.push({ id: "FC-STRUCT-05", line: lineOf(node.start) });
  }
  return out;
}

const UPPER_SMALL_SELECTOR = /label|caption|kicker|meta|eyebrow|overline/i;

function spacingEm(body) {
  const found = body.match(/letter-spacing\s*:\s*(-?\d*\.?\d+)(em|rem|px)?/i);
  if (!found) return 0;
  const value = Number.parseFloat(found[1]);
  return found[2] === "px" ? value / 12 : value;
}

function smallFont(body) {
  const found = body.match(/font-size\s*:\s*(\d*\.?\d+)(px|rem|em)/i);
  if (!found) return false;
  const value = Number.parseFloat(found[1]);
  return found[2] === "px" ? value <= 12 : value <= 0.75;
}

export function trackedCapsFindings(nodes, rules, lineOf) {
  const out = [];
  for (const node of nodes) {
    const tokens = classOf(node).split(/\s+/);
    const largeDisplay = (/^h[1-3]$/.test(node.name) || tokens.some((token) => /(?:^|:)text-(?:[2-9]xl|xl|lg)$/.test(token))) && !tokens.some((token) => UPPER_SMALL_SELECTOR.test(token));
    if (largeDisplay) continue;
    if (tokens.some((token) => /(?:^|:)uppercase$/.test(token)) && tokens.some((token) => /(?:^|:)tracking-(?:wide|wider|widest|\[(?![-\s])[^\]]+\])$/.test(token))) {
      out.push({ id: "FC-TYPE-01", line: lineOf(node.start) });
    }
  }
  for (const rule of rules) {
    if (!/text-transform\s*:\s*uppercase/i.test(rule.body)) continue;
    if (!UPPER_SMALL_SELECTOR.test(rule.selector) && !smallFont(rule.body)) continue;
    const spaced = rules.some((other) => (other === rule || other.selector === rule.selector) && spacingEm(other.body) > 0.04);
    if (spaced) out.push({ id: "FC-TYPE-01", line: lineOf(rule.start) });
  }
  return out;
}

const METER_WORD = /(?<![a-z])(?:bar|fill|meter|progress|track)/i;
const SIDEWAYS = /(?<!repeating-)linear-gradient\(\s*(?:90deg|270deg|to\s+(?:right|left))/;

export function meterGradientFindings(nodes, rules, lineOf) {
  const out = [];
  for (const rule of rules) {
    if (METER_WORD.test(rule.selector) && /background(?:-image)?\s*:[^;]*(?<!repeating-)linear-gradient/.test(rule.body) && SIDEWAYS.test(rule.body.replace(/mask(?:-image)?\s*:[^;]*/gi, ""))) {
      out.push({ id: "FC-COLOR-09", line: lineOf(rule.start) });
    }
  }
  for (const node of nodes) {
    const classes = classOf(node);
    if (!/(?:^|\s)bg-(?:gradient|linear)-to-(?:r|l)(?=\s|$)/.test(classes)) continue;
    if (METER_WORD.test(classes) || /role=["']?(?:progressbar|meter)/.test(node.text) || /^(?:Progress|Meter)\b/.test(node.name)) {
      out.push({ id: "FC-COLOR-09", line: lineOf(node.start) });
    }
  }
  return out;
}

const FILLER_CONTROL = /^(?:Submit|Click here)$/i;

export function fillerLabelFindings(source, nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    const link = /^(?:a|Link|NavLink)$/.test(node.name);
    if (!link && !/^(?:button|Button)$/.test(node.name)) continue;
    const inner = source.slice(node.innerStart, Math.min(node.innerEnd, node.innerStart + 60));
    if (node.innerEnd - node.innerStart > 60) continue;
    const text = inner.replace(/\s+/g, " ").trim();
    if (FILLER_CONTROL.test(text) || (link && /^here$/i.test(text))) out.push({ id: "FC-COPY-03", line: lineOf(node.innerStart + inner.search(/\S|$/)) });
  }
  return out;
}

export function pasteBlockFindings(source, lineOf) {
  const out = [];
  for (const match of source.matchAll(/\bonPaste\s*=\s*\{[\s\S]{0,180}?(?:preventDefault\s*\(\)|return\s+false)/g)) {
    if (/clipboardData|getData/.test(match[0])) continue;
    out.push({ id: "FC-A11Y-07", line: lineOf(match.index) });
  }
  for (const match of source.matchAll(/\bonpaste\s*=\s*["'][^"']*(?:preventDefault|return\s+false)/gi)) {
    if (/clipboardData|getData/.test(match[0])) continue;
    out.push({ id: "FC-A11Y-07", line: lineOf(match.index) });
  }
  for (const match of source.matchAll(/(?:@paste|v-on:paste)\.prevent\b/g)) {
    out.push({ id: "FC-A11Y-07", line: lineOf(match.index) });
  }
  for (const match of source.matchAll(/addEventListener\(\s*["']paste["'][\s\S]{0,180}?preventDefault\s*\(\)/g)) {
    if (/clipboardData|getData/.test(match[0])) continue;
    out.push({ id: "FC-A11Y-07", line: lineOf(match.index) });
  }
  return out;
}

export function sortableHeaderFindings(source, nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    if (!/^(?:th|TableHead|Th)$/.test(node.name)) continue;
    if (!/\bonClick\s*=|@click(?:\.\w+)*=|on:click\s*=/.test(node.text)) continue;
    if (/\{\.\.\./.test(node.text)) continue;
    const inner = source.slice(node.innerStart, node.innerEnd);
    if (/<(?:button|Button|a|Link)\b/.test(inner)) continue;
    out.push({ id: "FC-A11Y-09", line: lineOf(node.start) });
  }
  return out;
}

const ACTION_HINT = /action|menu|controls|tools|row-?ops/i;
const ACTION_CONTROL = /<(?:button|Button|a|Link|IconButton|DropdownMenuTrigger)\b|\bonClick\s*=|@click(?:\.\w+)*=|on:click\s*=/;

export function hoverOnlyActionFindings(source, nodes, rules, lineOf) {
  const out = [];
  for (const node of nodes) {
    const classes = classOf(node);
    if (!classes) continue;
    const hiddenRest = /(?:^|\s)(?:opacity-0|invisible)(?=\s|$)/.test(classes);
    const hoverReveal = /(?:^|\s)(?:group-)?hover:(?:opacity-100|visible)(?=\s|$)/.test(classes);
    if (!hiddenRest || !hoverReveal) continue;
    if (/(?:^|\s)(?:group-)?focus(?:-within)?:(?:opacity-100|visible)(?=\s|$)/.test(classes)) continue;
    const block = source.slice(node.start, node.innerEnd);
    if (ACTION_CONTROL.test(block) || ACTION_HINT.test(classes) || /^(?:button|Button|a|Link|IconButton)$/.test(node.name)) {
      out.push({ id: "FC-ACT-06", line: lineOf(node.start) });
    }
  }
  const hasFocusReveal = rules.some((rule) => /:focus(?:-within)?/.test(rule.selector) && /(?:opacity\s*:\s*1|visibility\s*:\s*visible)/.test(rule.body));
  if (!hasFocusReveal) {
    const hiddenCss = new Set();
    for (const rule of rules) {
      if (/(?:opacity\s*:\s*0(?:\.0+)?\b|visibility\s*:\s*hidden)/.test(rule.body) && ACTION_HINT.test(rule.selector)) {
        for (const part of rule.selector.split(",")) hiddenCss.add(part.trim());
      }
    }
    for (const rule of rules) {
      if (!/:hover/.test(rule.selector) || !/(?:opacity\s*:\s*1|visibility\s*:\s*visible)/.test(rule.body)) continue;
      if (!ACTION_HINT.test(rule.selector)) continue;
      if (hiddenCss.size > 0) out.push({ id: "FC-ACT-06", line: lineOf(rule.start) });
    }
  }
  return out;
}

const DARK_ROOT = /(?:^|[\s,])(?:html|:root)?\.dark(?=$|[\s,:{[])|\[data-theme=["']?dark["']?\]/i;

export function darkSchemeFindings(source, rules, lineOf) {
  if (/color-scheme\s*:|\bscheme-dark\b/.test(source)) return [];
  for (const rule of rules) {
    if (!DARK_ROOT.test(rule.selector)) continue;
    if (/--[\w-]+\s*:|background(?:-color)?\s*:/.test(rule.body)) return [{ id: "FC-COLOR-10", line: lineOf(rule.start) }];
  }
  const media = /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{[\s\S]{0,400}?(?::root|html|body)\s*\{[^}]*(?:--[\w-]+\s*:|background(?:-color)?\s*:)/i.exec(source);
  if (media) return [{ id: "FC-COLOR-10", line: lineOf(media.index) }];
  return [];
}

export function viewportZoomFindings(source, nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    if (node.name.toLowerCase() !== "meta") continue;
    if (!/\bname\s*=\s*["']viewport["']/i.test(node.text)) continue;
    if (/user-scalable\s*=\s*(?:no|0)\b|maximum-scale\s*=\s*(?:1(?:\.0+)?|0?\.\d+)(?![\d.])/i.test(node.text)) {
      out.push({ id: "FC-A11Y-11", line: lineOf(node.start) });
    }
  }
  for (const match of source.matchAll(/\b(?:userScalable\s*:\s*false|maximumScale\s*:\s*(?:1(?:\.0+)?|0?\.\d+))(?![\d.])/g)) {
    out.push({ id: "FC-A11Y-11", line: lineOf(match.index) });
  }
  return out;
}

export function tabAndAnchorFindings(nodes, lineOf) {
  const out = [];
  for (const node of nodes) {
    if (/\btabIndex\s*=\s*(?:\{\s*[1-9]\d*\s*\}|["'][1-9]\d*["'])|\btabindex\s*=\s*["'][1-9]\d*["']/.test(node.text)) {
      out.push({ id: "FC-A11Y-12", line: lineOf(node.start) });
      continue;
    }
    if (node.name === "a" && /\bonClick\s*=|@click(?:\.\w+)*=|on:click\s*=/.test(node.text) && !/\bhref\s*=|\basChild\b|\brender\s*=|\{\.\.\./.test(node.text)) {
      out.push({ id: "FC-A11Y-12", line: lineOf(node.start) });
    }
  }
  return out;
}

export function scanText(source, filePath = "") {
  const clean = scrub(source);
  const lineOf = lineIndex(clean);
  const nodes = buildNodes(clean);
  const rules = cssRules(clean, lineOf);
  const found = [
    ...shadowFindings(clean.split(/\r?\n/)),
    ...eyebrowFindings(clean, nodes, lineOf),
    ...monoFindings(clean, nodes, lineOf),
    ...cssMonoFindings(rules, lineOf),
    ...greetingFindings(clean, nodes, lineOf, filePath),
    ...exclaimFindings(clean, lineOf),
    ...pluralFindings(clean, lineOf),
    ...countUpFindings(clean, nodes, lineOf),
    ...stripeFindings(nodes, rules, lineOf),
    ...hoverLiftFindings(clean, nodes, rules, lineOf),
    ...gridFindings(clean, nodes, rules, lineOf, filePath),
    ...trackedCapsFindings(nodes, rules, lineOf),
    ...meterGradientFindings(nodes, rules, lineOf),
    ...fillerLabelFindings(clean, nodes, lineOf),
    ...pasteBlockFindings(clean, lineOf),
    ...sortableHeaderFindings(clean, nodes, lineOf),
    ...hoverOnlyActionFindings(clean, nodes, rules, lineOf),
    ...darkSchemeFindings(clean, rules, lineOf),
    ...viewportZoomFindings(clean, nodes, lineOf),
    ...tabAndAnchorFindings(nodes, lineOf),
  ];
  const seen = new Set();
  return found.filter((item) => {
    const key = `${item.id}:${item.line}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
