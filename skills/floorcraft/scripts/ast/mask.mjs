const TYPE_KINDS = [
  "import_statement",
  "type_annotation",
  "type_alias_declaration",
  "interface_declaration",
  "literal_type",
  "type_arguments",
  "type_parameters",
  "ambient_declaration",
  "import_require_clause",
];
const QUIET_CALLEE = /^(?:console\.\w+|require|import|describe|it|test|expect|assert(?:\.\w+)?|invariant|logger\.\w+)$/;
const QUIET_ATTR = /^(?:key|id|htmlFor|type|role|rel|target|autoComplete|data-[\w-]+)$/;

const COMMENT_RULE = { kind: "comment" };
const ALWAYS_QUIET_RULE = {
  any: [
    { kind: "string", inside: { kind: "expression_statement" } },
    {
      all: [
        { any: [{ kind: "string" }, { kind: "template_string" }] },
        {
          any: [
            { inside: { kind: "export_statement" } },
            { inside: { kind: "throw_statement" } },
            { inside: { any: TYPE_KINDS.map((kind) => ({ kind })), stopBy: "end" } },
          ],
        },
      ],
    },
  ],
};
const ARG_STRING_RULE = {
  all: [{ any: [{ kind: "string" }, { kind: "template_string" }] }, { inside: { kind: "arguments" } }],
};
const ATTR_STRING_RULE = {
  all: [{ any: [{ kind: "string" }, { kind: "template_string" }] }, { inside: { kind: "jsx_attribute" } }],
};

function quietCallArg(sg) {
  const args = sg.parent();
  const call = args?.parent();
  if (!call) return false;
  const kind = String(call.kind());
  if (kind === "new_expression") return /Error$/.test(call.child(1)?.text() ?? "");
  if (kind !== "call_expression") return false;
  return QUIET_CALLEE.test((call.child(0)?.text() ?? "").replace(/\s+/g, ""));
}

const QUIET_CALLEE_HINT = /\b(?:console|require|import|describe|it|test|expect|assert|invariant|logger)\b|Error\s*\(/;
const QUIET_ATTR_HINT = /\b(?:key|id|htmlFor|type|role|rel|target|autoComplete|data-[\w-]+)\s*=/;

export function maskRanges(tree) {
  const ranges = [];
  const sgRoot = tree.root?._sg;
  if (!sgRoot) return ranges;
  const source = tree.source;
  const offset = tree.offset || 0;
  const push = (sg) => {
    const r = sg.range();
    ranges.push([r.start.index - offset, r.end.index - offset]);
  };
  if (source.includes("//") || source.includes("/*")) {
    for (const sg of sgRoot.findAll({ rule: COMMENT_RULE })) {
      const r = sg.range();
      const start = r.start.index - offset;
      const end = r.end.index - offset;
      if (!/floorcraft-allow-font/.test(source.slice(start, end))) ranges.push([start, end]);
    }
  }
  const hasQuote = source.includes('"') || source.includes("'") || source.includes("`");
  if (!hasQuote) return ranges;
  for (const sg of sgRoot.findAll({ rule: ALWAYS_QUIET_RULE })) push(sg);
  if (QUIET_CALLEE_HINT.test(source)) {
    for (const sg of sgRoot.findAll({ rule: ARG_STRING_RULE })) {
      if (quietCallArg(sg)) push(sg);
    }
  }
  if (tree.jsx && QUIET_ATTR_HINT.test(source)) {
    for (const sg of sgRoot.findAll({ rule: ATTR_STRING_RULE })) {
      if (QUIET_ATTR.test(sg.parent()?.child(0)?.text() ?? "")) push(sg);
    }
  }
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
