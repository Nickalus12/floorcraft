# Usability checks

Run these during audit, after the detector. They are the pre-ship checks a visual pass skips. Report `file:line` and the miss. Do not restyle while you are listing them.

## Access

- An icon-only button has an `aria-label`.
- A field has a label, not a placeholder standing in for one.
- Actions are buttons. Navigation is a link.
- Images that mean something have alt text. Decorative icons are `aria-hidden`.
- Headings do not skip a level. The page has one h1.
- Async messages use a live region.
- Focus is visible, from `:focus-visible`, and it is not covered by a sticky header.

## Forms and filters

- The submit button stays enabled until the request starts, then shows a pending label (`FC-STATE-02`).
- Errors sit next to the field. The first error takes focus.
- Paste is allowed.
- Filters, tabs, pagination, and the open row are in the URL, so a refresh and a shared link show the same screen.
- Unsaved changes warn before navigation.

## Content

- Long values truncate, and the flex child has `min-w-0` (`FC-LAYOUT-01`).
- Amounts and counts that line up use tabular figures (`FC-TYPE-06`).
- Empty, filtered empty, loading, error, and permission are each a real state (`FC-STATE-01`).
- Loading copy ends with an ellipsis character, not three periods (`FC-COPY-04`).
- The button verb and the confirmation match (`FC-COPY-05`).

## Data

- A chart has the same values in text or in a table (`FC-DATA-01`).
- Lists past about 50 rows are virtualized or paginated.
- Sample numbers are labeled as sample. A missing API is not a fake success (`FC-HONEST-02`).

## Motion and media

- `prefers-reduced-motion` is honored.
- Transitions name their properties.
- Images that affect layout have width and height.
- Anything that moves on its own for more than a few seconds can be paused.
