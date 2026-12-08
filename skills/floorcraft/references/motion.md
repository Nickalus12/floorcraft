# Motion

Motion is a dial, not a default. Admin starts at 2. Product starts at 3. Marketing starts at 5. Name the purpose before you write an animation: feedback, spatial consistency, state, a bridge across a jarring change, explanation, or delight. Delight is only for something a person sees once.

If you cannot name the purpose, do not animate it. The motion rules are `FC-MOTION-01` to `FC-MOTION-06`. Their sections are in [floor/floor.md](floor/floor.md) and [floor/reflex.md](floor/reflex.md). The index is [floor.md](floor.md).

## Frequency

- Hundreds of times a day, including a command palette or a keyboard shortcut: no animation.
- Dozens of times a day, including row hover and filter changes: instant, or under 120ms and nearly invisible.
- Occasional, including a dialog, a drawer, or a toast: a normal transition.
- Rare, including a first-run success: the only place a longer beat belongs.

## How to build it

Use the cheapest tool that works. A color or press state is a CSS transition. An enter on mount can be `@starting-style`. Springs and exit animations can use a motion library the project already has. Do not add one for a hover.

Properties: transform and opacity. Never `transition: all` (`FC-MOTION-01`). Never width, height, top, or left (`FC-MOTION-02`).

Easing:

- Enter, exit, and press: ease-out. A strong curve is `cubic-bezier(0.23, 1, 0.32, 1)`.
- Something moving from one place to another on screen: ease-in-out.
- A constant progress meter: linear.
- Never ease-in on UI (`FC-MOTION-06`). It starts slow at the moment the person is watching.

Duration:

- Button press: 100–160ms.
- Tooltip or small popover: 125–200ms.
- Menu: 150–250ms.
- Dialog or drawer: 200–300ms on an admin surface. Marketing can go longer only for the one orchestrated moment.

A press can scale to 0.97. Do not lift every card (`FC-MOTION-05`). Do not fade the page in section by section (`FC-MOTION-04`).

## Reduced motion

Every keyframe in a file has a `prefers-reduced-motion: reduce` fallback in that file (`FC-MOTION-03`). The fallback keeps the state change. It does not flash, and it does not leave content at opacity 0. Content is visible when scripting fails.

Focus rings appear instantly. Do not fade them in.

## Tokens

Put the curves and durations on the root, next to the colors:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--duration-press: 120ms;
--duration-overlay: 240ms;
```

Components reference the tokens. A one-off duration is a smell.
