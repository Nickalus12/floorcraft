import { attributes, classTokens, elements, isElement, tagName } from "../jsx.mjs";
import { EMOJI } from "../shared.mjs";

const NAMING = ["aria-label", "aria-labelledby", "title", "label", "tooltip", "ariaLabel"];
const BUTTONS = new Set(["button", "Button", "IconButton"]);
const LABELS = new Set(["label", "Label", "FormLabel", "FormField", "Field", "Field.Root", "FormControl"]);
const TABLE_TAGS = new Set(["table", "thead", "tbody", "tr", "td", "th", "Table", "TableHeader", "TableBody", "TableRow", "TableCell", "TableHead", "DataTable"]);
const KEYBOARD = ["role", "tabIndex", "onKeyDown", "onKeyUp", "onKeyPress", "aria-hidden"];
const INTERACTIVE_DESC = new Set(["a", "button", "Button", "Link", "NavLink", "RouterLink", "NuxtLink", "input", "select", "textarea", "summary"]);

function renderedParts(node) {
  switch (node.kind) {
    case "parenthesized_expression":
      return node.kids.filter((kid) => kid.kind !== "(" && kid.kind !== ")").flatMap(renderedParts);
    case "ternary_expression": {
      const named = node.kids.filter((kid) => kid.kind !== "?" && kid.kind !== ":");
      return named.slice(1).flatMap(renderedParts);
    }
    case "binary_expression": {
      const operator = node.kids.find((kid) => ["&&", "||", "??"].includes(kid.kind));
      if (!operator) return [node];
      const [left, , right] = node.kids;
      return operator.kind === "&&" ? renderedParts(right) : [...renderedParts(left), ...renderedParts(right)];
    }
    case "jsx_expression":
      return node.kids.filter((kid) => kid.kind !== "{" && kid.kind !== "}" && kid.kind !== "comment").flatMap(renderedParts);
    default:
      return [node];
  }
}

function isNamedBy(element) {
  const attrs = attributes(element);
  return NAMING.some((name) => attrs.has(name));
}

function isHiddenAttr(attrs) {
  if (attrs.has("hidden")) {
    const raw = attrs.get("hidden")?.value?.text?.trim();
    if (!raw || raw !== "{false}") return true;
  }
  if (attrs.has("aria-hidden")) {
    const val = attrs.get("aria-hidden")?.value;
    const str = val?.strings().join("") ?? val?.text?.trim() ?? "";
    if (str !== "false" && str !== "{false}") return true;
  }
  return false;
}

function inspectButton(button) {
  let text = "";
  let dynamic = false;
  const attrs = attributes(button);
  let named = isNamedBy(button) || attrs.spread;
  const signals = (element) => {
    const name = tagName(element);
    if (isNamedBy(element) || name === "VisuallyHidden" || name === "title" || classTokens(element).includes("sr-only")) named = true;
  };
  const visit = (parent) => {
    for (const kid of parent.kids) {
      if (kid.kind === "jsx_text") text += kid.text;
      else if (kid.kind === "jsx_expression") {
        for (const part of renderedParts(kid)) {
          if (isElement(part)) {
            signals(part);
            visit(part);
          } else if (part.kind === "string" || part.kind === "template_string") text += part.strings().join("");
          else if (!["null", "undefined", "false", "true"].includes(part.text.trim())) dynamic = true;
        }
      } else if (isElement(kid)) {
        signals(kid);
        visit(kid);
      }
    }
  };
  if (attrs.has("children")) {
    const value = attrs.get("children")?.value;
    if (value) {
      if (value.kind === "string" || value.kind === "template_string") text += value.strings().join("");
      else if (value.kind === "jsx_expression") {
        for (const part of renderedParts(value)) {
          if (isElement(part)) {
            signals(part);
            visit(part);
          } else if (part.kind === "string" || part.kind === "template_string") text += part.strings().join("");
          else if (!["null", "undefined", "false", "true"].includes(part.text.trim())) dynamic = true;
        }
      }
    }
  }
  visit(button);
  const visible = text.replace(/\s+/g, "");
  const onlyEmoji = visible.length > 0 && !dynamic && [...visible].every((char) => EMOJI.test(char));
  return { named, empty: !dynamic && (visible.length === 0 || onlyEmoji) };
}

export function unnamedIconButtons(ctx) {
  const out = [];
  for (const element of elements(ctx.tree.root)) {
    if (!BUTTONS.has(tagName(element))) continue;
    if (element.kind === "jsx_self_closing_element" && element.within(new Set(["jsx_attribute"]))) continue;
    if (isHiddenAttr(attributes(element))) continue;
    const state = inspectButton(element);
    if (!state.named && state.empty) out.push({ id: "FC-A11Y-02", line: element.line });
  }
  return out;
}

function componentOf(node) {
  let current = node;
  while (current.parent && current.parent.kind !== "program") current = current.parent;
  return current;
}

function attrKey(attr) {
  if (!attr?.value) return null;
  if (attr.value.kind === "string" || attr.value.kind === "template_string") {
    const literal = attr.value.strings().join("");
    return literal ? `lit:${literal}` : null;
  }
  const inner = attr.value.text.replace(/^\{|\}$/g, "").trim();
  return inner ? `expr:${inner}` : null;
}

function labelScope(scope, cache) {
  if (cache.has(scope)) return cache.get(scope);
  const forKeys = new Set();
  const fieldNames = new Set();
  let hasDynamicFor = false;
  for (const element of elements(scope)) {
    const name = tagName(element);
    const attrs = attributes(element);
    if (attrs.has("htmlFor")) {
      const key = attrKey(attrs.get("htmlFor"));
      if (key) {
        forKeys.add(key);
        if (key.startsWith("expr:")) hasDynamicFor = true;
      }
    }
    if (name === "FormField" || name === "Field" || name === "Field.Root") {
      const key = attrKey(attrs.get("name"));
      if (key) fieldNames.add(key);
    }
  }
  const info = { forKeys, fieldNames, hasDynamicFor };
  cache.set(scope, info);
  return info;
}

function insideLabel(element) {
  for (const ancestor of element.ancestors()) {
    if (isElement(ancestor) && LABELS.has(tagName(ancestor))) return true;
  }
  return false;
}

export function unlabeledFields(ctx) {
  const out = [];
  const cache = new Map();
  for (const element of elements(ctx.tree.root)) {
    const name = tagName(element);
    if (name !== "input" && name !== "textarea") continue;
    const attrs = attributes(element);
    const type = attrs.get("type");
    const typeVal = type?.value?.strings().join("") ?? "";
    if (/^(?:hidden|submit|button|reset|image)$/.test(typeVal)) continue;
    if (typeVal === "file" && (isHiddenAttr(attrs) || classTokens(element).some((token) => token === "hidden" || token === "sr-only"))) continue;
    if (attrs.spread || attrs.has("aria-label") || attrs.has("aria-labelledby") || attrs.has("title")) continue;
    if (insideLabel(element)) continue;
    const scope = labelScope(componentOf(element), cache);
    const idKey = attrKey(attrs.get("id"));
    if (idKey && (scope.forKeys.has(idKey) || (idKey.startsWith("expr:") && scope.hasDynamicFor))) continue;
    const nameKey = attrKey(attrs.get("name"));
    if (nameKey && scope.fieldNames.has(nameKey)) continue;
    out.push({ id: "FC-A11Y-04", line: element.line });
  }
  return out;
}

export function mouseOnlyTargets(ctx) {
  const out = [];
  for (const element of elements(ctx.tree.root)) {
    if (!["div", "span", "tr", "td"].includes(tagName(element))) continue;
    const attrs = attributes(element);
    const click = attrs.get("onClick");
    if (!click) continue;
    if (attrs.spread || KEYBOARD.some((name) => attrs.has(name))) continue;
    if (classTokens(element).includes("inset-0")) continue;
    if (/stopPropagation/.test(click.node.text)) continue;
    if (elements(element).some((child) => child !== element && INTERACTIVE_DESC.has(tagName(child)))) continue;
    out.push({ id: "FC-A11Y-05", line: click.node.line });
  }
  return out;
}

function helperNameOf(node) {
  const top = componentOf(node);
  const target = top.kind === "export_statement" ? top.kids.find((kid) => kid.kind === "function_declaration" || kid.kind === "lexical_declaration" || kid.kind === "variable_declaration") : top;
  if (!target) return null;
  if (target.kind === "function_declaration") return target.kids.find((kid) => kid.kind === "identifier")?.text ?? null;
  if (target.kind === "lexical_declaration" || target.kind === "variable_declaration") {
    const declarator = target.kids.find((kid) => kid.kind === "variable_declarator");
    const id = declarator?.kids[0];
    return id?.kind === "identifier" ? id.text : null;
  }
  return null;
}

function tableContextHelpers(root) {
  const helpers = new Set();
  const collectFrom = (node) => {
    for (const el of elements(node)) {
      const name = tagName(el);
      if (name && name !== "Checkbox") helpers.add(name);
    }
    for (const call of node.findAll({ kind: "call_expression" })) {
      const callee = call.kids[0];
      if (callee?.kind === "identifier") helpers.add(callee.text);
    }
  };
  for (const el of elements(root)) {
    if (TABLE_TAGS.has(tagName(el))) collectFrom(el);
  }
  for (const pair of root.findAll({ kind: "pair" })) {
    if (!/^(?:cell|header|footer)$/.test(pair.kids[0]?.text ?? "")) continue;
    const value = pair.kids[2];
    if (!value) continue;
    if (value.kind === "identifier") helpers.add(value.text);
    else collectFrom(value);
  }
  return helpers;
}

export function unnamedRowCheckboxes(ctx) {
  const out = [];
  let helpers = null;
  for (const element of elements(ctx.tree.root)) {
    if (tagName(element) !== "Checkbox") continue;
    const attrs = attributes(element);
    if (attrs.spread || attrs.has("aria-label") || attrs.has("aria-labelledby") || attrs.has("id")) continue;
    let inTable = false;
    for (const ancestor of element.ancestors()) {
      if (isElement(ancestor) && TABLE_TAGS.has(tagName(ancestor))) inTable = true;
      if (ancestor.kind === "pair" && /^(?:cell|header|footer)$/.test(ancestor.kids[0]?.text ?? "")) inTable = true;
      if (inTable) break;
    }
    if (!inTable) {
      const name = helperNameOf(element);
      if (name) {
        if (helpers === null) helpers = tableContextHelpers(ctx.tree.root);
        if (helpers.has(name)) inTable = true;
      }
    }
    if (inTable) out.push({ id: "FC-A11Y-06", line: element.line });
  }
  return out;
}

