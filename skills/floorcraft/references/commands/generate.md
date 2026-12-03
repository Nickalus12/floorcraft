# generate

Build the screen you already directed. If there is no direction block and no `DESIGN.md`, run direct first.

1. Read `DESIGN.md` when it exists. Use its tokens. Do not introduce a second palette, a second type stack, or a second radius scale.
2. For an admin shell, a data table, or a filter bar, search 21st before writing one from scratch. Follow [twenty-first.md](../twenty-first.md). Install one component. Keep its structure. Replace its colors, type, radius, and motion with the project tokens.
3. If `API_21ST` is missing or retrievals remaining are 0, say so and build with the shadcn sidebar and TanStack Table. Do not invent a second visual system to compensate.
4. Build the states the screen can actually be in: loading, empty, filtered empty, error, and permission. Empty and filtered empty do not share a sentence.
5. Admin motion stays at dial 2. Press and focus feedback only. No fade-up on the page. Read [motion.md](../motion.md) before adding any animation.
6. Run `floorcraft detect` on the files you touched. Fix every floor finding. Fix or waive every reflex finding. A waiver goes in `DESIGN.md` with a reason, not in a comment you will forget.
7. Check the judged finish rules in [floor.md](../floor.md) that the detector cannot see: heading order, one primary button, one icon set, a text equivalent for any chart, tabular figures, `min-w-0` on truncated flex children.

Do not add a hero, a metric grid of four equal cards, or a slogan to an admin screen. The first screen is the work.
