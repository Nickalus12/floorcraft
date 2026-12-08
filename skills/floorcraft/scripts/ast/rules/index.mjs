import { unguardedDeletes } from "./act.mjs";
import { mouseOnlyTargets, unlabeledFields, unnamedIconButtons, unnamedRowCheckboxes } from "./a11y.mjs";
import { nestedCards } from "./nest.mjs";
import { emphasizedHeadings } from "./type.mjs";

export const STRUCTURAL = [
  { ids: ["FC-A11Y-02"], run: unnamedIconButtons, skipTests: false },
  { ids: ["FC-A11Y-04"], run: unlabeledFields, skipTests: true },
  { ids: ["FC-A11Y-05"], run: mouseOnlyTargets, skipTests: true },
  { ids: ["FC-A11Y-06"], run: unnamedRowCheckboxes, skipTests: true },
  { ids: ["FC-NEST-01"], run: nestedCards, skipTests: false },
  { ids: ["FC-ACT-01"], run: unguardedDeletes, skipTests: true },
  { ids: ["FC-TYPE-02"], run: emphasizedHeadings, skipTests: false },
];

export const STRUCTURAL_IDS = STRUCTURAL.flatMap((rule) => rule.ids);
