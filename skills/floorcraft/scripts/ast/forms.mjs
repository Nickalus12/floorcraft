import { cssBlocks } from "./shared.mjs";
import { isFiftyPercent, isPillValue, resolveValue } from "./tokens.mjs";

const ROUND_OK = /avatar|monogram|initials|\bring|orb\b|halo|marker|aria-checked|\bdot\b|-dot\b|switch|toggle|spinner|loader|loading|progress|track|thumb|knob|handle|radio|checkbox|bullet|swatch|legend|carousel|pagination|swiper|slick|embla|slider|stepper|skeleton|cursor|\bfab\b|icon-?(?:btn|button|only)|round-?btn|animate-spin/i;
const BAR_WORD = /(?:^|[^a-z])(?:bar|fill|meter|waveform|gauge|rail|segment|edge|line|rule|divider|ring|scrollbar|wave|sparkline|bars)(?:[^a-z]|$)/i;
const STATUS_WORD = /status|presence|online|offline|live|health|connect|ready|beacon|indicator|available/i;
const DOT_EXEMPT = /unread|calendar|\bcal-|stage|\bmix|compare|series|speaking|typing|listening|recording|axis|avatar|switch|toggle|spinner|loader|loading|radio|checkbox|thumb|knob|handle|carousel|pagination|swiper|slick|embla|slider|stepper|swatch|legend|marker|bullet|cursor|skeleton|shimmer|progress|\btab|chart|placeholder/i;
const DOT_WORD = /(?:^|[^a-z])(?:dot|status|presence|online|live|beacon|indicator|badge|pulse|ping)(?:[^a-z]|$)/i;
const CONTROL_WORD = /\b(?:badge|chip|tag|pill|btn|button)\w*/i;
const CONTROL_NAME = /(?:Badge|Chip|Tag|Pill|Button|Btn)\w*$/i;
const ACCESSIBLE = /aria-label\s*=|aria-labelledby\s*=|\btitle\s*=|role\s*=\s*["']img["']|\blabel\s*=|sr-only/;
const ANIMATED_CLASS = /(?<![\w-])(?:[\w:[\]-]*:)?(animate-(?:ping|pulse)|[\w]*(?:ping|pulse|ripple|beacon|blink)[\w-]*)(?![\w])/;
const SEP_CHARS = "[·•∙⋅]";
const SEP_ESC = "\\\\u00b7|\\\\u2022|\\\\u2219|\\\\u22c5|\\\\xb7|\\\\u\\{0*(?:b7|2022)\\}|&middot;|&bull;|&#0*183;|&#x0*b7;|&#0*8226;|&#x0*2022;";
const SEP_ANY = `(?:${SEP_CHARS}|${SEP_ESC})`;
const TITLE_LINE = /document\.title|<title|og:title|metadata|\.title\s*=/;
const ENTRANCE_NAME = String.raw`(?:animate-in|animate-(?:fade|slide|enter|appear|reveal)[\w-]*|fade-in[\w-]*|fade-up|fade-down|fade-slide[\w-]*|fadeIn\w*|fadeUp\w*|slide-in[\w-]*|slide-up|slide-down|slideIn\w*|slideUp\w*|reveal|appear|stagger[\w-]*|page-enter|entrance)`;
const ENTRANCE_RE = new RegExp(String.raw`(?<![\w:\]./-])(${ENTRANCE_NAME})(?![\w-])`, "g");
const MODULE_ENTRANCE_RE = /\b(?:styles|classes|css|s)\.((?:fade|slide|enter|reveal|appear|stagger)\w*)/g;
const CLASS_LINE = /class(?:Name)?\s*=|clsx|classnames|\bcn\(|cva\(|classList|twMerge|\bclass:|:class=|\btw`|["'`][^"'`]*\s(?:fade|animate|slide)/;
const INDEX_NAMES = String.raw`(?:i|j|k|n|idx|index|pos|position|order|rowIndex|itemIndex|colIndex|step)`;
const DELAY_DECL = /(?:animation|transition)-?[Dd]elay["']?\s*:\s*([^;}\n]*)/g;
const FRAMER_DELAY = new RegExp(String.raw`\bdelay\s*[:=]\s*\{?\s*[^,}\n]*?(?:\b${INDEX_NAMES}\s*\*|\*\s*${INDEX_NAMES}\b)`);
const TW_DELAY = /\bdelay-(?:\$\{|\[calc)/;

function lineStarts(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === "\n") starts.push(i + 1);
  return starts;
}

function lineOf(starts, index) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= index) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

function tagEnd(source, start) {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (ch === ">" && depth <= 0) return i + 1;
  }
  return source.length;
}

function enclosingBlock(source, index) {
  let depth = 0;
  let open = -1;
  for (let i = index - 1; i >= 0; i--) {
    const ch = source[i];
    if (ch === "}") depth++;
    else if (ch === "{") {
      if (depth === 0) {
        open = i;
        break;
      }
      depth--;
    }
  }
  if (open < 0) return null;
  let start = open;
  while (start > 0 && !"{};".includes(source[start - 1])) start--;
  let close = source.length;
  let d = 0;
  for (let i = open + 1; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") d++;
    else if (ch === "}") {
      if (d === 0) {
        close = i;
        break;
      }
      d--;
    }
  }
  return { selector: source.slice(start, open).trim(), body: source.slice(open + 1, close) };
}

function pixels(num, unit) {
  const n = Number(num);
  return unit === "rem" || unit === "em" ? n * 16 : n;
}

function dimensions(text) {
  const out = {};
  for (const match of text.matchAll(/(?:^|[\s;,{])(width|height|inline-size|block-size)["']?\s*:\s*["']?(\d+(?:\.\d+)?)(px|rem|em)?(?![\w%])/g)) {
    const key = match[1] === "inline-size" ? "width" : match[1] === "block-size" ? "height" : match[1];
    out[key] = pixels(match[2], match[3]);
  }
  return out;
}

function thin(text) {
  const out = [];
  for (const match of text.matchAll(/(?:^|[\s;,{])(?:min-|max-)?(width|height|inline-size|block-size)["']?\s*:\s*["']?(\d+(?:\.\d+)?)(px|rem|em)?(?![\w%])/g)) out.push(pixels(match[2], match[3]));
  return out.some((n) => n <= 12);
}

function equalSize(text) {
  const { width, height } = dimensions(text);
  if (width !== undefined && width === height) return width;
  if (/aspect-ratio\s*:\s*1(?:\s*\/\s*1)?\s*[;}\n]/.test(text)) return -1;
  return null;
}

function classSizes(text) {
  const sizes = new Map();
  for (const match of text.matchAll(/(?<![\w-])(?:[\w[\]:=-]+:)?(size|h|w)-(\d+(?:\.\d+)?|\[\d+(?:\.\d+)?px\])(?![\w.-])/g)) {
    const raw = match[2];
    const px = raw.startsWith("[") ? Number.parseFloat(raw.slice(1)) : Number(raw) * 4;
    if (!sizes.has(match[1])) sizes.set(match[1], px);
  }
  const { width, height } = dimensions(text);
  if (width !== undefined && !sizes.has("w")) sizes.set("w", width);
  if (height !== undefined && !sizes.has("h")) sizes.set("h", height);
  if (sizes.has("size")) return sizes.get("size");
  if (sizes.has("w") && sizes.get("w") === sizes.get("h")) return sizes.get("w");
  return null;
}

function hasSiblingText(source, start, end, name) {
  const before = source.slice(Math.max(0, start - 100), start);
  const lead = before.match(/>([^<>]*)$/);
  if (lead && /[A-Za-z{]/.test(lead[1])) return true;
  const rest = source.slice(end, end + 220);
  const closed = rest.replace(new RegExp(`^\\s*<\\/${name}>`), "");
  const next = closed.match(/^\s*([^<]*)/);
  if (next && /[A-Za-z{]/.test(next[1])) return true;
  const sibling = closed.match(/^\s*<(?:span|p|Text|label|Label|strong|b|small|em|div|h\d)\b[^>]*>\s*([^<]*)/);
  return Boolean(sibling && /[A-Za-z{]/.test(sibling[1]));
}

function isEmptyElement(source, end, name, text) {
  if (/\/\s*>$/.test(text)) return true;
  return new RegExp(`^\\s*<\\/${name}>`).test(source.slice(end, end + 40));
}

export function scanForms({ source, filePath, tokens, isTest = false }) {
  const out = [];
  const seen = new Set();
  const push = (id, line) => {
    const key = `${id}:${line}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ id, line });
  };
  const lines = source.split(/\r?\n/);
  const starts = lineStarts(source);
  const markup = /\.(?:tsx|jsx|html|vue|svelte)$/.test(filePath);
  const reduced = /prefers-reduced-motion|motion-reduce|motion-safe/.test(source);
  const at = (index) => lineOf(starts, index);

  radiusDeclarations(source, tokens, at, push);
  tailwindRadius(source, tokens, at, push);
  dotElements(source, tokens, at, push, reduced);
  dotBlocks(source, tokens, at, push);
  entranceClasses(lines, isTest, push, tokens);
  delays(lines, push);
  if (!isTest) middleDots(source, lines, markup, !/\.(?:css|scss|less)$/.test(filePath), at, push);
  return out;
}

function radiusDeclarations(source, tokens, at, push) {
  for (const match of source.matchAll(/(?<![\w-])(border-radius|borderRadius)["']?\s*:\s*([^;}\n]+)/g)) {
    const cut = match[1] === "borderRadius" ? match[2].split(/,(?![^(]*\))/)[0] : match[2];
    const value = cut.replace(/,\s*$/, "").replace(/^\s*["'`]|["'`]\s*$/g, "").trim();
    if (!value || value.includes("${")) continue;
    const pill = isPillValue(value, tokens);
    const half = !pill && isFiftyPercent(value, tokens);
    if (!pill && !half) continue;
    const block = enclosingBlock(source, match.index);
    const selector = block?.selector ?? "";
    if (/^(?::root|html|@)/.test(selector)) continue;
    const body = block?.body ?? "";
    const line = at(match.index);
    const around = `${selector} ${source.slice(Math.max(0, match.index - 160), match.index)}`;
    if (ROUND_OK.test(selector) || ROUND_OK.test(around.split("\n").slice(-2).join(" "))) continue;
    if (equalSize(body) !== null) continue;
    if (BAR_WORD.test(selector) || thin(body)) continue;
    if (/(?:^|[\s;{])inset\s*:/.test(body) && !/padding/.test(body)) continue;
    const resolved = resolveValue(value, tokens).trim().toLowerCase();
    if (half || resolved === "50%") {
      if (!/badge|chip|tag|pill|btn|button|label|status|cta|cell-?state/i.test(selector)) continue;
    }
    push("FC-RADIUS-01", line);
  }
}

function tailwindRadius(source, tokens, at, push) {
  const re = /(?<![\w-])rounded-(?:[a-z]{1,2}-)?(full|pill|round|circle|capsule|\[[^\]\s]+\])(?![\w-])/g;
  for (const match of source.matchAll(re)) {
    const arg = match[1];
    if (arg.startsWith("[")) {
      const inner = arg.slice(1, -1).replace(/_/g, " ");
      if (!isPillValue(inner, tokens) && !isPillValue(`var(${inner})`, tokens)) continue;
    }
    if (/^rounded-[a-z]{1,2}-/.test(match[0])) continue;
    const upto = source.slice(Math.max(0, match.index - 700), match.index);
    const tagStart = upto.lastIndexOf("<");
    const opening = tagStart >= 0 ? upto.slice(tagStart).match(/^<([A-Za-z][\w.]*)/) : null;
    const name = opening ? opening[1] : "";
    const tagAbs = tagStart >= 0 ? match.index - upto.length + tagStart : match.index;
    const tagText = opening ? source.slice(tagAbs, tagEnd(source, tagAbs)) : "";
    const lineText = source.slice(source.lastIndexOf("\n", match.index) + 1, source.indexOf("\n", match.index) === -1 ? source.length : source.indexOf("\n", match.index));
    const prevStart = source.lastIndexOf("\n", source.lastIndexOf("\n", match.index) - 1) + 1;
    const window = source.slice(prevStart, source.indexOf("\n", match.index) === -1 ? source.length : source.indexOf("\n", match.index));
    const scope = tagText || lineText;
    const control = (opening && (name === "button" || CONTROL_NAME.test(name))) || CONTROL_WORD.test(lineText) || (tagText && CONTROL_WORD.test(tagText.slice(0, tagText.indexOf(match[0]))));
    if (!control) continue;
    if (ROUND_OK.test(name) || ROUND_OK.test(scope) || ROUND_OK.test(window)) continue;
    if (classSizes(scope) !== null) continue;
    if (/size\s*=\s*["']icon|\bicon\b\s*=|\bshape\s*=\s*["']circle/.test(scope)) continue;
    push("FC-RADIUS-01", at(match.index));
  }
}

function dotClass(text) {
  return /(?<![\w-])(?:[\w-]*-)?dot(?:-[\w-]*)?(?![\w-])|status-?(?:dot|indicator|light)|presence/i.test(text);
}

function dotElements(source, tokens, at, push, reduced) {
  for (const match of source.matchAll(/<([A-Za-z][\w.]*)(?=[\s/>])/g)) {
    const name = match[1];
    const start = match.index;
    const probe = source.slice(start, start + 600);
    if (!/rounded|borderRadius|border-radius|animate-|ping|pulse|dot|status|Dot/i.test(probe)) continue;
    const end = tagEnd(source, start);
    const text = source.slice(start, end);
    if (text.length > 3000) continue;
    const empty = isEmptyElement(source, end, name, text);
    const prop = /(?<![\w-])(pulseDot|pulse|ping|blink)(?:\s*=\s*\{?\s*(?:true|\w+)\}?|(?=[\s/>]))/.test(text) && /(?:Dot|Status|Badge|Indicator|Live|Presence|Beacon)/.test(name);
    const pulseProp = /\bpulseDot\s*(?:=|:\s*true)/.test(text);
    if ((prop || pulseProp) && !/aria-label|\btitle\s*=/.test(text)) {
      push("FC-CHROME-03", at(start));
      continue;
    }
    if (!empty || text.length > 700) continue;
    if (DOT_EXEMPT.test(text) || DOT_EXEMPT.test(name)) continue;
    const roundByClass = /(?<![\w-])(?:[\w:-]+:)?rounded-(?:full|pill|round|circle)(?![\w-])|rounded-\[(?:50%|9{3,}px)\]/.test(text);
    let roundByToken = false;
    for (const radius of text.matchAll(/(?:borderRadius|border-radius)["']?\s*:\s*["']?([^,}"';]+)/g)) {
      if (isPillValue(radius[1].trim(), tokens) || isFiftyPercent(radius[1].trim(), tokens)) roundByToken = true;
    }
    const roundByVar = [...text.matchAll(/rounded-\[(var\([^\]]+\))\]/g)].some((m) => isPillValue(m[1], tokens));
    const round = roundByClass || roundByToken || roundByVar;
    const size = classSizes(text);
    const small = size !== null && size >= 0 && size <= 12;
    const colored = /(?<![\w-])(?:[\w:-]+:)?bg-|background|\bfill-/.test(text);
    const named = ACCESSIBLE.test(text);
    const animated = ANIMATED_CLASS.test(text.replace(/\banimate-spin\b/g, "")) && !/skeleton|shimmer|spinner|loader|placeholder|animate-spin/i.test(text);
    const dotty = dotClass(text);
    const ring = /animate-ping/.test(text);
    if (named) continue;
    const siblingText = hasSiblingText(source, start, end, name);
    const helper = /(?<![\w-])(?:[\w:-]*:)?[\w]+(?:__|--|-|_)?(?:ping|pulse)(?![\w])/.test(text.replace(/animate-pulse/g, "")) && /(?:class|className)\s*=/.test(text);
    if (helper && !round && !small) {
      if (!(reduced && siblingText)) push("FC-CHROME-03", at(start));
      continue;
    }
    if (animated && ring && round) {
      if (!(reduced && siblingText)) push("FC-CHROME-03", at(start));
      continue;
    }
    if (animated && (round || dotty) && (small || dotty || ring)) {
      if (!(reduced && siblingText)) push("FC-CHROME-03", at(start));
      continue;
    }
    if (siblingText) continue;
    if (round && small && colored) push("FC-CHROME-03", at(start));
    else if (dotty && (colored || round || small || STATUS_WORD.test(text))) push("FC-CHROME-03", at(start));
  }
}

function dotBlocks(source, tokens, at, push) {
  if (!/border-radius|borderRadius|animation/.test(source)) return;
  for (const block of cssBlocks(source, true)) {
    const body = block.body;
    if (!/border-radius|animation/.test(body)) continue;
    const selector = block.selector.replace(/^[\s\S]*;/, "").trim();
    if (!selector || selector.startsWith("@") || /^(?::root|html)/.test(selector)) continue;
    if (DOT_EXEMPT.test(selector)) continue;
    const bodyStart = block.index + block.selector.length + 1;
    const size = equalSize(body);
    const small = size !== null && size >= 0 && size <= 12;
    let radiusAt = -1;
    for (const radius of body.matchAll(/(?<![\w-])border-radius\s*:\s*([^;}\n]+)/g)) {
      const value = radius[1].trim();
      if (isPillValue(value, tokens) || isFiftyPercent(value, tokens)) radiusAt = bodyStart + radius.index;
    }
    const filled = /background|fill\s*:/.test(body);
    const dotty = DOT_WORD.test(selector);
    let animatedAt = -1;
    for (const anim of body.matchAll(/(?<![\w-])animation(?:-name)?\s*:\s*([^;}\n]+)/g)) {
      if (/(?:ping|pulse|ripple|beacon|blink|breathe)/i.test(anim[1].replace(/var\([^)]*\)/g, "")) && (/infinite/.test(anim[1]) || /animation-name/.test(anim[0]) || /animation-iteration-count\s*:\s*infinite/.test(body))) animatedAt = bodyStart + anim.index;
    }
    if (animatedAt >= 0 && (small || dotty) && !/skeleton|shimmer|placeholder/i.test(selector)) {
      push("FC-CHROME-03", at(animatedAt));
      continue;
    }
    if (radiusAt >= 0 && small && filled && STATUS_WORD.test(selector)) push("FC-CHROME-03", at(radiusAt));
  }
}

function entranceClasses(lines, isTest, push, tokens) {
  if (isTest) return;
  const counts = new Map();
  const known = new Set([...tokens.keys()].filter((key) => key.startsWith(".") && tokens.get(key) === "entrance").map((key) => key.slice(1)));
  lines.forEach((line, i) => {
    const names = new Set();
    if (known.size && CLASS_LINE.test(line)) {
      for (const literal of line.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`\n]*)`/g)) {
        for (const word of (literal[1] ?? literal[2] ?? literal[3]).replace(/\$\{[^}]*\}/g, " ").split(/\s+/)) if (known.has(word)) names.add(word);
      }
    }
    if (!CLASS_LINE.test(line)) return;
    for (const match of line.matchAll(ENTRANCE_RE)) names.add(match[1]);
    for (const match of line.matchAll(MODULE_ENTRANCE_RE)) names.add(`styles.${match[1]}`);
    for (const name of names) {
      const entry = counts.get(name) ?? { n: 0, first: i + 1 };
      entry.n++;
      counts.set(name, entry);
    }
  });
  let first = null;
  for (const entry of counts.values()) {
    if (entry.n >= 3 && (first === null || entry.first < first)) first = entry.first;
  }
  if (first !== null) push("FC-MOTION-04", first);
}

function delays(lines, push) {
  const idx = new RegExp(String.raw`\b${INDEX_NAMES}\b`);
  lines.forEach((line, i) => {
    if (!/[Dd]elay/.test(line)) return;
    let hit = false;
    for (const match of line.matchAll(DELAY_DECL)) {
      const value = match[1];
      const computed = value.includes("${") || /calc\(|\*|var\(/.test(value) || /^[\s{(]*[A-Za-z_]/.test(value);
      if (!computed) continue;
      const inner = [...value.matchAll(/\$\{([^}]*)\}/g)].map((m) => m[1]).join(" ") || value;
      if (idx.test(inner.replace(/\b\d+(?:\.\d+)?(?:ms|s)\b/g, "")) || /var\(--(?:[\w-]*(?:index|idx|stagger)[\w-]*|i|n)\)/.test(value)) hit = true;
    }
    if (FRAMER_DELAY.test(line) || TW_DELAY.test(line)) hit = true;
    if (hit) push("FC-MOTION-04", i + 1);
  });
}

function sepContext(selector) {
  if (!/li|marker|bullet|list|ul|ol/i.test(selector)) return false;
  return !/\+|~|:not\(|:last-child|:first-child|:nth/.test(selector);
}

function middleDots(source, lines, markup, code, at, push) {
  const join = new RegExp(String.raw`\.join\(\s*(["'` + "`" + String.raw`])\s*${SEP_ANY}\s*\1\s*\)`, "i");
  const parseCall = new RegExp(String.raw`\.(?:split|indexOf|lastIndexOf|includes|replace|replaceAll|match)\(\s*(["'` + "`" + String.raw`])\s*${SEP_ANY}\s*\1`, "i");
  const literal = new RegExp(String.raw`(["'` + "`" + String.raw`])\s*${SEP_ANY}\s*\1`, "i");
  const element = new RegExp(String.raw`>\s*${SEP_ANY}\s*<`, "i");
  const bare = new RegExp(String.raw`^\s*${SEP_ANY}\s*$`, "i");
  const inline = new RegExp(String.raw`(?:\}|[A-Za-z0-9)])\s+${SEP_ANY}\s+(?:\$?\{|[A-Za-z0-9])|\}\s+${SEP_ANY}\s+[A-Za-z0-9]`, "i");
  if (code) lines.forEach((line, i) => {
    if (TITLE_LINE.test(line)) return;
    const n = i + 1;
    if (join.test(line)) push("FC-CHROME-02", n);
    else if (literal.test(line) && !parseCall.test(line)) push("FC-CHROME-02", n);
    else if (markup && element.test(line)) push("FC-CHROME-02", n);
    else if (markup && bare.test(line) && /[<>{}]/.test(`${lines[i - 1] ?? ""}${lines[i + 1] ?? ""}`)) push("FC-CHROME-02", n);
    else if (inline.test(line)) push("FC-CHROME-02", n);
  });
  const css = /content\s*:\s*["']\s*(?:[·•∙⋅]|\\0*(?:b7|2022|2219|22c5))\s*["']/gi;
  for (const match of source.matchAll(css)) {
    const block = enclosingBlock(source, match.index);
    if (block && sepContext(block.selector)) continue;
    push("FC-CHROME-02", at(match.index));
  }
}
