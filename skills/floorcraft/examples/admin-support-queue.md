# Example: support queue admin

A support agent opens the queue to answer the ticket that has waited longest. The surface is admin. This is a generate, after direct. It is one answer among many: do not reuse its palette, its type, or its subject.

## Direction

```
Surface: admin
Who: a support agent working the queue through a shift
Job: answer the ticket that has waited longest, without missing a breach
Dials: variance 4 / motion 2 / density 8
  Reason: none. The admin starting points fit a tool that stays open all day.
Palette: paper #eef1f4, a cool grey from the help desk's existing email template; ink #18212b; muted #55606c; line #d6dce3; accent #24476b, the ink blue of the product's logo; danger #a3311f for breached tickets only
Type: Source Sans 3 for everything, with tabular figures for waiting times
Layout: the nav stays fixed, the queue scrolls, one primary action, "Assign to me"
Decision: the heading states the queue, "Waiting on us, oldest first", instead of repeating the nav label
Source: shadcn sidebar and table (`npx shadcn@latest add sidebar table`), then TanStack Table. 21st searched for "data table sort filter"; the one result named no license, so it was not installed.
Rejected: warm paper with a green accent, a look from elsewhere; a dark theme, since agents work in daylight offices
```

Put another product's name in the block and it stops reading true. That is the test.

## What gets built

- A 224px sidebar: Queue, Macros, Reports. Queue carries `aria-current="page"` and a visible state.
- Header: "Waiting on us, oldest first", and one filled button, "Assign to me".
- One figure: the oldest wait, "3 days", with "2 tickets past the 48-hour target" under it. Then the table.
- Columns: subject, requester, waiting (right aligned, tabular), priority as a word, assignee.
- Breached rows set the wait in the danger color and say "Breached". Open rows stay quiet.
- Filters in the query string: `?priority=high&assignee=me`.
- Empty: "Nothing is waiting. New tickets land here." Filtered empty: "No high-priority tickets assigned to you. Show all priorities."
- Loading: the header and ten quiet rows, not a spinner on a blank page.
- Motion: the button color changes on press. The route does not fade in, and no figure counts up.

## What was rejected

A four-card KPI row (`FC-STRUCT-05`). A heading that repeats "Queue" (`FC-COPY-06`). "Welcome back" over the queue (`FC-COPY-08`). A colored stripe down each breached card (`FC-CHROME-06`). "Ticket closed successfully!" (`FC-COPY-09`).

## Detector

`node <skill>/scripts/detect.mjs src/app/queue` reports 0 floor and 0 reflex. The rendered audit checks the heading against the current nav item and the size of the row actions. Critique checks that breached and open rows look different (`FC-CHROME-05`).
