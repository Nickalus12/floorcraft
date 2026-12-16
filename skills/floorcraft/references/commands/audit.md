# audit

A technical pass. Do not edit. Do not restyle.

1. Run the detector on the files in scope:

   ```
   node <skill>/scripts/detect.mjs <paths> --report-unused-ignores
   ```

   Quote every floor and reflex line. A finding is a finding after you confirm it is not a false positive. Say when you dismiss one, and why.

2. Run the rendered audit when a URL or built HTML file exists:

   ```
   node <skill>/scripts/render-audit.mjs <url-or-html> --out .floorcraft/render
   ```

   Skip this step when there is no running app or built page, and say so.

3. Walk [usability.md](../usability.md). Report each miss as `file:line` and the rule. Cover keyboard focus, names on icon buttons and selection checkboxes, labels on fields, URL-backed filters, empty and error states, a confirm or an undo on every destructive action, and truncation.

4. Judge the rules the detector marks `judge`. Build a packet, write verdicts with evidence, and verify them, as [judge.md](../judge.md) describes:

   ```
   node <skill>/scripts/judge.mjs packet --render .floorcraft/render --src <paths> --out .floorcraft/judge/packet.json
   node <skill>/scripts/judge.mjs verify .floorcraft/judge/verdicts.json
   ```

   Contrast is judged by measurement: body text at least 4.5:1, large text and icons at least 3:1. The static detector does not compute contrast. Report each `fail` verdict with its evidence line and its `fix`. Do not gate on `FC-JUDGE-01` to `FC-JUDGE-04`, and answer `unsure` on visual questions when there is no screenshot.

5. Order the report. P0 blocks the task or the keyboard. P1 is a floor tell or a missing state. P2 is reflex. P3 is finish.

6. Stop. Hand the P0 and P1 items to polish if the person asks for a fix. Do not start the fix inside the audit.
