# critique

Review the design. Do not edit files. Do not run a redesign inside the review.

Read the direction or `DESIGN.md`, the source of the screen, and the rendered UI when you can open it. Then answer, in this order:

1. Specificity. Would this screen still make sense with the product name removed? Name the one decision that belongs to this product, or say there is not one.
2. The job. Can the person named in the direction finish the job without hunting? Point at the primary action.
3. Hierarchy. What is the first number or the first task, and what is quiet? A grid of equal cards has no answer.
4. Dials. Do variance, motion, and density match the surface? Call out page-load motion on an admin screen.
5. Floor and reflex. List the catalog ids you can see, with the file and the element. Separate them from taste.
6. Finish. Build a packet and answer it, as [judge.md](../judge.md) describes. Cover `FC-DATA-01`, `FC-STATE-01`, `FC-STATE-02`, `FC-STATE-03`, `FC-TYPE-06`, `FC-CHROME-04`, and `FC-JUDGE-01` to `FC-JUDGE-05` even when the detector is silent. `FC-JUDGE-02` is counts only and `FC-JUDGE-04` is for ranking in evals, so both answer `unsure`.

   ```
   node <skill>/scripts/judge.mjs packet --render .floorcraft/render --src <paths> --out .floorcraft/judge/packet.json
   node <skill>/scripts/judge.mjs verify .floorcraft/judge/verdicts.json
   ```

   Every verdict quotes evidence. A `fail` cites a selector, a `file:line` or an element number `#n`, and carries a one-sentence `fix`. Answer `unsure` when the packet cannot show it, and always when a visual question has no screenshot.
7. Two strengths. Three changes, in the order they should happen.

End by asking which of the three changes to make. Polish is the command that edits. Critique is not.
