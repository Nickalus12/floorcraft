export class Node {
  constructor(tree, sg, parent = undefined) {
    this.tree = tree;
    this._sg = sg;
    this._kind = null;
    this._bounds = null;
    this._parent = parent;
    this._kids = null;
  }

  get kind() {
    if (this._kind === null) this._kind = String(this._sg.kind());
    return this._kind;
  }

  _range() {
    if (this._bounds === null) {
      const range = this._sg.range();
      this._bounds = [range.start.index - this.tree.offset, range.end.index - this.tree.offset];
    }
    return this._bounds;
  }

  get start() {
    return this._range()[0];
  }

  get end() {
    return this._range()[1];
  }

  get parent() {
    if (this._parent === undefined) {
      const up = this._sg.parent();
      this._parent = up ? this.tree.wrap(up) : null;
    }
    return this._parent;
  }

  get kids() {
    if (this._kids === null) {
      this._kids = this._sg.children().map((child) => this.tree.wrap(child, this));
    }
    return this._kids;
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

  findAll(rule) {
    return this._sg.findAll({ rule }).map((sg) => this.tree.wrap(sg));
  }

  strings() {
    return this._sg.findAll({ rule: { kind: "string_fragment" } }).map((sg) => {
      const range = sg.range();
      return this.tree.source.slice(range.start.index - this.tree.offset, range.end.index - this.tree.offset);
    });
  }
}

export function buildTree(sgRoot, source, offset, lineOf, { jsx = true } = {}) {
  const nodes = new Map();
  const tree = {
    source,
    offset,
    lineOf,
    jsx,
    errors: sgRoot.find({ rule: { kind: "ERROR" } }) ? 1 : 0,
    root: null,
    wrap(sg, parent = undefined) {
      const id = sg.id();
      let node = nodes.get(id);
      if (!node) {
        node = new Node(tree, sg, parent);
        nodes.set(id, node);
      } else if (parent !== undefined && node._parent === undefined) {
        node._parent = parent;
      }
      return node;
    },
    findAll(rule) {
      return sgRoot.findAll({ rule }).map((sg) => tree.wrap(sg));
    },
  };
  tree.root = tree.wrap(sgRoot, null);
  return tree;
}
