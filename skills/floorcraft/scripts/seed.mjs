#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HUE_BUCKETS = [
  { index: 0, hue: 15, name: "Crimson / Brick", role: "Warm architectural red", oklchPrimary: "oklch(0.49 0.17 20)", oklchPaper: "oklch(0.985 0.004 20)", oklchInk: "oklch(0.20 0.015 20)" },
  { index: 1, hue: 45, name: "Vermilion / Rust", role: "Industrial iron oxide and signal orange", oklchPrimary: "oklch(0.55 0.16 42)", oklchPaper: "oklch(0.985 0.005 48)", oklchInk: "oklch(0.21 0.015 40)" },
  { index: 2, hue: 75, name: "Ochre / Amber", role: "Depot marking yellow and brass", oklchPrimary: "oklch(0.58 0.14 78)", oklchPaper: "oklch(0.986 0.006 82)", oklchInk: "oklch(0.21 0.016 70)" },
  { index: 3, hue: 105, name: "Olive / Moss", role: "Field ledger green and bronze", oklchPrimary: "oklch(0.47 0.11 112)", oklchPaper: "oklch(0.984 0.005 110)", oklchInk: "oklch(0.20 0.014 112)" },
  { index: 4, hue: 135, name: "Leaf / Sage", role: "Botanical green and weathered verdigris", oklchPrimary: "oklch(0.46 0.12 142)", oklchPaper: "oklch(0.984 0.004 140)", oklchInk: "oklch(0.19 0.014 142)" },
  { index: 5, hue: 165, name: "Pine / Viridian", role: "Deep forest enamel and workshop slate", oklchPrimary: "oklch(0.44 0.10 168)", oklchPaper: "oklch(0.984 0.004 168)", oklchInk: "oklch(0.19 0.014 168)" },
  { index: 6, hue: 195, name: "Teal / Petrol", role: "Maritime chart teal and oxidized copper", oklchPrimary: "oklch(0.46 0.10 200)", oklchPaper: "oklch(0.985 0.004 202)", oklchInk: "oklch(0.19 0.015 202)" },
  { index: 7, hue: 225, name: "Cerulean / Steel", role: "Blueprint ink and precision instrument blue", oklchPrimary: "oklch(0.48 0.12 232)", oklchPaper: "oklch(0.986 0.004 232)", oklchInk: "oklch(0.19 0.016 232)" },
  { index: 8, hue: 255, name: "Cobalt / Ultramarine", role: "Printing press cobalt and archival stamp", oklchPrimary: "oklch(0.45 0.16 258)", oklchPaper: "oklch(0.986 0.004 256)", oklchInk: "oklch(0.19 0.018 258)" },
  { index: 9, hue: 285, name: "Plum / Aubergine", role: "Deep mineral plum (keep low-chroma, never SaaS violet)", oklchPrimary: "oklch(0.42 0.11 296)", oklchPaper: "oklch(0.985 0.004 295)", oklchInk: "oklch(0.20 0.016 296)" },
  { index: 10, hue: 315, name: "Mulberry / Fig", role: "Bookbinder cloth and pressed ink", oklchPrimary: "oklch(0.45 0.13 324)", oklchPaper: "oklch(0.985 0.004 322)", oklchInk: "oklch(0.20 0.015 324)" },
  { index: 11, hue: 345, name: "Burgundy / Garnet", role: "Wax seal carmine and ledger ruling", oklchPrimary: "oklch(0.46 0.14 352)", oklchPaper: "oklch(0.985 0.004 352)", oklchInk: "oklch(0.20 0.015 352)" },
];

export const TYPE_CLASSES = [
  { id: "humanist-sans", label: "Humanist Sans", examples: ["Source Sans 3", "IBM Plex Sans", "Public Sans"], loadHint: "@fontsource-variable/source-sans-3 or next/font" },
  { id: "neo-grotesk", label: "Neo-Grotesk", examples: ["Instrument Sans", "Geist", "Hanken Grotesk"], loadHint: "@fontsource-variable/instrument-sans or next/font" },
  { id: "geometric-sans", label: "Geometric Sans", examples: ["Plus Jakarta Sans", "Outfit", "DM Sans"], loadHint: "@fontsource-variable/plus-jakarta-sans or next/font" },
  { id: "transitional-serif", label: "Transitional / Old-Style Serif", examples: ["Newsreader", "Source Serif 4", "Literata"], loadHint: "@fontsource-variable/newsreader or next/font (pair with clean sans body if dense)" },
  { id: "slab-editorial", label: "Slab / Editorial Serif + Technical Sans", examples: ["Bitter + IBM Plex Sans", "Zilla Slab + Work Sans"], loadHint: "@fontsource-variable/bitter or next/font" },
  { id: "technical-sans-mono", label: "Technical Sans + Tabular Mono", examples: ["IBM Plex Sans + IBM Plex Mono", "Space Grotesk + JetBrains Mono"], loadHint: "@fontsource-variable/ibm-plex-sans + tabular-nums" },
];

const PLANS_BY_SURFACE = {
  admin: ["restrained", "restrained", "committed"],
  product: ["restrained", "committed", "committed"],
  marketing: ["restrained", "committed", "drenched"],
};

const HELP = `floorcraft seed [options]
  --surface admin|product|marketing   surface type (default: product)
  --count <1..3>                      number of directions (default: 3)
  --from <name>                       deterministic seed from a project or screen name
  --avoid <hue,hue>                   comma-separated hue degrees (0-360) to stay away from
  --history <file>                    JSON file tracking recent bucket picks to avoid repeating
  --json                              print JSON output`;

function hashBytes(text) {
  return crypto.createHash("sha256").update(String(text)).digest();
}

function hueDistance(a, b) {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function readHistory(file) {
  if (!file || !fs.existsSync(file)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(parsed) ? parsed.filter((n) => Number.isInteger(n) && n >= 0 && n < HUE_BUCKETS.length) : [];
  } catch {
    return [];
  }
}

function writeHistory(file, picks) {
  if (!file) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(picks.slice(-6), null, 2)}\n`);
}

export function generateSeed({ surface = "product", count = 3, from = null, avoidHues = [], historyFile = null } = {}) {
  const safeSurface = PLANS_BY_SURFACE[surface] ? surface : "product";
  const targetCount = Math.max(1, Math.min(3, Number.isFinite(Number(count)) ? Math.floor(Number(count)) : 3));
  const bytes = from ? hashBytes(`${safeSurface}:${from}`) : crypto.randomBytes(16);
  const recent = readHistory(historyFile);
  const avoidSet = new Set(recent);
  const explicitAvoid = avoidHues.map(Number).filter(Number.isFinite);
  const candidates = HUE_BUCKETS.filter((bucket) => {
    if (avoidSet.has(bucket.index)) return false;
    return explicitAvoid.every((deg) => hueDistance(bucket.hue, deg) >= 45);
  });
  const pool = candidates.length >= targetCount ? candidates : HUE_BUCKETS;
  const startOffset = bytes[0] % pool.length;
  const chosenBuckets = [];
  const chosenTypes = [];
  const plans = PLANS_BY_SURFACE[safeSurface];

  for (let i = 0; i < targetCount; i++) {
    let pick = null;
    for (let step = 0; step < pool.length; step++) {
      const candidate = pool[(startOffset + step + i * 4) % pool.length];
      if (chosenBuckets.every((prev) => hueDistance(prev.hue, candidate.hue) >= 90)) {
        pick = candidate;
        break;
      }
    }
    if (!pick) pick = pool[(startOffset + i * 4) % pool.length];
    chosenBuckets.push(pick);

    const typeIndex = (bytes[1 + i] + i * 2) % TYPE_CLASSES.length;
    let typePick = TYPE_CLASSES[typeIndex];
    for (let step = 0; step < TYPE_CLASSES.length; step++) {
      const candidate = TYPE_CLASSES[(typeIndex + step) % TYPE_CLASSES.length];
      if (!chosenTypes.some((prev) => prev.id === candidate.id)) {
        typePick = candidate;
        break;
      }
    }
    chosenTypes.push(typePick);
  }

  if (historyFile) {
    writeHistory(historyFile, [...recent, ...chosenBuckets.map((b) => b.index)]);
  }

  const directions = chosenBuckets.map((bucket, idx) => {
    const darkOption = idx === 2 && safeSurface !== "admin";
    const plan = idx === 0 ? "restrained" : plans[idx] || "committed";
    const type = chosenTypes[idx];
    return {
      option: idx + 1,
      surface: safeSurface,
      theme: darkOption ? "dark" : "light",
      colorPlan: plan,
      hueBucket: { index: bucket.index, hue: bucket.hue, name: bucket.name, cue: bucket.role },
      paletteStarter: darkOption
        ? {
            paper: `oklch(0.16 0.012 ${bucket.hue})`,
            raised: `oklch(0.21 0.014 ${bucket.hue})`,
            sunken: `oklch(0.13 0.010 ${bucket.hue})`,
            ink: `oklch(0.93 0.008 ${bucket.hue})`,
            primary: `oklch(0.72 0.14 ${bucket.hue})`,
          }
        : {
            paper: bucket.oklchPaper,
            raised: `oklch(0.996 0.002 ${bucket.hue})`,
            sunken: `oklch(0.955 0.006 ${bucket.hue})`,
            ink: bucket.oklchInk,
            primary: bucket.oklchPrimary,
          },
      typeClass: type,
      placement: idx === 0 ? "accent in primary action and signature only (light page, no colored band)" : idx === 1 ? "committed hue owning one functional region" : darkOption ? "dark surface ladder with color-scheme: dark" : "bold typographic or drenched focal band",
    };
  });

  return {
    surface: safeSurface,
    deterministic: Boolean(from),
    seed: from || null,
    directions,
  };
}

export function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd() }) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      io.log(HELP);
      return 0;
    }
    if (arg === "--json") flags.json = true;
    else if (["--surface", "--count", "--from", "--avoid", "--history"].includes(arg)) {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        io.error(`error: ${arg} needs a value`);
        return 1;
      }
      flags[arg.slice(2)] = value;
      i++;
    } else {
      io.error(`error: unknown argument ${arg}\n${HELP}`);
      return 1;
    }
  }
  if (flags.surface && !PLANS_BY_SURFACE[flags.surface]) {
    io.error(`error: --surface must be admin, product, or marketing`);
    return 1;
  }
  const avoidHues = flags.avoid ? flags.avoid.split(",").map((s) => Number(s.trim())).filter(Number.isFinite) : [];
  const historyFile = flags.history ? path.resolve(io.cwd || process.cwd(), flags.history) : null;
  const result = generateSeed({
    surface: flags.surface || "product",
    count: flags.count ? Number(flags.count) : 3,
    from: flags.from || null,
    avoidHues,
    historyFile,
  });
  if (flags.json) {
    io.log(JSON.stringify(result, null, 2));
    return 0;
  }
  io.log(`Floorcraft seed (${result.surface}${result.seed ? `, from "${result.seed}"` : ""})`);
  for (const dir of result.directions) {
    io.log(`\nDirection ${dir.option} [${dir.colorPlan}, ${dir.theme}]`);
    io.log(`  Hue bucket: ${dir.hueBucket.name} (${dir.hueBucket.hue}deg) - ${dir.hueBucket.cue}`);
    io.log(`  OKLCH starter: paper ${dir.paletteStarter.paper}, ink ${dir.paletteStarter.ink}, primary ${dir.paletteStarter.primary}`);
    io.log(`  Type class: ${dir.typeClass.label} (e.g. ${dir.typeClass.examples.join(", ")}) - ${dir.typeClass.loadHint}`);
    io.log(`  Placement: ${dir.placement}`);
  }
  return 0;
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) process.exitCode = runCli();
