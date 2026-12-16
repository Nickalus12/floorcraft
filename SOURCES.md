# Sources

Floorcraft is a synthesis. The rules are written for this catalog. Nothing below is copied at length. Where a procedure is adapted, the person and the license are named.

## Impeccable

- Link: https://github.com/pbakaus/impeccable
- License: Apache-2.0
- Taken: separate critique (judgment) from audit (measurable) from polish (refine, do not redesign). Project context in `DESIGN.md`. A detector with ignores, exit codes, and CI annotations. A rule is one catalog row with its matcher kept apart, a rule is demoted when it is wrong on real code, and the detector has `--changed` and `--list-rules`.
- Left: the 24 steer commands, the rendered engine, live mode, the image-generation build path, and a severity field. Floorcraft keeps five workflows. Its per-edit hook and rendered audit are its own, built on the Claude Code and Codex hook formats and on Playwright and axe-core.

## Anthropic frontend-design

- Link: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- License: see that repository
- Taken: write a direction before code, and reject it if the same plan would fit any similar brief. Ban both the older tells and the newer ones: cream paper with a serif and terracotta, near-black with an acid accent, one emphasized word in a heading, tracked eyebrows, middle-dot meta, arrows on links.
- Left: the skill has no tiers, no catalog, and no detector. Floorcraft adds all three, and it does not treat every screen as a marketing page with a hero.

## Taste Skill

- Link: https://github.com/Leonxlnx/taste-skill
- License: see that repository
- Taken: three dials. Variance, motion, and density. The brief can move them, and the agent says why.
- Left: the landing-page baseline of high variance and high motion. Admin presets invert it: variance 4, motion 2, density 8.

## Hallmark

- Link: https://github.com/Nutlope/hallmark
- License: see that repository
- Taken: the tier model. Floor never ships. Reflex can be waived on the record. Finish is craft and does not block. Ids are not reused after they are retired.
- Left: dealt themes, the marketing anatomy (word budgets, hero-at-a-fixed-viewport, large section gaps), and the requirement that every page look like a Hallmark theme. Those rules fight a dense tool and become a second monoculture.

## UI/UX Pro Max

- Link: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- License: see that repository
- Taken: tokens in layers. Primitive values, semantic roles, components that only see the roles. A short, explicit palette instead of a framework default.
- Left: the industry generator and the large searchable style database. Floorcraft does not pick a style for you from a catalog of 80.

## Emil Kowalski

- Link: https://github.com/emilkowalski/skills
- License: see that repository
- Taken: motion needs a frequency gate and a named purpose. High-frequency actions get no animation. Press feedback is a short ease-out on transform and opacity. Never ease-in. Never `transition: all`.
- Left: the marketing choreography skills. Admin motion stays near zero.

## Vercel web interface guidelines

- Link: https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md
- Upstream rules: https://github.com/vercel-labs/web-interface-guidelines
- License: see those repositories
- Taken: the pre-ship checks a visual skill skips. Icon buttons have names. Focus is visible. Filters live in the URL. Figures that line up use tabular numbers. Truncation needs `min-w-0`. Empty states exist. Ellipsis and quotes are real characters.
- Left: Floorcraft does not vendor the guideline file. `references/usability.md` is a short pass for app screens, not a mirror of the full list.

## no-slop-ui

- Link: https://github.com/LeoStehlik/no-slop-ui
- License: see that repository
- Taken: the product standard. A fixed sidebar, solid surfaces, quiet buttons, real tables, and copy that names the task. Glass, decorative gradients, and a hero inside a tool are floor problems.
- Left: the demand for one look (no serif, no metric cards, no transform on hover, ever). Those are reflex. A product can waive them in `DESIGN.md` when they are a choice.

## unslop

- Link: https://github.com/heydamir/unslop
- License: CC BY 4.0. Credit Damir Sokolovsky and the repository when you reuse the procedure.
- Taken: audit first, set a direction, then fix in passes: spacing, color, icons, copy, type, layout, detail, motion. Dashboards rarely need a generated image.
- Left: story video, paid image generation, and a full visual rewrite of a screen that only needed the tells removed. Polish refuses a redesign.

## 21st.dev

- Link: https://21st.dev
- API: https://21st.dev/openapi.json
- Taken: the way real admin work is structured. A shell with one scroll region, one headline figure, a chart that answers one question, a table for scanning, and two different empty states. The client searches `GET /components/search` and installs `GET /components/install/{username}/{slug}`.
- Left: vendoring component source into this repo. Licenses differ by author. Floorcraft installs one component into the project being built, records the author and the license, and restyles it. 21st AI generation is not called.

## shadcn/ui

- Link: https://ui.shadcn.com
- Registry and CLI: https://ui.shadcn.com/docs/components/sidebar and the `dashboard-01` block (`npx shadcn@latest add dashboard-01`)
- Taken: composition, not theme. `SidebarProvider`, a sidebar that becomes a sheet on a narrow viewport, cookie-backed open state, and TanStack Table for the data table. New projects default to Base UI; Radix remains a supported base. The chart block is Recharts. The command block is cmdk.
- Left: the block as a finished page. Inset variant, four section cards with a primary wash, `url: "#"`, the sample user, and a second icon set (Tabler beside lucide) are the tells `FC-STRUCT-06`, `FC-COLOR-09`, `FC-NAV-01`, and `FC-HONEST-01` exist to catch. Floorcraft does not vendor the registry.

## Admin starters

- [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin). Taken: URL-synced table state, a command palette driven by the real nav, a bulk toolbar with a typed confirm on destructive delete, and cookie-backed layout. Left: the default inset sidebar.
- [Chronicle](https://github.com/shadcnstore/chronicle) (shadcnstore). Taken: filters in the address bar, saved views when the product has them, bulk undo, one data adapter. Left: its theme customizer as a product look.
- `nuqs` is the usual helper for `useQueryStates` when the project does not already sync search params itself.

## Grok Build

- Docs: https://docs.grok.com/build/features/skills-plugins-marketplaces
- Taken: the discovery paths. A project skill lives at `.grok/skills/<name>/` and is walked up to the repo root. A personal skill lives at `~/.grok/skills/<name>/`. `name` and `description` in `SKILL.md` are the triggers. User-invocable skills show up as `/<name>`.
- Left: plugins, hooks, and marketplaces. Floorcraft installs one skill folder. It does not add a Grok plugin or a Grok-only rule.

## Google Antigravity

- Docs: the Agent Skills standard, as implemented by the `agy` CLI and the Antigravity App.
- Taken: workspace skills at `<project>/.agents/skills/<name>/`, with `<project>/.agent/skills/` still read for older workspaces. Global skills at `~/.gemini/config/skills/` for the App and the CLI, and `~/.gemini/antigravity-cli/skills/` for the CLI. The skill triggers on `name` and `description`.
- Left: nothing from Antigravity's own product UI. Floorcraft only installs into the folders it reads.

## Interaction and state rules

- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines). Taken: names on icon-only controls, labels on fields, actions as buttons and navigation as links. Left: the rules that need a rendered page.
- [Nielsen Norman Group, confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/). Taken: confirm or undo before a destructive action, and a confirm that names the action instead of asking “Are you sure?”. Left: nothing.
- [shadcn/ui data table](https://ui.shadcn.com/docs/components/data-table). Taken: the “Select all” and “Select row” labels on selection checkboxes, the `sr-only` name on an icon button, and the “No results” row. Left: the block as a finished page.
- WCAG 2.2, 1.4.4 Resize Text, 2.1.1 Keyboard, 2.4.11 Focus Not Obscured (Minimum), and 3.3.2 Labels or Instructions. Taken: the criteria behind `FC-A11Y-11`, `FC-A11Y-05`, `FC-RENDER-13`, and `FC-A11Y-04`.
- [WCAG 2.2, 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Taken: 24 by 24 CSS pixels, or spacing so a 24 px circle around each target touches no other, as the threshold for `FC-RENDER-05`, plus the inline, user-agent, and spacing exceptions. Left: equivalent and essential exceptions, which require human judgment and waivers. 44 px is the optional AAA target (2.5.5) and is not required.

## Research

- Page: [docs/research.md](docs/research.md)
- Taken: the evidence behind each part, sorted into measured, standard, convention and our own observation, and the findings that argue against the premise. The papers, with arXiv numbers and venues, are listed at the end of that page and are not repeated here. Judge design follows FigmaEval (arXiv 2611.32321), WebVR (arXiv 2603.13391) and MLLM as a UI Judge (arXiv 2510.08783) in structure only. No rubric text was taken.
- Left: any claim the papers do not make. Applying them to interface design is our inference, and none of them tested Floorcraft.

## Rendered audit

- [Playwright](https://github.com/microsoft/playwright), Apache-2.0, and [axe-core](https://github.com/dequelabs/axe-core), MPL-2.0. Taken: nothing copied. Both load at run time as optional dependencies that the user installs. Left: all source.

## Structural engine

- [ast-grep](https://github.com/ast-grep/ast-grep), MIT, through `@ast-grep/napi`. Taken: nothing copied. It loads at run time when installed. Left: all source.

## DESIGN.md format

- Link: https://github.com/google-labs-code/design.md
- License: Apache-2.0
- Taken: the format's structure. Tokens in front matter, the section order, and the `npx @google/design.md lint` command that `floorcraft design check` prints.
- Left: the spec text and the CLI code. Floorcraft adds `## Allowlist`, `## Waivers` and `## Adopted sources`, which the spec keeps as unknown sections.

## Agent hosts, plugins and hooks

- [Claude Code plugins](https://code.claude.com/docs/en/plugins-reference), [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces) and [hooks](https://code.claude.com/docs/en/hooks). Taken: the `plugin.json`, `marketplace.json` and `hooks.json` shapes, the PostToolUse input, and the `decision` and `additionalContext` outputs. Left: prose.
- [Codex hooks](https://developers.openai.com/codex/hooks) and [Codex plugins](https://developers.openai.com/codex/plugins/build). Taken: `.codex/hooks.json`, `.codex-plugin/plugin.json`, and `.agents/plugins/marketplace.json` shapes (all relative paths prefixed with `./`, no bundled hooks in the plugin manifest). Left: prose.
- [Model Context Protocol (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports). Taken: stdio newline-delimited JSON-RPC framing, version negotiation, tool annotations, and `structuredContent`. Implemented from scratch with zero dependencies in `skills/floorcraft/scripts/mcp.mjs`. Left: SDK packages and HTTP transports.
- [SARIF 2.1.0](https://docs.oasis-open.org/sarif/sarif/v2.1.0/sarif-v2.1.0.html) and [GitHub Code Scanning SARIF support](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/sarif-support-for-code-scanning). Taken: reporting descriptor fields, `%SRCROOT%` POSIX URIs, and `problem.severity` mapping without `security-severity`. Left: SDK packages.
- Verbalized Sampling (arXiv 2510.01171). Taken: low-probability tail sampling (`p < 0.20`) in `direct.md` Step 5 paired with deterministic 12-bucket OKLCH seeding in `floorcraft seed` to counter mode collapse across sessions. Left: prompt templates from the paper.
- [vercel-labs/skills](https://github.com/vercel-labs/skills), MIT. Taken: the `npx skills add owner/repo` install line and the per-host folders it writes. Left: the CLI itself.
- [Agent Skills, evaluating skills](https://agentskills.io/skill-creation/evaluating-skills). License not stated on the page. Taken: the eval layout, the workspace tree and the with-skill against without-skill comparison, as structure and vocabulary. Left: prose and the viewer.

## Component sources

- [shadcn MCP server, registry MCP, skills and CLI](https://ui.shadcn.com/docs/mcp). License not checked. Taken: command names, flags and config shapes for the sourcing order. Left: prose.
- [21st.dev MCP, CLI and API](https://21st.dev/mcp.md). License not stated. Taken: tool names, CLI commands, quota and the API shape. Left: prose.

## Contributor Covenant

- Link: https://www.contributor-covenant.org/version/3/0/
- License: CC BY-SA 4.0
- Taken: the full text of `CODE_OF_CONDUCT.md`, with the reporting and repair sections adapted. Attribution is also inside that file.
- Left: nothing.

## release-please

- Link: https://github.com/googleapis/release-please, run through `googleapis/release-please-action`
- License: Apache-2.0
- Taken: nothing copied. It reads Conventional Commit titles, opens the release pull request, keeps the version fields in step and writes `CHANGELOG.md`. Configuration is in `release-please-config.json`.
- Left: all source.

## What Floorcraft adds

The inputs disagree. Landing-page rules punish the density a tool needs, and the “tasteful” defaults are now as recognizable as the purple ones. The combination that none of them ship alone: a floor, a waivable reflex tier, dials that change with the surface, an existing design system that wins, a static detector, and a 21st pull that is structure rather than taste.
