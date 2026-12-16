import path from "node:path";
import { applyMask, maskRanges } from "./mask.mjs";
import { STRUCTURAL, STRUCTURAL_IDS } from "./rules/index.mjs";
import { lineIndex } from "./shared.mjs";
import { buildTree } from "./tree.mjs";

export { STRUCTURAL_IDS };

export const INSTALL_HINT = "The structural engine needs @ast-grep/napi. Install it with: npm install --no-save @ast-grep/napi";

const PARSEABLE = new Set([".tsx", ".jsx", ".js", ".mjs", ".cjs", ".ts"]);
const WRAP = "<>";

export async function loadAstEngine() {
  let mod;
  try {
    mod = await import("@ast-grep/napi");
  } catch {
    return { available: false, message: INSTALL_HINT };
  }
  const { parse, Lang } = mod;

  const attempt = (lang, text, offset, lineOf, jsx) => {
    try {
      return buildTree(parse(lang, text).root(), text, offset, lineOf, { jsx });
    } catch {
      return null;
    }
  };

  const analyze = (source, filePath, { test = false } = {}) => {
    const ext = path.extname(filePath);
    if (!PARSEABLE.has(ext)) return null;
    const jsx = ext !== ".ts";
    const lang = jsx ? Lang.Tsx : Lang.TypeScript;
    let tree = attempt(lang, source, 0, lineIndex(source), jsx);
    if (tree?.errors && jsx) {
      const wrapped = `${WRAP}${source}</>`;
      const retry = attempt(lang, wrapped, WRAP.length, lineIndex(source), true);
      if (retry && !retry.errors) {
        retry.source = source;
        tree = retry;
      }
    }
    if (!tree || tree.errors) return null;
    const masked = applyMask(source, maskRanges(tree));
    const ctx = { tree, filePath, source };
    const findings = [];
    const handled = new Set();
    for (const rule of STRUCTURAL) {
      for (const id of rule.ids) handled.add(id);
      if (test && rule.skipTests) continue;
      if (!jsx) continue;
      if (rule.canMatch && !rule.canMatch(source)) continue;
      findings.push(...rule.run(ctx));
    }
    return { masked, findings, handled };
  };

  const needsStructural = (source, filePath, { test = false } = {}) => {
    const ext = path.extname(filePath);
    if (!PARSEABLE.has(ext) || ext === ".ts") return false;
    return STRUCTURAL.some((rule) => !(test && rule.skipTests) && (!rule.canMatch || rule.canMatch(source)));
  };

  const canParse = (filePath) => PARSEABLE.has(path.extname(filePath));

  return { available: true, analyze, needsStructural, canParse };
}
