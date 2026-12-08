export const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u;

export function isCardLine(line) {
  const rounded = /rounded-(?:xl|2xl|3xl|\[(?:1[2-9]|[2-9]\d))/.test(line) || /border-radius:\s*(?:1[2-9]|[2-9]\d)px/.test(line);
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
