#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DIALS, RELIABILITY, SHOT, SRC, rubrics, rubricById, rubricIds, surfacesOf } from "../catalog/rubrics.mjs";

const CODE_EXT = new Set([".html", ".css", ".scss", ".jsx", ".tsx", ".vue", ".svelte", ".js", ".mjs", ".cjs", ".ts"]);
const SKIP_DIR = new Set(["node_modules", "dist", "build", ".git", "coverage", ".floorcraft", ".next", "out", ".svelte-kit", ".nuxt", ".output", ".turbo", ".vercel", "floorcraft-workspace"]);
const VERDICTS = ["pass", "fail", "unsure"];
const MAX_LINES_PER_FILE = 40;
const MAX_LINES_PER_RUBRIC = 120;
const MAX_HITS_PER_FILE = 8;
const MAX_UNION_LINES = 110;
const MAX_LINE_CHARS = 240;
const WHOLE_FILE_LINES = 200;
const WHOLE_FILE_BYTES = 8000;
const DEFAULT_RENDER = ".floorcraft/render";
const DEFAULT_PACKET = ".floorcraft/judge/packet.json";

const STOP = new Set(["your", "this", "that", "with", "from", "the", "and", "for", "all", "list", "page"]);

function words(text) {
  return new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((word) => !STOP.has(word)));
}

function copy07(lines) {
  const hits = new Set();
  const stock = /(?:>|["'`])\s*(?:manage|view|see|track|monitor|browse)\b[^<"'`]*\byour\b|in one place|at a glance/i;
  lines.forEach((line, i) => {
    if (stock.test(line)) hits.add(i);
    const heading = line.match(/<h[1-3]\b[^>]*>([^<{]+)</);
    if (!heading) return;
    const known = words(heading[1]);
    for (let j = i + 1; j <= Math.min(lines.length - 1, i + 3); j += 1) {
      const sub = lines[j].match(/<p\b[^>]*>([^<{]+)<|subtitle=["']([^"']+)["']|description=["']([^"']+)["']/);
      const text = sub ? (sub[1] ?? sub[2] ?? sub[3]) : null;
      if (!text || /\d/.test(text)) continue;
      if ([...words(text)].some((word) => known.has(word))) {
        hits.add(i);
        hits.add(j);
      }
    }
  });
  return hits;
}

function sparklines(lines) {
  const at = lines.map((line, i) => (/<Sparkline\b/.test(line) ? i : -1)).filter((i) => i >= 0);
  return at.length >= 2 ? new Set(at) : new Set();
}

function matching(test) {
  return (lines) => new Set(lines.map((line, i) => (test(line) ? i : -1)).filter((i) => i >= 0));
}

const STATE07 = /(?:something went wrong|an (?:unexpected )?error (?:has )?occurred)[.!]?\s*(?:["'`]|<\/)/i;
const STATE07_FALLBACK = /(?:\?\?|\|\|)\s*["'`][^"'`]*(?:went wrong|occurred)|error\.message\s*\?[^:]*:\s*["'`]/i;
const STATE01_LITERAL = /\b(?:match(?:ing|es)?|found)\b/i;
const DELTA = /(?:delta|change|trend|diff)\w*\s*[=:]\s*\{?\s*["'`][+\-\u2212\u25b2\u25bc\u2191\u2193]?\s*\d+(?:\.\d+)?%["'`]/i;

const HINTS = {
  "FC-COPY-04": [/\.\.\.|>[^<]*"[^<]*<|&quot;|[\u201c\u201d\u2026]/],
  "FC-COPY-05": [/<button|<Button|toast|Success|Submit|aria-busy|sent|saved/i],
  "FC-A11Y-03": [/<h[1-6]\b|<Heading|role=["']heading/i],
  "FC-CHROME-04": [/<button|<Button|bg-accent|bg-primary|bg-\[var\(--accent|btn-primary/i],
  "FC-ICON-03": [/from\s+["'](?:lucide-react|@tabler\/icons-react|react-icons|@heroicons|@phosphor-icons|@radix-ui\/react-icons|@mui\/icons-material)/],
  "FC-DATA-01": [/<Chart|<svg|recharts|chart\.js|d3|<canvas|Sparkline|<LineChart|<BarChart/i],
  "FC-STATE-01": [/no results|no data|empty|nothing|no \w+ (?:found|yet)/i, matching((line) => STATE01_LITERAL.test(line) && /search|filter/i.test(line) && !/\$\{|\{\s*\w/.test(line))],
  "FC-STATE-02": [/onSubmit|fetch\(|mutate|await |aria-busy|pending|isLoading|disabled=/],
  "FC-TYPE-06": [/tabular-nums|<td|\$\s?[\d,]+|toFixed|Intl\.NumberFormat/],
  "FC-LAYOUT-01": [/truncate|line-clamp|text-ellipsis|min-w-0|\bflex\b/],
  "FC-STATE-03": [/\.map\(|<tbody|<table|<Table|rows\.length/],
  "FC-NAV-02": [/useState|useSearchParams|searchParams|URLSearchParams|router\.(?:push|replace)/],
  "FC-STATE-04": [/<form|onSubmit|disabled=|\.focus\(|isValid|aria-invalid/],
  "FC-STATE-05": [/aria-invalid|aria-describedby|errors?\.|toast|role=["']alert/i],
  "FC-ACT-03": [/isDirty|dirty|beforeunload|onClose|onOpenChange|Escape|discard/i],
  "FC-ACT-04": [/delete|remove|destructive|danger|AlertDialog|autoFocus|confirm/i],
  "FC-ACT-05": [/disabled|aria-disabled|aria-describedby/],
  "FC-ACT-06": [/group-hover|hover:|focus-within|opacity-0|invisible/],
  "FC-A11Y-07": [/onPaste|["']paste["']|preventDefault/],
  "FC-A11Y-09": [/aria-sort|onSort|sortable|<th\b|sort/i],
  "FC-COLOR-10": [/color-scheme|theme-color|data-theme|prefers-color-scheme|\.dark\b/],
  "FC-COPY-07": [copy07],
  "FC-DATA-04": [DELTA, sparklines],
  "FC-STATE-06": [/optimistic|set\w+\(next\)|previous|rollback|catch\b/i],
  "FC-STATE-07": [matching((line) => STATE07.test(line) && !STATE07_FALLBACK.test(line)), /catch\b|onError|error\.message|setError/],
  "FC-A11Y-10": [/aria-label|sr-only|<button|<Button/],
  "FC-DATA-02": [/toLocaleString|Intl\.|format\(|toISOString|status|\.amount|\.date/i],
  "FC-TYPE-07": [/text-right|text-align|<th\b|<td\b|tabular-nums/],
  "FC-CHROME-05": [/<Badge|badge|status|sr-only|title=/i],
  "FC-JUDGE-01": [/<button|<Button|bg-accent|bg-primary|<h1/i],
  "FC-JUDGE-02": [/\bp[xy]?-\d+|\bgap-\d+|animate-|transition|motion|padding:/],
  "FC-JUDGE-03": [/rounded|border-radius|\bgap-\d+|\bp[xy]?-\d+|text-(?:xs|sm|base|lg|xl|\dxl)|font-size/],
  "FC-JUDGE-04": [/<h1|<h2|--accent|font-family|font-display|bg-gradient/i],
  "FC-JUDGE-05": [/--accent|font-family|font-display|grid|flex|bg-gradient/i],
};

function hintLines(rubricId, lines) {
  const hits = new Set();
  for (const hint of HINTS[rubricId] ?? []) {
    if (typeof hint === "function") hint(lines).forEach((i) => hits.add(i));
    else lines.forEach((line, i) => hint.test(line) && hits.add(i));
  }
  return hits;
}

function walk(target, out) {
  let stat;
  try {
    stat = fs.statSync(target);
  } catch {
    return false;
  }
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(target).sort()) {
      if (SKIP_DIR.has(name)) continue;
      walk(path.join(target, name), out);
    }
    return true;
  }
  if (CODE_EXT.has(path.extname(target))) out.push(target);
  return true;
}

function excerptFor(rubricId, files, cwd) {
  const out = [];
  let budget = MAX_LINES_PER_RUBRIC;
  for (const file of files) {
    if (budget <= 0) break;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    const hits = hintLines(rubricId, lines);
    const keep = new Set();
    hits.forEach((i) => {
      for (let j = Math.max(0, i - 1); j <= Math.min(lines.length - 1, i + 1); j += 1) keep.add(j);
    });
    if (keep.size === 0) for (let j = 0; j < Math.min(lines.length, 20); j += 1) keep.add(j);
    const picked = [...keep].sort((a, b) => a - b).slice(0, Math.min(MAX_LINES_PER_FILE, budget));
    budget -= picked.length;
    const rel = path.relative(cwd, file) || file;
    const text = picked.map((i) => `${i + 1}: ${lines[i]}`).join("\n");
    out.push({ file: rel, startLine: picked[0] + 1, endLine: picked[picked.length - 1] + 1, matched: picked.some((i) => hits.has(i)), excerpt: text });
  }
  return out;
}

function countsFor(files, shots, renderDir) {
  const padding = new Set();
  const animations = [];
  for (const file of files) {
    fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
      for (const match of line.match(/\bp[xy]?-\[?[\w.]+\]?|padding:\s*[^;"'}]+/g) ?? []) padding.add(match.trim());
      if (/animate-|@keyframes|animation:|motion\.|<motion/.test(line)) animations.push(`${path.basename(file)}:${i + 1}`);
    });
  }
  let rowsVisible = null;
  const desktop = shots.find((shot) => shot.viewport?.name === "desktop") ?? shots[0];
  if (desktop?.elements) {
    try {
      const elements = JSON.parse(fs.readFileSync(path.join(renderDir, desktop.elements), "utf8"));
      rowsVisible = elements.filter((el) => (el.tag === "tr" || el.role === "row") && el.rect && el.rect.y + el.rect.h <= desktop.viewport.height).length;
    } catch {
      rowsVisible = null;
    }
  }
  return { rowsVisibleDesktop: rowsVisible, sectionPaddingValues: [...padding].sort(), loadAnimations: animations };
}

function loadReport(renderDir) {
  const file = path.join(renderDir, "report.json");
  if (!fs.existsSync(file)) return { error: `no report.json in ${renderDir}` };
  let report;
  try {
    report = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    return { error: `report.json is not valid JSON: ${error.message}` };
  }
  if (report?.version !== 1 || !Array.isArray(report.targets)) return { error: "report.json must be version 1 with a targets array" };
  return { report };
}

function schemaFor(rubric) {
  const properties = {
    ruleId: { const: rubric.id },
    verdict: rubric.countsOnly || rubric.rankOnly ? { const: "unsure" } : { enum: VERDICTS },
    evidence: { type: "string", minLength: 12, description: rubric.evidence },
    screenshot: { type: ["string", "null"], description: rubric.look.includes("screenshot") ? "File name from this rubric's screenshots list. Without one the verdict must be unsure." : "null when the rubric is source only." },
    fix: { type: "string", description: "Required on fail: one sentence naming the element and the change." },
  };
  if (rubric.atoms) {
    properties.atoms = {
      type: "array",
      description: "One entry per atom: yes, no, or unsure, with evidence. Any no fails the rubric, any unsure makes it unsure, all yes passes it.",
      items: { type: "object", required: ["index", "answer"], properties: { index: { type: "integer", minimum: 1, maximum: rubric.atoms.length }, answer: { enum: ["yes", "no", "unsure"] }, evidence: { type: "string" } } },
    };
  }
  if (rubric.anchors) properties.score = { enum: rubric.anchors.map((anchor) => anchor.score), description: "Anchor score. 2 is pass; 0 and 1 are fail. Never a gate." };
  return { type: "object", required: ["ruleId", "verdict", "evidence", "screenshot"], properties };
}

function promptFor(rubric) {
  const lines = [`${rubric.id} ${rubric.title}`, `Reliability ${rubric.reliability}: ${RELIABILITY[rubric.reliability]}`];
  if (rubric.atoms) {
    lines.push("Answer each question yes, no or unsure. Any no fails the rubric. All yes passes it. Any unsure makes it unsure.");
    rubric.atoms.forEach((item, i) => lines.push(`${i + 1}. ${item.ask}`, `   yes: ${item.yes}`, `   no: ${item.no}`));
  } else {
    lines.push(rubric.question);
    if (rubric.anchors) {
      lines.push("Score against these anchors:");
      for (const anchor of rubric.anchors) lines.push(`- ${anchor.score}: ${anchor.text}`);
    } else {
      lines.push("Pass when:", ...rubric.pass.map((item) => `- ${item}`), "Fail when:", ...rubric.fail.map((item) => `- ${item}`));
    }
  }
  if (rubric.counts) lines.push(`Report these counts and no verdict: ${rubric.counts.join("; ")}. The verdict is unsure.`);
  if (rubric.rankOnly) lines.push("The verdict is unsure. This question is used to rank candidates in evals only.");
  lines.push(`Evidence: ${rubric.evidence}`);
  lines.push("A fail cites a CSS selector, a file:line, or an element number such as #12, and carries a fix of one sentence naming the element and the change. List at most three failing instances and write and N more like it in the third.");
  if (rubric.look.includes("screenshot")) lines.push("This rubric needs a screenshot. Answer unsure when the packet has none.");
  lines.push("Answer unsure, with the missing input named in evidence, when the packet cannot show the answer.");
  if (rubric.note) lines.push(`Caution: ${rubric.note}`);
  return lines.join("\n");
}

function gather({ renderDir, renderExplicit = false, src = [], cwd = process.cwd() }) {
  const warnings = [];
  let report = null;
  const resolvedRender = renderDir ? path.resolve(cwd, renderDir) : path.resolve(cwd, DEFAULT_RENDER);
  const loaded = loadReport(resolvedRender);
  if (loaded.error) {
    if (renderExplicit) throw new Error(loaded.error);
    warnings.push(`${loaded.error}; packet has source only`);
  } else report = loaded.report;

  const files = [];
  for (const target of src) {
    if (!walk(path.resolve(cwd, target), files)) warnings.push(`source path not found: ${target}`);
  }
  if (src.length > 0 && files.length === 0) warnings.push("no source files found under --src");

  const shots = (report?.targets ?? []).map((target) => {
    const file = path.join(resolvedRender, target.screenshot);
    const elementsName = target.elementsFile || `elements-${target.viewport?.name}.json`;
    const hasElements = fs.existsSync(path.join(resolvedRender, elementsName));
    const shot = { file: target.screenshot, path: file, exists: fs.existsSync(file), url: target.url, viewport: target.viewport, elements: hasElements ? elementsName : null };
    if (target.metrics) shot.metrics = target.metrics;
    return shot;
  });
  const renderFindings = (report?.targets ?? []).flatMap((target) =>
    (target.findings ?? []).map((finding) => ({ ...finding, url: target.url, viewport: target.viewport?.name, screenshot: target.screenshot })),
  );
  return { warnings, report, resolvedRender, files, shots, renderFindings };
}

const FORM = /<form\b|<Form\b|onSubmit|type=["']submit["']|<input\b|<Input\b|<textarea\b|<Textarea\b|<select\b|<Select\b/;
const BUTTON = /<button\b|<Button\b|role=["']button["']|type=["'](?:submit|button)["']/;
const TABLE = /<table\b|<Table\b|<tbody\b|<th\b|<td\b|<Th\b|<Td\b|role=["'](?:grid|table)["']|DataGrid|useReactTable|useTable/;
const HEADING = /<h[1-6]\b|<Heading\b|<PageHeader\b|role=["']heading["']/;
const ASYNC = /onSubmit|fetch\(|await\s|\.then\(|mutate|axios|useMutation|XMLHttpRequest/;

const TRIGGERS = {
  "FC-NAV-02": [/<table\b|<Table\b|<select\b|<Select\b|role=["']tab|<Tabs?\b|filter|sort|paginat|search|\.map\(/i, "no list, table, filter, sort or tab"],
  "FC-STATE-04": [FORM, "no form or input"],
  "FC-STATE-05": [FORM, "no form or input"],
  "FC-ACT-03": [new RegExp(`${FORM.source}|<dialog\\b|role=["']dialog["']|Drawer|Modal|Dialog|Sheet|contenteditable`), "no form, dialog or drawer"],
  "FC-ACT-04": [/delet|remov|\bvoid|destruct|danger|trash|cancel|discard/i, "no delete, remove or void control"],
  "FC-ACT-05": [/disabled/i, "no disabled control"],
  "FC-ACT-06": [/group-hover|:hover|hover:|opacity-0|opacity:\s*0\b|visibility:\s*hidden|focus-within/, "no hover-revealed control"],
  "FC-A11Y-07": [new RegExp(`${FORM.source}|onPaste|paste|contenteditable`), "no text field"],
  "FC-A11Y-09": [new RegExp(`${TABLE.source}|sort`, "i"), "no table header or sort control"],
  "FC-COLOR-10": [/dark|color-scheme|data-theme|theme-color/i, "no dark theme"],
  "FC-COPY-07": [HEADING, "no heading"],
  "FC-DATA-04": [/[+\-−]\s?\d+(?:\.\d+)?%|delta|trend|sparkline|kpi|stat\b|metric|[▲▼↑↓]|arrow/i, "no figure with a delta, arrow or sparkline"],
  "FC-COPY-05": [BUTTON, "no button"],
  "FC-A11Y-03": [HEADING, "no heading"],
  "FC-CHROME-04": [BUTTON, "no button"],
  "FC-ICON-03": [/icon|lucide|<svg\b|heroicons|tabler|phosphor|fontawesome|fa-|material-symbols|<i\s/i, "no icon"],
  "FC-DATA-01": [/<canvas\b|<svg\b|chart|recharts|\bd3\b|plot|sparkline|graph/i, "no chart or graphic"],
  "FC-STATE-01": [/<table\b|<Table\b|<ul\b|<ol\b|\.map\(|filter|search|empty|no results|<select\b/i, "no list, table, search or filter"],
  "FC-STATE-02": [new RegExp(`${ASYNC.source}|${BUTTON.source}`), "no button or async action"],
  "FC-TYPE-06": [new RegExp(`${TABLE.source}|tabular|\\$\\s?\\d|\\d[\\d,]*\\.\\d|\\d%|toFixed|NumberFormat|toLocale|<Stat\\b|<dl\\b`), "no column or figure of numbers"],
  "FC-LAYOUT-01": [/text-overflow|ellipsis|truncate|line-clamp|white-space:\s*nowrap|whitespace-nowrap|overflow/, "no truncated text"],
  "FC-STATE-03": [new RegExp(`${TABLE.source}|\\.map\\(|<ul\\b|<ol\\b|<li\\b|v-for|\\{#each|\\*ngFor`), "no table or list of records"],
  "FC-STATE-06": [ASYNC, "no await, fetch or mutation"],
  "FC-STATE-07": [/error|went wrong|fail|catch|alert|retry|problem/i, "no error state"],
  "FC-A11Y-10": [TABLE, "no table"],
  "FC-DATA-02": [new RegExp(`${TABLE.source}|<dl\\b|<dd\\b|toISOString|status|amount|\\d{4}-\\d{2}-\\d{2}T`, "i"), "no table or detail row"],
  "FC-TYPE-07": [TABLE, "no table"],
  "FC-CHROME-05": [/badge|status|chip|pill/i, "no status badge"],
};

const ORDER = [
  "FC-STATE-04", "FC-STATE-05", "FC-STATE-02", "FC-STATE-03", "FC-STATE-01", "FC-STATE-06", "FC-STATE-07",
  "FC-ACT-04", "FC-ACT-03", "FC-ACT-05", "FC-ACT-06", "FC-NAV-02",
  "FC-A11Y-09", "FC-A11Y-10", "FC-A11Y-07", "FC-A11Y-03",
  "FC-CHROME-04", "FC-CHROME-05", "FC-DATA-01", "FC-DATA-04", "FC-DATA-02", "FC-TYPE-06", "FC-TYPE-07", "FC-LAYOUT-01",
  "FC-COPY-05", "FC-COPY-07", "FC-COPY-04", "FC-ICON-03", "FC-COLOR-10",
  "FC-JUDGE-05", "FC-JUDGE-01", "FC-JUDGE-03", "FC-JUDGE-02", "FC-JUDGE-04",
];

function rank(id) {
  const at = ORDER.indexOf(id);
  return at < 0 ? ORDER.length : at;
}

export function selectRubrics({ files = [], surface = null } = {}) {
  const onSurface = rubrics.filter((rubric) => !surface || surfacesOf(rubric).includes(surface));
  const offSurface = rubrics.filter((rubric) => !onSurface.includes(rubric)).map((rubric) => rubric.id);
  const text = files.map((file) => fs.readFileSync(file, "utf8")).join("\n");
  const applicable = [];
  const notApplicable = [];
  for (const rubric of onSurface) {
    const trigger = files.length > 0 ? TRIGGERS[rubric.id] : null;
    if (trigger && !trigger[0].test(text)) notApplicable.push({ id: rubric.id, reason: trigger[1] });
    else applicable.push(rubric);
  }
  applicable.sort((a, b) => rank(a.id) - rank(b.id));
  return { applicable, notApplicable, offSurface };
}

export function buildPacket({ renderDir, renderExplicit = false, src = [], surface = null, cwd = process.cwd() }) {
  const { warnings, report, resolvedRender, files, shots, renderFindings } = gather({ renderDir, renderExplicit, src, cwd });

  const chosen = rubrics.filter((rubric) => !surface || surfacesOf(rubric).includes(surface));
  const items = chosen.map((rubric) => {
    const wantsShots = rubric.look.includes("screenshot");
    const wantsSource = rubric.look.includes("source");
    const item = {
      id: rubric.id,
      title: rubric.title,
      look: rubric.look,
      reliability: rubric.reliability,
      holistic: Boolean(rubric.holistic),
      gate: rubric.gate !== false && rubric.reliability !== "unreliable",
      atoms: rubric.atoms ?? null,
      anchors: rubric.anchors ?? null,
      prompt: promptFor(rubric),
      screenshots: wantsShots ? shots.filter((shot) => shot.exists) : [],
      sources: wantsSource ? excerptFor(rubric.id, files, cwd) : [],
      answerSchema: schemaFor(rubric),
    };
    const gaps = [];
    if (wantsShots && item.screenshots.length === 0) gaps.push("no screenshots in this packet");
    if (wantsShots && item.screenshots.length === 0) item.visualVerdict = "unsure";
    if (rubric.countsOnly) item.counts = countsFor(files, shots, resolvedRender);
    if (wantsSource && item.sources.length === 0) gaps.push("no source excerpts in this packet");
    if (gaps.length) item.gaps = gaps;
    return item;
  });

  return {
    version: 1,
    format: "full",
    generatedAt: new Date().toISOString(),
    surface: surface ?? null,
    inputs: { surface: surface ?? null, src },
    dials: DIALS,
    render: report ? { dir: resolvedRender, generatedAt: report.generatedAt, targets: report.targets.length } : null,
    renderFindings,
    reliability: RELIABILITY,
    warnings,
    answerFile: { version: 1, verdicts: "array of the answerSchema objects, one per rubric" },
    rubrics: items,
  };
}

function ranges(indexes) {
  const out = [];
  let start = null;
  let prev = null;
  for (const i of indexes) {
    if (start !== null && i === prev + 1) {
      prev = i;
      continue;
    }
    if (start !== null) out.push(start === prev ? `${start + 1}` : `${start + 1}-${prev + 1}`);
    start = i;
    prev = i;
  }
  if (start !== null) out.push(start === prev ? `${start + 1}` : `${start + 1}-${prev + 1}`);
  return out.join(",");
}

function sourceBlock(lines, wanted) {
  const out = [];
  let last = -2;
  for (const i of wanted) {
    if (last >= 0 && i > last + 1) out.push("...");
    const text = lines[i].length > MAX_LINE_CHARS ? `${lines[i].slice(0, MAX_LINE_CHARS)}[cut]` : lines[i];
    out.push(`${i + 1}: ${text}`);
    last = i;
  }
  return out;
}

const COMPACT_HOW = `One verdict per rubric listed, none skipped: verify rejects a file that omits a listed rubric. Atoms are numbered from 1 in order, each a question and what counts as a no. Answer each yes, no or unsure. Any no fails the rubric, any unsure makes it unsure, all yes passes it. A fail cites a CSS selector, a file:line or an element number such as #12 in evidence, carries a fix of one sentence naming the element and the change, and lists at most three instances with and N more like it in the third. A rubric marked shot needs one of the screenshots for a pass or fail; with none the verdict is unsure. Answer unsure, naming the missing input in evidence, when the packet cannot show the answer. <src> means ${SRC}; <shot> means ${SHOT}. flagged names source lines a pre-filter matched; they are hints, never findings. Open the full file when sources cut off the element you need.`;
const COMPACT_ANSWER = { version: 1, verdicts: [{ ruleId: "FC-ID", verdict: "pass | fail | unsure", evidence: "string, at least 12 characters", fix: "fail only", atoms: [{ index: 1, answer: "yes | no | unsure", evidence: "string" }], score: "anchored rubrics only: 0, 1 or 2 (2 passes)", screenshot: "a listed file name, or null" }] };

export function emitCompact(packet) {
  const rows = Object.entries(packet).map(([key, value]) => {
    const head = JSON.stringify(key);
    if (key === "rubrics" || key === "renderFindings" || key === "screenshots") return `${head}: [\n${value.map((entry) => JSON.stringify(entry)).join(",\n")}\n]`;
    if (key === "sources") return `${head}: {\n${Object.entries(value).map(([file, lines]) => `${JSON.stringify(file)}: [\n${lines.map((line) => JSON.stringify(line)).join(",\n")}\n]`).join(",\n")}\n}`;
    return `${head}: ${JSON.stringify(value)}`;
  });
  return `{\n${rows.join(",\n")}\n}`;
}

function compactItem(rubric, flagged, counts) {
  const item = { id: rubric.id, tag: rubric.reliability, title: rubric.title };
  if (rubric.look.includes("screenshot")) item.shot = true;
  if (rubric.gate === false || rubric.reliability === "unreliable") item.gate = false;
  if (rubric.atoms) item.atoms = rubric.atoms.map((entry) => [entry.ask, entry.no]);
  else {
    item.question = rubric.question;
    if (rubric.anchors) item.anchors = rubric.anchors.map((anchor) => `${anchor.score}: ${anchor.text}`);
    if (rubric.countsOnly) item.rule = `Verdict is unsure. Evidence starts with no model verdict and gives these counts: ${rubric.counts.join("; ")}.`;
    else if (rubric.rankOnly) item.rule = "Verdict is unsure. Used to rank candidates in evals only.";
  }
  item.evidence = rubric.evidence.split(SHOT).join("<shot>").split(SRC).join("<src>");
  if (rubric.note) item.note = rubric.note;
  if (flagged.length) item.flagged = flagged;
  if (counts) item.counts = counts;
  return item;
}

export function buildCompactPacket({ renderDir, renderExplicit = false, src = [], surface = null, cwd = process.cwd() }) {
  const { warnings, resolvedRender, files, shots, renderFindings } = gather({ renderDir, renderExplicit, src, cwd });
  const { applicable, notApplicable, offSurface } = selectRubrics({ files, surface });
  const fileLines = new Map(files.map((file) => [file, fs.readFileSync(file, "utf8").split(/\r?\n/)]));
  const rel = (file) => path.relative(cwd, file) || file;
  const wanted = new Map(files.map((file) => [file, new Set()]));

  const items = applicable.map((rubric) => {
    const flagged = [];
    if (rubric.look.includes("source")) {
      for (const file of files) {
        const lines = fileLines.get(file);
        const hits = [...hintLines(rubric.id, lines)].sort((a, b) => a - b).slice(0, MAX_HITS_PER_FILE);
        if (hits.length === 0) continue;
        flagged.push(`${rel(file)}:${ranges(hits)}`);
        for (const i of hits) for (let j = Math.max(0, i - 1); j <= Math.min(lines.length - 1, i + 1); j += 1) wanted.get(file).add(j);
      }
    }
    return compactItem(rubric, flagged, rubric.countsOnly ? countsFor(files, shots, resolvedRender) : null);
  });

  const sources = {};
  for (const file of files) {
    const lines = fileLines.get(file);
    const whole = lines.length <= WHOLE_FILE_LINES && fs.statSync(file).size <= WHOLE_FILE_BYTES;
    let picked;
    if (whole) picked = lines.map((_, i) => i);
    else {
      picked = [...wanted.get(file)].sort((a, b) => a - b);
      if (picked.length === 0) picked = lines.slice(0, 20).map((_, i) => i);
      picked = picked.slice(0, MAX_UNION_LINES);
    }
    sources[rel(file)] = sourceBlock(lines, picked);
  }

  const existing = shots.filter((shot) => shot.exists);
  const tags = new Set(items.map((item) => item.tag));
  const grouped = new Map();
  for (const entry of notApplicable) grouped.set(entry.reason, [...(grouped.get(entry.reason) ?? []), entry.id]);
  const notLine = [...grouped].map(([reason, ids]) => `${reason}: ${ids.join(", ")}`).join("; ");
  const total = rubrics.length;
  const parts = [`${items.length} rubrics to answer, most impactful first (of ${total} in the catalog`];
  if (surface) parts[0] += `; surface ${surface}`;
  parts[0] += ")";
  if (notApplicable.length) parts.push(`${notApplicable.length} left out as not applicable`);
  if (offSurface.length) parts.push(`${offSurface.length} left out for surface`);
  if (existing.length === 0) parts.push("no screenshots, so every shot rubric is unsure");

  const packet = {
    summary: `${parts.join("; ")}.`,
    version: 2,
    format: "compact",
    surface: surface ?? null,
    inputs: { src },
    how: COMPACT_HOW,
    answerFile: COMPACT_ANSWER,
    reliability: Object.fromEntries([...tags].map((tag) => [tag, RELIABILITY[tag]])),
    rubrics: items,
    notApplicable: notLine || null,
    sources,
    screenshots: existing.map((shot) => ({ file: shot.file, viewport: shot.viewport ? `${shot.viewport.name} ${shot.viewport.width}x${shot.viewport.height}` : null, elements: shot.elements })),
    renderDir: existing.length ? resolvedRender : null,
    renderFindings,
    warnings,
  };
  if (surface) packet.dials = DIALS[surface];
  if (!notLine) delete packet.notApplicable;
  if (!existing.length) delete packet.screenshots;
  if (!existing.length) delete packet.renderDir;
  if (!renderFindings.length) delete packet.renderFindings;
  packet.warnings = warnings.filter((warning) => !warning.startsWith("no report.json"));
  if (!packet.warnings.length) delete packet.warnings;
  return packet;
}

const TAGS = "a|button|div|span|table|thead|tbody|th|td|tr|input|form|svg|img|nav|main|h[1-6]|p|ul|ol|li|section|header|footer|label|select|textarea|dialog";
const SELECTOR = new RegExp(`(?:^|[\\s\`'"(,])(?:${TAGS})?[.#][A-Za-z_][\\w-]*|\\w*\\[[a-z-]+(?:[~|^$*]?=[^\\]]+)?\\]`, "i");
const FILE_LINE = /\S+\.\w+:\d+/;
const ELEMENT_NUMBER = /#\d+/;
const MAX_INSTANCES = 3;

export function hasLocator(evidence) {
  return typeof evidence === "string" && (FILE_LINE.test(evidence) || ELEMENT_NUMBER.test(evidence) || SELECTOR.test(evidence));
}

function checkAtoms(at, ruleId, rubric, atoms, verdict, errors) {
  if (!Array.isArray(atoms)) {
    errors.push(`${at} ${ruleId}: atoms must be an array`);
    return;
  }
  const total = rubric.atoms?.length ?? 0;
  const answers = [];
  for (const entry of atoms) {
    if (!entry || !Number.isInteger(entry.index) || entry.index < 1 || entry.index > total) {
      errors.push(`${at} ${ruleId}: atom index must be an integer from 1 to ${total}`);
      continue;
    }
    if (!["yes", "no", "unsure"].includes(entry.answer)) {
      errors.push(`${at} ${ruleId}: atom ${entry.index} answer must be yes, no, or unsure`);
      continue;
    }
    answers.push(entry.answer);
  }
  if (answers.length !== atoms.length) return;
  if (verdict === "pass" && answers.some((answer) => answer !== "yes")) errors.push(`${at} ${ruleId}: pass needs every atom answered yes`);
  if (verdict === "fail" && !answers.includes("no")) errors.push(`${at} ${ruleId}: fail needs at least one atom answered no`);
}

export function verifyVerdicts(data, options = {}) {
  const errors = [];
  const results = [];
  const known = new Set(rubricIds());
  if (!data || typeof data !== "object" || data.version !== 1) errors.push("version must be 1");
  const list = data?.verdicts;
  if (!Array.isArray(list)) {
    errors.push("verdicts must be an array");
    return { errors, results, unanswered: [...known], missing: [], counts: { pass: 0, fail: 0, unsure: 0 } };
  }
  const packetTotal = options.packet?.screenshots?.length ?? 0;
  const packetShots = new Map((options.packet?.rubrics ?? []).map((item) => [item.id, item.screenshots ? item.screenshots.length : item.shot ? packetTotal : null]));
  const seen = new Set();
  list.forEach((entry, index) => {
    const at = `verdicts[${index}]`;
    if (!entry || typeof entry !== "object") {
      errors.push(`${at}: not an object`);
      return;
    }
    const { ruleId, verdict, evidence, screenshot, fix, atoms, score, instances } = entry;
    if (typeof ruleId !== "string" || !known.has(ruleId)) {
      errors.push(`${at}: unknown rule id ${JSON.stringify(ruleId)}`);
      return;
    }
    if (seen.has(ruleId)) errors.push(`${at}: duplicate verdict for ${ruleId}`);
    seen.add(ruleId);
    if (!VERDICTS.includes(verdict)) errors.push(`${at} ${ruleId}: verdict must be pass, fail, or unsure`);
    if (typeof evidence !== "string" || evidence.replace(/\s+/g, "").length < 12) errors.push(`${at} ${ruleId}: evidence is missing or too short to check`);
    if (screenshot !== undefined && screenshot !== null && typeof screenshot !== "string") errors.push(`${at} ${ruleId}: screenshot must be a string or null`);
    const rubric = rubricById(ruleId);
    const shot = typeof screenshot === "string" ? screenshot.trim() : "";
    if (shot && !/\.(png|jpe?g|webp)$/i.test(shot)) errors.push(`${at} ${ruleId}: screenshot must name an image file`);
    const decided = verdict === "pass" || verdict === "fail";
    const wantsShot = rubric.look.includes("screenshot");
    if (wantsShot && decided && !shot) errors.push(`${at} ${ruleId}: no screenshot, so the verdict must be unsure`);
    if (wantsShot && decided && packetShots.get(ruleId) === 0) errors.push(`${at} ${ruleId}: the packet has no screenshot for this rubric, so the verdict must be unsure`);
    if ((rubric.countsOnly || rubric.rankOnly) && verdict !== "unsure") errors.push(`${at} ${ruleId}: this rubric reports counts or ranks only, so the verdict must be unsure`);
    if (rubric.countsOnly && typeof evidence === "string" && !(/no model verdict/i.test(evidence) && /\d/.test(evidence))) errors.push(`${at} ${ruleId}: evidence must say no model verdict and give the counts`);
    if (verdict === "fail") {
      if (!hasLocator(evidence)) errors.push(`${at} ${ruleId}: a fail must cite a CSS selector, a file:line, or an element number such as #12`);
      if (typeof fix !== "string" || fix.trim().length < 8) errors.push(`${at} ${ruleId}: a fail needs a fix naming the element and the change`);
      const refs = new Set((typeof evidence === "string" ? evidence.match(/\S+\.\w+:\d+(?:-\d+)?|#\d+/g) : null) ?? []);
      if (refs.size > MAX_INSTANCES) errors.push(`${at} ${ruleId}: list at most ${MAX_INSTANCES} failing instances and write and N more like it`);
    }
    if (instances !== undefined && (!Array.isArray(instances) || instances.length > MAX_INSTANCES)) errors.push(`${at} ${ruleId}: instances must be an array of at most ${MAX_INSTANCES}`);
    if (atoms !== undefined) checkAtoms(at, ruleId, rubric, atoms, verdict, errors);
    if (rubric.anchors) {
      if (score !== undefined && ![0, 1, 2].includes(score)) errors.push(`${at} ${ruleId}: score must be 0, 1, or 2`);
      if (decided && score === undefined) errors.push(`${at} ${ruleId}: an anchored rubric needs a score of 0, 1, or 2`);
      if (verdict === "pass" && score !== undefined && score !== 2) errors.push(`${at} ${ruleId}: pass needs score 2`);
      if (verdict === "fail" && score === 2) errors.push(`${at} ${ruleId}: fail needs score 0 or 1`);
    }
    const gates = rubric.gate !== false && rubric.reliability !== "unreliable";
    results.push({ ruleId, verdict, reliability: rubric.reliability, gates, evidence: typeof evidence === "string" ? evidence : "", fix: typeof fix === "string" ? fix : null, screenshot: shot || null });
  });
  const counts = { pass: 0, fail: 0, unsure: 0 };
  for (const result of results) if (result.verdict in counts) counts[result.verdict] += 1;
  const unanswered = [...known].filter((id) => !seen.has(id));
  const missing = (options.required ?? []).filter((id) => !seen.has(id));
  for (const id of missing) errors.push(`missing verdict for ${id}: it applies to this source and was in the packet, so answer it or mark it unsure`);
  return { errors, results, unanswered, missing, counts, strict: Boolean(options.strict) };
}

export function requiredIds({ packet = null, src = null, surface = null, cwd = process.cwd() }) {
  const inputs = packet?.inputs ?? null;
  const sources = src ?? inputs?.src ?? null;
  const onSurface = surface ?? inputs?.surface ?? packet?.surface ?? null;
  if (!packet && !sources && !onSurface) return null;
  const files = [];
  for (const target of sources ?? []) walk(path.resolve(cwd, target), files);
  const compact = packet ? packet.format === "compact" : true;
  const derived = compact ? selectRubrics({ files, surface: onSurface }).applicable : rubrics.filter((rubric) => !onSurface || surfacesOf(rubric).includes(onSurface));
  const ids = new Set(derived.map((rubric) => rubric.id));
  const known = new Set(rubricIds());
  for (const item of packet?.rubrics ?? []) if (known.has(item.id)) ids.add(item.id);
  return [...ids];
}

function parseArgs(argv) {
  const flags = new Set();
  const values = {};
  const positional = [];
  const multi = new Set(["--src"]);
  const valued = new Set(["--render", "--out", "--surface", "--src", "--packet"]);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (valued.has(arg)) {
      const list = [];
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        list.push(argv[i + 1]);
        i += 1;
        if (!multi.has(arg)) break;
      }
      values[arg] = list;
    } else if (arg.startsWith("--")) flags.add(arg);
    else positional.push(arg);
  }
  return { flags, values, positional };
}

const HELP = "judge.mjs packet [--render dir] [--src paths...] [--surface admin|product|marketing] [--full] [--out file]\njudge.mjs verify <verdicts.json> [--packet packet.json] [--src paths...] [--surface s] [--strict]\njudge.mjs list";

export function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const [command, ...rest] = argv;
  if (!command || command === "--help" || command === "-h") {
    io.log(HELP);
    return command ? 0 : 1;
  }
  const { flags, values, positional } = parseArgs(rest);
  const cwd = io.cwd ?? process.cwd();

  if (command === "list") {
    for (const rubric of rubrics) io.log(`${rubric.id} ${rubric.reliability} ${rubric.look.join("+")} ${rubric.atoms ? `${rubric.atoms.length} atom(s)` : rubric.anchors ? "anchored 0/1/2" : "counts or rank"} ${rubric.title}`);
    return 0;
  }

  if (command === "packet") {
    const surface = values["--surface"]?.[0] ?? null;
    if (surface && !DIALS[surface]) {
      io.error(`error --surface must be one of ${Object.keys(DIALS).join(", ")}`);
      return 1;
    }
    let packet;
    try {
      const build = flags.has("--full") ? buildPacket : buildCompactPacket;
      packet = build({ renderDir: values["--render"]?.[0], renderExplicit: Boolean(values["--render"]), src: [...(values["--src"] ?? []), ...positional], surface, cwd });
    } catch (error) {
      io.error(`error ${error.message}`);
      return 1;
    }
    const json = packet.format === "compact" ? emitCompact(packet) : JSON.stringify(packet, null, 2);
    const out = values["--out"]?.[0];
    if (out) {
      fs.mkdirSync(path.dirname(path.resolve(cwd, out)), { recursive: true });
      fs.writeFileSync(path.resolve(cwd, out), `${json}\n`);
      const shotCount = packet.screenshots?.length ?? packet.render?.targets ?? 0;
      io.error(`wrote ${out}: ${packet.rubrics.length} rubric(s), ${shotCount} screenshot(s)`);
    } else io.log(json);
    for (const warning of packet.warnings ?? []) io.error(`warn ${warning}`);
    return 0;
  }

  if (command === "verify") {
    const file = positional[0];
    if (!file) {
      io.error("error verify needs a verdicts.json path");
      return 1;
    }
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.resolve(cwd, file), "utf8"));
    } catch (error) {
      io.error(`error ${file}: ${error.message}`);
      return 1;
    }
    const strict = flags.has("--strict");
    let packet = null;
    const defaultPacket = path.resolve(cwd, DEFAULT_PACKET);
    const packetFile = values["--packet"]?.[0] ?? (fs.existsSync(defaultPacket) ? DEFAULT_PACKET : null);
    if (packetFile) {
      try {
        packet = JSON.parse(fs.readFileSync(path.resolve(cwd, packetFile), "utf8"));
      } catch (error) {
        io.error(`error ${packetFile}: ${error.message}`);
        return 1;
      }
    }
    let required = null;
    try {
      required = requiredIds({ packet, src: values["--src"] ?? null, surface: values["--surface"]?.[0] ?? null, cwd });
    } catch (error) {
      io.error(`error ${error.message}`);
      return 1;
    }
    const report = verifyVerdicts(data, { strict, packet, required });
    for (const error of report.errors) io.error(`invalid ${error}`);
    for (const result of report.results) {
      const caution = result.verdict === "fail" && !result.gates ? " (never a gate; person decides)" : "";
      io.log(`${result.verdict.toUpperCase().padEnd(6)} ${result.ruleId}${caution}`);
    }
    if (required) io.log(`required: ${required.length} rubric(s) from the packet inputs; the rest are not applicable`);
    else if (report.unanswered.length) io.log(`unanswered: ${report.unanswered.join(", ")}`);
    io.log(`${report.results.length} verdict(s): ${report.counts.pass} pass, ${report.counts.fail} fail, ${report.counts.unsure} unsure, ${report.errors.length} invalid.`);
    if (report.errors.length) return 1;
    if (strict && report.results.some((result) => result.verdict === "fail" && result.gates)) return 2;
    return 0;
  }

  io.error(`error unknown command ${command}\n${HELP}`);
  return 1;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = runCli();
}
