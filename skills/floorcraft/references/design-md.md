# DESIGN.md

Floorcraft keeps project design context in `DESIGN.md` at the project root. The file follows the open DESIGN.md format from Google Labs (spec version `alpha`, repo release 0.4.0). Floorcraft adds a few sections the spec leaves open.

## Shape

| Part | Where | Owner |
| --- | --- | --- |
| Tokens: `colors`, `typography`, `spacing`, `rounded`, `motion`, `components` | YAML front matter, or a ```yaml block in a section | Spec |
| `version`, `name`, `description`, `omitted` | Front matter | Spec |
| Prose sections in order: Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Motion, Voice & Content Strategy, Components, Do's and Don'ts | `##` headings | Spec |
| Direction block (surface, who, job, dials, decision, cut, signature, source, rejected) | A list inside Overview | Floorcraft |
| `## Allowlist` | After the spec sections | Floorcraft |
| `## Waivers` | After Allowlist | Floorcraft |
| `## Adopted sources` | Last | Floorcraft |

The spec keeps unknown sections without error. Put Floorcraft sections after Do's and Don'ts so the spec's section order holds.

Token rules that matter here:

- Colors are any CSS color. Hex is the default. Quote hex values in YAML.
- Typography properties: `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `fontFeature`, `fontVariation`.
- A dimension ends in `px`, `em`, or `rem`. A duration ends in `ms`.
- A reference is `{colors.primary}`. Outside `components` it must resolve to a primitive.
- A top-level key may appear once. A section heading may appear once.
- Colors want a `primary`. Floorcraft's accent is `primary`, and the text on it is `primary-ink`.

## What Floorcraft reads

`loadDesignContext(dir)` walks up from `dir` to the first `DESIGN.md`.

| Field | Meaning |
| --- | --- |
| `source` | `spec`, `legacy`, or `none` |
| `tokens` | Flattened token maps. Groups become dotted names, such as `brand.light` |
| `allowFonts` | `- font:` lines under Allowlist, plus every non-generic family in a `typography` token |
| `waived` | Set of rule ids under Waivers |
| `waivers` | `{ id, reason }` for each waiver |
| `scan` | Optional front-matter `scan: { include: [...], exclude: [...] }` glob overrides for directory walks |
| `file` | Path of the file read, or null |

A typography family is allowed without an Allowlist line. That is the point: a face the brand uses is a brand choice. Use Allowlist for a face the tokens do not name.

## Direction block mapping

| Direct step | Lands in |
| --- | --- |
| Surface, who, job, dials, decision, cut, signature, rejected | Overview list |
| 6 to 10 named colors: three surfaces, three inks, a line, the primary and its ink, and at most one more hue with a job | `colors` and the Colors section |
| Type choice | `typography` and the Typography section |
| Layout sentence | Layout |
| Radius per role | `rounded` and Shapes |
| Motion and durations | `motion` and Motion |
| Component source | Overview `Source:` line, and Adopted sources when a 21st component is used |
| Banned face or hue that is the brand | Allowlist |
| Reflex rule that does not apply | Waivers, with a reason |

## Check

```
node <skill>/scripts/design-context.mjs check [dir]
```

It reports the format found, token counts, allowed fonts, and waivers. It flags a palette over ten named colors (aliases do not count), more than two type families, a waiver with no reason, a waiver for a floor rule, and a duplicate top-level key. Exit 0 is clean, 2 is problems, 1 is no file or bad usage.

It prints the command for the full spec lint and does not run it:

```
npx @google/design.md lint DESIGN.md
```

The spec CLI also has `diff` (token changes between two files), `export` (Tailwind or DTCG), and `spec` (prints the format, useful in agent prompts). Floorcraft does not depend on it.

## Migrate a legacy file

A legacy file has only `## Allowlist` and `## Waivers`, or a fenced block of `Key: value` lines.

1. Add front matter with `version: alpha` and `name`.
2. Turn the palette into `colors`. Name the accent `primary` and its text `primary-ink`.
3. Turn the type choice into `typography` tokens, one per role.
4. Add `spacing`, `rounded`, and `motion` if the product has named values.
5. Move the direction lines into a list under `## Overview`.
6. Keep `## Allowlist` and `## Waivers` unchanged.
7. Add `omitted` for any spec section you do not write, with a reason.
8. Run `design check`, then the spec lint.

A legacy file keeps working. Floorcraft reads it with `source: "legacy"` and empty tokens.
