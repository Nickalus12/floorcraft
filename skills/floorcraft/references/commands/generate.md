# generate

Build the screen you already directed. If there is no direction block and no `DESIGN.md`, run direct first.

1. Read `DESIGN.md` when it exists, and [craft.md](../craft.md). Make the typeface load before you write a component. Use the tokens. Do not introduce a second palette, a second type stack, or a second radius scale.
2. For an admin shell, a data table, or a filter bar, follow the sourcing order in [components.md](../components.md): the project, then the shadcn registry through the MCP server (`get_project_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_add_command_for_items`, checking your host's tool list for any prefix) or `npx shadcn@latest`, then registries declared in `components.json`, then 21st ([twenty-first.md](../twenty-first.md)), then build by hand. Pull one component. Keep its structure. Replace its colors, type, radius, and motion with the project tokens. Match the project's primitive (Base UI `render` or Radix `asChild`) and its icon set.
3. Check the license of anything you pull and record the source in `DESIGN.md`. If no step yields a clear license, build from the shadcn sidebar (`variant="sidebar"`) and TanStack Table. `dashboard-01` is a wiring sample: keep the provider and the table, delete the four section cards, the inset shell, and the placeholder user. Do not invent a second visual system to compensate. The pass is in [admin.md](../admin.md) and [examples/shadcn-warehouse.md](../../examples/shadcn-warehouse.md).
4. Build the states the screen can actually be in: loading, empty, filtered empty, error, and permission. Empty and filtered empty do not share a sentence.
5. Admin motion stays at dial 2. Press and focus feedback only. No fade-up on the page. Read [motion.md](../motion.md) before adding any animation.
6. Run `node <skill>/scripts/detect.mjs <paths>` on the files you touched. Fix every floor finding. Fix or waive every reflex finding. A waiver goes in `DESIGN.md` with a reason, not in a comment you will forget.
7. Check the judged finish rules in [floor.md](../floor.md) that the detector cannot see: heading order, one primary button, one icon set, a text equivalent for any chart, a zero-row branch on every table, tabular figures, `min-w-0` on truncated flex children.

8. Render, then run the look pass at the end of [craft.md](../craft.md) on the desktop and phone screenshots. Fix what fails. Two rounds at most.

Do not add a hero, a metric grid of four equal cards, or a slogan to an admin screen. The first screen is the work. Craft on an admin screen is the type, the tone, the alignment and one data graphic that carries the job.
