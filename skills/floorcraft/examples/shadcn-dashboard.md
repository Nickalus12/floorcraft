# Worked example: restyle shadcn dashboard-01

A billing admin for a studio that already uses shadcn (Base UI, lucide). No 21st key. The agent starts from the official dashboard block and treats it as wiring.

## Direction

```
Surface: admin
Who: the studio owner, checking who has not paid
Job: see overdue invoices and open one
Dials: variance 4 / motion 2 / density 8
Palette: paper, ink, hairline, one forest accent for the primary action
Type: the project's sans, with tabular figures in the amount column
Layout: sidebar stays put, main scrolls, one primary action in the header
Decision: the overdue count is the only figure. The metric grid was cut.
Source: shadcn dashboard-01, restyled. Table kept. Section cards deleted.
```

## What was added

```bash
npx shadcn@latest add sidebar
npx shadcn@latest add dashboard-01
```

`dashboard-01` pulls the sidebar, the chart, the table, and the sample page. The project's `components.json` already said Base UI, so the block arrived with `render` rather than `asChild`.

## What the stock block tripped

The detector on the generated page, before the restyle:

| Finding | Where it was |
| --- | --- |
| `FC-STRUCT-06` | `<Sidebar variant="inset" />` plus `SidebarInset` |
| `FC-STRUCT-02` | `SectionCards`: four equal cards |
| `FC-STRUCT-05` | the page was that grid and a chart, and the path is a dashboard |
| `FC-COLOR-09` | `bg-gradient-to-t from-primary/5 to-card` on every card |
| `FC-NAV-01` | every item `url: "#"` |
| `FC-HONEST-01` | user `name: "shadcn"`, email `m@example.com` |

Finish, judged in critique and not in the detector: two icon sets (Tabler in the block, lucide everywhere else), and sample revenue with no label.

`components/ui/sidebar.tsx` also animates width. That file is the primitive. The page does not copy the transition. The top of the primitive gets one file ignore:

```tsx
// floorcraft-ignore-file FC-MOTION-02 the sidebar primitive animates its own width
```

## What changed

Kept:

- `SidebarProvider`, so the collapsed state is in the `sidebar_state` cookie and the first paint does not jump.
- Cmd/Ctrl+B, and the sheet the primitive already opens under the mobile breakpoint.
- The header: title, then one button, "New invoice".
- The TanStack table: customer, amount, status, due date. Sort on amount and due date. Page and status in the query string via `nuqs`.
- Row selection that survives the page. The bulk bar says "3 selected", offers "Mark paid", and clears on Escape. Mark paid can be undone from the toast. Delete asks the operator to type the word.

Changed:

- `variant="sidebar"`. `collapsible="icon"`. No `SidebarInset`.
- `--sidebar` and `--sidebar-border` set to the project's paper and hairline.
- Nav `url` values point at `/invoices`, `/clients`, and `/settings`.
- The user menu reads the session. No sample name.
- Icons are lucide only. Tabler imports are gone.
- The chart and `SectionCards` are gone. The overdue total is one line, `$48,210`, with "12 invoices" under it, then the table.
- Empty says "No invoices yet" and repeats the header action. Filtered empty says "No invoices match Overdue" and clears the status param.

## Detector

```bash
node scripts/cli.mjs detect src/app/invoices
```

Exit 0. The file ignore on `components/ui/sidebar.tsx` is used, so `--report-unused-ignores` stays clean. `FC-STRUCT-06` was fixed, not waived: this product is not a floating canvas.

## What was refused

A second 21st sidebar on top of the shadcn one. A theme customizer. Drag-to-reorder on the rows. A four-up metric row "just for the overview". An inset shell because the starter next door uses one.
