# 21st

21st is a marketplace of React components, not a design system for the project. Floorcraft uses it for structure: a shell, a table, a filter bar. The project's tokens decide color, type, radius and motion. This is step 4 of [components.md](components.md). Reach it only after the project and the shadcn registry fail.

## The key

Every path below needs a 21st API key. Create it at https://21st.dev/mcp. Keys start with `21st_sk_`. Set it where the agent runs. Do not paste it into chat, do not write it into a file, and do not put it in a config as a literal. Floorcraft's script reads `API_21ST`.

Quota on the free plan is 2 code retrievals, copies or installs per day, shared across web, MCP and CLI. Search is free. Paid plans lift the limit.

## Paths

Take the first one the host supports.

| Path | When | Calls |
| --- | --- | --- |
| 21st MCP server | The host lists it | `search` finds items. `get_component` returns code and is a paid retrieval. `get_inspiration` ranks results against the project's Design Context |
| 21st CLI | No MCP, Node available | `npx -y @21st-dev/cli search "data table" --limit 10`, then `npx -y @21st-dev/cli add <user>/<slug>` |
| Floorcraft script | No MCP, no CLI, key set | `node <skill>/scripts/twenty-first.mjs whoami`, `node <skill>/scripts/twenty-first.mjs search --q "..."`, `node <skill>/scripts/twenty-first.mjs install --ref user/slug --out <dir>` |

The MCP server is at `https://21st.dev/api/mcp`. Set it up with `npx @21st-dev/cli@latest init --client claude`. It prints the client config with a placeholder for the key. Pass `--write` to write it. The supported clients are `cursor`, `claude`, `codex`, `vscode` and `devin`. 21st calls this tool list a partial one, so read the host's tool list.

The CLI authenticates with `21st login` or with a key in `TWENTYFIRST_TOKEN` or `API_KEY_21ST`. `21st add <user>/<slug>` writes `components/ui/<slug>.tsx` and installs its npm dependencies. Add `--print` to see the shadcn command instead of running it. Its reference is https://21st.dev/.well-known/skills/21st-cli-use/SKILL.md.

The 21st docs also show `npx shadcn@latest add "https://21st.dev/r/<user>/<slug>"`. A request to that URL with no key returns 403 `authentication_required`, so it is a keyed path. How shadcn passes the key to it is not documented. Use the CLI or the script.

`<skill>` is the folder that holds SKILL.md. The script searches `scope=public`. The API default is the team catalog. Pass `--scope mine` only for your own components. `whoami` prints the plan and the retrievals left. At 0 the script refuses to install.

## What to keep

From a shell: fixed navigation, an independent scrolling main, a drawer on a narrow viewport.

From a table: search, sort, selection, pagination, and a row that expands when there is a real detail.

From a filter bar: chips bound to real fields, a clear action, a count of active filters. Put the values in the query string.

## What to throw away

The snippet's palette, font, radius, shadow, gradient, emoji and page-load motion. Install one component. Do not leave unused candidates in the repo. Do not install a second theme. The after-pull steps are in [components.md](components.md).

## License

The 21st docs state no license for components. The component page or its payload has to name one. If it does not, do not ship that code. Use step 5 of [components.md](components.md). Record the author, URL, install ref and license in `DESIGN.md`.

## Queries

Read the results. Do not install the first hit unread.

- `collapsible dashboard sidebar`
- `data table sort filter pagination`
- `filter bar chips`

## Fallback

No key, no quota or no license: build on shadcn and TanStack Table. The pass is [examples/shadcn-warehouse.md](../examples/shadcn-warehouse.md). Say so in the direction block's source line.
