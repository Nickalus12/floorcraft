#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { renderRules, renderFallbacks } from "../catalog/render-rules.mjs";
import { loadDesignContext } from "./design-context.mjs";
import { focusSnapshot, probe, textCoverProbe } from "./render/probes.mjs";
import { renderToSarif } from "./sarif.mjs";

export const VIEWPORTS = {
  mobile: { name: "mobile", width: 375, height: 812 },
  tablet: { name: "tablet", width: 768, height: 1024 },
  desktop: { name: "desktop", width: 1440, height: 900 },
};

export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
export const MIN_TARGET = 24;
export const FOCUS_STOPS = 10;
const INSTALL = "npm install --no-save playwright axe-core";
const PER_RULE_CAP = 25;
const RULE_CAPS = { "FC-RENDER-09": 10, "FC-DATA-03": 5 };
const ADVISORY = "advisory, not validated for product UI";
const AXE_SKIP = new Set(["target-size"]);

const TIERS = new Map([...patterns, ...renderRules].map((rule) => [rule.id, rule.tier]));

export function tierOf(id) {
  return TIERS.get(id) || (renderFallbacks[id] && renderFallbacks[id].tier) || "reflex";
}

export function makeFinding(id, selector, detail) {
  return { id, tier: tierOf(id), message: messageOf(id), selector: selector || "", detail: detail || "" };
}

function messageOf(id) {
  const rule = [...renderRules, ...patterns].find((entry) => entry.id === id);
  if (rule && rule.message) return rule.message;
  return renderFallbacks[id] ? renderFallbacks[id].message : id;
}

export function parseArgs(argv) {
  const options = { targets: [], routes: null, out: null, json: false, sarif: false, strict: false, storageState: null, connectCdp: null, viewports: ["mobile", "tablet", "desktop"], help: false };
  const errors = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const take = () => {
      i += 1;
      if (i >= argv.length) errors.push(`${arg} needs a value`);
      return argv[i];
    };
    if (arg === "--json") options.json = true;
    else if (arg === "--sarif") options.sarif = true;
    else if (arg === "--strict") options.strict = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--routes") options.routes = take();
    else if (arg === "--out") options.out = take();
    else if (arg === "--storage-state") options.storageState = take();
    else if (arg === "--connect-cdp") options.connectCdp = take();
    else if (arg === "--viewports") {
      const value = take() || "";
      const names = value.split(",").map((name) => name.trim()).filter(Boolean);
      const bad = names.filter((name) => !VIEWPORTS[name]);
      if (bad.length) errors.push(`unknown viewport ${bad.join(", ")}`);
      else if (names.length) options.viewports = names;
    } else if (arg.startsWith("--")) errors.push(`unknown flag ${arg}`);
    else options.targets.push(arg);
  }
  return { options, errors };
}

export function toTargetUrl(target, cwd) {
  if (/^(https?|file):\/\//i.test(target)) return target;
  return pathToFileURL(path.resolve(cwd, target)).href;
}

export function parseRoutes(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("[")) {
    const list = JSON.parse(trimmed);
    return list.map((item) => (typeof item === "string" ? item : item.url || item.path)).filter(Boolean);
  }
  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

export function resolveRoutes(routes, targets, cwd) {
  const base = targets.find((target) => /^https?:\/\//i.test(target));
  return routes.map((route) => {
    if (route.startsWith("/") && base) return new URL(route, base).href;
    if (route.startsWith("/") && !fs.existsSync(route)) throw new Error(`route ${route} needs an http target to resolve against`);
    return toTargetUrl(route, cwd);
  });
}

export function slugFor(url, used = new Set()) {
  let raw;
  try {
    const parsed = new URL(url);
    raw = parsed.protocol === "file:" ? path.basename(decodeURIComponent(parsed.pathname)).replace(/\.[a-z0-9]+$/i, "") : parsed.host + parsed.pathname + parsed.search;
  } catch {
    raw = url;
  }
  let slug = raw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "page";
  const base = slug;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  used.add(slug);
  return slug;
}

export function headingSkips(headings) {
  const found = [];
  let last = 0;
  for (const heading of headings) {
    if (last > 0 && heading.level > last + 1) {
      found.push(makeFinding("FC-A11Y-03", heading.selector, `h${last} is followed by h${heading.level}`));
    } else if (last === 0 && heading.level > 1) {
      found.push(makeFinding("FC-A11Y-03", heading.selector, `the first heading is h${heading.level}, not h1`));
    }
    last = heading.level;
  }
  return found;
}

export function overflowFindings(overflow, viewport) {
  if (overflow.scrollWidth <= overflow.clientWidth + 1) return [];
  const names = overflow.offenders.map((item) => `${item.selector} reaches ${item.right}px`).join("; ");
  const detail = `page is ${overflow.scrollWidth}px wide at ${viewport.width}px${names ? `: ${names}` : ""}`;
  return [makeFinding("FC-RENDER-03", overflow.offenders[0] ? overflow.offenders[0].selector : "html", detail)];
}

export function tabularFindings(columns) {
  return columns.map((entry) =>
    makeFinding("FC-TYPE-06", entry.selector, `column ${entry.index + 1} has ${entry.proportional} of ${entry.count} figures in proportional digits`),
  );
}

export function minWidthFindings(items) {
  return items.map((item) => makeFinding("FC-LAYOUT-01", item.selector, `flex child holds truncating ${item.truncating} and has min-width auto, so the row spills`));
}

export function clippedFindings(items) {
  return items.map((item) => makeFinding("FC-RENDER-04", item.selector, `${item.kind}: ${item.detail}`));
}

export function motionFindings(animations) {
  return animations.map((item) => makeFinding("FC-RENDER-06", item.selector, `${item.name} still runs under prefers-reduced-motion: reduce`));
}

export function consoleFindings(entries) {
  return entries
    .filter((entry) => entry.type === "error")
    .map((entry) => makeFinding("FC-RENDER-07", "", entry.text.slice(0, 300)));
}

export function contrastRatioOf(message) {
  const match = /contrast of ([\d.]+)/.exec(message || "") || /ratio ([\d.]+)/.exec(message || "");
  return match ? Number(match[1]) : null;
}

export function mapAxeViolations(violations) {
  const found = [];
  for (const violation of violations) {
    if (AXE_SKIP.has(violation.id)) continue;
    const id = violation.id === "color-contrast" ? "FC-RENDER-01" : "FC-RENDER-08";
    for (const node of violation.nodes.slice(0, 10)) {
      const message = (node.any && node.any[0] && node.any[0].message) || violation.help;
      const ratio = id === "FC-RENDER-01" ? contrastRatioOf(message) : null;
      const near = ratio !== null && ratio < 1.5;
      const detail = id === "FC-RENDER-01" ? (near ? `severity: near-invisible; ${message}` : message) : `${violation.id}: ${message}`;
      found.push(makeFinding(id, (node.target || []).join(" "), detail));
    }
  }
  return found;
}

function alphaOf(color) {
  const slash = /\/\s*([\d.]+)(%?)\s*\)/.exec(color);
  if (slash) return Number(slash[1]) / (slash[2] ? 100 : 1);
  const rgba = /^rgba?\(([^)]*)\)/.exec(color);
  if (rgba) {
    const parts = rgba[1].split(",");
    if (parts.length === 4) return Number(parts[3]);
  }
  return 1;
}

function outlineVisible(snap) {
  return snap.outlineStyle !== "none" && parseFloat(snap.outlineWidth) > 0 && alphaOf(snap.outlineColor) > 0;
}

export function focusIndicatorVisible(focused, resting) {
  if (outlineVisible(focused)) {
    if (!outlineVisible(resting)) return true;
    if (["outlineStyle", "outlineWidth", "outlineColor", "outlineOffset"].some((key) => focused[key] !== resting[key])) return true;
  }
  return ["boxShadow", "borderColor", "borderWidth", "backgroundColor", "color", "textDecoration"].some((key) => focused[key] !== resting[key]);
}

export function summarize(report) {
  const counts = { floor: 0, reflex: 0, finish: 0 };
  for (const target of report.targets) for (const finding of target.findings) if (!finding.waived) counts[finding.tier] = (counts[finding.tier] || 0) + 1;
  return { targets: report.targets.length, ...counts, total: counts.floor + counts.reflex + counts.finish };
}

export function capFindings(findings, cap = PER_RULE_CAP, caps = RULE_CAPS) {
  const counts = new Map();
  const kept = [];
  for (const finding of findings) {
    const key = finding.id;
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);
    if (n <= (caps[key] || cap)) kept.push(finding);
  }
  return kept;
}

export function rectGap(point, rect, radius) {
  const dx = Math.max(rect.x - point.x, 0, point.x - (rect.x + rect.w));
  const dy = Math.max(rect.y - point.y, 0, point.y - (rect.y + rect.h));
  return Math.hypot(dx, dy) <= radius;
}

export function targetSizeResults(targets, min = MIN_TARGET) {
  const centerOf = (item) => ({ x: item.x + item.w / 2, y: item.y + item.h / 2 });
  const undersized = (item) => item.w < min || item.h < min;
  const results = [];
  targets.forEach((item, index) => {
    if (!undersized(item)) return;
    const result = { selector: item.selector, w: Math.round(item.w), h: Math.round(item.h), exception: null, fail: false, nearest: "", distance: null };
    if (item.inline) {
      result.exception = "inline";
      results.push(result);
      return;
    }
    if (item.ua) {
      result.exception = "user-agent";
      results.push(result);
      return;
    }
    const center = centerOf(item);
    const related = new Set(item.rel || []);
    let nearest = null;
    let nearestDistance = Infinity;
    let crowded = false;
    targets.forEach((other, otherIndex) => {
      if (otherIndex === index || related.has(otherIndex)) return;
      const otherCenter = centerOf(other);
      const distance = Math.hypot(center.x - otherCenter.x, center.y - otherCenter.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = other;
      }
      if (rectGap(center, other, min / 2)) crowded = true;
      else if (undersized(other) && distance < min) crowded = true;
    });
    if (nearest) {
      result.nearest = nearest.selector;
      result.distance = Math.round(nearestDistance);
    }
    if (crowded) result.fail = true;
    else result.exception = "spacing";
    results.push(result);
  });
  return results;
}

export function targetSizeFindings(targets, viewportName, min = MIN_TARGET) {
  const found = [];
  const exceptions = { inline: 0, "user-agent": 0, spacing: 0 };
  for (const result of targetSizeResults(targets, min)) {
    if (result.exception) {
      exceptions[result.exception] += 1;
      continue;
    }
    const near = result.nearest ? `nearest target ${result.nearest} ${result.distance}px center to center` : "no other target nearby";
    const finding = makeFinding("FC-RENDER-05", result.selector, `${result.w}x${result.h} at ${viewportName}; ${near}; spacing exception fails`);
    finding.viewports = [viewportName];
    found.push(finding);
  }
  return { findings: found, exceptions };
}

const UNBOUND_WHOLE = new Set(["undefined", "null", "NaN", "[object Object]", "Invalid Date"]);

export function unboundValue(text) {
  const value = String(text || "").trim();
  if (!value) return false;
  if (UNBOUND_WHOLE.has(value)) return true;
  if (value.includes("[object Object]") || value.includes("Invalid Date")) return true;
  if (/(?:[$€£¥]|:\s)(?:undefined|null|NaN)\b/.test(value)) return true;
  return /\{\{\s*[\w.$]+\s*\}\}/.test(value) || /\$\{[^}]*\}/.test(value);
}

export function unboundFindings(candidates) {
  return candidates
    .filter((item) => unboundValue(item.text))
    .map((item) => makeFinding("FC-RENDER-09", item.selector, item.attr ? `${item.attr}="${item.text.slice(0, 80)}"` : `"${item.text.slice(0, 80)}"`));
}

const LABEL_TRAIL = /\s+(overview|list|page|management|all)$/;

export function normalizeLabel(text) {
  let value = String(text || "").toLowerCase().replace(/\d+/g, " ").replace(/[^\p{L}\s]/gu, " ").replace(/\s+/g, " ").trim();
  if (LABEL_TRAIL.test(value)) value = value.replace(LABEL_TRAIL, "").trim();
  return value;
}

export function hasRecordSegment(pathname) {
  return pathname.split("/").filter(Boolean).some((segment) => /\d/.test(segment));
}

export function currentNavItem(items, pathname) {
  return (
    items.find((item) => item.ariaCurrent || item.tabSelected) ||
    items.find((item) => item.isLink && !item.hash && item.pathname === pathname) ||
    items.find((item) => item.activeClass) ||
    null
  );
}

export function headingRepeatFindings(page) {
  const heading = page.h1;
  if (!heading || heading.hidden) return [];
  if (page.protocol !== "file:" && hasRecordSegment(page.pathname)) return [];
  const wanted = normalizeLabel(heading.text);
  if (!wanted) return [];
  const found = [];
  for (const nav of page.navs) {
    const item = currentNavItem(nav.items, page.pathname);
    if (!item) continue;
    if (normalizeLabel(item.text) === wanted) {
      found.push(makeFinding("FC-COPY-06", heading.selector, `h1 "${heading.text.slice(0, 60)}" equals current nav item ${item.isLink ? `a[href="${item.href}"]` : item.selector}`));
      break;
    }
  }
  return found;
}

export function navCurrentFindings(page) {
  const found = [];
  for (const nav of page.navs) {
    if (nav.fallback || nav.kind !== "nav") continue;
    const links = nav.items.filter((item) => item.isLink && !item.hash && item.pathname);
    let best = links.filter((item) => item.pathname === page.pathname);
    if (!best.length) {
      let length = 1;
      for (const item of links) {
        const prefix = item.pathname.replace(/\/+$/, "");
        if (prefix.length > length && page.pathname.startsWith(`${prefix}/`)) {
          length = prefix.length;
          best = [item];
        } else if (prefix.length === length && best.length && page.pathname.startsWith(`${prefix}/`)) best.push(item);
      }
    }
    if (!best.length) continue;
    if (best.some((item) => item.ariaCurrent)) continue;
    found.push(makeFinding("FC-NAV-03", best[0].selector, `link a[href="${best[0].href}"] matches ${page.pathname} and has no aria-current`));
  }
  return found;
}

export function hoverFindings(items) {
  return items.map((item) => makeFinding("FC-MOTION-05", item.selector, `${item.inert} of ${item.total} matches have a hover lift and no link, button, or click cursor`));
}

export function repeatedFigureFindings(items) {
  const groups = new Map();
  for (const item of items) {
    for (const figure of new Set(item.figures)) {
      const list = groups.get(figure) || [];
      list.push(item);
      groups.set(figure, list);
    }
  }
  const found = [];
  for (const [figure, list] of groups) {
    if (new Set(list.map((item) => item.parent)).size < 2) continue;
    found.push(makeFinding("FC-DATA-03", list[0].selector, `"${figure}" appears in ${list.length} elements: ${list.slice(0, 4).map((item) => item.selector).join("; ")}`));
  }
  return found;
}

export function coveredFindings(items) {
  return items.map((item) => makeFinding("FC-RENDER-10", item.selector, `${item.covered} of ${item.sampled} points covered by ${item.by}`));
}

export function brokenImageFindings(items) {
  return (items || []).map((item) => makeFinding("FC-RENDER-12", item.selector, `img src "${item.src}" failed to load`));
}

export function obscuredFocusFindings(items) {
  return (items || []).map((item) => makeFinding("FC-RENDER-13", item.selector, `focused element covered by fixed/sticky ${item.by}`));
}

const GENERIC_FAMILIES = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded",
  "emoji", "math", "fangsong", "-apple-system", "blinkmacsystemfont",
]);

const METRIC_ALIASES = {
  arial: ["liberation sans", "arimo", "nimbus sans"],
  helvetica: ["liberation sans", "arimo", "nimbus sans"],
  "times new roman": ["liberation serif", "tinos", "nimbus roman"],
  times: ["liberation serif", "tinos", "nimbus roman"],
  "courier new": ["liberation mono", "cousine", "nimbus mono ps"],
  courier: ["liberation mono", "cousine", "nimbus mono ps"],
};

const FONT_SAMPLE_CAP = 6;
const FONT_SETTLE_MS = 3000;

export function firstFamily(value) {
  const match = /^\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^,]+))/.exec(String(value || ""));
  if (!match) return "";
  return (match[1] ?? match[2] ?? match[3] ?? "").replace(/\\(.)/g, "$1").trim();
}

export function normalizeFamily(name) {
  return String(name || "").replace(/^\s*["']|["']\s*$/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function isGenericFamily(name) {
  return GENERIC_FAMILIES.has(normalizeFamily(name));
}

export function fontRendered(declared, platformFonts, loadedFaces = []) {
  const wanted = normalizeFamily(declared);
  const fonts = [...platformFonts].sort((a, b) => (b.glyphCount || 0) - (a.glyphCount || 0));
  const named = fonts.length ? fonts[0].familyName : "";
  const accepted = [wanted, ...(METRIC_ALIASES[wanted] || [])];
  const installed = fonts.some((font) => !font.isCustomFont && accepted.includes(normalizeFamily(font.familyName)));
  const loadedNorm = new Set(loadedFaces.map((face) => normalizeFamily(face)));
  const otherLoaded = new Set([...loadedNorm].filter((face) => face !== wanted));
  const webFont = loadedNorm.has(wanted) && fonts.some((font) => font.isCustomFont && !otherLoaded.has(normalizeFamily(font.familyName)));
  return { rendered: installed || webFont, name: named };
}

export function pickFontSamples(candidates, cap = FONT_SAMPLE_CAP) {
  const usable = candidates.filter((item) => {
    const family = firstFamily(item.fontFamily);
    return family && !isGenericFamily(family) && item.textLength > 0;
  });
  const groups = new Map();
  for (const item of usable) {
    const key = normalizeFamily(firstFamily(item.fontFamily));
    const group = groups.get(key) || { total: 0, best: item };
    group.total += item.textLength;
    if (item.textLength > group.best.textLength) group.best = item;
    groups.set(key, group);
  }
  const anchors = [];
  const body = candidates.reduce((best, item) => (item.textLength > (best ? best.textLength : 0) ? item : best), null);
  if (body) anchors.push(body);
  const headings = candidates.filter((item) => item.heading);
  const h1 = headings.find((item) => item.tag === "h1");
  const loudest = headings.reduce((best, item) => (item.fontSize > (best ? best.fontSize : 0) ? item : best), null);
  if (h1) anchors.push(h1);
  if (loudest) anchors.push(loudest);
  const picked = [];
  const seen = new Set();
  const take = (item) => {
    const key = normalizeFamily(firstFamily(item.fontFamily));
    if (!groups.has(key) || seen.has(key) || picked.length >= cap) return;
    seen.add(key);
    picked.push({ ...item, declared: firstFamily(item.fontFamily) });
  };
  for (const item of anchors) take(item);
  for (const group of [...groups.values()].sort((a, b) => b.total - a.total)) take(group.best);
  return picked;
}

export function fontFindings(samples) {
  return samples
    .filter((sample) => !sample.rendered)
    .map((sample) => makeFinding("FC-RENDER-11", sample.selector, `declared "${sample.declared}", ${sample.name ? `rendered "${sample.name}"` : "rendered a fallback"}`));
}

function mergeKey(finding) {
  if (finding.id === "FC-RENDER-11") {
    const declared = /^declared "([^"]*)"/.exec(finding.detail || "");
    if (declared) return `${finding.id}|${normalizeFamily(declared[1])}`;
  }
  return `${finding.id}|${finding.selector}`;
}

export function mergeAcrossViewports(entries, ids = ["FC-RENDER-05", "FC-RENDER-09", "FC-RENDER-10", "FC-RENDER-11", "FC-RENDER-12", "FC-RENDER-13"]) {
  const seen = new Map();
  for (const entry of entries) {
    const kept = [];
    for (const finding of entry.findings) {
      if (!ids.includes(finding.id)) {
        kept.push(finding);
        continue;
      }
      const key = mergeKey(finding);
      const first = seen.get(key);
      if (!first) {
        const name = entry.viewport.name;
        finding.viewports = [name];
        seen.set(key, finding);
        kept.push(finding);
      } else {
        const name = entry.viewport.name;
        if (!first.viewports.includes(name)) first.viewports.push(name);
        if (finding.id === "FC-RENDER-05") first.detail = first.detail.replace(/ at [a-z, ]+;/, ` at ${first.viewports.join(", ")};`);
      }
    }
    entry.findings = kept;
  }
  return entries;
}

export function applyWaivers(findings, context, strict) {
  if (strict || !context || !context.waivers) return findings;
  const reasons = new Map(context.waivers.map((waiver) => [waiver.id, waiver.reason]));
  return findings.map((finding) => {
    if (finding.tier === "floor" || !reasons.has(finding.id)) return finding;
    return { ...finding, waived: true, waiver: reasons.get(finding.id) };
  });
}

export function deepProbe() {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "TITLE"]);
  const visible = (el) => {
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return false;
    if (el.checkVisibility) return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true });
    const style = getComputedStyle(el);
    return style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0";
  };
  const selectorOf = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(part + "#" + CSS.escape(node.id));
        break;
      }
      const first = node.classList[0];
      if (first) part += "." + CSS.escape(first);
      const same = node.parentElement ? [...node.parentElement.children].filter((child) => child.tagName === node.tagName) : [];
      if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(node) + 1) + ")";
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  };
  const pageRect = (el) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + window.scrollX, y: rect.top + window.scrollY, w: rect.width, h: rect.height };
  };
  const ownText = (el) => [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join(" ").replace(/\s+/g, " ").trim();
  const everyRule = (callback) => {
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.media && !window.matchMedia(rule.media.mediaText).matches) continue;
        if (rule.selectorText !== undefined) callback(rule);
        if (rule.cssRules) walk(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      walk(rules);
    }
  };

  const INTERACTIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=option],[role=slider],[tabindex]:not([tabindex="-1"])';
  const authorSized = (el) => {
    if (el.style.width || el.style.height) return true;
    let sized = false;
    everyRule((rule) => {
      if (sized || !(rule.style.width || rule.style.height)) return;
      try {
        if (el.matches(rule.selectorText)) sized = true;
      } catch {}
    });
    return sized;
  };
  const operable = [...document.querySelectorAll(INTERACTIVE)]
    .filter((el) => visible(el) && !el.closest('[inert],[aria-hidden="true"]') && !el.matches(":disabled"))
    .slice(0, 400);
  const targets = operable.map((el) => {
    let rect = pageRect(el);
    if (el.tagName === "INPUT" && el.labels) {
      for (const label of el.labels) {
        if (!visible(label)) continue;
        const other = pageRect(label);
        const x = Math.min(rect.x, other.x);
        const y = Math.min(rect.y, other.y);
        rect = { x, y, w: Math.max(rect.x + rect.w, other.x + other.w) - x, h: Math.max(rect.y + rect.h, other.y + other.h) - y };
      }
    }
    const style = getComputedStyle(el);
    let inline = false;
    if (style.display === "inline") {
      let block = el.parentElement;
      while (block && getComputedStyle(block).display === "inline") block = block.parentElement;
      if (block && !block.closest("nav,[role=navigation]")) {
        const linkText = [...block.querySelectorAll("a[href],button")].reduce((n, item) => n + item.textContent.trim().length, 0);
        const totalText = block.textContent.trim().length;
        inline = totalText > el.textContent.trim().length && totalText - linkText >= 12;
      }
    }
    const ua = el.tagName === "INPUT" && (el.type === "checkbox" || el.type === "radio") && style.appearance !== "none" && !authorSized(el);
    return { selector: selectorOf(el), x: rect.x, y: rect.y, w: rect.w, h: rect.h, inline, ua, rel: [] };
  });
  operable.forEach((el, i) => {
    operable.forEach((other, j) => {
      if (i !== j && (el.contains(other) || other.contains(el))) targets[i].rel.push(j);
    });
  });

  const BAD = /undefined|null|NaN|\[object|Invalid Date|\{\{|\$\{/;
  const NO_TEXT = "script,style,template,noscript,code,pre,kbd,samp,textarea,[contenteditable],input,select";
  const unbound = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode() && unbound.length < 200) {
    const text = walker.currentNode.textContent.trim();
    const parent = walker.currentNode.parentElement;
    if (!text || text.length > 600 || !BAD.test(text) || !parent || parent.closest(NO_TEXT) || !visible(parent)) continue;
    unbound.push({ selector: selectorOf(parent), text, attr: "" });
  }
  for (const el of document.body.querySelectorAll("[alt],[title],[aria-label],[placeholder],[value]")) {
    if (unbound.length >= 400 || el.closest(NO_TEXT) || !visible(el)) continue;
    const formField = ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
    for (const attr of ["alt", "title", "aria-label", "placeholder", "value"]) {
      if (attr === "value" && formField) continue;
      const text = el.getAttribute(attr);
      if (text && text.length <= 600 && BAD.test(text)) unbound.push({ selector: selectorOf(el), text, attr });
    }
  }

  const linkItem = (el) => {
    const raw = el.getAttribute("href") || "";
    let pathname = "";
    if (el.tagName === "A" && raw) {
      try {
        pathname = new URL(el.href, location.href).pathname;
      } catch {}
    }
    const current = el.getAttribute("aria-current");
    return {
      selector: selectorOf(el),
      text: el.textContent.replace(/\s+/g, " ").trim().slice(0, 80),
      href: raw,
      isLink: el.tagName === "A" && !!raw,
      hash: raw.startsWith("#"),
      pathname,
      ariaCurrent: !!current && current !== "false",
      tabSelected: el.getAttribute("role") === "tab" && el.getAttribute("aria-selected") === "true",
      activeClass:
        /(^|[-_\s])(active|current|selected)($|[-_\s])/i.test(el.getAttribute("class") || "") ||
        el.getAttribute("data-active") === "true" ||
        el.getAttribute("data-state") === "active" ||
        el.getAttribute("data-current") === "true",
    };
  };
  const navs = [];
  for (const el of document.querySelectorAll('nav,[role=navigation],[role=tablist],aside')) {
    if (el.closest("footer") || !visible(el)) continue;
    const items = [...el.querySelectorAll('a[href],[role=tab]')].filter(visible).map(linkItem);
    const kind = el.matches("[role=tablist]") ? "tablist" : el.matches("nav,[role=navigation]") ? "nav" : "aside";
    if (kind === "aside" && items.filter((item) => item.isLink).length < 3) continue;
    navs.push({ selector: selectorOf(el), kind, fallback: kind === "aside", items });
  }
  const scope = document.querySelector("main") || document;
  const h1El = [...scope.querySelectorAll('h1,[role=heading][aria-level="1"]')].find(visible);
  let h1 = null;
  if (h1El) {
    const rect = h1El.getBoundingClientRect();
    const style = getComputedStyle(h1El);
    const hidden = rect.width <= 1 || rect.height <= 1 || /rect\(\s*0/.test(style.clip) || /inset\(\s*50%/.test(style.clipPath);
    h1 = { selector: selectorOf(h1El), text: h1El.textContent.replace(/\s+/g, " ").trim(), hidden };
  }

  const LIFT = ["transform", "translate", "scale"];
  const cursorHit = (el) => {
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      if (node.matches('a[href],button,summary,label,[role=button],[role=link],[role=tab],[role=menuitem],[role=option],[tabindex]:not([tabindex="-1"])')) return true;
      if (getComputedStyle(node).cursor === "pointer") return true;
    }
    return false;
  };
  const lifted = new Map();
  everyRule((rule) => {
    if (!rule.selectorText.includes(":hover") || !rule.style) return;
    const shadow = rule.style.getPropertyValue("box-shadow");
    if (!LIFT.some((name) => rule.style.getPropertyValue(name)) && !(shadow && shadow !== "none")) return;
    for (const part of rule.selectorText.split(",")) {
      if (!part.includes(":hover")) continue;
      const stripped = part.replace(/:hover/g, "").trim();
      if (!stripped || /[>+~]$/.test(stripped)) continue;
      lifted.set(stripped, true);
    }
  });
  const hover = [];
  for (const selector of lifted.keys()) {
    let matches;
    try {
      matches = [...document.querySelectorAll(selector)].filter(visible);
    } catch {
      continue;
    }
    const inert = matches.filter((el) => !cursorHit(el));
    if (inert.length) hover.push({ selector, inert: inert.length, total: matches.length, first: selectorOf(inert[0]) });
  }

  const FIGURE = /[$€£]?\d[\d,.]*\s?[kKmM%]?/g;
  const figures = [];
  const parents = new Map();
  for (const el of document.body.querySelectorAll("*")) {
    if (figures.length >= 500) break;
    if (SKIP.has(el.tagName) || el instanceof SVGElement || el.closest("th,td,tfoot,[role=cell],[role=row],dl,svg")) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top >= window.innerHeight || rect.bottom <= 0 || !visible(el)) continue;
    if (el.closest('[class*=paginat i],[aria-label*=paginat i],[class*=pager i]')) continue;
    let text = ownText(el);
    if (!/\d{3}|\d[\d,.]*\d/.test(text)) continue;
    if (/showing\s+\d[\d,.]*\s*(?:to|-|–)\s*\d[\d,.]*\s+of\b/i.test(text) || /\bpage\s+\d+\s+of\s+\d+/i.test(text)) continue;
    text = text
      .replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ")
      .replace(/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/g, " ")
      .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\s?(?:am|pm)?\b/gi, " ")
      .replace(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{4})?\b/gi, " ")
      .replace(/(^|[^\d,.$€£])(?:19|20)\d{2}(?![\d,.]*\d|\s?[kKmM%])/g, "$1 ");
    const found = [];
    for (const match of text.matchAll(FIGURE)) {
      const raw = match[0].replace(/[,.]+$/, "");
      if ((raw.match(/\d/g) || []).length < 3) continue;
      found.push(raw.replace(/[$€£\s,]/g, "").toLowerCase());
    }
    if (!found.length) continue;
    const parent = el.parentElement;
    if (!parents.has(parent)) parents.set(parent, parents.size);
    figures.push({ selector: selectorOf(el), figures: found, parent: parents.get(parent) });
  }

  const roleOf = (el) => {
    const explicit = el.getAttribute("role");
    if (explicit) return explicit;
    const tag = el.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) return "heading";
    if (tag === "a") return "link";
    if (tag === "button" || tag === "summary") return "button";
    if (tag === "select") return "combobox";
    if (tag === "textarea") return "textbox";
    if (tag === "tr") return "row";
    if (tag === "input") return { checkbox: "checkbox", radio: "radio", range: "slider", button: "button", submit: "button", reset: "button" }[el.type] || "textbox";
    return "";
  };
  const nameOf = (el) => {
    const label = el.getAttribute("aria-label");
    if (label) return label.slice(0, 80);
    if (el.labels && el.labels.length) return [...el.labels].map((item) => item.textContent.trim()).join(" ").slice(0, 80);
    return (el.value && el.tagName === "INPUT" && /button|submit|reset/.test(el.type) ? el.value : el.textContent.replace(/\s+/g, " ").trim()).slice(0, 80);
  };
  const mapped = new Set([...document.querySelectorAll(INTERACTIVE + ",h1,h2,h3,h4,h5,h6,[role=heading]")]);
  for (const row of document.querySelectorAll("tbody tr,table > tr,[role=row]")) {
    if (row.closest("thead") || !row.querySelector("td,[role=cell],[role=gridcell]")) continue;
    mapped.add(row);
  }
  for (const el of document.body.querySelectorAll("*")) {
    if (SKIP.has(el.tagName) || el instanceof SVGElement) continue;
    if (/\d{2,}|[$€£]\s?\d|\d\s?%/.test(ownText(el))) mapped.add(el);
  }
  const elements = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (elements.length >= 300) break;
    if (!mapped.has(el) || !visible(el)) continue;
    const rect = pageRect(el);
    elements.push({
      n: elements.length + 1,
      selector: selectorOf(el),
      tag: el.tagName.toLowerCase(),
      role: roleOf(el),
      name: nameOf(el),
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.w), h: Math.round(rect.h) },
    });
  }

  const visibleEls = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (visibleEls.length >= 3000) break;
    if (!SKIP.has(el.tagName) && !(el instanceof SVGElement) && visible(el)) visibleEls.push(el);
  }
  const edges = new Set();
  const radii = new Set();
  const sizes = new Set();
  const spacing = new Set();
  const BLOCKS = /^(block|flex|grid|flow-root|list-item|table|inline-block|inline-flex|inline-grid)$/;
  const CONTROLS = new Set(["INPUT", "SELECT", "TEXTAREA", "BUTTON", "IMG", "VIDEO", "CANVAS"]);
  const edgeVisible = (style, side) => style["border" + side + "Style"] !== "none" && style["border" + side + "Style"] !== "hidden" && parseFloat(style["border" + side + "Width"]) > 0 && !/(^\s*transparent\s*$|rgba\([^)]*,\s*0(\.0+)?\s*\)\s*$|\/\s*0(\.0+)?%?\s*\)\s*$)/.test(style["border" + side + "Color"]);
  let largest = 0;
  const textBySize = new Map();
  let graphicCount = 0;
  let borderedBoxes = 0;
  let shadowedBoxes = 0;
  for (const el of visibleEls) {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const own = ownText(el);
    if (own) {
      edges.add(Math.round(rect.left / 2) * 2);
      sizes.add(style.fontSize);
      largest = Math.max(largest, parseFloat(style.fontSize) || 0);
      const bucket = Math.round((parseFloat(style.fontSize) || 0) * 2) / 2;
      textBySize.set(bucket, (textBySize.get(bucket) || 0) + own.length);
    }
    if (rect.width > 48 && rect.height > 48 && style.backgroundImage !== "none" && /url\(|gradient\(/.test(style.backgroundImage)) graphicCount += 1;
    if (rect.width > 120 && rect.height > 40 && BLOCKS.test(style.display) && !CONTROLS.has(el.tagName)) {
      if (["Top", "Right", "Bottom", "Left"].every((side) => edgeVisible(style, side))) borderedBoxes += 1;
      if (style.boxShadow !== "none") shadowedBoxes += 1;
    }
    if (style.borderRadius && style.borderRadius !== "0px") radii.add(style.borderRadius);
    for (const key of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "marginTop", "marginRight", "marginBottom", "marginLeft", "rowGap", "columnGap"]) {
      const value = style[key];
      if (value && value !== "0px" && value !== "normal" && value !== "auto") spacing.add(value);
    }
  }
  for (const el of document.body.querySelectorAll("img,picture,svg,canvas,video")) {
    if (el.tagName === "IMG" && el.parentElement && el.parentElement.tagName === "PICTURE") continue;
    if (el.tagName === "svg" && el.parentElement && el.parentElement.closest("svg")) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 48 && rect.height > 48 && visible(el)) graphicCount += 1;
  }
  let bodySize = 0;
  let bodyLength = 0;
  for (const [size, length] of textBySize) {
    if (length > bodyLength) {
      bodyLength = length;
      bodySize = size;
    }
  }
  const stats = {
    distinctLeftEdges: edges.size,
    distinctRadii: radii.size,
    distinctFontSizes: sizes.size,
    distinctSpacing: spacing.size,
    largestToBodyRatio: bodySize > 0 ? Math.round((largest / bodySize) * 100) / 100 : 0,
    graphicCount,
    borderedBoxes,
    shadowedBoxes,
  };

  return { pathname: location.pathname, protocol: location.protocol, targets, unbound, navs, h1, hover, figures, elements, stats };
}

export function coveredProbe() {
  const visible = (el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && (!el.checkVisibility || el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true }));
  };
  const selectorOf = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(part + "#" + CSS.escape(node.id));
        break;
      }
      const first = node.classList[0];
      if (first) part += "." + CSS.escape(first);
      const same = node.parentElement ? [...node.parentElement.children].filter((child) => child.tagName === node.tagName) : [];
      if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(node) + 1) + ")";
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  };
  const INTERACTIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=option],[role=slider]';
  const first = window.innerHeight;
  const modal = [...document.querySelectorAll("[aria-modal=true],dialog[open]")].find(visible) || null;
  const candidates = [...document.querySelectorAll(INTERACTIVE)]
    .filter((el) => {
      if (!visible(el) || el.matches(":disabled") || el.closest('[inert],[aria-hidden="true"]')) return false;
      if (getComputedStyle(el).pointerEvents === "none") return false;
      if (modal && !modal.contains(el)) return false;
      const rect = el.getBoundingClientRect();
      return rect.top + window.scrollY < first;
    })
    .slice(0, 80);
  const found = [];
  for (const el of candidates) {
    el.scrollIntoView({ block: "center", inline: "nearest" });
    const rect = el.getBoundingClientRect();
    const points = [
      [rect.left + rect.width / 2, rect.top + rect.height / 2],
      [rect.left + rect.width * 0.25, rect.top + rect.height * 0.25],
      [rect.left + rect.width * 0.75, rect.top + rect.height * 0.25],
      [rect.left + rect.width * 0.25, rect.top + rect.height * 0.75],
      [rect.left + rect.width * 0.75, rect.top + rect.height * 0.75],
    ].filter(([x, y]) => x >= 0 && y >= 0 && x < window.innerWidth && y < window.innerHeight);
    if (points.length < 3) continue;
    let covered = 0;
    let by = null;
    for (const [x, y] of points) {
      const top = document.elementFromPoint(x, y);
      if (!top) continue;
      if (top === el || el.contains(top) || (el.labels && [...el.labels].includes(top))) continue;
      covered += 1;
      if (!by) by = top;
    }
    if (covered >= 3 && by) found.push({ selector: selectorOf(el), covered, sampled: points.length, by: selectorOf(by) });
  }
  window.scrollTo(0, 0);
  return found;
}

export function fontCandidatesProbe() {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "TITLE", "SVG"]);
  const elements = [];
  const found = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (found.length >= 1500) break;
    if (SKIP.has(el.tagName.toUpperCase()) || el.closest("svg")) continue;
    const text = [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join(" ").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) continue;
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true })) continue;
    const style = getComputedStyle(el);
    const tag = el.tagName.toLowerCase();
    elements.push(el);
    found.push({
      index: elements.length - 1,
      fontFamily: style.fontFamily,
      fontSize: parseFloat(style.fontSize) || 0,
      textLength: text.length,
      tag,
      heading: /^h[1-6]$/.test(tag) || el.getAttribute("role") === "heading",
    });
  }
  window.__fcFontElements = elements;
  return found;
}

export function fontMarkProbe(indexes) {
  const selectorOf = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(part + "#" + CSS.escape(node.id));
        break;
      }
      const first = node.classList[0];
      if (first) part += "." + CSS.escape(first);
      const same = node.parentElement ? [...node.parentElement.children].filter((child) => child.tagName === node.tagName) : [];
      if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(node) + 1) + ")";
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  };
  const elements = window.__fcFontElements || [];
  const selectors = {};
  indexes.forEach((index) => {
    if (!elements[index]) return;
    elements[index].setAttribute("data-fc-font-probe", String(index));
    selectors[index] = selectorOf(elements[index]);
  });
  return { loaded: [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family), selectors };
}

export function fontsSettled(limit) {
  return Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, limit))]).then(() => true);
}

export function fontCleanProbe() {
  for (const el of document.querySelectorAll("[data-fc-font-probe]")) el.removeAttribute("data-fc-font-probe");
  delete window.__fcFontElements;
}

export async function fontProbe(page) {
  let session;
  try {
    await page.evaluate(fontsSettled, FONT_SETTLE_MS);
    const candidates = await page.evaluate(fontCandidatesProbe);
    const picked = pickFontSamples(candidates);
    if (!picked.length) return [];
    const { loaded, selectors } = await page.evaluate(fontMarkProbe, picked.map((item) => item.index));
    session = await page.context().newCDPSession(page);
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument", { depth: 0 });
    const samples = [];
    for (const item of picked) {
      const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector: `[data-fc-font-probe="${item.index}"]` });
      if (!nodeId) continue;
      const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
      if (!fonts || !fonts.length) continue;
      samples.push({ selector: selectors[item.index] || "", declared: item.declared, ...fontRendered(item.declared, fonts, loaded) });
    }
    return samples;
  } catch {
    return [];
  } finally {
    try {
      await page.evaluate(fontCleanProbe);
    } catch {}
    if (session) await session.detach().catch(() => {});
  }
}

export async function pixelMetrics(base64) {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
  const width = Math.min(bitmap.width, 480);
  const height = Math.max(1, Math.round((bitmap.height * width) / bitmap.width));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0, width, height);
  const data = context.getImageData(0, 0, width, height).data;
  const grey = new Float32Array(width * height);
  let sumRg = 0;
  let sumYb = 0;
  let sqRg = 0;
  let sqYb = 0;
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    grey[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    const rg = r - g;
    const yb = (r + g) / 2 - b;
    sumRg += rg;
    sumYb += yb;
    sqRg += rg * rg;
    sqYb += yb * yb;
  }
  const n = width * height;
  const meanRg = sumRg / n;
  const meanYb = sumYb / n;
  const sdRg = Math.sqrt(Math.max(0, sqRg / n - meanRg * meanRg));
  const sdYb = Math.sqrt(Math.max(0, sqYb / n - meanYb * meanYb));
  let edges = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const at = (dx, dy) => grey[(y + dy) * width + x + dx];
      const gx = -at(-1, -1) - 2 * at(-1, 0) - at(-1, 1) + at(1, -1) + 2 * at(1, 0) + at(1, 1);
      const gy = -at(-1, -1) - 2 * at(0, -1) - at(1, -1) + at(-1, 1) + 2 * at(0, 1) + at(1, 1);
      if (Math.hypot(gx, gy) > 120) edges += 1;
    }
  }
  const colorfulness = Math.sqrt(sdRg * sdRg + sdYb * sdYb) + 0.3 * Math.sqrt(meanRg * meanRg + meanYb * meanYb);
  return { edgeDensity: Math.round((edges / n) * 10000) / 10000, colorfulness: Math.round(colorfulness * 100) / 100 };
}

async function importFrom(name, cwd) {
  try {
    return await import(name);
  } catch {}
  try {
    const require = createRequire(path.join(cwd, "noop.js"));
    return await import(pathToFileURL(require.resolve(name)).href);
  } catch {
    return null;
  }
}

export async function loadDeps(cwd) {
  const playwright = await importFrom("playwright", cwd);
  const axe = await importFrom("axe-core", cwd);
  const chromium = playwright && (playwright.chromium || (playwright.default && playwright.default.chromium));
  const axeModule = axe && (axe.default || axe);
  if (!chromium || !axeModule || typeof axeModule.source !== "string") return null;
  return { chromium, axeSource: axeModule.source };
}

async function auditPage(browser, deps, url, viewport, outDir, slug, { storageState = null } = {}) {
  const contextOptions = {
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: "no-preference",
    bypassCSP: true,
    hasTouch: viewport.name === "mobile",
  };
  if (storageState) contextOptions.storageState = storageState;
  const context = await browser.newContext(contextOptions);
  try {
    const page = await context.newPage();
    const consoleEntries = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) consoleEntries.push({ type: message.type(), text: message.text() });
    });
    page.on("pageerror", (error) => consoleEntries.push({ type: "error", text: String(error.message || error) }));
    const response = await page.goto(url, { waitUntil: "load", timeout: 30000 });
    if (response && response.status() >= 400) throw new Error(`HTTP ${response.status()}`);
    await page.waitForTimeout(600);
    const raw = await page.evaluate(probe);
    const deep = await page.evaluate(deepProbe);
    const screenshot = `${slug}-${viewport.name}.png`;
    await page.screenshot({ path: path.join(outDir, screenshot), fullPage: true });
    const elementsFile = `${slug}-${viewport.name}.elements.json`;
    fs.writeFileSync(path.join(outDir, elementsFile), JSON.stringify(deep.elements, null, 2) + "\n");
    const metrics = { advisory: ADVISORY, ...deep.stats, contrastUnchecked: 0, targetExceptions: {} };
    try {
      const shot = await page.screenshot({ type: "png" });
      Object.assign(metrics, await page.evaluate(pixelMetrics, shot.toString("base64")));
    } catch {}

    const findings = [];
    await page.addScriptTag({ content: deps.axeSource });
    const axeResult = await page.evaluate(
      (tags) =>
        window.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations", "incomplete"] }).then((result) => ({
          violations: result.violations,
          unchecked: result.incomplete.filter((item) => item.id === "color-contrast").reduce((total, item) => total + item.nodes.length, 0),
        })),
      AXE_TAGS,
    );
    metrics.contrastUnchecked = axeResult.unchecked;
    findings.push(...mapAxeViolations(axeResult.violations));
    findings.push(...overflowFindings(raw.overflow, viewport));
    findings.push(...clippedFindings(raw.clipped));
    findings.push(...headingSkips(raw.headings));
    findings.push(...tabularFindings(raw.tabular));
    findings.push(...minWidthFindings(raw.minWidth));
    findings.push(...brokenImageFindings(raw.brokenImages));
    const size = targetSizeFindings(deep.targets, viewport.name);
    findings.push(...size.findings);
    metrics.targetExceptions = size.exceptions;
    findings.push(...unboundFindings(deep.unbound));
    if (viewport.name === "desktop") {
      findings.push(...headingRepeatFindings(deep));
      findings.push(...navCurrentFindings(deep));
      findings.push(...hoverFindings(deep.hover));
      findings.push(...repeatedFigureFindings(deep.figures));
    }
    findings.push(...coveredFindings(await page.evaluate(coveredProbe)));
    findings.push(...clippedFindings(await page.evaluate(textCoverProbe, raw.clipped.map((item) => item.selector))));
    findings.push(...fontFindings(await fontProbe(page)));
    findings.push(...consoleFindings(consoleEntries));

    await page.evaluate(() => {
      window.__fcPrevious = null;
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    });
    const invisible = new Set();
    const obscured = [];
    const seenObscured = new Set();
    let lastActive = null;
    for (let stop = 0; stop <= FOCUS_STOPS; stop++) {
      await page.keyboard.press("Tab");
      const state = await page.evaluate(focusSnapshot, stop === FOCUS_STOPS);
      if (lastActive && state.previous && !focusIndicatorVisible(lastActive.snap, state.previous)) invisible.add(lastActive.selector);
      if (state.active?.obscuredBy && !seenObscured.has(state.active.selector)) {
        seenObscured.add(state.active.selector);
        obscured.push({ selector: state.active.selector, by: state.active.obscuredBy });
      }
      lastActive = state.active;
      if (!state.active) break;
    }
    findings.push(...obscuredFocusFindings(obscured));

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(150);
    const reducedAnimations = await page.evaluate(() => {
      const selectorOf = (el) => {
        const parts = [];
        let node = el;
        while (node && node.nodeType === 1 && node !== document.documentElement && parts.length < 4) {
          let part = node.tagName.toLowerCase();
          if (node.id) {
            parts.unshift(part + "#" + CSS.escape(node.id));
            break;
          }
          const first = node.classList[0];
          if (first) part += "." + CSS.escape(first);
          parts.unshift(part);
          node = node.parentElement;
        }
        return parts.join(" > ");
      };
      return document
        .getAnimations()
        .filter((animation) => animation.playState === "running" && animation.effect && animation.effect.target)
        .map((animation) => ({
          selector: selectorOf(animation.effect.target),
          name: animation.animationName || animation.transitionProperty || "animation",
        }));
    });
    findings.push(...motionFindings(reducedAnimations));

    return { findings: capFindings(findings), consoleEntries, screenshot, invisible, metrics, elements: deep.elements, elementsFile };
  } finally {
    await context.close();
  }
}

export function designStart(url, cwd) {
  if (/^file:/i.test(url)) {
    try {
      return path.dirname(fileURLToPath(url));
    } catch {
      return cwd;
    }
  }
  return cwd;
}

export function usage() {
  return "render-audit.mjs <url or html file>... [--routes file] [--out dir] [--json] [--sarif] [--strict] [--storage-state file] [--connect-cdp url] [--viewports mobile,tablet,desktop]";
}

export async function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const { options, errors } = parseArgs(argv);
  if (options.help) {
    io.log(usage());
    return 0;
  }
  if (errors.length) {
    io.error(`error ${errors.join("; ")}`);
    return 1;
  }
  const cwd = io.cwd || process.cwd();
  let storageStatePath = null;
  if (options.storageState) {
    storageStatePath = path.resolve(cwd, options.storageState);
    try {
      JSON.parse(fs.readFileSync(storageStatePath, "utf8"));
    } catch (error) {
      io.error(`error --storage-state: ${String(error.message).split("\n")[0]}`);
      return 1;
    }
  }
  let targets;
  try {
    const extra = options.routes ? resolveRoutes(parseRoutes(fs.readFileSync(path.resolve(cwd, options.routes), "utf8")), options.targets, cwd) : [];
    targets = [...options.targets.map((target) => toTargetUrl(target, cwd)), ...extra];
  } catch (error) {
    io.error(`error ${error.message.split("\n")[0]}`);
    return 1;
  }
  if (targets.length === 0) {
    io.error(usage());
    return 1;
  }
  const loader = io.load || loadDeps;
  const deps = await loader(cwd);
  if (!deps) {
    io.error(`The rendered audit needs Playwright and axe-core. Install: ${INSTALL} (browser build: npx playwright install chromium)`);
    return 1;
  }
  const outDir = path.resolve(cwd, options.out || ".floorcraft/render");
  fs.mkdirSync(outDir, { recursive: true });
  const report = { version: 1, generatedAt: new Date().toISOString(), targets: [] };
  const entriesByUrl = new Map();
  const failures = [];
  const used = new Set();
  let browser;
  const connectedOverCdp = Boolean(options.connectCdp);
  try {
    try {
      browser = connectedOverCdp ? await deps.chromium.connectOverCDP(options.connectCdp) : await deps.chromium.launch({ headless: true });
    } catch (error) {
      io.error(`The rendered audit could not ${connectedOverCdp ? `connect to ${options.connectCdp}` : "start Chromium"}: ${String(error.message).split("\n")[0]}.${connectedOverCdp ? "" : " Install: npx playwright install chromium"}`);
      return 1;
    }
    for (const url of targets) {
      const slug = slugFor(url, used);
      for (const name of options.viewports) {
        const viewport = VIEWPORTS[name];
        try {
          const result = await auditPage(browser, deps, url, viewport, outDir, slug, { storageState: storageStatePath });
          for (const selector of result.invisible) result.findings.push(makeFinding("FC-RENDER-02", selector, "no outline, shadow, border, background, or text change on keyboard focus"));
          const entry = { url, slug, viewport, screenshot: result.screenshot, elementsFile: result.elementsFile, elements: result.elements, metrics: result.metrics, findings: result.findings, console: result.consoleEntries };
          report.targets.push(entry);
          entriesByUrl.set(url, [...(entriesByUrl.get(url) || []), entry]);
        } catch (error) {
          failures.push(`${url} (${name}): ${String(error.message).split("\n")[0]}`);
        }
      }
    }
  } finally {
    if (browser && !connectedOverCdp) await browser.close();
  }
  for (const [url, entries] of entriesByUrl) {
    mergeAcrossViewports(entries);
    const context = loadDesignContext(designStart(url, cwd));
    for (const entry of entries) entry.findings = applyWaivers(entry.findings, context, options.strict);
  }
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2) + "\n");
  const summary = summarize(report);
  if (options.sarif) {
    io.log(JSON.stringify(renderToSarif(report, { failures }), null, 2));
  } else if (options.json) {
    io.log(JSON.stringify(report, null, 2));
  } else {
    for (const target of report.targets) {
      for (const finding of target.findings) {
        io.log(`${target.slug} ${target.viewport.name} ${finding.id} ${finding.tier} ${finding.selector || "-"} ${finding.detail}${finding.waived ? ` [waived: ${finding.waiver}]` : ""}`);
      }
    }
  }
  for (const failure of failures) io.error(`error ${failure}`);
  io.error(`\n${summary.targets} page view(s), ${summary.floor} floor, ${summary.reflex} reflex, ${summary.finish} finish. Report: ${path.join(outDir, "report.json")}`);
  if (failures.length) return 1;
  if (summary.floor || summary.reflex) return 2;
  return 0;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  runCli().then((code) => {
    process.exitCode = code;
  });
}
