# Usability checks

Run these during audit, after the detector. They are the pre-ship checks a visual pass skips. Report `file:line` and the miss. Do not restyle while you are listing them. Rule ids link to sections in [floor.md](floor.md), the index of the catalog.

## Access

- An icon-only button has an `aria-label`.
- A field has a label, not a placeholder standing in for one.
- Actions are buttons. Navigation is a link.
- Images that mean something have alt text. Decorative icons are `aria-hidden`.
- Headings do not skip a level. The page has one h1.
- Async messages use a live region.
- Focus is visible, from `:focus-visible`, and it is not covered by a sticky header.
- Repeated row actions name the row (`FC-A11Y-10`).
- A sortable header holds a button and carries `aria-sort` (`FC-A11Y-09`).
- Row actions do not exist only on hover (`FC-ACT-06`).

## Forms and filters

- The submit button stays enabled until the request starts, then shows a pending label (`FC-STATE-02`).
- Submit is not disabled by validity. Errors sit next to the field, and the first error takes focus (`FC-STATE-04`, `FC-STATE-05`).
- Paste is allowed (`FC-A11Y-07`).
- Filters, tabs, pagination, sort, and the open row are in the URL, so a refresh and a shared link show the same screen (`FC-NAV-02`).
- Unsaved changes warn before close or navigation (`FC-ACT-03`).
- A destructive action is quieter than the primary (`FC-ACT-04`). A disabled control says why (`FC-ACT-05`).
- A failed save rolls back and says so (`FC-STATE-06`).

## Content

- Long values truncate, and the flex child has `min-w-0` (`FC-LAYOUT-01`).
- Amounts and counts that line up use tabular figures (`FC-TYPE-06`).
- Empty, filtered empty, loading, error, and permission are each a real state (`FC-STATE-01`, `FC-STATE-03`). An error offers a next step (`FC-STATE-07`).
- Numeric columns are right-aligned (`FC-TYPE-07`). Dates, amounts, and statuses are formatted, not raw (`FC-DATA-02`).
- Loading copy ends with an ellipsis character, not three periods (`FC-COPY-04`).
- The button verb and the confirmation match (`FC-COPY-05`).

## Data

- A chart has the same values in text or in a table (`FC-DATA-01`).
- Lists past about 50 rows are virtualized or paginated.
- Sample numbers are labeled as sample. A missing API is not a fake success (`FC-HONEST-02`).

## Motion and media

- `prefers-reduced-motion` is honored (`FC-MOTION-03`).
- A dark theme sets `color-scheme` (`FC-COLOR-10`).
- Transitions name their properties.
- Images that affect layout have width and height.
- Anything that moves on its own for more than a few seconds can be paused.
