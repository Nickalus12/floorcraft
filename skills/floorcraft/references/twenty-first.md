# 21st

21st is a catalog of React components, not a design system for the project. Floorcraft uses it for structure: a shell, a table, a filter bar. The project's tokens decide color, type, radius, and motion.

## The key

The client reads `API_21ST` from the environment. Create the key at https://21st.dev/mcp. Set it where the agent runs. Do not paste it into chat, do not write it into a file, and do not put it in an MCP config as a literal.

```
floorcraft whoami
floorcraft search --q "collapsible dashboard sidebar" --limit 10
floorcraft install-component --ref username/slug --out components/vendor/sidebar
```

From a clone of this repo, prefix those with `node scripts/cli.mjs`.

Search uses `scope=public`. The API's own default is the team catalog, which is the wrong place for community components. Pass `--scope mine` only when you mean your own components.

Search is free. Installing source counts against the plan's retrievals. `whoami` prints the plan and how many are left. At 0, install refuses the call. Fall back to the shadcn sidebar and TanStack Table.

## What to keep

From a shell: fixed navigation, an independent scrolling main, a drawer on a narrow viewport.

From a table: search, sort, selection, pagination, and a row that can expand when there is a real detail.

From a filter bar: chips bound to real fields, a clear action, a count of active filters. Put the values in the query string.

## What to throw away

The snippet's palette, font, radius, shadow, gradient, emoji, and page-load motion. A fetched file is not a pass on the floor. Run `floorcraft detect` on the directory you wrote. Fix the findings. Map classes onto the project tokens instead of importing the snippet's CSS variables beside the project's.

Do not install a second theme. Do not install three candidates and leave the unused ones in the repo.

## Record it

In `DESIGN.md`, under adopted sources, write the author, the URL, the install ref, and the license the payload or the component page names. If the license is missing or unclear, do not ship that code. Use the fallback.

## Recommended queries

These are starting points for admin work. Read the results. Pick one. Do not install the first hit without reading the description.

- `collapsible dashboard sidebar`
- `data table sort filter pagination`
- `filter bar chips`

## Hybrid path

Order, and stop at the first one that covers the job:

1. The project's own components. A shadcn project already has a button, a field, and usually a table. Use them.
2. One 21st component for a structure the project does not have. Restyle it onto the project tokens. If the project is shadcn, also map it onto that project's primitive: Base UI (`render`) for projects initialized since the July 2026 default, Radix (`asChild`) when `components.json` says radix. One icon set. Then run the detector on the directory you wrote.
3. shadcn plus TanStack Table. This is the default fallback, including when a 21st license is missing or unclear. It is a complete way to build the screen, not a temporary stand-in.

Do not leave a 21st button beside the project's button. Do not install `dashboard-01` and also a 21st shell.

## Fallback, in concrete pieces

When the key is missing, the quota is spent, or the license is unclear, start from these and restyle. The worked pass is [examples/shadcn-dashboard.md](../examples/shadcn-dashboard.md). The composition rules are in [admin.md](admin.md).

| Need | Start from | Then |
| --- | --- | --- |
| Shell | `npx shadcn@latest add sidebar` | `variant="sidebar"`, icon collapse only if the product needs the width, sheet under the mobile breakpoint, sidebar CSS variables pointed at project tokens |
| Whole sample | `npx shadcn@latest add dashboard-01` | Keep the provider, the header, and the TanStack table. Delete the four section cards, the inset variant, `url: "#"`, and the sample user |
| Table | shadcn `table` + TanStack Table | URL-synced filters, selection that survives paging, undo or a typed confirm |
| Chart | shadcn chart, only if one question needs it | The same numbers in text |
| Command palette | shadcn `command` | Instant open, items from the real routes |
| Forms | the project's Field components | Label above, error on the field |

Say which path you took, in the direction block's source line. `shadcn sidebar + TanStack Table` is an acceptable source. `dashboard-01, restyled` is acceptable only after the cuts above.
