# Example: dispatch board, dark

A night dispatcher at a small courier firm watches drivers on a wall monitor in a dim room. The board is the main screen of a courier product that small delivery firms buy, so the surface is product. It is one answer among many: do not reuse its palette, its type, or its subject.

## Direction

```
Surface: product
Who: a night dispatcher, glancing up from a phone call
Job: see which driver is late and reassign the next stop
Dials: variance 5 / motion 3 / density 7
  Reason: density up one step; the board shows thirty drivers at once.
Palette: paper #1b1e22, dark because the room is dim; ink #e6e8eb; muted #9aa3ad; line #2d3238; accent #c98a2b, the amber of the depot's yard markings; late #e5684f, always beside the word Late
Type: Red Hat Text for names and labels, Red Hat Mono for route numbers and ETAs
Layout: drivers as rows sorted by lateness; the selected driver's stops open in a side panel; one primary action, "Reassign stop"
Decision: lateness is the sort order, so the board needs no alert banner
Source: existing system (the product's Vue components), with TanStack Table for Vue
Rejected: near-black with an acid green, the default dark look; a map as the main view, since dispatchers read ETAs, not positions, at this hour
```

## What gets built

- `:root[data-theme="dark"] { color-scheme: dark; }` and a `theme-color` meta that matches the paper (`FC-COLOR-10`).
- Rows: driver, current stop, ETA (mono, tabular, right aligned), minutes late, state as a word. Late rows read "Late, 12 min" in the late color. On-time rows stay muted.
- ETAs update in place without animation, and nothing counts up (`FC-MOTION-07`).
- "Reassign stop" opens a confirm that names the stop and both drivers.
- Row actions are 32px tall, so they pass the target-size check at every width (`FC-RENDER-05`).
- Empty: "No drivers on shift. Drivers appear here when they start a route."

## What was rejected

Pulsing dots for live drivers (`FC-CHROME-03`). A glass panel over a map (`FC-COLOR-02`). Inter (`FC-TYPE-03`).

## Detector

`node <skill>/scripts/detect.mjs src/board` reports 0 floor and 0 reflex. The rendered audit checks contrast on the dark paper, including the late color against it.
