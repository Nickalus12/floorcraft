const NAME_KINDS = new Set(["identifier", "member_expression", "nested_identifier", "jsx_namespace_name"]);

export const isElement = (node) => node.kind === "jsx_element" || node.kind === "jsx_self_closing_element";

export function openingOf(element) {
  return element.kind === "jsx_element" ? element.kids.find((kid) => kid.kind === "jsx_opening_element") : element;
}

export function tagName(element) {
  const opening = openingOf(element);
  const name = opening?.kids.find((kid) => NAME_KINDS.has(kid.kind));
  return name ? name.text : "";
}

export function attributes(element) {
  const opening = openingOf(element);
  const list = [];
  let spread = false;
  for (const kid of opening?.kids ?? []) {
    if (kid.kind === "jsx_expression") spread = true;
    if (kid.kind !== "jsx_attribute") continue;
    const [nameNode, , valueNode] = kid.kids;
    list.push({ name: nameNode.text, node: kid, value: valueNode ?? null });
  }
  return { list, spread, has: (name) => list.some((attr) => attr.name === name), get: (name) => list.find((attr) => attr.name === name) };
}

export function classTokens(element) {
  const attrs = attributes(element);
  const out = [];
  for (const attr of attrs.list) {
    if (attr.name !== "className" && attr.name !== "class" && attr.name !== "classNames") continue;
    if (!attr.value) continue;
    for (const piece of attr.value.strings()) out.push(...piece.split(/\s+/).filter(Boolean));
  }
  return out;
}

export function classText(element) {
  return classTokens(element).join(" ");
}

const cache = new WeakMap();

const JSX_RULE = { any: [{ kind: "jsx_element" }, { kind: "jsx_self_closing_element" }] };

export function elements(root) {
  let list = cache.get(root);
  if (!list) {
    if (!root.tree.jsx) list = [];
    else if (typeof root.findAll === "function") list = root.findAll(JSX_RULE).filter((node) => node !== root);
    else {
      list = [];
      for (const node of root.descendants()) if (isElement(node)) list.push(node);
    }
    cache.set(root, list);
  }
  return list;
}
