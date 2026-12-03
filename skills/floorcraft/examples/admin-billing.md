# Example: billing admin

A finance operator opens Invoices to see what is overdue and to send a reminder. The surface is admin. This is a generate, after direct.

## Direction

```
Surface: admin
Who: a finance operator reconciling the week
Job: find overdue invoices and send a reminder
Dials: variance 4 / motion 2 / density 8
  Reason: none. The admin defaults match a daily tool.
Palette: paper #f6f4ef, ink #1c1915, muted #5c564c, line #e4dfd6, accent #355e49, accent-ink #f6f4ef
Type: IBM Plex Sans for text, IBM Plex Mono for amounts
Layout: the nav stays fixed, the invoice list scrolls, one primary action is "New invoice"
Decision: the overdue count is the headline, not a row of equal cards
Cut: sparkline on every status, a welcome hero, a gradient
Source: 21st search "data table sort filter pagination", then restyle. Shell from the shadcn sidebar because the first sidebar result licensed unclear.
```

The same block would not fit a marketing site for a bank, and it would not fit a habit tracker. The accent is a ledger green, not indigo. That is enough.

## What gets built

- A 240px sidebar. Invoices is the current item. No emoji, no badges without a count.
- Header: "Invoices", and one filled button, "New invoice".
- One figure: "$48,210 collected this month, up 6% from April." Then the table.
- Columns: customer, amount (tabular nums, right aligned), status as a word, issued date.
- Filters in the query string: `?status=overdue&range=30d`.
- Empty: "No invoices yet. Create the first one." Filtered empty: "No invoices in the last 30 days. Show the last 90 days."
- Loading: the header and ten quiet rows, not a spinner on a blank page.
- Motion: the button color changes in 120ms. The route does not fade in.

## What was rejected

A four-card KPI row (`FC-STRUCT-02`). A hero that says "Operational clarity" (`FC-STRUCT-01`, `FC-COPY-01`). A purple gradient on the figure (`FC-COLOR-01`). "Learn more →" on the empty state (`FC-CHROME-01`).

## Detector

`floorcraft detect src/app/invoices` reports 0 floor and 0 reflex. Critique still checks that the chart, if one is added later, has the same values in the table (`FC-DATA-01`).
