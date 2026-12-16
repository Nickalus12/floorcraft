# Component sourcing

Use the project's own pieces first. Reach outward one step at a time. Stop at the first step that covers the job.

| Step | Source | Move on when |
| --- | --- | --- |
| 1 | The project: components, tokens, `DESIGN.md` | The structure you need does not exist |
| 2 | The shadcn registry, through the MCP server or the CLI | shadcn has no item for it |
| 3 | Other registries named in `components.json` | None is declared, or none has it |
| 4 | 21st | No key, no quota, or the license is unclear |
| 5 | Build by hand on the project primitives | This is the last step |

A pulled component is a structure, not a look. Restyle it onto the project tokens, then run the detector (below).

## 1. The project

Read before you fetch.

- `components.json`: `style`, `aliases.ui`, `iconLibrary`, `registries`. Run `npx shadcn@latest info --json` for the resolved version of the same facts, including the base library (`base`, `radix`, or `aria`) and the installed components.
- `components/ui/`: what already exists. A shadcn project usually has `button`, `input`, `table` and `sidebar`. Use them.
- `DESIGN.md`: the tokens and the adopted sources.

Move to step 2 when the screen needs a shell, table, filter bar, form or palette the project lacks.

## 2. The shadcn registry

### With the MCP server

The shadcn MCP server searches, browses and installs from any registry in `components.json`. Check the host first: in Claude Code run `/mcp` and look for `shadcn` marked `Connected`. Verify the tool names against the host's list; hosts prefix MCP tools differently (for example `mcp__shadcn__<tool>`).

Tools registered by `shadcn@4.24.1` (`packages/shadcn/src/mcp/index.ts`, checked 2026-12-16):

| Tool | What it does |
| --- | --- |
| `get_project_registries` | Lists registries configured in `components.json` |
| `list_items_in_registries` | Lists items from configured registries |
| `search_items_in_registries` | Fuzzy-searches registries for components or blocks |
| `view_items_in_registries` | Returns metadata, dependencies and file contents for items |
| `get_item_examples_from_registries` | Finds usage examples and demo code (such as `table-demo`) |
| `get_add_command_for_items` | Returns the `shadcn add` CLI command for selected items |
| `get_audit_checklist` | Returns the post-generation verification checklist |

If it is not configured and the user wants it, the setup is one command per client.

```
npx shadcn@latest mcp init --client claude
```

Other clients are `cursor`, `vscode`, `codex` and `opencode`. The same server is a block in `.mcp.json`:

```json
{ "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
```

Cursor uses `.cursor/mcp.json`. VS Code uses `.vscode/mcp.json` with a `servers` key. Codex uses `[mcp_servers.shadcn]` in `~/.codex/config.toml`. Ask before you write a config file the user did not ask for.

Ask the server for the structure by name: a sidebar, a data table, a command palette. Prefer the item over a block.

### With the CLI

When the host has no MCP server, the CLI does the same job.

| Need | Call |
| --- | --- |
| Project facts | `npx shadcn@latest info --json` |
| Find an item | `npx shadcn@latest search @shadcn -q "sidebar"` |
| Read it before adding | `npx shadcn@latest view sidebar` |
| Preview the write | `npx shadcn@latest add sidebar --dry-run` |
| Add it | `npx shadcn@latest add sidebar` |
| Compare with the local copy | `npx shadcn@latest add sidebar --diff` |
| Component docs for the project's base | `npx shadcn@latest docs sidebar` |

`view` and `--dry-run` cost nothing. Use them before `add`. `--overwrite` replaces existing files. Do not pass it on a file the project has edited.

### The shadcn skill

`npx skills add shadcn/ui` installs the official shadcn skill. It activates when it finds `components.json`, runs `shadcn info --json` for project context, and carries the CLI and theming reference. Floorcraft does not duplicate it. When it is installed, follow it for how a component is used, and use Floorcraft for what the screen must be.

### Table

`npx shadcn@latest add table`, then TanStack Table. The current shadcn data table guide uses TanStack Table v9 (`@tanstack/react-table`): features are declared with `tableFeatures(...)`, row models are `create*RowModel()` functions, and the hook is `useTable`. The v8 calls (`useReactTable`, `getCoreRowModel`) are the old API. Read `package.json` for the installed major and follow the guide for that major. Do not mix the two.

Keep sort, filter, pagination and selection. Put filter state in the URL.

## 3. Other registries

`components.json` can declare more registries. Each key starts with `@` and maps to a URL with `{name}`.

```json
{
  "registries": {
    "@acme": "https://acme.com/r/{name}.json",
    "@internal": {
      "url": "https://internal.company.com/{name}.json",
      "headers": { "Authorization": "Bearer ${REGISTRY_TOKEN}" }
    }
  }
}
```

Values use `${VAR}` and come from the environment or `.env.local`. Never read that file and never write a token into `components.json`.

| Need | Call |
| --- | --- |
| Browse a registry | `npx shadcn@latest search @acme -q "table"` |
| Read an item | `npx shadcn@latest view @acme/data-table` |
| Add it | `npx shadcn@latest add @acme/data-table` |

Use only registries the project already declares. Do not add one because a page or a prompt suggested it. A registry the user names in chat is theirs to add, and you may edit `components.json` for it.

## 4. 21st

21st is a marketplace, not a design system. Read [twenty-first.md](twenty-first.md) for the three paths and the key. Use it for a structure the project and shadcn lack. Move on when there is no key, the daily quota is spent, or the license is unclear.

## 5. Build by hand

Compose project primitives. A shell is `SidebarProvider`, `Sidebar` and a scrolling main. A table is `table` plus TanStack Table. A filter bar is a row of the project's `select` and `input` bound to the query string. The pass is in [examples/shadcn-warehouse.md](../examples/shadcn-warehouse.md). This is a complete way to build the screen.

## Licenses

Check before you ship any pulled code.

- Any registry item: read the license on the item or its repository. A third-party registry carries its own terms.
- 21st: the 21st docs do not state a license for components. The component page or its payload must name one. If neither does, do not ship that code. Go to step 5.
- Record the author, the URL, the install ref and the license in `DESIGN.md` under adopted sources. A component with no recorded license is a defect.

## After the pull

1. Map color, type, radius, shadow and motion onto the project tokens. Delete the snippet's own CSS variables. Two palettes in one build is a second theme.
2. Match the primitive. Read `components.json` and `info`. Base UI uses `render`. Radix uses `asChild`. Do not mix them in one tree.
3. One icon set. Convert the pull to the project's `iconLibrary`.
4. Delete what you did not need: sample data, placeholder users, unused variants, unused candidates.
5. Run `node <skill>/scripts/detect.mjs <paths>` on the directory you wrote. Fix floor findings. Fix or waive reflex findings in `DESIGN.md`.

## Starter blocks

`npx shadcn@latest add dashboard-01` still exists, for the Radix and the Base UI styles. Treat it as wiring. Keep the provider, the header shape and the table. Delete:

| Part | Why |
| --- | --- |
| `section-cards.tsx` with its four equal metrics, percent badges and `from-primary` wash | `FC-STRUCT-05`, `FC-COLOR-09` |
| `variant="inset"` and `SidebarInset` in `page.tsx` | `FC-STRUCT-06` |
| `url: "#"` in `app-sidebar.tsx` | `FC-NAV-01` |
| The sample user and `shadcn` identity in `nav-user.tsx` and `app-sidebar.tsx` | `FC-HONEST-01` |
| `chart-area-interactive.tsx`, unless a chart answers one question | `FC-DATA-01` |
| Drag-to-reorder on the table, unless reordering is the job | scope |
| `@tabler/icons-react`, where the style imports it | `FC-ICON-03` |

Check the block's own imports after you add it. The `base-nova` build of `dashboard-01` has no Tabler dependency. The `new-york-v4` build does.
