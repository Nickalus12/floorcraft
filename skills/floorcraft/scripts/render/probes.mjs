export function probe() {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "TITLE"]);
  const visible = (el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0";
  };
  const selectorOf = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(part + "#" + CSS.escape(node.id));
        break;
      }
      const first = node.classList[0];
      if (first) part += "." + CSS.escape(first);
      const same = node.parentElement ? [...node.parentElement.children].filter((child) => child.tagName === node.tagName) : [];
      if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(node) + 1) + ")";
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  };
  const hasOwnText = (el) => [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
  const elements = [...document.body.querySelectorAll("*")].filter((el) => !SKIP.has(el.tagName) && !(el instanceof SVGElement) && visible(el));

  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6,[role=heading]")]
    .filter(visible)
    .map((el) => {
      const match = /^H([1-6])$/.exec(el.tagName);
      const level = match ? Number(match[1]) : Number(el.getAttribute("aria-level")) || 2;
      return { level, selector: selectorOf(el), text: el.textContent.trim().slice(0, 40) };
    });

  const root = document.documentElement;
  const scrollsInside = (el) => {
    for (let node = el.parentElement; node && node !== document.body && node !== root; node = node.parentElement) {
      const overflow = getComputedStyle(node).overflowX;
      if (overflow !== "visible") return true;
    }
    return false;
  };
  const wide = elements
    .map((el) => ({ el, right: el.getBoundingClientRect().right }))
    .filter((item) => item.right > root.clientWidth + 1 && !scrollsInside(item.el))
    .sort((a, b) => b.right - a.right)
    .slice(0, 3)
    .map((item) => ({ selector: selectorOf(item.el), right: Math.round(item.right) }));
  const overflow = { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth, offenders: wide };

  const clipped = [];
  for (const el of elements) {
    if (!hasOwnText(el)) continue;
    const style = getComputedStyle(el);
    const hidesX = style.overflowX === "hidden" || style.overflowX === "clip";
    const hidesY = style.overflowY === "hidden" || style.overflowY === "clip";
    const clamp = style.webkitLineClamp && style.webkitLineClamp !== "none";
    if (hidesX && el.scrollWidth > el.clientWidth + 1 && style.textOverflow !== "ellipsis") {
      clipped.push({ selector: selectorOf(el), kind: "clipped", detail: "text is " + el.scrollWidth + "px wide in a " + el.clientWidth + "px box with overflow hidden and no ellipsis" });
    } else if (hidesY && !clamp && el.scrollHeight > el.clientHeight + 1) {
      clipped.push({ selector: selectorOf(el), kind: "clipped", detail: "text is " + el.scrollHeight + "px tall in a " + el.clientHeight + "px box with overflow hidden" });
    } else if (style.overflowX === "visible" && style.display !== "inline" && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
      clipped.push({ selector: selectorOf(el), kind: "spill", detail: "text spills " + (el.scrollWidth - el.clientWidth) + "px past its " + el.clientWidth + "px box" });
    }
  }
  const pieces = [];
  for (const el of elements.slice(0, 800)) {
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const raw of range.getClientRects()) {
        let left = raw.left;
        let right = raw.right;
        let top = raw.top;
        let bottom = raw.bottom;
        for (let box = el; box && box !== document.documentElement; box = box.parentElement) {
          const style = getComputedStyle(box);
          const bounds = box.getBoundingClientRect();
          if (style.overflowX !== "visible") {
            left = Math.max(left, bounds.left);
            right = Math.min(right, bounds.right);
          }
          if (style.overflowY !== "visible") {
            top = Math.max(top, bounds.top);
            bottom = Math.min(bottom, bounds.bottom);
          }
        }
        if (right - left > 1 && bottom - top > 1) pieces.push({ el, rect: { left, right, top, bottom, height: bottom - top } });
      }
    }
  }
  const seen = new Set();
  for (let i = 0; i < pieces.length && clipped.length < 40; i++) {
    for (let j = i + 1; j < pieces.length; j++) {
      const a = pieces[i];
      const b = pieces[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
      const h = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
      if (w > 2 && h > 0.3 * Math.min(a.rect.height, b.rect.height)) {
        const key = selectorOf(a.el) + "|" + selectorOf(b.el);
        if (seen.has(key)) continue;
        seen.add(key);
        clipped.push({ selector: selectorOf(a.el), kind: "overlap", detail: "text overlaps " + selectorOf(b.el) + " by " + Math.round(w) + "px by " + Math.round(h) + "px" });
      }
    }
  }

  const tapSelector = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=tab],[role=menuitem],[tabindex]:not([tabindex="-1"])';
  const targets = [...document.querySelectorAll(tapSelector)]
    .filter((el) => visible(el) && !el.disabled)
    .filter((el) => getComputedStyle(el).display !== "inline" || el.tagName !== "A")
    .filter((el) => !(el.labels && [...el.labels].some((label) => label.getBoundingClientRect().width >= 24 && label.getBoundingClientRect().height >= 24)))
    .map((el) => {
      const rect = el.getBoundingClientRect();
      return { selector: selectorOf(el), width: Math.round(rect.width * 10) / 10, height: Math.round(rect.height * 10) / 10 };
    });

  const numeric = /^[(+\-−$€£¥]*\s*\d[\d,.\s]*\s*[%)]?$/;
  const columns = new Map();
  for (const cell of document.querySelectorAll("td,[role=cell]")) {
    if (!visible(cell) || !numeric.test(cell.textContent.trim())) continue;
    const table = cell.closest("table,[role=table]");
    if (!table) continue;
    const index = cell.cellIndex !== undefined ? cell.cellIndex : [...cell.parentElement.children].indexOf(cell);
    const style = getComputedStyle(cell);
    const proportional = !/tabular-nums/.test(style.fontVariantNumeric) && !/tnum/.test(style.fontFeatureSettings) && !/mono|courier|consolas/i.test(style.fontFamily);
    const key = [...document.querySelectorAll("table,[role=table]")].indexOf(table) + ":" + index;
    const entry = columns.get(key) || { selector: selectorOf(cell), index, count: 0, proportional: 0 };
    entry.count += 1;
    if (proportional) entry.proportional += 1;
    columns.set(key, entry);
  }
  const tabular = [...columns.values()].filter((entry) => entry.count >= 2 && entry.proportional > 0);

  const minWidth = [];
  for (const el of elements) {
    if (getComputedStyle(el).textOverflow !== "ellipsis") continue;
    for (let child = el; child.parentElement && child.parentElement !== document.body; child = child.parentElement) {
      const parentStyle = getComputedStyle(child.parentElement);
      if (!parentStyle.display.includes("flex") || !parentStyle.flexDirection.startsWith("row")) continue;
      const childStyle = getComputedStyle(child);
      if (childStyle.minWidth === "auto" && childStyle.overflowX === "visible") {
        const parent = child.parentElement;
        const spills = child.getBoundingClientRect().right > parent.getBoundingClientRect().right + 1 || parent.scrollWidth > parent.clientWidth + 1;
        if (spills) minWidth.push({ selector: selectorOf(child), truncating: selectorOf(el) });
      }
      break;
    }
  }

  const animations = document
    .getAnimations()
    .filter((animation) => animation.playState === "running" && animation.effect && animation.effect.target)
    .map((animation) => ({
      selector: selectorOf(animation.effect.target),
      name: animation.animationName || animation.transitionProperty || "animation",
    }));

  return { headings, overflow, clipped, targets, tabular, minWidth, animations };
}

export function focusSnapshot(previousOnly) {
  const snap = (el) => {
    const style = getComputedStyle(el);
    return {
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
      outlineOffset: style.outlineOffset,
      boxShadow: style.boxShadow,
      borderColor: style.borderTopColor + style.borderRightColor + style.borderBottomColor + style.borderLeftColor,
      borderWidth: style.borderTopWidth + style.borderRightWidth + style.borderBottomWidth + style.borderLeftWidth,
      backgroundColor: style.backgroundColor,
      color: style.color,
      textDecoration: style.textDecorationLine + " " + style.textDecorationColor,
    };
  };
  const selectorOf = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(part + "#" + CSS.escape(node.id));
        break;
      }
      const first = node.classList[0];
      if (first) part += "." + CSS.escape(first);
      const same = node.parentElement ? [...node.parentElement.children].filter((child) => child.tagName === node.tagName) : [];
      if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(node) + 1) + ")";
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  };
  const previous = window.__fcPrevious || null;
  const result = { previous: previous && previous.isConnected && previous !== document.activeElement ? snap(previous) : null };
  const active = document.activeElement;
  if (previousOnly || !active || active === document.body || active === document.documentElement || active === previous) {
    result.active = null;
    window.__fcPrevious = null;
    return result;
  }
  window.__fcPrevious = active;
  result.active = { selector: selectorOf(active), snap: snap(active) };
  return result;
}
