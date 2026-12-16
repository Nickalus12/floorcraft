import { classText, elements, isElement, tagName } from "../jsx.mjs";
import { isCardLine } from "../shared.mjs";

const INTERACTIVE = new Set(["a", "button", "input", "select", "textarea", "Button", "Link", "NavLink", "RouterLink", "NuxtLink", "Input", "Textarea", "Select"]);

export function nestedCards(ctx) {
  const cards = new Set(elements(ctx.tree.root).filter((element) => !INTERACTIVE.has(tagName(element)) && isCardLine(classText(element))));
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
