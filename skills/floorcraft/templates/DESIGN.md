# Design

Replace every angle-bracket note. Delete a section only when it does not apply. This file overrides Floorcraft. A banned face or hue that is already the brand is allowlisted here. It is not "fixed."

## Product

- Surface: admin
- Who: <the person at the screen>
- Job: <the one job of the primary screen>
- Dials: variance 4 / motion 2 / density 8
- Decision: <the one memorable choice>
- Cut: <the decoration you removed>

## Color

Name 4–6 colors. Tint paper and ink toward the accent. Do not leave `#fff` or `#000` as the values unless this section says why.

| Token | Value | Role |
| --- | --- | --- |
| paper | | App background |
| ink | | Primary text |
| muted | | Secondary text, still at least 4.5:1 on paper |
| line | | Hairline borders |
| accent | | Primary action only |
| accent-ink | | Text on the accent |

Primitive values live here. Components use the semantic names. Do not sprinkle a framework indigo into a component because the token was inconvenient.

## Type

One family, or two that are clearly different. Admin body can be 13–14px.

| Role | Family | Size | Weight |
| --- | --- | --- | --- |
| Body | | 14px | 400 |
| Title | | 18px | 500 |
| Figure | | 30px | 500, tabular-nums |

Figures that line up set `font-variant-numeric: tabular-nums`. Mono is for figures and code, not for labels.

## Space

Use a 4px scale: 4, 8, 12, 16, 24, 32, 48. Name the ones this product uses. Do not invent a one-off on a component.

## Radius

One radius per role. Controls near 6–10px. Surfaces quieter than controls. Do not put one large radius on every element.

| Role | Value |
| --- | --- |
| control | 6px |
| surface | 0 |
| overlay | 8px |

## Shadow

Prefer a hairline. If you need elevation, one shadow with offset and a small blur. No glow.

## Motion

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--duration-press: 120ms;
--duration-overlay: 240ms;
```

Admin screens do not animate on load.

## Allowlist

Fonts and hues that would otherwise trip a reflex rule, because they are the brand.

- font: <Family>

## Waivers

Reflex rules only. A floor rule cannot be waived. Give a reason that is true of this product.

- FC-ID: <reason>

## Adopted sources

Components taken from 21st or elsewhere. Structure was kept. Palette, type, and motion were replaced.

| Ref | Author | URL | License | Kept |
| --- | --- | --- | --- | --- |
| | | | | shell, table, or filters |
