import { patterns } from "./entries.mjs";

export const DIALS = {
  admin: { variance: 4, motion: 2, density: 8 },
  product: { variance: 5, motion: 3, density: 6 },
  marketing: { variance: 7, motion: 5, density: 4 },
};

export const RELIABILITY = {
  reliable: "Answerable from source or from one rendered property. Quote the evidence; another reader with the same files reaches the same answer.",
  mixed: "Needs source and a screenshot together. Nobody has measured model accuracy on this question for code. Quote both, and answer unsure when either is missing.",
  unreliable: "Model judges score near chance against people on questions like this. Report what you counted and leave the call to the person. Never a gate.",
};

export const SRC = "a file:line and the quoted element or class";
export const SHOT = "a screenshot file name and an element number #n from <slug>-<viewport>.elements.json, or a CSS selector";
const BOTH = ["source", "screenshot"];
const ADMIN_PRODUCT = ["admin", "product"];
const ALL = ["admin", "product", "marketing"];

function atom(ask, yes, no) {
  return { ask, yes, no };
}

function withAtoms(rubric) {
  if (!rubric.atoms) return rubric;
  return {
    ...rubric,
    question: rubric.question ?? rubric.atoms.map((item) => item.ask).join(" "),
    pass: rubric.pass ?? rubric.atoms.map((item) => item.yes),
    fail: rubric.fail ?? rubric.atoms.map((item) => item.no),
  };
}

const RAW = [
  {
    id: "FC-NAV-02",
    title: "Filter, sort, page and tab state lives in the URL",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Is every filter, sort, page and tab value read from URL search params?", "Each value is read from the URL.", "A filter, sort, page or tab value lives only in component state."),
      atom("Does changing one write it back to the URL?", "Changing a value updates the URL.", "A change leaves the URL untouched."),
      atom("Is an open row or panel addressable by URL?", "An open row or panel has its own URL.", "An open row or panel cannot be linked to."),
    ],
    evidence: `Quote each piece of state and where it is read, with ${SRC}. Name the one that is not in the URL.`,
  },
  {
    id: "FC-STATE-04",
    title: "Submit stays enabled, errors come after",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Is submit enabled while the form is idle, valid or not?", "Submit is never disabled for an invalid idle form.", "Submit carries a disabled condition tied to validity."),
      atom("After a failed submit, does each error render beside its field?", "Each error renders beside its field.", "An error renders away from its field or not at all."),
      atom("Does focus move to the first invalid field?", "Focus moves to the first invalid field.", "Focus stays on the submit button after a failed submit."),
    ],
    evidence: `Quote the submit button and the failed-submit handler with ${SRC}.`,
  },
  {
    id: "FC-STATE-05",
    title: "Field errors are inline and linked",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does each field error render in the DOM next to its field?", "Each error is an element beside its field.", "An error appears only in a toast or a summary away from the field."),
      atom("Is it linked with aria-describedby, with aria-invalid on the field?", "The field has aria-invalid and aria-describedby pointing at the error.", "The error is not linked to its field."),
      atom("Is any toast an addition to the inline error, never a replacement?", "Any toast repeats an inline error.", "A toast is the only place an error appears."),
    ],
    evidence: `Quote the field, its error element and any toast call with ${SRC}.`,
  },
  {
    id: "FC-ACT-03",
    title: "Unsaved changes are not lost silently",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does the form track dirty state?", "A dirty flag or equivalent exists.", "The form never tracks whether it changed."),
      atom("While dirty, are close, backdrop click, Escape and route change intercepted with Save, Discard, Keep editing?", "Every exit path is intercepted while dirty.", "An exit path discards edits with no prompt."),
      atom("Does an untouched form close without a prompt?", "A clean form closes at once.", "A clean form still prompts."),
    ],
    evidence: `Quote the dirty-state check and each exit handler with ${SRC}. Name the exit path that is not intercepted.`,
  },
  {
    id: "FC-ACT-04",
    title: "Destructive actions are quiet until confirmed",
    look: BOTH,
    reliability: "mixed",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Is each destructive trigger quieter than the primary, sharing no fill with it?", "Each destructive trigger is quieter than the primary.", "A destructive trigger shares the primary fill or is louder."),
      atom("In the confirm, does the destructive button use the danger tone?", "The confirm button uses the danger tone.", "The confirm button looks like any other primary."),
      atom("Does focus start on the safe choice?", "Focus starts on Cancel or the safe choice.", "Focus starts on the destructive button."),
    ],
    evidence: `Quote the trigger, the confirm button and the autofocus with ${SRC}, and name the trigger with ${SHOT}.`,
  },
  {
    id: "FC-ACT-05",
    title: "Disabled controls say why",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does each disabled control have a reason in nearby text or aria-describedby?", "Each disabled control is explained.", "A disabled control has no stated reason."),
      atom("Is a control the person can never use hidden rather than disabled?", "Controls that can never apply are hidden.", "A control that can never apply is shown disabled."),
    ],
    evidence: `Quote each disabled control and its reason, or its absence, with ${SRC}.`,
  },
  {
    id: "FC-ACT-06",
    title: "Row actions are reachable without hover",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Are hover-revealed row actions also revealed on focus-within?", "Hover-revealed actions also appear on focus-within.", "Row actions appear on hover only."),
      atom("Are they visible on devices with no hover, or behind an always-visible menu button?", "Actions are visible without hover or behind a visible menu button.", "Actions are unreachable on touch."),
    ],
    evidence: `Quote the row action container and its reveal classes with ${SRC}.`,
  },
  {
    id: "FC-A11Y-07",
    title: "Paste is not blocked",
    look: ["source"],
    reliability: "reliable",
    surfaces: ALL,
    atoms: [
      atom("Is there no paste handler that calls preventDefault or returns false?", "No paste handler blocks paste.", "A paste handler calls preventDefault or returns false."),
    ],
    evidence: `Quote the paste handler, or state that you searched for onPaste and found none, with ${SRC}.`,
  },
  {
    id: "FC-A11Y-09",
    title: "Sortable headers are buttons with aria-sort",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does each sortable header contain a button?", "Each sortable header holds a button.", "A sortable header is a bare th with an onClick."),
      atom("Does the sorted header carry aria-sort with its direction?", "The sorted header has aria-sort.", "No header carries aria-sort."),
      atom("Is a visual arrow hidden from assistive tech?", "The arrow has aria-hidden.", "The arrow is exposed to assistive tech."),
    ],
    evidence: `Quote each sortable th and its button with ${SRC}.`,
  },
  {
    id: "FC-COLOR-10",
    title: "Dark theme sets color-scheme and theme-color",
    look: ["source"],
    reliability: "reliable",
    surfaces: ALL,
    atoms: [
      atom("Does the dark root set color-scheme: dark, or light dark where both themes ship?", "The dark root declares color-scheme.", "The dark root does not declare color-scheme."),
      atom("Does theme-color match the dark background when one is set?", "theme-color matches the dark paper, or is not set.", "theme-color is a light value on a dark page."),
    ],
    evidence: `Quote the root rule and the theme-color meta with ${SRC}.`,
  },
  {
    id: "FC-COPY-07",
    title: "Subtitle adds a fact",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does each line under a page or section heading state a fact the heading does not: a scope, count, time, owner, or rule?", "Every subtitle carries such a fact, or there is no subtitle.", "A subtitle restates the heading in more words."),
      atom("Is every subtitle free of stock restatements such as manage your, view and track, in one place, or at a glance?", "No stock restatement.", "A stock restatement is present."),
    ],
    evidence: `Quote each heading and its subtitle with ${SRC}. Name the fact each subtitle adds, or the one that adds none.`,
  },
  {
    id: "FC-DATA-04",
    title: "Deltas and sparklines name their basis",
    look: BOTH,
    reliability: "mixed",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does every delta name its comparison in the tile, its label, its column header, or a period control in view?", "Every delta names what it compares against.", "A delta such as +12% has no stated comparison."),
      atom("Does every sparkline state its range?", "Every sparkline states its range.", "A sparkline has no stated range."),
    ],
    evidence: `Quote each delta and its nearest label with ${SRC}, and name the tile with ${SHOT}.`,
  },
  {
    id: "FC-COPY-04",
    title: "Typographic quotes and ellipsis",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Is visible text free of three-period runs?", "No three-period run in visible text.", "Visible text contains three periods in a row."),
      atom("Does visible prose use curly quotes?", "Quoted prose uses curly quotes.", "Visible prose wraps words in straight double quotes."),
      atom("Does loading copy end with the ellipsis character?", "Loading copy ends with the single ellipsis character.", "Loading copy ends with three periods."),
    ],
    evidence: `Quote the offending string with ${SRC}. For a pass, quote one loading string and one quoted phrase you checked.`,
  },
  {
    id: "FC-COPY-05",
    title: "Verb continuity from action to result",
    look: BOTH,
    reliability: "mixed",
    atoms: [
      atom("Does the button verb reappear in its pending label?", "The pending label shares the button verb.", "The pending label names a different verb."),
      atom("Does it reappear in the result line or toast?", "The result line shares the verb stem.", "The result reads Success or Done with no verb."),
      atom("Is every primary action labeled with a verb and an object, not Submit, OK or Confirm alone?", "Every primary action has a verb and an object.", "A primary button says only Submit, OK or Confirm."),
    ],
    evidence: `Quote the button label and the result text together, with ${SRC}. Add ${SHOT} when the result is only visible rendered.`,
  },
  {
    id: "FC-A11Y-03",
    title: "Heading order",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Is there exactly one h1?", "Exactly one h1 per page.", "There is no h1, or more than one."),
      atom("Is every heading at most one level deeper than the heading before it?", "No heading skips a level.", "A heading jumps two or more levels, such as h1 then h3."),
    ],
    evidence: `List the heading tags in document order with ${SRC}. Name the pair that skips a level.`,
  },
  {
    id: "FC-CHROME-04",
    title: "One primary button style",
    look: BOTH,
    reliability: "mixed",
    atoms: [
      atom("Is there one filled accent action per view region?", "One filled accent action per region.", "Two or more filled accent buttons compete in one region."),
      atom("Do the other actions use a border or text style?", "Other actions use a border or plain text.", "A secondary action carries the primary fill."),
    ],
    evidence: `Quote each filled button with ${SRC} and name it with ${SHOT}. A pass quotes the single primary.`,
  },
  {
    id: "FC-ICON-03",
    title: "One icon set",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Do all icon imports come from one package?", "Every icon import resolves to one package.", "Imports come from two icon packages on one screen."),
      atom("Are inline SVGs limited to brand marks, two at most?", "Inline SVGs are brand marks, two at most.", "Hand-drawn inline icons sit beside a library set."),
    ],
    evidence: `Quote the import lines or inline svg elements with ${SRC}.`,
  },
  {
    id: "FC-DATA-01",
    title: "Chart has a text or table equivalent",
    look: BOTH,
    reliability: "mixed",
    atoms: [
      atom("Does each chart have its headline figure in text nearby?", "A headline number sits in text near the chart.", "A chart component stands alone with no number in text."),
      atom("Does it have its comparison in text, or a table carrying the series?", "The comparison is in text or a table carries the series.", "The only values are in tooltips."),
    ],
    evidence: `Quote the chart element and the nearest text equivalent with ${SRC}, or state that none exists. Name the chart with ${SHOT}. A page with no chart passes.`,
  },
  {
    id: "FC-STATE-01",
    title: "Two different empty states",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Does the empty state for a new account offer the first action?", "The new-account empty state names the first action.", "An empty state has no action."),
      atom("Is the filtered-empty state different, with a control that widens the filter?", "The filtered-empty state differs and offers a reset.", "One sentence such as No results serves both cases."),
    ],
    evidence: `Quote both empty strings with ${SRC}. If the code shows only one state, answer unsure and say which state is missing.`,
  },
  {
    id: "FC-STATE-02",
    title: "Pending state on async primary actions",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Does each async action show a pending label or indicator while in flight?", "The label or aria-busy changes while pending.", "The button stays unchanged during the request."),
      atom("Is a second submit ignored while pending?", "A second submit is ignored while pending.", "A second submit fires a second request."),
    ],
    evidence: `Quote the handler and the button with ${SRC}.`,
  },
  {
    id: "FC-TYPE-06",
    title: "Tabular figures on aligned numbers",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Do figures that align in a column or a stack of stats set tabular-nums?", "Aligned figures set tabular-nums or an equivalent feature.", "A numeric column renders in proportional figures."),
    ],
    evidence: `Quote one numeric cell and its classes with ${SRC}.`,
  },
  {
    id: "FC-LAYOUT-01",
    title: "Truncation inside flex needs min-width zero",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Does each truncating flex child, or the ancestor that must shrink, set min-width: 0?", "The truncating child or its flex parent sets min-w-0.", "A truncate or line-clamp element is a flex child with no min-w-0."),
    ],
    evidence: `Quote the truncating element and its flex parent with ${SRC}.`,
  },
  {
    id: "FC-STATE-03",
    title: "Zero-row branch in record tables",
    look: ["source"],
    reliability: "reliable",
    atoms: [
      atom("Does each table branch on zero rows?", "A row-count check renders a zero-row state.", "The body maps rows with no zero branch."),
      atom("Does the empty row span all columns and say why it is empty?", "One full-width row names the cause and a next action.", "The zero branch renders an empty cell."),
    ],
    evidence: `Quote the map call and the branch, or note its absence, with ${SRC}.`,
  },
  {
    id: "FC-STATE-06",
    title: "Optimistic updates roll back",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does each optimistic update restore the previous value on error?", "The previous value is restored on error.", "An optimistic update stays after the request fails."),
      atom("Does it say what failed?", "A message names what failed.", "The failure is silent."),
      atom("Does it offer retry?", "Retry is offered.", "No retry is offered."),
    ],
    evidence: `Quote the optimistic set and its catch branch with ${SRC}.`,
  },
  {
    id: "FC-STATE-07",
    title: "Errors say what failed and what to do",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does the error say what failed in the person's terms?", "The message names the action and the record.", "The message reads something went wrong or an error occurred."),
      atom("Is there a retry or a way back?", "A retry or a way back is offered.", "The error is a dead end."),
      atom("Is the person's input kept?", "The input survives the error.", "The form is cleared by the error."),
    ],
    evidence: `Quote the error string and its surrounding element with ${SRC}.`,
  },
  {
    id: "FC-A11Y-10",
    title: "Repeated row actions name their record",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Does each repeated row action's accessible name include its record?", "Each action's name includes the record, such as Edit ticket 3318.", "Rows repeat an action named only Edit or Delete."),
    ],
    evidence: `Quote one repeated action and its accessible name with ${SRC}.`,
  },
  {
    id: "FC-DATA-02",
    title: "Values are formatted for people",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Are dates formatted for the locale?", "Dates pass through a locale formatter.", "A raw ISO string or timestamp is rendered."),
      atom("Are amounts formatted with currency and grouping?", "Amounts carry currency and grouping.", "A bare number is rendered as an amount."),
      atom("Are enum values mapped to labels?", "Enum values are mapped to labels.", "A raw enum value such as in_progress is rendered."),
    ],
    evidence: `Quote each rendered value and its formatter, or its absence, with ${SRC}.`,
  },
  {
    id: "FC-TYPE-07",
    title: "Numeric columns are right-aligned",
    look: ["source"],
    reliability: "reliable",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Are numeric columns right-aligned, header and cells both?", "Header and cells of numeric columns are right-aligned.", "A numeric column is left-aligned."),
    ],
    evidence: `Quote one numeric th and one td with ${SRC}.`,
  },
  {
    id: "FC-CHROME-05",
    title: "Status said once, states look different",
    look: BOTH,
    reliability: "mixed",
    surfaces: ADMIN_PRODUCT,
    atoms: [
      atom("Is each status word said once per reader, with no repeat in a title tooltip, an sr-only span, or a Status: prefix?", "Each status is said once.", "A status is repeated in a tooltip, sr-only span or prefix."),
      atom("Do states that need action look different from settled states?", "Action states differ visibly from settled states.", "All states share one treatment."),
    ],
    evidence: `Quote the status element with ${SRC} and name it with ${SHOT}.`,
  },
  {
    id: "FC-JUDGE-01",
    title: "Hierarchy: one clear primary action",
    question: "Name the one primary action and the first number or task a person reads. Is everything else visibly quieter?",
    look: BOTH,
    reliability: "mixed",
    holistic: true,
    gate: false,
    surfaces: ALL,
    note: "Model judges agree with people on visual hierarchy only a little above chance in pairwise tests. Name the elements by number or selector; the person decides.",
    anchors: [
      { score: 0, text: "No single primary action can be named, or two share the strongest treatment, so a person cannot tell what to do first." },
      { score: 1, text: "One primary exists but competes with one other element of equal weight in its region." },
      { score: 2, text: "One primary, the first-read element is the job's figure or task, and the rest is visibly quieter." },
    ],
    pass: ["Score 2: one primary, the first-read element is the job's figure or task, and the rest is visibly quieter."],
    fail: ["Score 0: no single primary action can be named, or two share the strongest treatment.", "Score 1: one primary exists but competes with one element of equal weight in its region."],
    evidence: `Name the primary action and the first-read element, each with ${SHOT} and ${SRC}.`,
  },
  {
    id: "FC-JUDGE-02",
    title: "Density: counts only",
    question: "Report the counts. Do not judge density.",
    look: BOTH,
    reliability: "unreliable",
    holistic: true,
    countsOnly: true,
    gate: false,
    surfaces: ALL,
    note: "Do not judge. Report the counts.",
    counts: ["rows visible at the desktop viewport", "distinct section padding values", "page-load animations"],
    pass: ["No verdict is given. The verdict is always unsure."],
    fail: ["No verdict is given. The verdict is always unsure."],
    evidence: "Write no model verdict, then the counts: rows visible at desktop, section padding values with file:line, and each load animation with file:line.",
  },
  {
    id: "FC-JUDGE-03",
    title: "Consistency of radius, spacing and type scale",
    question: "Do corner radius, spacing steps, and type sizes come from a small repeated set? Count first.",
    look: BOTH,
    reliability: "mixed",
    holistic: true,
    gate: false,
    surfaces: ALL,
    note: "Counting distinct values in source is reliable. Judging whether a mix looks off in pixels is not, so lead with the count. The thresholds are a convention.",
    anchors: [
      { score: 0, text: "More than four radius values, or font sizes beyond the surface ladder (over 6 on admin/product, over 8 on marketing) with no stated roles." },
      { score: 1, text: "Four radius values, or one or two one-off font sizes outside the stated ladder." },
      { score: 2, text: "At most three radius values, each with a role, and a type ladder (4 to 6 sizes on admin/product, 5 to 8 on marketing) with no one-off sizes." },
    ],
    pass: ["Score 2: at most three radius values, each with a role, and a type ladder (4 to 6 sizes on admin/product, 5 to 8 on marketing) with no one-off sizes."],
    fail: ["Score 0: more than four radius values, or font sizes beyond the surface ladder with no stated roles.", "Score 1: four radius values or one-off font sizes outside the ladder."],
    evidence: `List the distinct radius, spacing, and font-size values you counted, each with ${SRC}. Use the render metrics when the packet carries them.`,
  },
  {
    id: "FC-JUDGE-04",
    title: "Distinctiveness against the category",
    question: "Would this direction fit any other product in the category with the name swapped? Name the one decision that belongs to this product.",
    look: BOTH,
    reliability: "unreliable",
    holistic: true,
    rankOnly: true,
    gate: false,
    surfaces: ALL,
    note: "Use only to rank candidates against each other. A score here is not evidence of quality.",
    pass: ["No verdict is given outside an eval ranking. The verdict is always unsure."],
    fail: ["No verdict is given outside an eval ranking. The verdict is always unsure."],
    evidence: `Name the decision, or say there is none, with ${SHOT} and ${SRC}. Cite the direction line it traces to.`,
  },
  {
    id: "FC-JUDGE-05",
    title: "Direction claims are built",
    look: ["source"],
    reliability: "reliable",
    surfaces: ALL,
    atoms: [
      atom("Is what the Palette line of the direction claims present in the code?", "The palette claim is built.", "The palette claim is not found in the code."),
      atom("Is what the Type line claims present in the code?", "The type claim is built.", "The type claim is not found in the code."),
      atom("Is what the Layout line claims present in the code?", "The layout claim is built.", "The layout claim is not found in the code."),
      atom("Is what the Decision line claims present in the code?", "The decision claim is built.", "The decision claim is not found in the code."),
      atom("Is what the Signature line claims present in the code (or stated as none with a reason)?", "The signature claim is built or explicitly omitted with a reason.", "The signature claim is not found in the code."),
    ],
    evidence: `Quote each direction line and the ${SRC} where it is built, or write not found.`,
  },
];

export const rubrics = RAW.map(withAtoms);

export const JUDGED_IDS = patterns.filter((entry) => entry.detect === "judge").map((entry) => entry.id);

export function rubricIds() {
  return rubrics.map((rubric) => rubric.id);
}

export function rubricById(id) {
  return rubrics.find((rubric) => rubric.id === id) ?? null;
}

export function surfacesOf(rubric) {
  if (rubric.surfaces) return rubric.surfaces;
  return patterns.find((entry) => entry.id === rubric.id)?.surfaces ?? [];
}
