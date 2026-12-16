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

  const brokenImages = [...document.querySelectorAll("img")]
    .filter((el) => {
      const src = (el.getAttribute("src") || "").trim();
      if (!src || !el.complete || el.naturalWidth > 0) return false;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
      if (el.closest('[inert],[aria-hidden="true"]')) return false;
      return true;
    })
    .map((el) => ({ selector: selectorOf(el), src: (el.getAttribute("src") || "").slice(0, 120) }));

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

  return { headings, overflow, clipped, brokenImages, tabular, minWidth, animations };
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
  const obscuredBy = (el) => {
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return null;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    if (cx < 0 || cy < 0 || cx >= window.innerWidth || cy >= window.innerHeight) return null;
    const top = document.elementFromPoint(cx, cy);
    if (!top || top === el || el.contains(top) || top.contains(el)) return null;
    if (el.labels && [...el.labels].includes(top)) return null;
    for (let node = top; node && node !== document.documentElement; node = node.parentElement) {
      const pos = getComputedStyle(node).position;
      if (pos === "fixed" || pos === "sticky") return selectorOf(node);
    }
    return null;
  };
  window.__fcPrevious = active;
  result.active = { selector: selectorOf(active), snap: snap(active), obscuredBy: obscuredBy(active) };
  return result;
}

export function textCoverProbe(known) {
  const LIMIT = 10;
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "OPTION", "TEXTAREA"]);
  const root = document.documentElement;
  const already = new Set(known || []);
  const selectorOf = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== root && parts.length < 4) {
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
  const alphaOf = (value) => {
    if (!value || value === "transparent") return 0;
    const slash = /\/\s*([\d.]+)(%?)\s*\)/.exec(value);
    if (slash) return slash[2] ? Number(slash[1]) / 100 : Number(slash[1]);
    const legacy = /^rgba\(([^)]+)\)$/.exec(value);
    if (legacy) return Number(legacy[1].split(",")[3]);
    return 1;
  };
  const fills = (style) => alphaOf(style.backgroundColor) > 0.1 || style.backgroundImage !== "none";
  const paintsBox = (style) => {
    if (fills(style) || style.boxShadow !== "none") return true;
    return ["Left", "Right"].some((side) => parseFloat(style["border" + side + "Width"]) > 0 && style["border" + side + "Style"] !== "none" && alphaOf(style["border" + side + "Color"]) > 0.1);
  };
  const moved = (style) => {
    if (style.position === "absolute" || style.position === "fixed" || style.position === "sticky") return true;
    if (style.transform !== "none" || style.translate !== "none") return true;
    if (parseFloat(style.marginLeft) < 0 || parseFloat(style.marginRight) < 0) return true;
    if (style.position === "relative" && [style.left, style.right].some((value) => value !== "auto" && parseFloat(value) !== 0)) return true;
    return false;
  };

  const pieces = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node && pieces.length < 3000; node = walker.nextNode()) {
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || !el || SKIP.has(el.tagName) || el instanceof SVGElement) continue;
    if (el.closest('[aria-hidden="true"],[inert]')) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const raw of range.getClientRects()) {
      let left = raw.left;
      let right = raw.right;
      let top = raw.top;
      let bottom = raw.bottom;
      for (let box = el; box && box !== root; box = box.parentElement) {
        const style = getComputedStyle(box);
        if (style.overflowX === "visible" && style.overflowY === "visible") continue;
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
      if (right - left < 6 || bottom - top < 6) continue;
      pieces.push({ el, text, left, right, top: top + window.scrollY, bottom: bottom + window.scrollY });
    }
  }

  const flagged = new Set();
  const fresh = (el) => !flagged.has(el) && !already.has(selectorOf(el));
  const runs = (count) => count + (count === 1 ? " text run" : " text runs");

  const spills = new Map();
  for (const piece of pieces) {
    if (flagged.has(piece.el)) continue;
    for (let box = piece.el; box && box !== document.body && box !== root; box = box.parentElement) {
      const style = getComputedStyle(box);
      if (moved(style) || style.overflowX !== "visible") break;
      if (style.display === "inline" || style.display === "contents" || !paintsBox(style)) continue;
      const bounds = box.getBoundingClientRect();
      if (bounds.width < 1) continue;
      const over = Math.max(piece.right - bounds.right, bounds.left - piece.left);
      if (over <= 2) continue;
      if (!fresh(piece.el)) break;
      flagged.add(piece.el);
      const group = spills.get(box) || { count: 0, over: 0, text: piece.text };
      group.count += 1;
      group.over = Math.max(group.over, over);
      spills.set(box, group);
      break;
    }
  }

  const coverOf = (el, top) => {
    if (!top || top === el || el.contains(top) || top.contains(el)) return null;
    if (el.labels && [...el.labels].includes(top)) return null;
    let painted = top instanceof SVGElement || ["IMG", "VIDEO", "CANVAS", "IFRAME"].includes(top.tagName);
    let outer = top;
    for (let node = top; node && !node.contains(el); node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.position === "fixed" || style.position === "sticky") return null;
      if (fills(style)) painted = true;
      outer = node;
    }
    return painted ? outer : null;
  };
  const view = window.innerHeight;
  const last = Math.max(0, root.scrollHeight - view);
  const stops = [];
  for (let y = 0; y < last && stops.length < 14; y += view) stops.push(y);
  stops.push(last);
  const covers = new Map();
  for (const stop of stops) {
    window.scrollTo({ top: stop, left: 0, behavior: "instant" });
    const offset = window.scrollY;
    for (const piece of pieces) {
      if (piece.done || flagged.has(piece.el)) continue;
      const y = (piece.top + piece.bottom) / 2 - offset;
      if (y < 0 || y >= view) continue;
      piece.done = true;
      if (getComputedStyle(piece.el).pointerEvents === "none") continue;
      const width = piece.right - piece.left;
      const xs = [piece.left + 2, piece.left + width * 0.25, piece.left + width * 0.5, piece.left + width * 0.75, piece.right - 2].filter((x) => x >= 0 && x < window.innerWidth);
      let by = null;
      for (const x of xs) {
        by = coverOf(piece.el, document.elementFromPoint(x, y));
        if (by) break;
      }
      if (!by || !fresh(piece.el)) continue;
      flagged.add(piece.el);
      const group = covers.get(by) || { count: 0, el: piece.el, text: piece.text };
      group.count += 1;
      covers.set(by, group);
    }
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  const found = [];
  for (const [box, group] of [...spills].slice(0, LIMIT)) {
    found.push({ selector: selectorOf(box), kind: "spill", detail: runs(group.count) + " inside extend up to " + Math.round(group.over) + 'px past its edge, first "' + group.text.slice(0, 40) + '"' });
  }
  for (const [by, group] of [...covers].slice(0, LIMIT)) {
    found.push({ selector: selectorOf(group.el), kind: "covered", detail: runs(group.count) + " covered by " + selectorOf(by) + ', first "' + group.text.slice(0, 40) + '"' });
  }
  return found;
}
