import fs from "node:fs";
import path from "node:path";
import { listFiles } from "./fsutil.mjs";

const TEXT = /\.(md|tsx|jsx|ts|js|css|scss|html|vue|svelte)$/;
const GENERIC = new Set(["sans-serif", "serif", "monospace", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace", "inherit", "initial", "var"]);

const clamp = (value) => Math.min(1, Math.max(0, value));
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rad = (deg) => (deg * Math.PI) / 180;
const deg = (value) => (value * 180) / Math.PI;

function xyzToLab([x, y, z]) {
  const white = [0.95047, 1, 1.08883];
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const [fx, fy, fz] = [x / white[0], y / white[1], z / white[2]].map(f);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function linearToLab([r, g, b]) {
  return xyzToLab([0.4124564 * r + 0.3575761 * g + 0.1804375 * b, 0.2126729 * r + 0.7151522 * g + 0.072175 * b, 0.0193339 * r + 0.119192 * g + 0.9503041 * b]);
}

export function parseColor(text) {
  const value = String(text).trim();
  let match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (match) {
    const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join("") : match[1];
    return linearToLab([0, 2, 4].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255)));
  }
  match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/i.exec(value);
  if (match) {
    const L = Number(match[1]) / (match[2] ? 100 : 1);
    const C = Number(match[3]);
    const h = rad(Number(match[4]));
    const a = C * Math.cos(h);
    const b = C * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return linearToLab([clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]);
  }
  match = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(value);
  if (match) return linearToLab([match[1], match[2], match[3]].map((c) => linear(Number(c) / 255)));
  return null;
}

export function deltaE2000(lab1, lab2) {
  const [L1, a1, b1] = lab1;
  const [L2, a2, b2] = lab2;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cbar = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cbar ** 7 / (Cbar ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const hp = (b, a) => (b === 0 && a === 0 ? 0 : (deg(Math.atan2(b, a)) + 360) % 360);
  const h1p = hp(b1, a1p);
  const h2p = hp(b2, a2p);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(rad(dhp / 2));
  const Lbarp = (L1 + L2) / 2;
  const Cbarp = (C1p + C2p) / 2;
  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) > 180) hbarp += h1p + h2p < 360 ? 360 : -360;
    hbarp /= 2;
  }
  const T = 1 - 0.17 * Math.cos(rad(hbarp - 30)) + 0.24 * Math.cos(rad(2 * hbarp)) + 0.32 * Math.cos(rad(3 * hbarp + 6)) - 0.2 * Math.cos(rad(4 * hbarp - 63));
  const dTheta = 30 * Math.exp(-(((hbarp - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cbarp ** 7 / (Cbarp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lbarp - 50) ** 2) / Math.sqrt(20 + (Lbarp - 50) ** 2);
  const Sc = 1 + 0.045 * Cbarp;
  const Sh = 1 + 0.015 * Cbarp * T;
  const Rt = -Math.sin(rad(2 * dTheta)) * Rc;
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
}

const hueOf = (lab) => (deg(Math.atan2(lab[2], lab[1])) + 360) % 360;

export function circularStdDev(hues) {
  if (hues.length < 2) return 0;
  const x = hues.reduce((sum, h) => sum + Math.cos(rad(h)), 0) / hues.length;
  const y = hues.reduce((sum, h) => sum + Math.sin(rad(h)), 0) / hues.length;
  const R = Math.min(1, Math.hypot(x, y));
  return R === 0 ? 180 : deg(Math.sqrt(-2 * Math.log(R)));
}

function faces(text) {
  const out = [];
  for (const match of text.matchAll(/font-family\s*:\s*([^;}`]+)/gi)) out.push(match[1]);
  for (const match of text.matchAll(/fontFamily\s*:\s*["']([^"']+)["']/g)) out.push(match[1]);
  for (const match of text.matchAll(/--font[\w-]*\s*:\s*([^;}`]+)/gi)) out.push(match[1]);
  return out
    .map((list) => list.split(",").map((name) => name.trim().replace(/^["']|["']$/g, "")).find((name) => name && !GENERIC.has(name.toLowerCase()) && !name.startsWith("var(")))
    .filter(Boolean);
}

export function extractTraits(text) {
  const vars = {};
  for (const match of text.matchAll(/--([\w-]+)\s*:\s*([^;}`]+)/g)) if (vars[match[1]] === undefined) vars[match[1]] = match[2].trim();
  const pick = (names) => names.map((name) => vars[name]).find((value) => value && parseColor(value));
  const accent = pick(["accent", "primary", "brand"]);
  const paper = pick(["paper", "bg", "background", "surface"]);
  const colors = [...text.matchAll(/(#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|oklch\([^)]+\))/gi)].map((match) => match[1]).filter((value) => parseColor(value));
  const all = faces(text);
  const body = all.find((name) => !/mono|code|courier|menlo|consolas/i.test(name)) || null;
  const mono = all.find((name) => /mono|code|courier|menlo|consolas/i.test(name)) || null;
  const radius = (/--radius[\w-]*\s*:\s*([^;}`]+)/.exec(text) || /border-radius\s*:\s*([^;}`]+)/.exec(text) || [])[1] || null;
  return { accent: accent || null, paper: paper || null, body, mono, radius: radius ? radius.trim() : null, colors: [...new Set(colors)] };
}

export function readTraits(dir) {
  const text = listFiles(dir)
    .filter((file) => TEXT.test(file))
    .map((file) => fs.readFileSync(path.join(dir, file), "utf8"))
    .join("\n");
  return extractTraits(text);
}

export function measureDiversity(outputDirs, exampleDirs, { threshold = 10 } = {}) {
  const traits = outputDirs.map(readTraits);
  const exampleTraits = exampleDirs.map(readTraits);
  const exampleColors = exampleTraits.flatMap((item) => item.colors.map(parseColor)).filter(Boolean);
  const exampleFaces = new Set(exampleTraits.map((item) => item.body).filter(Boolean).map((name) => name.toLowerCase()));
  const hues = traits.map((item) => (item.accent ? hueOf(parseColor(item.accent)) : null)).filter((hue) => hue !== null);
  const withAccent = traits.filter((item) => item.accent);
  const near = withAccent.filter((item) => exampleColors.some((color) => deltaE2000(parseColor(item.accent), color) <= threshold)).length;
  const named = traits.filter((item) => item.body && exampleFaces.has(item.body.toLowerCase())).length;
  const round = (value) => Math.round(value * 1000) / 1000;
  return {
    outputs: traits.length,
    distinct_body_families: new Set(traits.map((item) => item.body).filter(Boolean)).size,
    distinct_mono_families: new Set(traits.map((item) => item.mono).filter(Boolean)).size,
    accent_hue_spread_deg: hues.length > 1 ? round(circularStdDev(hues)) : null,
    accents_read: withAccent.length,
    share_accent_near_example: withAccent.length ? round(near / withAccent.length) : null,
    share_face_named_in_example: traits.some((item) => item.body) ? round(named / traits.filter((item) => item.body).length) : null,
    delta_e_threshold: threshold,
    note: "Report only. Lower similarity to the examples is better. Never a pass condition.",
  };
}
