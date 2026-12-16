import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { renderRules } from "../catalog/render-rules.mjs";
import {
  VIEWPORTS,
  applyWaivers,
  contrastRatioOf,
  coveredFindings,
  currentNavItem,
  firstFamily,
  focusIndicatorVisible,
  fontFindings,
  fontRendered,
  isGenericFamily,
  normalizeFamily,
  pickFontSamples,
  headingRepeatFindings,
  hoverFindings,
  mergeAcrossViewports,
  navCurrentFindings,
  normalizeLabel,
  repeatedFigureFindings,
  targetSizeFindings,
  targetSizeResults,
  unboundFindings,
  unboundValue,
  capFindings,
  makeFinding,
  headingSkips,
  loadDeps,
  mapAxeViolations,
  overflowFindings,
  parseArgs,
  parseRoutes,
  resolveRoutes,
  runCli,
  slugFor,
  summarize,
  tierOf,
  toTargetUrl,
} from "../scripts/render-audit.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = path.join(root, "fixtures", "render");

const rest = {
  outlineStyle: "none",
  outlineWidth: "0px",
  outlineColor: "rgb(0, 0, 0)",
  outlineOffset: "0px",
  boxShadow: "none",
  borderColor: "x",
  borderWidth: "1px",
  backgroundColor: "rgb(255, 255, 255)",
  color: "rgb(0, 0, 0)",
  textDecoration: "none",
};

test("render rules follow the catalog row shape and never reuse an id", () => {
  const keys = ["id", "tier", "surfaces", "detect", "message", "tell", "why", "fix", "exampleBad", "exampleGood"];
  const ids = new Set(patterns.map((rule) => rule.id));
  for (const rule of renderRules) {
    for (const key of keys) assert.ok(rule[key], `${rule.id} missing ${key}`);
    assert.equal(rule.detect, "render");
    assert.match(rule.id, /^FC-RENDER-\d\d$/);
    assert.ok(!ids.has(rule.id), `${rule.id} reused`);
    ids.add(rule.id);
  }
  assert.equal(tierOf("FC-RENDER-01"), "floor");
  assert.equal(tierOf("FC-RENDER-02"), "floor");
});

test("parseArgs reads targets, flags, and viewports", () => {
  const { options, errors } = parseArgs(["a.html", "http://x.test/", "--json", "--sarif", "--storage-state", "auth.json", "--connect-cdp", "http://127.0.0.1:9222", "--out", "o", "--viewports", "mobile,desktop", "--routes", "r.txt"]);
  assert.deepEqual(errors, []);
  assert.deepEqual(options.targets, ["a.html", "http://x.test/"]);
  assert.deepEqual(options.viewports, ["mobile", "desktop"]);
  assert.equal(options.out, "o");
  assert.equal(options.routes, "r.txt");
  assert.equal(options.storageState, "auth.json");
  assert.equal(options.connectCdp, "http://127.0.0.1:9222");
  assert.ok(options.json);
  assert.ok(options.sarif);
  assert.match(parseArgs(["--viewports", "watch"]).errors[0], /unknown viewport/);
  assert.match(parseArgs(["--bogus"]).errors[0], /unknown flag/);
  assert.match(parseArgs(["--out"]).errors[0], /needs a value/);
});

test("viewports match the contract", () => {
  assert.deepEqual(VIEWPORTS.mobile, { name: "mobile", width: 375, height: 812 });
  assert.deepEqual(VIEWPORTS.tablet, { name: "tablet", width: 768, height: 1024 });
  assert.deepEqual(VIEWPORTS.desktop, { name: "desktop", width: 1440, height: 900 });
});

test("targets and routes resolve to urls", () => {
  assert.equal(toTargetUrl("https://a.test/x", "/w"), "https://a.test/x");
  assert.equal(toTargetUrl("page.html", "/w"), "file:///w/page.html");
  assert.deepEqual(parseRoutes("# note\n/a\n\n/b\n"), ["/a", "/b"]);
  assert.deepEqual(parseRoutes('["/a", {"url": "https://b.test/"}]'), ["/a", "https://b.test/"]);
  assert.deepEqual(resolveRoutes(["/a?x=1"], ["https://app.test/home"], "/w"), ["https://app.test/a?x=1"]);
  assert.throws(() => resolveRoutes(["/zz-missing"], [], "/w"), /needs an http target/);
});

test("slugs are stable and unique", () => {
  const used = new Set();
  assert.equal(slugFor("file:///a/Broken Page.html", used), "broken-page");
  assert.equal(slugFor("file:///b/broken-page.html", used), "broken-page-2");
  assert.equal(slugFor("https://app.test/invoices?tab=open", used), "app-test-invoices-tab-open");
});

test("heading order finds skipped levels", () => {
  assert.deepEqual(headingSkips([{ level: 1, selector: "h1" }, { level: 2, selector: "h2" }, { level: 2, selector: "h2b" }]), []);
  const skipped = headingSkips([{ level: 1, selector: "h1" }, { level: 3, selector: "h3" }]);
  assert.equal(skipped.length, 1);
  assert.equal(skipped[0].id, "FC-A11Y-03");
  assert.equal(skipped[0].selector, "h3");
  assert.equal(headingSkips([{ level: 2, selector: "h2" }])[0].id, "FC-A11Y-03");
});

test("overflow and tap target helpers apply their thresholds", () => {
  assert.deepEqual(overflowFindings({ scrollWidth: 375, clientWidth: 375, offenders: [] }, VIEWPORTS.mobile), []);
  const wide = overflowFindings({ scrollWidth: 600, clientWidth: 375, offenders: [{ selector: "div.a", right: 600 }] }, VIEWPORTS.mobile);
  assert.equal(wide[0].id, "FC-RENDER-03");
  assert.match(wide[0].detail, /600px wide at 375px/);
});

const box = (selector, x, y, w, h, extra = {}) => ({ selector, x, y, w, h, inline: false, ua: false, rel: [], ...extra });

test("target size applies the WCAG 2.5.8 exceptions", () => {
  const crowded = targetSizeFindings([box("a", 0, 0, 16, 16), box("b", 20, 0, 16, 16)], "mobile");
  assert.deepEqual(crowded.findings.map((finding) => finding.selector), ["a", "b"]);
  assert.match(crowded.findings[0].detail, /^16x16 at mobile; nearest target b 20px center to center; spacing exception fails$/);
  assert.deepEqual(crowded.findings[0].viewports, ["mobile"]);

  const lone = targetSizeFindings([box("a", 100, 100, 16, 16), box("far", 300, 100, 40, 40)], "desktop");
  assert.deepEqual(lone.findings, []);
  assert.equal(lone.exceptions.spacing, 1);

  assert.deepEqual(targetSizeFindings([box("a", 0, 0, 24, 24), box("b", 24, 0, 24, 24)], "mobile").findings, []);
  assert.equal(targetSizeFindings([box("a", 0, 0, 23.5, 40), box("b", 23, 0, 40, 40)], "mobile").findings.length, 1);

  const inline = targetSizeFindings([box("a", 0, 0, 60, 14, { inline: true }), box("b", 0, 16, 16, 16)], "mobile");
  assert.equal(inline.exceptions.inline, 1);
  assert.deepEqual(inline.findings.map((finding) => finding.selector), ["b"]);
  assert.equal(targetSizeFindings([box("c", 0, 0, 13, 13, { ua: true }), box("d", 14, 0, 13, 13)], "mobile").exceptions["user-agent"], 1);

  const nested = targetSizeResults([box("outer", 0, 0, 200, 40, { rel: [1] }), box("inner", 10, 10, 16, 16, { rel: [0] })]);
  assert.equal(nested[0].exception, "spacing");
  const toolbar = targetSizeFindings([box("l1", 0, 0, 80, 20), box("l2", 0, 22, 80, 20)], "desktop");
  assert.equal(toolbar.findings.length, 2);
});

test("unbound values are whole-node or separator matches, not prose", () => {
  for (const text of ["undefined", "null", "NaN", "[object Object]", "Invalid Date", "Total: $NaN", "Hello {{name}}", "Due ${date}", "Ship: undefined", "x Invalid Date y"]) {
    assert.equal(unboundValue(text), true, text);
  }
  for (const text of ["The result is undefined behavior in C.", "Nullable fields", "", "nothing", "Not shipped"]) {
    assert.equal(unboundValue(text), false, text);
  }
  const found = unboundFindings([{ selector: "td", text: "undefined", attr: "" }, { selector: "img", text: "{{alt}}", attr: "alt" }, { selector: "p", text: "fine", attr: "" }]);
  assert.deepEqual(found.map((finding) => finding.id), ["FC-RENDER-09", "FC-RENDER-09"]);
  assert.equal(found[1].detail, 'alt="{{alt}}"');
  assert.equal(tierOf("FC-RENDER-09"), "floor");
  const many = capFindings(Array.from({ length: 30 }, () => makeFinding("FC-RENDER-09", "td", "x")));
  assert.equal(many.length, 10);
});

const nav = (items, extra = {}) => ({ selector: "nav", kind: "nav", fallback: false, items, ...extra });
const item = (text, href, extra = {}) => ({ selector: `a[${text}]`, text, href, isLink: true, hash: href.startsWith("#"), pathname: href.startsWith("/") ? href.split("#")[0] : "", ariaCurrent: false, tabSelected: false, activeClass: false, ...extra });

test("heading repeating the active nav label", () => {
  assert.equal(normalizeLabel("Queue 12"), "queue");
  assert.equal(normalizeLabel("Customers overview"), "customers");
  assert.equal(normalizeLabel("Reports, last 30 days"), "reports last days");
  assert.equal(normalizeLabel("🔧 Work Orders"), "work orders");
  const page = (h1, items, pathname = "/tickets", extra = {}) => ({ pathname, protocol: "https:", h1: h1 && { selector: "h1", text: h1, hidden: false }, navs: [nav(items)], ...extra });
  const hit = headingRepeatFindings(page("Tickets", [item("Tickets", "/tickets"), item("Reports", "/reports")]));
  assert.equal(hit.length, 1);
  assert.equal(hit[0].id, "FC-COPY-06");
  assert.equal(hit[0].detail, 'h1 "Tickets" equals current nav item a[href="/tickets"]');
  assert.equal(headingRepeatFindings(page("Queue", [item("Queue 12", "/queue", { ariaCurrent: true })], "/other")).length, 1);
  assert.equal(headingRepeatFindings(page("Customers overview", [item("Customers", "/customers", { ariaCurrent: true })], "/customers")).length, 1);
  assert.equal(headingRepeatFindings(page("Reports, last 30 days", [item("Reports", "/reports", { ariaCurrent: true })], "/reports")).length, 0);
  assert.equal(headingRepeatFindings(page("RMA-2291", [item("Returns", "/returns/2291")], "/returns/2291")).length, 0);
  assert.equal(headingRepeatFindings(page("Returns", [item("Returns", "/returns")], "/returns/2291")).length, 0);
  assert.equal(headingRepeatFindings({ ...page("Tickets", [item("Tickets", "/tickets")]), h1: { selector: "h1", text: "Tickets", hidden: true } }).length, 0);
  assert.equal(headingRepeatFindings(page(null, [item("Tickets", "/tickets")])).length, 0);
  assert.equal(currentNavItem([item("A", "/a"), item("B", "/b", { activeClass: true })], "/x").text, "B");
  assert.equal(currentNavItem([item("A", "/a")], "/x"), null);
});

test("current page not marked in navigation", () => {
  const page = (items, pathname = "/stock", extra = {}) => ({ pathname, navs: [nav(items, extra)] });
  const unmarked = navCurrentFindings(page([item("Stock", "/stock"), item("Orders", "/orders")]));
  assert.equal(unmarked.length, 1);
  assert.equal(unmarked[0].id, "FC-NAV-03");
  assert.equal(navCurrentFindings(page([item("Stock", "/stock", { ariaCurrent: true })])).length, 0);
  assert.equal(navCurrentFindings(page([item("Section", "#section"), item("Other", "#other")])).length, 0);
  assert.equal(navCurrentFindings(page([item("Orders", "/orders")])).length, 0);
  assert.equal(navCurrentFindings(page([item("Stock", "/stock"), item("Home", "/")], "/stock/item")).length, 1);
  assert.equal(navCurrentFindings(page([item("Stock", "/stock")], "/stock", { fallback: true })).length, 0);
  assert.equal(navCurrentFindings(page([item("Stock", "/stock")], "/stock", { kind: "tablist" })).length, 0);
});

test("hover, repeated figure, and covered control helpers", () => {
  assert.deepEqual(hoverFindings([{ selector: ".tile", inert: 2, total: 3 }]).map((finding) => finding.id), ["FC-MOTION-05"]);
  assert.match(hoverFindings([{ selector: ".tile", inert: 2, total: 3 }])[0].detail, /^2 of 3 matches/);
  const same = repeatedFigureFindings([
    { selector: "h1 > span", figures: ["214"], parent: 1 },
    { selector: ".tile > p", figures: ["214", "12940"], parent: 2 },
    { selector: ".chart > p", figures: ["12940"], parent: 3 },
    { selector: ".lonely", figures: ["999"], parent: 4 },
  ]);
  assert.deepEqual(same.map((finding) => finding.id), ["FC-DATA-03", "FC-DATA-03"]);
  assert.equal(tierOf("FC-DATA-03"), "finish");
  assert.deepEqual(repeatedFigureFindings([{ selector: "a", figures: ["214"], parent: 1 }, { selector: "b", figures: ["214"], parent: 1 }]), []);
  assert.deepEqual(coveredFindings([{ selector: "button.save", covered: 5, sampled: 5, by: "header" }]).map((finding) => finding.detail), ["5 of 5 points covered by header"]);
});

test("contrast severity, viewport merging, and waivers", () => {
  assert.equal(contrastRatioOf("Element has insufficient color contrast of 1.32 (foreground"), 1.32);
  const node = (message) => ({ target: ["p"], any: [{ message }] });
  const low = mapAxeViolations([{ id: "color-contrast", help: "h", nodes: [node("Element has insufficient color contrast of 1.2 (x)")] }]);
  assert.match(low[0].detail, /^severity: near-invisible; /);
  const mid = mapAxeViolations([{ id: "color-contrast", help: "h", nodes: [node("Element has insufficient color contrast of 3.2 (x)")] }]);
  assert.doesNotMatch(mid[0].detail, /near-invisible/);

  const first = targetSizeFindings([box("a", 0, 0, 16, 16), box("b", 20, 0, 16, 16)], "mobile").findings;
  const second = targetSizeFindings([box("a", 0, 0, 16, 16), box("b", 20, 0, 16, 16)], "desktop").findings;
  const entries = mergeAcrossViewports([
    { viewport: { name: "mobile" }, findings: first },
    { viewport: { name: "desktop" }, findings: [...second, makeFinding("FC-RENDER-07", "", "x")] },
  ]);
  assert.equal(entries[0].findings.length, 2);
  assert.deepEqual(entries[0].findings[0].viewports, ["mobile", "desktop"]);
  assert.match(entries[0].findings[0].detail, /^16x16 at mobile, desktop; nearest/);
  assert.deepEqual(entries[1].findings.map((finding) => finding.id), ["FC-RENDER-07"]);

  const context = { waivers: [{ id: "FC-RENDER-05", reason: "icon toolbar is equivalent" }, { id: "FC-RENDER-01", reason: "no" }] };
  const list = [makeFinding("FC-RENDER-05", "a", ""), makeFinding("FC-RENDER-01", "p", ""), makeFinding("FC-RENDER-03", "html", "")];
  const waived = applyWaivers(list, context, false);
  assert.equal(waived[0].waived, true);
  assert.equal(waived[0].waiver, "icon toolbar is equivalent");
  assert.equal(waived[1].waived, undefined);
  assert.equal(waived[2].waived, undefined);
  assert.deepEqual(applyWaivers(list, context, true), list);
  assert.equal(summarize({ targets: [{ findings: waived }] }).total, 2);
  assert.equal(parseArgs(["--strict", "a.html"]).options.strict, true);
});

test("focus indicator comparison", () => {
  assert.equal(focusIndicatorVisible({ ...rest }, rest), false);
  assert.equal(focusIndicatorVisible({ ...rest, outlineStyle: "solid", outlineWidth: "2px", outlineColor: "rgb(26, 79, 214)" }, rest), true);
  assert.equal(focusIndicatorVisible({ ...rest, outlineStyle: "solid", outlineWidth: "2px", outlineColor: "rgba(0, 0, 0, 0)" }, rest), false);
  assert.equal(focusIndicatorVisible({ ...rest, boxShadow: "rgb(0, 0, 255) 0px 0px 0px 2px" }, rest), true);
  assert.equal(focusIndicatorVisible({ ...rest, backgroundColor: "rgb(0, 0, 255)" }, rest), true);
});

test("font family helpers parse, normalise and classify names", () => {
  assert.equal(firstFamily('"Bahnschrift", sans-serif'), "Bahnschrift");
  assert.equal(firstFamily("'Avenir Next', Helvetica"), "Avenir Next");
  assert.equal(firstFamily("Charter, serif"), "Charter");
  assert.equal(firstFamily("  Inter  Tight , x"), "Inter  Tight");
  assert.equal(firstFamily(""), "");
  assert.equal(normalizeFamily('"  Avenir   NEXT "'), "avenir next");
  for (const name of ["serif", "SANS-SERIF", "system-ui", "ui-monospace", "-apple-system", "BlinkMacSystemFont", "emoji", "math", "fangsong", '"cursive"']) {
    assert.equal(isGenericFamily(name), true, name);
  }
  for (const name of ["Inter", "Bahnschrift", "Arial", "system ui"]) assert.equal(isGenericFamily(name), false, name);
});

test("fontRendered compares the declared family with what drew the text", () => {
  const platform = (familyName, extra = {}) => ({ familyName, isCustomFont: false, glyphCount: 10, ...extra });
  assert.deepEqual(fontRendered("Bahnschrift", [platform("Liberation Sans")]), { rendered: false, name: "Liberation Sans" });
  assert.equal(fontRendered('"inter"', [platform("Inter")]).rendered, true);
  assert.equal(fontRendered("Avenir  Next", [platform("avenir next")]).rendered, true);
  assert.equal(fontRendered("Arial", [platform("Liberation Sans")]).rendered, true);
  assert.equal(fontRendered("Noto Sans", [platform("Noto Sans Mono")]).rendered, false);
  assert.equal(fontRendered("Inter", [platform("Inter"), platform("Noto Sans", { glyphCount: 2 })]).rendered, true);
  assert.equal(fontRendered("Brand Sans", [platform("Brand Sans Pro File", { isCustomFont: true })], ["Brand Sans"]).rendered, true);
  assert.equal(fontRendered("brand sans", [platform("Brand Sans Pro File", { isCustomFont: true })], ["Brand Sans"]).rendered, true);
  assert.equal(fontRendered("Broken One", [platform("Other File", { isCustomFont: true })], ["Other"]).rendered, false);
  assert.equal(fontRendered("Broken One", [platform("Liberation Serif", { glyphCount: 3 }), platform("Noto Sans", { glyphCount: 9 })], []).name, "Noto Sans");
  assert.equal(fontRendered("X", [], []).name, "");
  const custom = platform("Brand Sans Bold File", { isCustomFont: true });
  assert.deepEqual(fontRendered("Brand Sans", [platform("Liberation Sans")], ["Brand Sans"]), { rendered: false, name: "Liberation Sans" });
  assert.equal(fontRendered("Brand Sans", [platform("Liberation Sans", { glyphCount: 30 }), custom], ["Brand Sans"]).rendered, true);
  assert.equal(fontRendered("Brand Sans", [custom], []).rendered, false);
  assert.equal(fontRendered("Brand Sans", [platform("Other Face", { isCustomFont: true })], ["Brand Sans", "Other Face"]).rendered, false);
});

test("font samples cover the body, the heading and other families, capped", () => {
  const item = (selector, fontFamily, textLength, extra = {}) => ({ index: 0, selector, fontFamily, fontSize: 16, textLength, tag: "p", heading: false, ...extra });
  const picked = pickFontSamples([
    item("h1", '"Futura", sans-serif', 8, { tag: "h1", heading: true, fontSize: 40 }),
    item("p.a", '"Bahnschrift", sans-serif', 400),
    item("p.b", '"Bahnschrift", sans-serif', 90),
    item("small", "system-ui", 20),
    item("code", '"Fira Code", monospace', 30),
  ]);
  assert.deepEqual(picked.map((sample) => [sample.selector, sample.declared]), [["p.a", "Bahnschrift"], ["h1", "Futura"], ["code", "Fira Code"]]);
  assert.deepEqual(pickFontSamples([item("p", "system-ui, sans-serif", 100)]), []);
  const many = Array.from({ length: 10 }, (_, n) => item(`p.n${n}`, `"Face ${n}", serif`, 10 + n));
  assert.equal(pickFontSamples(many).length, 6);
  assert.equal(pickFontSamples(many, 3).length, 3);
});

test("font findings name the declared and the rendered face and merge across viewports", () => {
  const found = fontFindings([
    { selector: "body", declared: "Bahnschrift", rendered: false, name: "Liberation Sans" },
    { selector: "h1", declared: "Futura", rendered: false, name: "" },
    { selector: "p", declared: "Inter", rendered: true, name: "Inter" },
  ]);
  assert.deepEqual(found.map((finding) => finding.detail), ['declared "Bahnschrift", rendered "Liberation Sans"', 'declared "Futura", rendered a fallback']);
  assert.equal(found[0].id, "FC-RENDER-11");
  assert.equal(found[0].tier, "reflex");
  const entries = ["mobile", "desktop"].map((name, n) => ({
    viewport: { name },
    findings: [makeFinding("FC-RENDER-11", n ? "main > p" : "body", 'declared "Bahnschrift", rendered "Liberation Sans"')],
  }));
  mergeAcrossViewports(entries);
  assert.equal(entries[0].findings.length, 1);
  assert.deepEqual(entries[0].findings[0].viewports, ["mobile", "desktop"]);
  assert.equal(entries[1].findings.length, 0);
});

test("axe violations map to rule ids and skip target-size", () => {
  const node = (target, message) => ({ target, any: [{ message }] });
  const found = mapAxeViolations([
    { id: "color-contrast", help: "h", nodes: [node(["p"], "ratio 1.9")] },
    { id: "html-has-lang", help: "lang", nodes: [node(["html"], "no lang")] },
    { id: "target-size", help: "size", nodes: [node(["a"], "small")] },
  ]);
  assert.deepEqual(found.map((finding) => finding.id), ["FC-RENDER-01", "FC-RENDER-08"]);
  assert.equal(found[0].tier, "floor");
  assert.match(found[1].detail, /^html-has-lang:/);
});

test("summarize counts by tier", () => {
  const report = { targets: [{ findings: [{ tier: "floor" }, { tier: "reflex" }] }, { findings: [{ tier: "finish" }] }] };
  assert.deepEqual(summarize(report), { targets: 2, floor: 1, reflex: 1, finish: 1, total: 3 });
});

test("missing dependencies print one install line and exit 1", async () => {
  const lines = [];
  const code = await runCli(["x.html"], { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: os.tmpdir(), load: async () => null });
  assert.equal(code, 1);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /npm install --no-save playwright axe-core/);
});

test("no targets and bad flags exit 1 without loading a browser", async () => {
  const io = { log() {}, error() {}, cwd: os.tmpdir(), load: async () => assert.fail("loaded deps") };
  assert.equal(await runCli([], io), 1);
  assert.equal(await runCli(["--viewports", "watch", "a.html"], io), 1);
  assert.equal(await runCli(["--storage-state", "no-such-auth.json", "a.html"], io), 1);
  assert.equal(await runCli(["--help"], io), 0);
});

const deps = await loadDeps(process.cwd());
const skip = deps ? false : "Playwright or axe-core is not importable. Run: npm install --no-save playwright axe-core";

test("browser audit of the fixtures", { skip, timeout: 240000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fc-render-"));
  const lines = [];
  const io = { log: (line) => lines.push(line), error: (line) => lines.push(line), cwd: process.cwd() };
  try {
    const cleanCode = await runCli([path.join(fixtures, "clean.html"), "--out", path.join(out, "clean")], io);
    const cleanReport = JSON.parse(fs.readFileSync(path.join(out, "clean", "report.json"), "utf8"));
    assert.equal(cleanReport.version, 1);
    assert.equal(cleanReport.targets.length, 3);
    const cleanFound = cleanReport.targets.flatMap((target) => target.findings);
    assert.deepEqual(cleanFound, []);
    assert.equal(cleanCode, 0);
    const desktopClean = cleanReport.targets.find((target) => target.viewport.name === "desktop");
    assert.equal(desktopClean.elements.filter((el) => el.role === "row").length, 3);

    const brokenCode = await runCli([path.join(fixtures, "broken.html"), "--out", path.join(out, "broken")], io);
    assert.equal(brokenCode, 2);
    const report = JSON.parse(fs.readFileSync(path.join(out, "broken", "report.json"), "utf8"));
    assert.deepEqual(report.targets.map((target) => target.viewport.name), ["mobile", "tablet", "desktop"]);
    for (const target of report.targets) {
      assert.equal(target.slug, "broken");
      assert.equal(target.screenshot, `broken-${target.viewport.name}.png`);
      assert.ok(fs.statSync(path.join(out, "broken", target.screenshot)).size > 0);
      for (const finding of target.findings) {
        const extra = Object.keys(finding).filter((key) => !["detail", "id", "message", "selector", "tier"].includes(key));
        assert.ok(extra.every((key) => ["viewports", "waived", "waiver"].includes(key)), extra.join());
      }
      assert.ok(target.elements.length > 0 && target.elements.length <= 300);
      assert.equal(target.elementsFile, `broken-${target.viewport.name}.elements.json`);
      assert.ok(fs.existsSync(path.join(out, "broken", target.elementsFile)));
      assert.equal(target.metrics.advisory, "advisory, not validated for product UI");
      assert.equal(typeof target.metrics.edgeDensity, "number");
      assert.equal(typeof target.metrics.colorfulness, "number");
      for (const key of ["largestToBodyRatio", "graphicCount", "borderedBoxes", "shadowedBoxes"]) assert.equal(typeof target.metrics[key], "number", key);
      assert.ok(target.console.some((entry) => entry.type === "error"));
    }
    const ids = new Set(report.targets.flatMap((target) => target.findings.map((finding) => finding.id)));
    const expected = [
      "FC-RENDER-01", "FC-RENDER-02", "FC-RENDER-03", "FC-RENDER-04", "FC-RENDER-05", "FC-RENDER-06", "FC-RENDER-07", "FC-RENDER-08",
      "FC-A11Y-03", "FC-TYPE-06", "FC-LAYOUT-01",
    ];
    assert.deepEqual(expected.filter((id) => !ids.has(id)), []);
    const mobile = report.targets[0].findings.map((finding) => finding.id);
    const desktop = report.targets[2].findings.map((finding) => finding.id);
    assert.ok(mobile.includes("FC-RENDER-05"));
    assert.ok(!desktop.includes("FC-RENDER-05"));
    const size = report.targets[0].findings.find((finding) => finding.id === "FC-RENDER-05");
    assert.ok(size.viewports.includes("mobile"));
    const first = report.targets[0].elements[0];
    assert.deepEqual(Object.keys(first), ["n", "selector", "tag", "role", "name", "rect"]);
    assert.equal(first.n, 1);

    const missing = await runCli([path.join(fixtures, "does-not-exist.html"), "--out", path.join(out, "missing"), "--viewports", "desktop"], io);
    assert.equal(missing, 1);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

const pairs = [
  ["target-size", "FC-RENDER-05"],
  ["unbound", "FC-RENDER-09"],
  ["nav", "FC-COPY-06"],
  ["nav", "FC-NAV-03"],
  ["hover", "FC-MOTION-05"],
  ["figures", "FC-DATA-03"],
  ["covered", "FC-RENDER-10"],
  ["font", "FC-RENDER-11"],
  ["text-spill", "FC-RENDER-04"],
  ["text-cover", "FC-RENDER-04"],
  ["broken-image", "FC-RENDER-12"],
  ["focus-obscured", "FC-RENDER-13"],
];

test("each rendered rule fires on its bad fixture and stays quiet on its good one", { skip, timeout: 280000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fc-render-pairs-"));
  const io = { log() {}, error() {}, cwd: process.cwd() };
  const idsFor = async (name) => {
    await runCli([path.join(fixtures, `${name}.html`), "--out", path.join(out, name)], io);
    const report = JSON.parse(fs.readFileSync(path.join(out, name, "report.json"), "utf8"));
    return new Set(report.targets.flatMap((target) => target.findings.map((finding) => finding.id)));
  };
  try {
    const cache = new Map();
    const lookup = async (name) => {
      if (!cache.has(name)) cache.set(name, await idsFor(name));
      return cache.get(name);
    };
    for (const [family, id] of pairs) {
      const bad = await lookup(`${family}-bad`);
      const good = await lookup(`${family}-good`);
      assert.ok(bad.has(id), `${family}-bad should fire ${id}`);
      assert.ok(!good.has(id), `${family}-good should not fire ${id}`);
    }
    const loadedFont = await lookup("font-loaded-good");
    assert.ok(!loadedFont.has("FC-RENDER-11"), "a face from a working @font-face should not fire FC-RENDER-11");
    const missingWeight = await lookup("font-weight-missing-bad");
    assert.ok(missingWeight.has("FC-RENDER-11"), "a family whose sampled weight fails to load should fire FC-RENDER-11 even when another weight loaded");
    const brokenFace = await lookup("font-broken-face-bad");
    assert.ok(brokenFace.has("FC-RENDER-11"), "a @font-face whose file fails to load should fire FC-RENDER-11");
    const fontReport = JSON.parse(fs.readFileSync(path.join(out, "font-bad", "report.json"), "utf8"));
    const fontFinding = fontReport.targets.flatMap((target) => target.findings).find((finding) => finding.id === "FC-RENDER-11");
    assert.match(fontFinding.detail, /^declared "Fcnotinstalled Grotesk", rendered "[^"]+"$/);
    assert.deepEqual(fontFinding.viewports, ["mobile", "tablet", "desktop"]);
    assert.equal(fontReport.targets.flatMap((target) => target.findings).filter((finding) => finding.id === "FC-RENDER-11").length, 1);
    const detailsOf = (name) => JSON.parse(fs.readFileSync(path.join(out, name, "report.json"), "utf8")).targets.flatMap((target) => target.findings).filter((finding) => finding.id === "FC-RENDER-04").map((finding) => `${finding.selector} ${finding.detail}`);
    const spilled = detailsOf("text-spill-bad");
    assert.ok(spilled.some((line) => /div\.card:nth-of-type\(1\) spill: 1 text run inside extend up to 50px past its edge, first "6 of 14"$/.test(line)), spilled.join("\n"));
    const hidden = detailsOf("text-cover-bad");
    assert.ok(hidden.some((line) => / covered: 1 text run covered by \S.*div\.card:nth-of-type\(2\), first "On track"$/.test(line)), hidden.join("\n"));
    const waivedDir = path.join(out, "waive");
    fs.mkdirSync(waivedDir);
    fs.copyFileSync(path.join(fixtures, "target-size-bad.html"), path.join(waivedDir, "page.html"));
    fs.writeFileSync(path.join(waivedDir, "DESIGN.md"), "# Design\n\n## Waivers\n\n- FC-RENDER-05: icon pair is covered by an equivalent menu\n");
    const code = await runCli([path.join(waivedDir, "page.html"), "--out", path.join(waivedDir, "out")], io);
    assert.equal(code, 0);
    const waived = JSON.parse(fs.readFileSync(path.join(waivedDir, "out", "report.json"), "utf8")).targets.flatMap((target) => target.findings);
    assert.ok(waived.length > 0 && waived.every((finding) => finding.waived && finding.waiver));
    const strict = await runCli([path.join(waivedDir, "page.html"), "--strict", "--out", path.join(waivedDir, "strict")], io);
    assert.equal(strict, 2);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("advisory metrics match a fixture with known values", { skip, timeout: 120000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fc-render-metrics-"));
  const io = { log() {}, error() {}, cwd: process.cwd() };
  try {
    await runCli([path.join(fixtures, "metrics-known.html"), "--out", out, "--viewports", "desktop"], io);
    const report = JSON.parse(fs.readFileSync(path.join(out, "report.json"), "utf8"));
    assert.equal(report.targets.length, 1);
    const { metrics } = report.targets[0];
    assert.equal(metrics.largestToBodyRatio, 3);
    assert.equal(metrics.borderedBoxes, 2);
    assert.equal(metrics.shadowedBoxes, 1);
    assert.equal(metrics.graphicCount, 1);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("finish-only findings exit 0 while floor and reflex exit 2", { skip, timeout: 120000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fc-render-finish-"));
  const io = { log() {}, error() {}, cwd: process.cwd() };
  try {
    const code = await runCli([path.join(fixtures, "figures-bad.html"), "--out", out, "--viewports", "desktop"], io);
    const report = JSON.parse(fs.readFileSync(path.join(out, "report.json"), "utf8"));
    const findings = report.targets.flatMap((target) => target.findings);
    assert.ok(findings.some((finding) => finding.id === "FC-DATA-03" && finding.tier === "finish"));
    assert.equal(findings.every((finding) => finding.tier === "finish"), true);
    assert.equal(code, 0);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("runCli resolves --routes over local files and http and writes matching --json stdout", { skip, timeout: 120000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fc-render-routes-"));
  const cleanHtml = fs.readFileSync(path.join(fixtures, "clean.html"), "utf8");
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(cleanHtml);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    const fileRoutes = path.join(out, "file-routes.txt");
    fs.writeFileSync(fileRoutes, `# local fixture routes\n${path.join(fixtures, "clean.html")}\n`);
    const fileOut = [];
    const fileCode = await runCli(["--routes", fileRoutes, "--out", path.join(out, "file-out"), "--viewports", "desktop", "--json"], {
      log: (line) => fileOut.push(line),
      error() {},
      cwd: process.cwd(),
    });
    assert.equal(fileCode, 0);
    const fileJson = JSON.parse(fileOut.join("\n"));
    const writtenFile = JSON.parse(fs.readFileSync(path.join(out, "file-out", "report.json"), "utf8"));
    assert.deepEqual(fileJson, writtenFile);
    assert.equal(fileJson.targets.length, 1);

    const httpRoutes = path.join(out, "http-routes.json");
    fs.writeFileSync(httpRoutes, JSON.stringify(["/invoices", { path: "/clients" }]));
    const httpOut = [];
    const httpCode = await runCli([`http://127.0.0.1:${port}/`, "--routes", httpRoutes, "--out", path.join(out, "http-out"), "--viewports", "desktop", "--json"], {
      log: (line) => httpOut.push(line),
      error() {},
      cwd: process.cwd(),
    });
    assert.equal(httpCode, 0);
    const httpJson = JSON.parse(httpOut.join("\n"));
    const writtenHttp = JSON.parse(fs.readFileSync(path.join(out, "http-out", "report.json"), "utf8"));
    assert.deepEqual(httpJson, writtenHttp);
    assert.deepEqual(httpJson.targets.map((target) => new URL(target.url).pathname), ["/", "/invoices", "/clients"]);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("runCli supports --storage-state for authenticated pages and --sarif output", { skip, timeout: 120000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fc-render-auth-"));
  const cleanHtml = fs.readFileSync(path.join(fixtures, "clean.html"), "utf8");
  const server = http.createServer((req, res) => {
    if ((req.headers.cookie || "").includes("fc_session=ok")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(cleanHtml);
    } else {
      res.writeHead(401, { "content-type": "text/plain" });
      res.end("Unauthorized");
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    const url = `http://127.0.0.1:${port}/dashboard`;
    const unauth = await runCli([url, "--out", path.join(out, "unauth"), "--viewports", "desktop"], { log() {}, error() {}, cwd: process.cwd() });
    assert.equal(unauth, 1);

    const authFile = path.join(out, "auth.json");
    fs.writeFileSync(
      authFile,
      JSON.stringify({
        cookies: [{ name: "fc_session", value: "ok", domain: "127.0.0.1", path: "/", httpOnly: false, secure: false, sameSite: "Lax" }],
        origins: [],
      }),
    );
    const sarifOut = [];
    const authed = await runCli([url, "--storage-state", authFile, "--out", path.join(out, "authed"), "--viewports", "desktop", "--sarif"], {
      log: (line) => sarifOut.push(line),
      error() {},
      cwd: process.cwd(),
    });
    assert.equal(authed, 0);
    const sarif = JSON.parse(sarifOut.join("\n"));
    assert.equal(sarif.version, "2.1.0");
    assert.deepEqual(sarif.runs[0].results, []);
    assert.equal(sarif.runs[0].invocations[0].executionSuccessful, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(out, { recursive: true, force: true });
  }
});
