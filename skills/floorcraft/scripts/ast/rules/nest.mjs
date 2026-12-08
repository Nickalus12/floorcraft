import { classText, elements, isElement } from "../jsx.mjs";
import { isCardLine } from "../shared.mjs";

export function nestedCards(ctx) {
  const cards = new Set(elements(ctx.tree.root).filter((element) => isCardLine(classText(element))));
  const out = [];
  for (const card of cards) {
    for (const ancestor of card.ancestors()) {
      if (isElement(ancestor) && cards.has(ancestor)) {
        out.push({ id: "FC-NEST-01", line: card.line });
        break;
      }
    }
  }
  return out;
}
