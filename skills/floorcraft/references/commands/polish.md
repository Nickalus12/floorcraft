# polish

Refine the screen that exists. Do not replace it.

If the concept is wrong (the wrong job, the wrong surface, a hero where the work should be), say so and stop. The next command is direct, not a quiet redesign.

Read `DESIGN.md` and the neighboring screens before touching anything. Classify each drift:

- A missing token. Add it once and use it.
- A one-off. Use the shared component.
- A local defect. Fix it in place.

Then edit in this order, and finish a pass before starting the next. This order follows the redline used by unslop (Damir Sokolovsky, CC BY 4.0, https://github.com/heydamir/unslop): spacing, color, icons, copy, type, layout, detail, motion.

1. Spacing. Align to the project's scale. Group related items. Separate groups by more space than the items inside them.
2. Color. Semantic tokens only. One accent. Tint a neutral that has no hue. Add the raised and sunken surface steps if the page has one flat color. No new gradient, glass, or glow.
3. Icons. One library. No emoji. No colored tile behind an icon unless the product already does that and `DESIGN.md` says so.
4. Copy. Task verbs. Sentence case. The button and the confirmation share a verb. Delete buzzwords and eyebrows.
5. Type. The existing families. No new face. If a named face is falling back (`FC-RENDER-11`), make it load. Tabular figures where numbers line up. No tracked small caps.
6. Layout. The shell scroll stays as it was. Do not wrap a table in cards. Do not add a fourth equal metric.
7. Detail. Replace repeated outlined boxes with space or tone where the grouping still reads. Set the browser surfaces in [craft.md](../craft.md). Focus-visible, the empty states, the error with a next step, the pending label, `color-scheme` on a dark theme, formatted dates and amounts, right-aligned figures (`FC-STATE-07`, `FC-COLOR-10`, `FC-DATA-02`, `FC-TYPE-07`).
8. Motion. Remove load-in fades and repeated hover lifts. Keep press and focus feedback inside the durations in [motion.md](../motion.md).

Run the detector when the passes are done. Fix floor findings. Fix or waive reflex findings. Do not waive a floor rule.

Rule sections are in [floor.md](../floor.md), which links to one file per tier. Open the section for the id in a finding. Do not read every tier file.

Leave a short note: what changed, what you refused to change, and any waiver you added.
