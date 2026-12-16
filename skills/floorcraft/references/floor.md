# Rules

This is the index. Do not read the whole catalog. Find the rule in the table, then open its section in the tier file. Existing project tokens override a rule when DESIGN.md allowlists the exception.

97 rules: 20 floor, 59 reflex, 18 finish (57 static, 24 judge, 16 rendered).

## How tiers work

| Tier | Meaning | Detector |
|---|---|---|
| floor | Never ships. Not waivable. | Fails the run. |
| reflex | A default models reach for. Fix it or waive it in DESIGN.md with a reason. | Fails the run unless waived. |
| finish | Craft. Answered in critique. | Does not fail. |

Check says who finds it. Static is the detector. Judge is a reader of the screen or the code during audit and critique. Render needs a browser.

## Files

- [floor/floor.md](floor/floor.md): Floor rules never ship. A waiver in DESIGN.md does not cover them.
- [floor/reflex.md](floor/reflex.md): Reflex rules are defaults a model falls into. DESIGN.md can waive one with a reason.
- [floor/finish.md](floor/finish.md): Finish rules are craft. They are answered in critique and do not fail the detector.
- [rendered.md](rendered.md): rules that need a browser.
- [judge.md](judge.md): how judge rules become verdicts.
- `catalog/rubrics.mjs`: the yes or no question the judge asks for each rule.

## Every rule

| Id | Tier | Check | Rubric | Tell |
|---|---|---|---|---|
| [FC-COLOR-01](floor/floor.md#fc-color-01) | floor | static | no | A purple, violet, fuchsia, or indigo gradient running into blue, cyan, or pink. |
| [FC-COLOR-02](floor/floor.md#fc-color-02) | floor | static | no | A frosted panel: backdrop blur plus a translucent fill, used as a surface. |
| [FC-COLOR-03](floor/reflex.md#fc-color-03) | reflex | static | no | Pure #fff or #000 in a component, outside a token file. |
| [FC-ICON-01](floor/floor.md#fc-icon-01) | floor | static | no | An emoji standing in for an icon. |
| [FC-NEST-01](floor/floor.md#fc-nest-01) | floor | static | no | A rounded, bordered, or shadowed container inside another one. |
| [FC-MOTION-01](floor/floor.md#fc-motion-01) | floor | static | no | transition: all, or the Tailwind transition-all utility. |
| [FC-MOTION-02](floor/floor.md#fc-motion-02) | floor | static | no | A transition on width, height, top, or left. |
| [FC-MOTION-03](floor/floor.md#fc-motion-03) | floor | static | no | A @keyframes rule in a file that never mentions prefers-reduced-motion. |
| [FC-A11Y-01](floor/floor.md#fc-a11y-01) | floor | static | no | outline-none, outline: none, or outline-0 without a focus-visible replacement on that class. |
| [FC-A11Y-02](floor/floor.md#fc-a11y-02) | floor | static | no | A button whose only content is an icon or an emoji, with no accessible name. |
| [FC-HONEST-01](floor/floor.md#fc-honest-01) | floor | static | no | A placeholder person, company, scaffold identity, or a trusted-by claim. |
| [FC-HONEST-02](floor/floor.md#fc-honest-02) | floor | static | no | Success copy such as “You're on the list” in a file that never sends a request. |
| [FC-COPY-01](floor/floor.md#fc-copy-01) | floor | static | no | Buzzwords: seamless, supercharge, empower, next-generation, world-class, and the same family. |
| [FC-TYPE-01](floor/reflex.md#fc-type-01) | reflex | static | no | Small type set in uppercase with wide letter-spacing. |
| [FC-TYPE-02](floor/floor.md#fc-type-02) | floor | static | no | A single italic, bold, or colored word inside a heading. |
| [FC-CHROME-01](floor/floor.md#fc-chrome-01) | floor | static | no | An arrow glued to the end of Learn more, Get started, Continue, or Submit. |
| [FC-CHROME-02](floor/reflex.md#fc-chrome-02) | reflex | static | no | Metadata joined with middle dots, as in Billing · Active · USD. |
| [FC-STRUCT-01](floor/floor.md#fc-struct-01) | floor | static | no | A marketing hero, including min-h-screen, inside an admin or dashboard file. |
| [FC-STRUCT-03](floor/reflex.md#fc-struct-03) | reflex | static | no | Three equal columns, each an icon tile over a title. |
| [FC-STRUCT-04](floor/reflex.md#fc-struct-04) | reflex | static | no | Numbered markers such as 01 / 02 on content that is not a sequence. |
| [FC-STRUCT-05](floor/reflex.md#fc-struct-05) | reflex | static | no | Three or more same-sized stat cards in a grid, and nothing on the page a person can scan or select. |
| [FC-RADIUS-01](floor/reflex.md#fc-radius-01) | reflex | static | no | A radius of 20px or more, including rounded-3xl, on a container. |
| [FC-COLOR-04](floor/reflex.md#fc-color-04) | reflex | static | no | shadow-2xl, or a zero-offset glow shadow. |
| [FC-COLOR-05](floor/reflex.md#fc-color-05) | reflex | static | no | Tailwind indigo or violet in the 400–700 range used as a brand color. |
| [FC-COLOR-06](floor/reflex.md#fc-color-06) | reflex | static | no | Cream paper, a serif display face, and a terracotta accent, together. |
| [FC-COLOR-07](floor/reflex.md#fc-color-07) | reflex | static | no | A near-black field with a single acid green or lime accent. |
| [FC-COLOR-08](floor/reflex.md#fc-color-08) | reflex | static | no | Gradient text, including bg-clip-text on a gradient. |
| [FC-TYPE-03](floor/reflex.md#fc-type-03) | reflex | static | no | Inter, Roboto, Open Sans, Poppins, Lato, or Arial, unless DESIGN.md allowlists the face. |
| [FC-TYPE-04](floor/reflex.md#fc-type-04) | reflex | static | no | Monospace on a label that is also uppercase or tracked. |
| [FC-TYPE-05](floor/reflex.md#fc-type-05) | reflex | static | no | More than two font families in one file. |
| [FC-MOTION-04](floor/reflex.md#fc-motion-04) | reflex | static | no | Three or more fade-up or slide-in load animations in one file. |
| [FC-MOTION-05](floor/reflex.md#fc-motion-05) | reflex | static | no | A card, tile, or panel that rises, scales, or gains a shadow on hover, with no link, button, or click handler on it or around it. |
| [FC-MOTION-06](floor/reflex.md#fc-motion-06) | reflex | static | no | ease-in, or a bounce, on interface motion. |
| [FC-MOTION-07](floor/reflex.md#fc-motion-07) | reflex | static | no | A counter or tween component wraps a KPI, a total, or a row figure and runs it from zero, or from the last value, over a few hundred milliseconds on mount. |
| [FC-COPY-02](floor/reflex.md#fc-copy-02) | reflex | static | no | An eyebrow class or label sitting above a heading to announce it. |
| [FC-COPY-03](floor/reflex.md#fc-copy-03) | reflex | static | no | “Learn more” or “Get started” as the action. |
| [FC-ICON-02](floor/reflex.md#fc-icon-02) | reflex | static | no | An icon inside a colored rounded tile. |
| [FC-CHROME-03](floor/reflex.md#fc-chrome-03) | reflex | static | no | A 8px colored dot used as a status. |
| [FC-STRUCT-06](floor/reflex.md#fc-struct-06) | reflex | static | no | A sidebar with variant inset or floating. |
| [FC-NAV-01](floor/reflex.md#fc-nav-01) | reflex | static | no | A navigation href or url whose entire value is #. |
| [FC-COLOR-09](floor/reflex.md#fc-color-09) | reflex | static | no | A gradient wash from the primary color across a card, including bg-gradient-to-t from-primary/5. |
| [FC-COPY-04](floor/finish.md#fc-copy-04) | finish | judge | yes | Straight quotes or three periods where a quote or an ellipsis belongs. |
| [FC-COPY-05](floor/finish.md#fc-copy-05) | finish | judge | yes | A button verb that does not match the confirmation. |
| [FC-COPY-06](floor/reflex.md#fc-copy-06) | reflex | render | no | The h1 reads the same as the navigation item marked current beside it: Tickets under Tickets, Settings under Settings, Dashboard on the dashboard. |
| [FC-COPY-07](floor/reflex.md#fc-copy-07) | reflex | judge | yes | A muted line under a heading that says the heading again in more words: "Manage your carrier accounts", "View and track all your orders in one place". |
| [FC-COPY-08](floor/reflex.md#fc-copy-08) | reflex | static | no | A dashboard that opens with "Welcome back, Sam" or "Good morning", often with "Here’s what’s happening today" under it. |
| [FC-COPY-09](floor/reflex.md#fc-copy-09) | reflex | static | no | Toasts and notices such as "Saved successfully!" or "Success!", headings that end in "!", or errors that open with "Oops", "Whoops", or "Sorry". |
| [FC-COPY-10](floor/reflex.md#fc-copy-10) | reflex | static | no | {rows.length} results, {count} members, "1 days ago". |
| [FC-A11Y-03](floor/finish.md#fc-a11y-03) | finish | judge | yes | A skipped heading level. |
| [FC-CHROME-04](floor/finish.md#fc-chrome-04) | finish | judge | yes | More than one primary button style on a page. |
| [FC-CHROME-05](floor/finish.md#fc-chrome-05) | finish | judge | yes | A status badge whose word is repeated in a title tooltip, a hidden span, or behind a "Status:" prefix in a Status column. Or the opposite: Failed set in the same weight and color as Succeeded, so the row that needs action hides. |
| [FC-CHROME-06](floor/reflex.md#fc-chrome-06) | reflex | static | no | A card, panel, or notice with a thick border or inset shadow on one side only, in an accent or status color, and rounded corners on the same element. |
| [FC-ICON-03](floor/finish.md#fc-icon-03) | finish | static | yes | Two icon libraries on one screen. |
| [FC-DATA-01](floor/finish.md#fc-data-01) | finish | judge | yes | A chart with no text or table equivalent. |
| [FC-STATE-01](floor/finish.md#fc-state-01) | finish | judge | yes | The never-had-data empty state and the filtered-to-nothing state share one sentence. |
| [FC-STATE-02](floor/finish.md#fc-state-02) | finish | judge | yes | An async primary action with no pending state. |
| [FC-TYPE-06](floor/finish.md#fc-type-06) | finish | judge | yes | Numbers in a column or a comparison without tabular figures. |
| [FC-LAYOUT-01](floor/finish.md#fc-layout-01) | finish | judge | yes | Truncated text inside a flex child that is missing min-width: 0. |
| [FC-A11Y-04](floor/reflex.md#fc-a11y-04) | reflex | static | no | A raw input or textarea with no label, no aria-label, and no id, in a file that has no label at all. |
| [FC-A11Y-05](floor/reflex.md#fc-a11y-05) | reflex | static | no | onClick on a div, span, tr, or td with no role, no tabIndex, and no key handler. |
| [FC-A11Y-06](floor/reflex.md#fc-a11y-06) | reflex | static | no | A Checkbox in a file with a table, with no aria-label, aria-labelledby, or id. |
| [FC-STATE-03](floor/finish.md#fc-state-03) | finish | judge | yes | A table of records that maps over its rows with no branch for zero rows. |
| [FC-ACT-01](floor/reflex.md#fc-act-01) | reflex | static | no | A click, select, or submit handler named delete, remove, or destroy, in a file that sends the request and has no dialog, no confirm, and no undo. |
| [FC-ACT-02](floor/reflex.md#fc-act-02) | reflex | static | no | A dialog that asks “Are you sure?” or answers with Yes, No, OK, or Confirm. |
| [FC-NAV-02](floor/reflex.md#fc-nav-02) | reflex | judge | yes | A list or table whose filters, sort, page, tab, or selected record live in useState and never reach the address bar. |
| [FC-NAV-03](floor/reflex.md#fc-nav-03) | reflex | render | no | The navigation holds a link to the route on screen, and that link carries no aria-current and looks like its siblings. |
| [FC-STATE-04](floor/reflex.md#fc-state-04) | reflex | judge | yes | A submit button with disabled bound to the form being invalid or incomplete, and no message saying what is missing. |
| [FC-STATE-05](floor/reflex.md#fc-state-05) | reflex | judge | yes | A form whose invalid fields are reported by a toast, an alert banner, or a generic message, with nothing on the fields. |
| [FC-STATE-06](floor/finish.md#fc-state-06) | finish | judge | yes | An await or mutation call with no catch, no onError, and no rollback, followed by UI that already shows success or the new value. |
| [FC-STATE-07](floor/finish.md#fc-state-07) | finish | judge | yes | An error panel that says Something went wrong, with no cause, no retry, and no route back. |
| [FC-ACT-03](floor/reflex.md#fc-act-03) | reflex | judge | yes | An edit form, drawer, or dialog that tracks dirty state nowhere and closes on Escape, the backdrop, or a link without asking. |
| [FC-ACT-04](floor/reflex.md#fc-act-04) | reflex | judge | yes | Delete, Remove, or Void drawn in the filled accent beside Save, or a confirm dialog that focuses the destructive button. |
| [FC-ACT-05](floor/reflex.md#fc-act-05) | reflex | judge | yes | A disabled button or menu item with no visible text, tooltip, or helper line that says what unlocks it. |
| [FC-ACT-06](floor/reflex.md#fc-act-06) | reflex | static | yes | Row or card actions with opacity-0 or hidden at rest and revealed by group-hover alone. |
| [FC-A11Y-07](floor/reflex.md#fc-a11y-07) | reflex | static | yes | An onPaste handler that calls preventDefault, or a field that rejects pasted text. |
| [FC-A11Y-09](floor/reflex.md#fc-a11y-09) | reflex | static | yes | A table header that sorts on click through an onClick on the th, or an arrow icon, with no button inside and no aria-sort. |
| [FC-A11Y-10](floor/finish.md#fc-a11y-10) | finish | judge | yes | Fifty Edit, Delete, or View buttons in one table, each with the same label or aria-label. |
| [FC-COLOR-10](floor/reflex.md#fc-color-10) | reflex | static | yes | A dark theme or dark class that swaps tokens but never sets color-scheme, so scrollbars, native selects, date pickers, and autofill render light. |
| [FC-DATA-02](floor/finish.md#fc-data-02) | finish | judge | yes | An ISO timestamp, an unrounded float, a bare integer amount, or an enum slug such as in_progress printed in a table cell or a detail row. |
| [FC-DATA-03](floor/finish.md#fc-data-03) | finish | render | no | One total appears in the page header, again in a summary strip, and again above the table, or a stat tile and a chart title both state it. |
| [FC-DATA-04](floor/reflex.md#fc-data-04) | reflex | judge | yes | A +12% or an arrow next to a figure, or a sparkline in every tile, with no period or comparison in the tile, its label, or its column header. |
| [FC-TYPE-07](floor/finish.md#fc-type-07) | finish | judge | yes | An amount, quantity, or percentage column aligned left, or centered, with its header on the other side. |
| [FC-A11Y-11](floor/floor.md#fc-a11y-11) | floor | static | no | A viewport meta tag sets user-scalable=no, user-scalable=0, or maximum-scale=1. |
| [FC-A11Y-12](floor/reflex.md#fc-a11y-12) | reflex | static | no | An element sets tabIndex greater than 0, or an anchor handles onClick without an href. |
| [FC-RENDER-01](rendered.md) | floor | render | no | Computed text color against the painted background is under 4.5:1, or 3:1 for large text. |
| [FC-RENDER-02](rendered.md) | floor | render | no | Tabbing to a control changes no outline, shadow, border, background, or text decoration. |
| [FC-RENDER-03](rendered.md) | reflex | render | no | The document is wider than the viewport, so a horizontal scrollbar appears. |
| [FC-RENDER-04](rendered.md) | reflex | render | no | Text is cut off by overflow: hidden with no ellipsis, spills past its box or the card that holds it, sits under a neighboring element, or draws over other text. |
| [FC-RENDER-05](rendered.md) | reflex | render | no | A button, link, or control renders smaller than 24px in a direction, and a 24px circle centered on it overlaps another target. |
| [FC-RENDER-06](rendered.md) | reflex | render | no | With reduced motion emulated, a CSS or script animation is still playing after the page settles. |
| [FC-RENDER-07](rendered.md) | reflex | render | no | console.error output or a page error during load. |
| [FC-RENDER-08](rendered.md) | reflex | render | no | An axe-core rule other than color contrast fails, such as a missing page language, image alt, or form label. |
| [FC-RENDER-09](rendered.md) | floor | render | no | Rendered text shows a value the code never filled in, such as a cell that reads undefined or a heading with {{name}} in it. |
| [FC-RENDER-10](rendered.md) | reflex | render | no | A button or link is visible, but a sticky bar, an overlay, or a sibling sits on top of most of it. |
| [FC-RENDER-11](rendered.md) | reflex | render | no | The first family in font-family is a name, not a system keyword, and the browser drew the text in some other face because the font is not installed and was never loaded. |
| [FC-RENDER-12](rendered.md) | floor | render | no | A visible img element finished loading with naturalWidth equal to zero. |
| [FC-RENDER-13](rendered.md) | reflex | render | no | During the keyboard Tab walk, a fixed or sticky header, footer, or banner sits over the focused control. |
