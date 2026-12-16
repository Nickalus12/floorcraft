# direct

Write the direction. Do not write UI code in this step. When the project has no `DESIGN.md`, write the direction into one from `templates/DESIGN.md`.

1. Read the project. Note the framework, the existing tokens, the component library, and any `DESIGN.md`. Read [design-md.md](../design-md.md) for the format.
2. Name the surface: admin, product, or marketing. An internal tool is admin even if the user said "dashboard."
3. Name the person and the one job of this screen. If the brief does not say, propose one sentence and continue with it labeled as a proposal.
4. Set the dials. Start from the starting dials in SKILL.md. Move a dial only when the brief gives a reason, and write that reason.
5. Draft three genuinely viable directions drawn from the tails of the design space (each with an estimated probability `p < 0.20` among generic AI defaults, no strawmen) that differ in palette family, in type, and in where the color sits: in the signature, in a region, or across the page. At least one is a light page with no colored band. For each, name the color plan (restrained, committed or drenched), then the colors and their roles (paper, raised, sunken, ink, muted, line, primary, primary-ink) and trace each to something in this product's world: its material, its trade, its signage, its existing brand. Pick one and say why in a line. Record the other two under `Rejected:`. Do not reach for Tailwind indigo, a purple-to-blue gradient, cream plus terracotta plus a serif together (a serif on its own is fine), or near-black plus acid green unless the brand already uses it, do not treat forest green or spruce as a default fallback, and do not reuse the palette or the type of a Floorcraft example.
6. Choose type and how it loads: the framework's font loader, a font package, or a self-hosted file. A named face with no load path is not a choice; if the system face is the choice, say so. One family, or two that are clearly different. Not Inter, Roboto, Open Sans, Poppins, Lato, or Arial unless `DESIGN.md` allowlists them. These become `typography` tokens, one per role. Admin body may be 13 or 14px. Figures that line up use tabular numbers.
7. Describe the layout in one sentence and a rough wireframe: what scrolls, the primary action, what stays quiet.
8. Name the one memorable decision and the decoration you cut. Then name the signature: the one authored element drawn for this product and where it sits. On an admin screen it is usually the job's figure drawn as data. See section 4 of [craft.md](../craft.md).
9. Name the component source in the order from [components.md](../components.md): the existing system, shadcn (`npx shadcn`), a configured `components.json` registry, one 21st `username/slug` you have actually searched, or hand-built.
10. Read the block back. If it would fit a different product in the same category, change the part that is generic and say what you changed.

Stop. The next step is generate, and only after the person can see the block. If they already said to build, show the block and continue.

When you write `DESIGN.md`, use the spec format: tokens in front matter, the direction lines as a list under `## Overview`, then the spec sections in order, then `## Allowlist`, `## Waivers`, and `## Adopted sources`. Run `node <skill>/scripts/design-context.mjs check` on the result. Do not rewrite a legacy file unless asked. It still parses.
