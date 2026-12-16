import { attributes, elements, isElement, tagName } from "../jsx.mjs";

const HANDLERS = new Set(["onClick", "onSelect", "onSubmit"]);
const DESTRUCTIVE = /[dD]elete|[rR]emove|[dD]estroy/;
const CONFIRM = /[cC]onfirm|[uU]ndo|Dialog/;
const IDENTIFIERS = new Set(["identifier", "property_identifier", "shorthand_property_identifier"]);
const LOCAL_COLLECTION = /(?:^|\.)(?:next|prev|old|map|set|cache|seen|visited|params|searchParams|selected|ids|keys|\w*(?:Map|Set|Params|Cache|Ids))$/i;
const MUTATION_HOOK = /\buse\w*Mutation\b/;

function networkCall(node) {
  if (node.kind === "pair") {
    const key = node.kids[0]?.text.replace(/["']/g, "");
    const value = node.kids[2];
    return key === "method" && value?.strings().join("") === "DELETE";
  }
  if (node.kind !== "call_expression") return false;
  const callee = node.kids[0];
  if (callee.kind === "identifier") return /^(?:fetch|mutate|mutateAsync)$/.test(callee.text);
  if (callee.kind === "member_expression") {
    const property = callee.kids[callee.kids.length - 1]?.text;
    if (property === "delete") return !LOCAL_COLLECTION.test(callee.kids[0].text.replace(/\s+/g, ""));
    return /^(?:mutate|mutateAsync)$/.test(property);
  }
  return false;
}

const NETWORK_RULE = { any: [{ kind: "call_expression" }, { kind: "pair" }] };
const IDENTIFIER_RULE = { any: [{ kind: "identifier" }, { kind: "property_identifier" }, { kind: "shorthand_property_identifier" }] };
const DECL_RULE = { any: [{ kind: "function_declaration" }, { kind: "variable_declarator" }] };
const GUARD_RULE = { any: [{ kind: "jsx_element" }, { kind: "jsx_self_closing_element" }, { kind: "identifier" }, { kind: "property_identifier" }, { kind: "shorthand_property_identifier" }, { kind: "string_fragment" }, { kind: "jsx_text" }, { kind: "call_expression" }, { kind: "pair" }] };

function reachesNetwork(node) {
  if (networkCall(node)) return true;
  for (const hit of node.findAll(NETWORK_RULE)) if (networkCall(hit)) return true;
  return false;
}

function declarations(root) {
  const map = new Map();
  for (const node of root.findAll(DECL_RULE)) {
    if (node.kind === "function_declaration") {
      const name = node.kids.find((kid) => kid.kind === "identifier");
      if (name) map.set(name.text, node);
    } else if (node.kind === "variable_declarator") {
      const id = node.kids[0];
      const value = node.kids[node.kids.length - 1];
      if (id?.kind === "identifier") map.set(id.text, value);
      else if (id) {
        for (const kid of id.findAll(IDENTIFIER_RULE)) map.set(kid.text, value);
      }
    }
  }
  return map;
}

function destructiveHandlers(root) {
  const out = [];
  for (const element of elements(root)) {
    const attrs = attributes(element);
    for (const attr of attrs.list) {
      if (!HANDLERS.has(attr.name) || !attr.value) continue;
      if (!DESTRUCTIVE.test(attr.value.text)) continue;
      const names = attr.value.findAll(IDENTIFIER_RULE);
      if (names.some((node) => DESTRUCTIVE.test(node.text))) out.push({ attr, names });
    }
  }
  return out;
}

export function unguardedDeletes(ctx) {
  const root = ctx.tree.root;
  const handlers = destructiveHandlers(root);
  if (!handlers.length) return [];
  let guarded = false;
  let network = false;
  for (const node of root.findAll(GUARD_RULE)) {
    if (isElement(node) && CONFIRM.test(tagName(node))) guarded = true;
    else if (IDENTIFIERS.has(node.kind) && CONFIRM.test(node.text)) guarded = true;
    else if (node.kind === "string_fragment" || node.kind === "jsx_text") {
      if (/\b(?:undo|confirm\w*)\b/i.test(node.text) || /^(?:alert)?dialog$/.test(node.text)) guarded = true;
    } else if (networkCall(node)) network = true;
    if (guarded) return [];
  }
  const known = declarations(root);
  const out = [];
  for (const { attr, names } of handlers) {
    let reaches = reachesNetwork(attr.value);
    if (!reaches) {
      let resolved = false;
      for (const name of names) {
        const declared = known.get(name.text);
        if (!declared || declared.start <= attr.node.start && declared.end >= attr.node.end) continue;
        resolved = true;
        if (reachesNetwork(declared) || MUTATION_HOOK.test(declared.text)) reaches = true;
      }
      if (!resolved) reaches = network;
    }
    if (reaches) out.push({ id: "FC-ACT-01", line: attr.node.line });
  }
  return out.slice(0, 1);
}
