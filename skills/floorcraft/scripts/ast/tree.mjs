export class Node {
  constructor(tree, kind, start, end, parent) {
    this.tree = tree;
    this.kind = kind;
    this.start = start;
    this.end = end;
    this.parent = parent;
    this.kids = [];
  }

  get text() {
    return this.tree.source.slice(this.start, this.end);
  }

  get line() {
    return this.tree.lineOf(this.start);
  }

  *descendants() {
    const stack = [...this.kids].reverse();
    while (stack.length) {
      const node = stack.pop();
      yield node;
      for (let i = node.kids.length - 1; i >= 0; i--) stack.push(node.kids[i]);
    }
  }

  *ancestors() {
    for (let node = this.parent; node; node = node.parent) yield node;
  }

  within(kinds) {
    for (const node of this.ancestors()) if (kinds.has(node.kind)) return node;
    return null;
  }

  strings() {
    const out = [];
    for (const node of this.descendants()) if (node.kind === "string_fragment") out.push(node.text);
    return out;
  }
}

export function buildTree(sgRoot, source, offset, lineOf) {
  const tree = { source, lineOf, errors: 0, root: null };
  const convert = (sg, parent) => {
    const range = sg.range();
    const kind = String(sg.kind());
    if (kind === "ERROR") tree.errors++;
    const node = new Node(tree, kind, range.start.index - offset, range.end.index - offset, parent);
    for (const child of sg.children()) node.kids.push(convert(child, node));
    return node;
  };
  tree.root = convert(sgRoot, null);
  return tree;
}
