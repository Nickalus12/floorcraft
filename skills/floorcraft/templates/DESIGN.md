---
version: alpha
name: <Product name>
description: <One sentence on what the product is and who uses it>
omitted:
  - section: Voice & Content Strategy
    reason: Not yet written. Add it when the product has a copy voice.
colors:
  paper: "#F2F2F2"
  raised: "#FAFAFA"
  sunken: "#E8E8E8"
  ink: "#202020"
  muted: "#5E5E5E"
  quiet: "#707070"
  line: "#D9D9D9"
  primary: "#2B2B2B"
  primary-ink: "#F2F2F2"
typography:
  body:
    fontFamily: system-ui
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: system-ui
    fontSize: 22px
    fontWeight: 650
    lineHeight: 1.2
  figure:
    fontFamily: system-ui
    fontSize: 30px
    fontWeight: 650
    lineHeight: 1.1
    fontFeature: "'tnum'"
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  xxxl: 48px
rounded:
  control: 6px
  surface: 0px
  overlay: 8px
motion:
  press:
    duration: 120ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  overlay:
    duration: 240ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: 8px
---

## Overview

Every value in the front matter is a neutral placeholder. Replace each color and family with a choice traced to this product, and say why here. Do not copy a Floorcraft example's values.

Replace every angle-bracket note and every sample value above. This file overrides Floorcraft. A banned face or hue that is already the brand is allowlisted below. It is not "fixed."

The direction block. Floorcraft reads these lines as written.

- Surface: admin
- Who: <the person at the screen>
- Job: <the one job of the primary screen>
- Dials: variance 4 / motion 2 / density 8
- Palette: <the plan (restrained, committed or drenched), then the named colors, each with its role and where it comes from>
- Type: <one family, or two that are clearly different, why, and how each one loads>
- Layout: <what scrolls, the primary action, what stays quiet>
- Decision: <the one memorable choice>
- Cut: <the decoration you removed>
- Signature: <the one authored element and where it sits, or none with the reason>
- Source: <existing system | shadcn | components.json registry | 21st username/slug | hand-built>
- Rejected: <the other directions you drafted, one line each>

## Colors

Name 6 to 10 colors: three surfaces, three inks, a line, the primary and its ink, and at most one more hue with a job. Tint paper and ink toward the primary. Do not leave `#fff` or `#000` as values unless this section says why. Floorcraft's accent is the `primary` token. Components use the semantic names. Do not sprinkle a framework indigo into a component because the token was inconvenient.

| Token | Role |
| --- | --- |
| paper | App background |
| raised | Panels and cards that sit above the page, a few points lighter or darker than paper |
| sunken | Wells, table headers and inset regions |
| ink | Primary text |
| muted | Secondary text, still at least 4.5:1 on paper |
| quiet | Meta text, still at least 4.5:1 on every surface it sits on |
| line | Hairline borders |
| primary | Primary action only |
| primary-ink | Text on the primary |

## Typography

One family, or two that are clearly different. Say how each one loads. Admin body can be 13 to 14px. Figures that line up use tabular numbers. Mono is for figures and code, not for labels.

## Layout

Use a 4px scale. Name the steps this product uses. Do not invent a one-off on a component. <One sentence on what scrolls and what stays put.>

## Elevation & Depth

Separate by space first, then by tone: name the page, raised and sunken surfaces. A hairline next. A shadow only for what floats, in two low-alpha layers tinted from the ink. No glow.

## Shapes

One radius per role. Controls near 6 to 10px. Surfaces quieter than controls. Do not put one large radius on every element.

## Motion

Admin screens do not animate on load. Press, focus, and state only.

## Components

`button-primary` is the only filled button. Add a component only when the product uses it twice.

## Do's and Don'ts

- Do keep the primary for one action per screen.
- Do not add a second accent.

## Allowlist

Floorcraft extension. Fonts and hues that would otherwise trip a reflex rule, because they are the brand. Families named in `typography` are allowed without a line here.

- font: <Family>

## Waivers

Floorcraft extension. Reflex rules only. A floor rule cannot be waived. Give a reason that is true of this product.

- FC-ID: <reason>

## Adopted sources

Floorcraft extension. Components taken from 21st or elsewhere. Structure was kept. Palette, type, and motion were replaced.

| Ref | Author | URL | License | Kept |
| --- | --- | --- | --- | --- |
| | | | | shell, table, or filters |
