const CHECK_TYPES = new Set([
  "findings_max",
  "file_exists",
  "file_absent",
  "file_matches",
  "file_not_matches",
  "direction_block",
  "design_md_written",
  "design_md_preserved",
]);
const TIERS = new Set(["floor", "reflex", "any"]);
const SURFACES = new Set(["admin", "product", "marketing", "none"]);
const KINDS = new Set(["explicit", "implicit", "rescue", "design-system", "negative", "direct-only"]);

export const DIRECTION_KEYS = ["Surface", "Who", "Job", "Dials", "Palette", "Type", "Layout", "Decision", "Source"];

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim().length > 0;

function validateCheck(check, where, errors) {
  if (!isObject(check) || !CHECK_TYPES.has(check.type)) {
    errors.push(`${where}: check.type must be one of ${[...CHECK_TYPES].join(", ")}`);
    return;
  }
  if (check.type === "findings_max") {
    if (!TIERS.has(check.tier)) errors.push(`${where}: findings_max needs tier floor, reflex or any`);
    if (!Number.isInteger(check.max) || check.max < 0) errors.push(`${where}: findings_max needs integer max >= 0`);
    if (check.rule !== undefined && !isText(check.rule)) errors.push(`${where}: findings_max rule must be non-empty text`);
  }
  if (["file_exists", "file_absent", "file_matches", "file_not_matches"].includes(check.type) && !isText(check.path)) {
    errors.push(`${where}: ${check.type} needs path`);
  }
  if (check.type === "file_matches" || check.type === "file_not_matches") {
    if (!isText(check.pattern)) errors.push(`${where}: ${check.type} needs pattern`);
    else {
      try {
        new RegExp(check.pattern, check.flags || "");
      } catch (error) {
        errors.push(`${where}: bad pattern: ${error.message}`);
      }
    }
  }
  if (check.type === "direction_block" && check.require !== undefined) {
    if (!Array.isArray(check.require) || check.require.some((key) => !isText(key))) errors.push(`${where}: direction_block require must be an array of text`);
  }
  if (check.type === "design_md_preserved" && (!Array.isArray(check.contains) || check.contains.length === 0)) {
    errors.push(`${where}: design_md_preserved needs contains[]`);
  }
}

export function validateEvals(data) {
  const errors = [];
  if (!isObject(data)) return ["root must be an object"];
  if (data.skill_name !== "floorcraft") errors.push("skill_name must be floorcraft");
  if (!Array.isArray(data.evals)) return [...errors, "evals must be an array"];
  if (data.evals.length < 12 || data.evals.length > 40) errors.push(`expected 12 to 40 evals, got ${data.evals.length}`);
  const ids = new Set();
  const names = new Set();
  data.evals.forEach((item, index) => {
    const where = `evals[${index}]`;
    if (!isObject(item)) {
      errors.push(`${where}: must be an object`);
      return;
    }
    if (!Number.isInteger(item.id) || ids.has(item.id)) errors.push(`${where}: id must be a unique integer`);
    ids.add(item.id);
    if (!isText(item.name) || !/^[a-z0-9-]+$/.test(item.name) || names.has(item.name)) errors.push(`${where}: name must be unique kebab-case`);
    names.add(item.name);
    if (!KINDS.has(item.kind)) errors.push(`${where}: kind must be one of ${[...KINDS].join(", ")}`);
    if (!SURFACES.has(item.surface)) errors.push(`${where}: surface must be one of ${[...SURFACES].join(", ")}`);
    if (!isText(item.prompt)) errors.push(`${where}: prompt required`);
    if (!isText(item.expected_output)) errors.push(`${where}: expected_output required`);
    if (item.invocation !== undefined && !isText(item.invocation)) errors.push(`${where}: invocation must be non-empty text`);
    if (item.kind === "explicit" && !isText(item.invocation)) errors.push(`${where}: explicit cases need invocation`);
    if (item.kind === "implicit" && /floorcraft/i.test(`${item.prompt} ${item.invocation || ""}`)) {
      errors.push(`${where}: implicit prompt must not name Floorcraft`);
    }
    if (/floorcraft/i.test(item.prompt || "") && item.kind !== "explicit" && item.kind !== "direct-only") {
      errors.push(`${where}: only explicit cases may name Floorcraft in the prompt`);
    }
    if (item.files !== undefined) {
      if (!Array.isArray(item.files) || item.files.some((file) => !isObject(file) || !isText(file.from) || !isText(file.to))) {
        errors.push(`${where}: files must be [{from, to}]`);
      }
    }
    if (!Array.isArray(item.assertions) || item.assertions.length === 0) {
      errors.push(`${where}: assertions required`);
      return;
    }
    const assertionIds = new Set();
    item.assertions.forEach((assertion, position) => {
      const at = `${where}.assertions[${position}]`;
      if (!isObject(assertion)) {
        errors.push(`${at}: must be an object`);
        return;
      }
      if (!isText(assertion.id) || assertionIds.has(assertion.id)) errors.push(`${at}: id must be unique text`);
      assertionIds.add(assertion.id);
      if (!isText(assertion.text)) errors.push(`${at}: text required`);
      if (assertion.kind === "check") validateCheck(assertion.check, at, errors);
      else if (assertion.kind === "judge") {
        if (!isText(assertion.ruleId)) errors.push(`${at}: judge assertions need ruleId`);
      } else errors.push(`${at}: kind must be check or judge`);
      if (assertion.guard !== undefined && typeof assertion.guard !== "boolean") errors.push(`${at}: guard must be boolean`);
      if (assertion.informational !== undefined && typeof assertion.informational !== "boolean") errors.push(`${at}: informational must be boolean`);
      if (assertion.guard && assertion.informational) errors.push(`${at}: a guard cannot be informational`);
    });
    if (item.kind === "negative" && !item.assertions.some((assertion) => assertion.guard)) {
      errors.push(`${where}: negative cases need at least one guard assertion`);
    }
  });
  const kinds = new Set(data.evals.map((item) => item.kind));
  for (const needed of ["rescue", "design-system", "negative", "implicit"]) {
    if (!kinds.has(needed)) errors.push(`no ${needed} case`);
  }
  if (data.evals.filter((item) => item.kind === "negative").length < 2) errors.push("need at least two negative cases");
  if (data.evals.filter((item) => item.kind === "implicit").length < 2) errors.push("need at least two implicit cases");
  const surfaces = new Set(data.evals.map((item) => item.surface));
  for (const needed of ["admin", "product", "marketing"]) {
    if (!surfaces.has(needed)) errors.push(`no ${needed} surface case`);
  }
  return errors;
}

export function validateTriggers(data) {
  const errors = [];
  if (!isObject(data)) return ["root must be an object"];
  if (data.skill_name !== "floorcraft") errors.push("skill_name must be floorcraft");
  if (!Array.isArray(data.queries)) return [...errors, "queries must be an array"];
  const seen = new Set();
  data.queries.forEach((item, index) => {
    const where = `queries[${index}]`;
    if (!isObject(item) || !isText(item.query) || typeof item.should_trigger !== "boolean") {
      errors.push(`${where}: needs query and boolean should_trigger`);
      return;
    }
    if (seen.has(item.query)) errors.push(`${where}: duplicate query`);
    seen.add(item.query);
  });
  const yes = data.queries.filter((item) => item.should_trigger === true).length;
  const no = data.queries.filter((item) => item.should_trigger === false).length;
  if (data.queries.length < 16 || data.queries.length > 40) errors.push(`expected 16 to 40 queries, got ${data.queries.length}`);
  if (Math.abs(yes - no) > 2) errors.push(`should and should-not must be near half each, got ${yes} and ${no}`);
  return errors;
}
