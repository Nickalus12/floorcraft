import { classTokens, elements, tagName } from "../jsx.mjs";

const HEADINGS = new Set(["h1", "h2", "h3"]);
const ACCENT = /^text-(?:indigo|violet|purple|pink|amber|orange|emerald|lime)-/;

function hasText(element) {
  return element.kids.some((kid) => (kid.kind === "jsx_text" && kid.text.trim()) || kid.kind === "jsx_expression");
}

export function emphasizedHeadings(ctx) {
  const out = [];
  for (const heading of elements(ctx.tree.root)) {
    if (heading.kind !== "jsx_element" || !HEADINGS.has(tagName(heading))) continue;
    let hit = classTokens(heading).includes("italic") ? heading : null;
    for (const inner of elements(heading)) {
      if (hit) break;
      const name = tagName(inner);
      const tokens = classTokens(inner);
      if (((name === "em" || name === "i") && hasText(inner)) || tokens.includes("italic") || tokens.some((token) => ACCENT.test(token))) hit = inner;
    }
    if (hit) out.push({ id: "FC-TYPE-02", line: hit.line });
  }
  return out;
}
