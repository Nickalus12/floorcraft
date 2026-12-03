# audit

A technical pass. Do not edit. Do not restyle.

1. Run the detector on the files in scope:

   ```
   node scripts/cli.mjs detect <paths> --report-unused-ignores
   ```

   From an installed skill, run `scripts/detect.mjs` inside the skill directory with the same arguments. Quote every floor and reflex line. A finding is a finding after you confirm it is not a false positive. Say when you dismiss one, and why.

2. Walk [usability.md](../usability.md). Report each miss as `file:line` and the rule. Cover keyboard focus, names on icon buttons and selection checkboxes, labels on fields, URL-backed filters, empty and error states, a confirm or an undo on every destructive action, and truncation.

3. Judge the rules the detector marks `judge` in [floor.md](../floor.md). Contrast is one of them: body text at least 4.5:1, large text and icons at least 3:1. The static detector does not compute contrast.

4. Order the report. P0 blocks the task or the keyboard. P1 is a floor tell or a missing state. P2 is reflex. P3 is finish.

5. Stop. Hand the P0 and P1 items to polish if the person asks for a fix. Do not start the fix inside the audit.
