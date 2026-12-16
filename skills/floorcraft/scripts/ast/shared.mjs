export const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u;

export function isCardLine(line) {
  const rounded = /rounded-(?:xl|2xl|3xl|4xl|\[(?:1[2-9]|[2-9]\d))/.test(line) || /border-radius:\s*(?:1[2-9]|[2-9]\d)px/.test(line);
  const surface = /border|shadow|bg-white|bg-card|bg-background/.test(line);
  return rounded && surface;
}

export function lineIndex(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i++) {
    if (source[i] === "\n") starts.push(i + 1);
  }
  return (index) => {
    let low = 0;
    let high = starts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (starts[mid] <= index) low = mid;
      else high = mid - 1;
    }
    return low + 1;
  };
}

const BRACE = /[{}]/g;

export function* cssBlocks(source, allowEmptySelector = false) {
  BRACE.lastIndex = 0;
  let from = 0;
  while (true) {
    BRACE.lastIndex = from;
    const open = BRACE.exec(source);
    if (!open) return;
    const openAt = open.index;
    if (source[openAt] === "}") {
      from = openAt + 1;
      continue;
    }
    BRACE.lastIndex = openAt + 1;
    const close = BRACE.exec(source);
    if (!close) return;
    const closeAt = close.index;
    if (source[closeAt] === "{" || (openAt === from && !allowEmptySelector)) {
      from = openAt + 1;
      continue;
    }
    yield { index: from, selector: source.slice(from, openAt), body: source.slice(openAt + 1, closeAt) };
    from = closeAt + 1;
  }
}
