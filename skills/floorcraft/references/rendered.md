# Rendered audit

The static detector reads source. It cannot see contrast after opacity and overlays, a clipped label, a focus ring that was removed, or a table that scrolls sideways on a phone. `render-audit.mjs` loads the real page in headless Chromium and checks those.

## When to run it

| Moment | Run it |
|---|---|
| A screen is built or restyled and it serves from a dev server or a static file | Yes, before handoff |
| Audit or critique of a live screen | Yes, after the detector |
| A change touches only copy, tokens with no UI, or server code | No |
| No Playwright in the project | Use the fallback below |

Run the detector first. It is faster and its findings are line-accurate. The rendered audit confirms what the code produced.

## Install

```
npm install --no-save playwright axe-core
npx playwright install chromium
```

If either package is missing the command prints one line with the install command and exits 1. Nothing is added to `package.json`.

## Run

```
node <skill>/scripts/render-audit.mjs http://localhost:3000/invoices
node <skill>/scripts/render-audit.mjs dist/index.html fixtures/render/broken.html
node <skill>/scripts/render-audit.mjs http://localhost:3000 --routes routes.txt --viewports mobile,desktop --out .floorcraft/render
```

| Flag | Meaning |
|---|---|
| `--routes file` | One URL or html path per line, or a JSON array. A line starting with `/` joins to the first `http` target. `#` starts a comment line. |
| `--out dir` | Output directory. Default `.floorcraft/render`. |
| `--json` | Print the report to stdout as well as writing it. |
| `--sarif` | Print a SARIF 2.1.0 report to stdout for GitHub Code Scanning. |
| `--strict` | Ignore DESIGN.md waivers. |
| `--storage-state file` | Load a Playwright storageState JSON file for authenticated pages (cookies and localStorage). |
| `--connect-cdp url` | Attach to an already running Chromium instance over CDP without closing it on exit. |
| `--viewports list` | Any of `mobile` (375x812), `tablet` (768x1024), `desktop` (1440x900). Default all three. |

| Exit | Meaning |
|---|---|
| 0 | No floor or reflex findings (finish findings may still be reported). |
| 2 | One or more unwaived floor or reflex findings. |
| 1 | A target did not load, a flag was wrong, or Playwright, axe-core, or Chromium is missing. |

Screenshots and layout probes load with default `prefers-reduced-motion: no-preference`, then the audit switches media emulation to `prefers-reduced-motion: reduce` to check `FC-RENDER-06`. Viewport sizes are emulated, not a mobile user agent. For pages behind a login, pass `--storage-state <file>` or attach to an authenticated browser with `--connect-cdp <url>`.

## The report

`report.json` has one entry per target and viewport. Each entry names a screenshot in the same directory, `<slug>-<viewport>.png`, taken full page.

```
{ version, generatedAt, targets: [{ url, slug, viewport, screenshot, elementsFile, elements, metrics, findings: [{ id, tier, message, selector, detail, viewports?, waived?, waiver? }], console: [{ type, text }] }] }
```

`viewports` lists every viewport where a merged finding (FC-RENDER-05, 09, 10, 11, 12, 13) appeared. It is kept once, on the first viewport that had it. `waived` and `waiver` are set when DESIGN.md waives the rule under `## Waivers` (`- FC-RENDER-05: reason`). A waived finding stays in the report and does not count toward the exit code. Floor findings cannot be waived, and `--strict` ignores waivers.

### Element map

`elements` is an array of `{ n, selector, tag, role, name, rect: { x, y, w, h } }`, numbered `n` from 1 in document order, at most 300 per target and viewport. It holds visible interactive elements, headings, and text blocks that hold a figure. `rect` is in page coordinates, so it lines up with the full-page screenshot. The same array is written next to the screenshot as `<slug>-<viewport>.elements.json`. A judge cites an element as `#n`.

### Metrics

`metrics` per target and viewport is labeled `advisory, not validated for product UI`. It is never a finding. Fields: `edgeDensity`, `colorfulness`, `distinctLeftEdges`, `distinctRadii`, `distinctFontSizes`, `distinctSpacing`, `contrastUnchecked`, and `targetExceptions` (counts of inline, user-agent and spacing passes for FC-RENDER-05). `largestToBodyRatio` (largest visible text size divided by the font size that carries the most text characters in total, sizes rounded to 0.5px, two decimals), `graphicCount` (visible img, picture, svg, canvas and video, and elements with a background image or gradient, each over 48 by 48), `borderedBoxes` (visible block containers over 120 by 40 with a visible border on all four sides) and `shadowedBoxes` (the same containers with a box-shadow). Edge density and colorfulness are computed on the first viewport screenshot scaled to at most 480px wide. `contrastUnchecked` counts axe color-contrast items it could not decide, such as text over images, gradients or blur. Look at those elements by eye.

Read it in this order:

1. Floor findings. Contrast, invisible focus and unbound values. Fix these before anything else.
2. Reflex findings. Overflow, clipping, target size, covered controls, motion, console errors, other axe rules, heading and nav copy.
3. Finish findings. Heading order, tabular figures, flex truncation, repeated figures.
4. Open the screenshots for any finding you cannot place from the selector.

The selector is a short path of up to four ancestors. The detail carries the numbers: the contrast ratio, the width that overflowed, the size of the tap target.

## Checks

| Rule | Tier | Check |
|---|---|---|
| `FC-RENDER-01` | floor | axe color-contrast, WCAG 2 AA. A ratio under 1.5 adds `severity: near-invisible` to the detail. |
| `FC-RENDER-02` | floor | Tab through the first 10 stops. No outline, shadow, border, background, color, or underline change on focus. |
| `FC-RENDER-03` | reflex | The document is wider than the viewport. The detail names the widest elements. |
| `FC-RENDER-04` | reflex | Text clipped by `overflow: hidden` without an ellipsis, text that spills its box, text drawn over other text. Also text that runs more than 2px past the side of an ancestor that paints a background, side border or shadow (one finding per box), and text with a sample point under an unrelated element that paints (one finding per covering element). The covered test scrolls the whole page. It skips covers that are fixed or sticky, text with `pointer-events: none`, and boxes moved by absolute position, a transform or a negative margin. |
| `FC-RENDER-05` | reflex | Every viewport. Target under 24 by 24 CSS pixels (WCAG 2.5.8) with another target inside a 24px circle around it. Exceptions that pass: inline in running text, a default checkbox or radio, and enough spacing. A wrapping label counts as part of an input. Equivalent and essential targets cannot be detected, so waive them. |
| `FC-RENDER-06` | reflex | An animation is still running after load under reduced motion. |
| `FC-RENDER-07` | reflex | `console.error` or an uncaught exception. |
| `FC-RENDER-08` | reflex | Any other axe rule tagged WCAG 2 A, 2 AA, 2.1 A, 2.1 AA, or 2.2 AA. The detail starts with the axe rule id. |
| `FC-RENDER-09` | floor | Text or an `alt`, `title`, `aria-label` or `placeholder` that is exactly `undefined`, `null`, `NaN`, `[object Object]` or `Invalid Date`, holds `[object Object]` or `Invalid Date`, follows a currency sign or `: ` as `undefined`, `null` or `NaN`, or holds a raw `{{x}}` or `${x}` template. Code blocks and form fields are skipped. Ten per page at most. |
| `FC-RENDER-10` | reflex | A visible control in the first screen where 3 of 5 sampled points land on another element. The detail names the covering element. Controls outside an open modal are skipped. |
| `FC-RENDER-11` | reflex | The first family in `font-family` is a name, not a system keyword, and the browser drew the text in another face. Sampled: the element with the most text, the first h1 or largest heading, and other distinct first families, at most 6. Chromium reports the face that drew each sampled element. A family counts as rendered when an installed font with that name drew the text, or when a web font drew it and a loaded `@font-face` carries the name. A face that loaded for another weight does not pass text drawn in a fallback. The audit waits up to 3 seconds for fonts to finish loading first. Arial, Helvetica, Times New Roman and Courier New also pass when their metric-compatible twins drew it. One finding per declared family. The detail reads `declared "X", rendered "Y"`. |
| `FC-RENDER-12` | floor | A visible `img` element finished loading with `naturalWidth === 0` (broken asset or missing image). |
| `FC-RENDER-13` | reflex | During the keyboard Tab walk, a focused control is covered at its center by an unrelated `fixed` or `sticky` element (WCAG 2.2 SC 2.4.11). |
| `FC-COPY-06` | reflex | Desktop only. The page h1 equals the current nav item after lowercasing and dropping digits, symbols and a trailing overview, list, page, management or all. Current means `aria-current`, a selected tab, a link to this path, or an `active`, `current` or `selected` class. A sidebar built as `aside` with three or more links counts as navigation. Skipped for a hidden h1 and for record routes. |
| `FC-NAV-03` | reflex | Desktop only. A link in a `nav` points at this path, or is the longest path prefix of it, and has no `aria-current`. Hash-only links are ignored. |
| `FC-MOTION-05` | reflex | Desktop only. A `:hover` rule that sets `transform`, `translate`, `scale` or a `box-shadow` matches an element with no link, button, tab or similar around it and no pointer cursor. |
| `FC-DATA-03` | finish | Desktop only, first screen. The same figure of three or more digits is printed in two elements that do not share a parent. Table cells, `tfoot`, `dl`, pagination text, dates and times are skipped. |
| `FC-A11Y-03` | finish | Heading level skipped. |
| `FC-TYPE-06` | finish | A table column of two or more figures without tabular numerals. Monospace fonts pass. |
| `FC-LAYOUT-01` | finish | A flex child holding truncating text, with `min-width: auto`, and the row spills. |

Contrast, focus and unbound values are floor because a person cannot work around them. The rest are reflex because a human decides whether the sideways scroll or the small target matters on that screen.

Limits: axe cannot judge contrast over images or gradients and reports those as incomplete. They are counted in `metrics.contrastUnchecked`, not listed. Focus is checked on the first 10 stops only. A finding repeated at all three viewports is one defect, not three: FC-RENDER-05, 09, 10 and 11 are merged across viewports. FC-RENDER-11 reads the platform font through a DevTools session, so it needs Chromium and stays quiet when that session fails. Its result depends on the fonts installed where the audit runs. A face that ships with one operating system, such as Segoe UI, Georgia, Trebuchet MS or Palatino, fires on a machine without it. That is what a visitor on such a machine sees, and it is not proof the face fails everywhere. When a per-platform stack is the choice, start it with `system-ui` or waive the finding. A fallback that happens to carry the declared name counts as rendered. Text inside shadow roots and iframes is not sampled.

Target size note: the 24px minimum is the WCAG 2.2 AA floor at every screen size. 44px is the optional AAA target (SC 2.5.5). A study of one-handed thumb use (Parhi 2006) put comfortable targets near 29 to 36 CSS px on one device class. That is context, not a threshold.

## Must not be gated on

These measures have no validated cutoff for product UI. Report them, never fail a build on them.

| Measure | Why not |
|---|---|
| Clutter, edge density, colorfulness | Correlations are with beauty ratings of websites, not with task success in tools. No study gives a cutoff. |
| White space, symmetry, balance, alignment and overlap scores from layout generation (PLay, LayoutPrompter, LayoutGAN++) | Shown to be gameable. Never validated as interface quality. |
| A sameness or homogeneity score (DHI, UIClip or CLIP similarity, judge similarity) | Corpus-level measures across many outputs. Not a per-page defect and unvalidated per page. |
| Element counts | No study. |
| Thumb-size numbers (Parhi) | One study. SC 2.5.8 is the standard. |
| Any prototypicality signal | Prototypical layouts are rated more beautiful at first glance (Tuch 2012), so looking standard is not a defect. |

## Fixtures

Each pair under `fixtures/render/` has one page that fires the rule and one that does not. The test asserts both.

| Pair | Rule |
|---|---|
| `target-size-bad.html`, `target-size-good.html` | FC-RENDER-05 |
| `unbound-bad.html`, `unbound-good.html` | FC-RENDER-09 |
| `nav-bad.html`, `nav-good.html` | FC-COPY-06 and FC-NAV-03 |
| `hover-bad.html`, `hover-good.html` | FC-MOTION-05 |
| `figures-bad.html`, `figures-good.html` | FC-DATA-03 |
| `covered-bad.html`, `covered-good.html` | FC-RENDER-10 |
| `text-spill-bad.html`, `text-spill-good.html` | FC-RENDER-04, a row wider than its painted card |
| `text-cover-bad.html`, `text-cover-good.html` | FC-RENDER-04, text under the next card; the passing page has a stretched link, a floating label, a caption over a picture and a sticky bar |
| `font-bad.html`, `font-good.html` | FC-RENDER-11 |
| `font-broken-face-bad.html` | FC-RENDER-11, a `@font-face` whose file fails to load |
| `font-loaded-good.html` | FC-RENDER-11, a face from a working `@font-face` passes |
| `font-weight-missing-bad.html` | FC-RENDER-11, the bold face loads and the regular face file is missing |
| `metrics-known.html` | Advisory metrics with known values: ratio 3, two bordered boxes, one shadowed box, one graphic |

## Fallback for hosts with a browser tool

When Playwright is not installable, use the browser tool the host already has. Checked against the tool references on 2026-12-07 (Chrome DevTools MCP 1.15.0, Playwright MCP 0.0.86). Names change between releases, so list the server's tools first.

Chrome DevTools MCP, https://github.com/ChromeDevTools/chrome-devtools-mcp

| Need | Tool |
|---|---|
| Open the page | `navigate_page` |
| Set the viewport | `resize_page`, or `emulate` |
| Accessibility audit | `lighthouse_audit` (covers accessibility, SEO, best practices, not performance) |
| Console errors | `list_console_messages` |
| Computed styles of one element | `get_css_styles` |
| Run a check in the page | `evaluate_script` |
| Screenshot or text tree | `take_screenshot`, `take_snapshot` |

Playwright MCP, https://github.com/microsoft/playwright-mcp

| Need | Tool |
|---|---|
| Open the page | `browser_navigate` |
| Set the viewport | `browser_resize` |
| Accessibility tree | `browser_snapshot` |
| Screenshot | `browser_take_screenshot` |
| Keyboard tabbing | `browser_press_key` |
| Reduced motion | `browser_emulate_media` |
| Console errors | `browser_console_messages` |
| Run a check in the page | `browser_evaluate` |

Fallback steps:

1. Load the page at 375 and 1440 wide. Take a screenshot at each.
2. Run the accessibility audit, or take a snapshot and read the roles and names.
3. Press Tab ten times. Screenshot or read the computed outline after each stop.
4. Evaluate `document.documentElement.scrollWidth > document.documentElement.clientWidth` at each width.
5. Read the console messages.
6. Record each miss with the same rule ids and tiers as the table above. Say in the report that the rendered checks ran by hand and which ones were skipped.
