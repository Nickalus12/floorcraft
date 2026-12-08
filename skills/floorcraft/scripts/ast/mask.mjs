const TYPE_KINDS = new Set([
  "import_statement",
  "type_annotation",
  "type_alias_declaration",
  "interface_declaration",
  "literal_type",
  "type_arguments",
  "type_parameters",
  "ambient_declaration",
  "import_require_clause",
]);
const QUIET_CALLEE = /^(?:console\.\w+|require|import|describe|it|test|expect|assert(?:\.\w+)?|invariant|logger\.\w+)$/;
const QUIET_ATTR = /^(?:key|id|htmlFor|type|role|rel|target|autoComplete|data-[\w-]+)$/;
const STRING_KINDS = new Set(["string", "template_string"]);

function quietCall(node) {
  const parent = node.parent;
  if (parent.kind === "throw_statement") return true;
  if (parent.kind !== "arguments") return false;
  const call = parent.parent;
  if (call.kind === "new_expression") return /Error$/.test(call.kids[1]?.text ?? "");
  if (call.kind !== "call_expression") return false;
  return QUIET_CALLEE.test(call.kids[0].text.replace(/\s+/g, ""));
}

function quietString(node) {
  const parent = node.parent;
  if (!parent) return false;
  if (parent.kind === "export_statement") return true;
  if (parent.kind === "expression_statement" && node.kind === "string") return true;
  if (parent.kind === "jsx_attribute") return QUIET_ATTR.test(parent.kids[0].text);
  if (node.within(TYPE_KINDS)) return true;
  return quietCall(node);
}

export function maskRanges(tree) {
  const ranges = [];
  const visit = (node) => {
    if (node.kind === "comment") {
      if (!/floorcraft-allow-font/.test(node.text)) ranges.push([node.start, node.end]);
      return;
    }
    if (STRING_KINDS.has(node.kind) && quietString(node)) {
      ranges.push([node.start, node.end]);
      return;
    }
    for (const kid of node.kids) visit(kid);
  };
  visit(tree.root);
  return ranges;
}

export function applyMask(source, ranges) {
  if (!ranges.length) return source;
  let out = "";
  let last = 0;
  for (const [start, end] of ranges.sort((a, b) => a[0] - b[0])) {
    if (start < last) continue;
    out += source.slice(last, start) + source.slice(start, end).replace(/[^\r\n]/g, " ");
    last = end;
  }
  return out + source.slice(last);
}
