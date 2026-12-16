import { unguardedDeletes } from "./act.mjs";
import { mouseOnlyTargets, unlabeledFields, unnamedIconButtons, unnamedRowCheckboxes } from "./a11y.mjs";
import { nestedCards } from "./nest.mjs";
import { emphasizedHeadings } from "./type.mjs";

export const STRUCTURAL = [
  { ids: ["FC-A11Y-02"], run: unnamedIconButtons, skipTests: false, canMatch: (source) => /<(?:button|Button|IconButton)\b/.test(source) },
  { ids: ["FC-A11Y-04"], run: unlabeledFields, skipTests: true, canMatch: (source) => /<(?:input|textarea)\b/.test(source) },
  { ids: ["FC-A11Y-05"], run: mouseOnlyTargets, skipTests: true, canMatch: (source) => source.includes("onClick") && /<(?:div|span|tr|td)\b/.test(source) },
  { ids: ["FC-A11Y-06"], run: unnamedRowCheckboxes, skipTests: true, canMatch: (source) => /<Checkbox\b/.test(source) },
  { ids: ["FC-NEST-01"], run: nestedCards, skipTests: false, canMatch: (source) => /rounded-(?:xl|2xl|3xl|4xl|\[(?:1[2-9]|[2-9]\d))|border-radius:\s*(?:1[2-9]|[2-9]\d)px/.test(source) },
  { ids: ["FC-ACT-01"], run: unguardedDeletes, skipTests: true, canMatch: (source) => /on(?:Click|Select|Submit)\b/.test(source) && /[dD]elete|[rR]emove|[dD]estroy/.test(source) },
  { ids: ["FC-TYPE-02"], run: emphasizedHeadings, skipTests: false, canMatch: (source) => /<h[1-3]\b/.test(source) },
];

export const STRUCTURAL_IDS = STRUCTURAL.flatMap((rule) => rule.ids);
