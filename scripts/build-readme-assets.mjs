#!/usr/bin/env node
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = ["before", "after"];

function parseArgs(argv) {
  const out = { playwright: process.env.FLOORCRAFT_PLAYWRIGHT || "" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--playwright") out.playwright = argv[++i] || "";
  }
  return out;
}

async function loadPlaywright(location) {
  const attempts = [];
  if (location) {
    const resolved = path.resolve(location);
    const base = fs.existsSync(path.join(resolved, "node_modules")) ? path.join(resolved, "node_modules") : resolved;
    try {
      const req = createRequire(path.join(base, "noop.js"));
      const mod = await import(pathToFileURL(req.resolve("playwright")).href);
      return mod.chromium ? mod : mod.default;
    } catch (error) {
      attempts.push(error.message);
    }
  }
  try {
    const mod = await import("playwright");
    return mod.chromium ? mod : mod.default;
  } catch (error) {
    attempts.push(error.message);
  }
  return null;
}

export async function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd(), exit: process.exit }) {
  const args = parseArgs(argv);
  const pw = await loadPlaywright(args.playwright);
  if (!pw || !pw.chromium) {
    io.error("Playwright is not available. Install it outside this repo, then point at it:");
    io.error("  npm install --prefix <dir> playwright && npx --prefix <dir> playwright install chromium");
    io.error("  FLOORCRAFT_PLAYWRIGHT=<dir> node scripts/build-readme-assets.mjs");
    io.error("  node scripts/build-readme-assets.mjs --playwright <dir>");
    return 1;
  }
  const outDir = path.join(root, "docs", "assets");
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await pw.chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
    for (const name of pages) {
      const page = await context.newPage();
      await page.goto(pathToFileURL(path.join(root, "docs", "demo", `${name}.html`)).href);
      await page.evaluate(() => document.fonts.ready);
      const file = path.join(outDir, `${name}.png`);
      await page.screenshot({ path: file, fullPage: false });
      io.log(`${path.relative(root, file)} ${fs.statSync(file).size} bytes`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  runCli().then((code) => process.exit(code));
}
