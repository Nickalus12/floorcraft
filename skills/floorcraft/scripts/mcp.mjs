#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { patterns } from "../catalog/entries.mjs";
import { renderRules } from "../catalog/render-rules.mjs";
import { checkDesign, loadDesignContext } from "./design-context.mjs";
import { lintPaths, lintSource } from "./detect.mjs";
import { buildCompactPacket, buildPacket, verifyVerdicts } from "./judge.mjs";
import { runCli as renderRunCli } from "./render-audit.mjs";
import { detectToSarif, packageVersion, renderToSarif } from "./sarif.mjs";
import { generateSeed } from "./seed.mjs";

const SUPPORTED_VERSIONS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);
const DEFAULT_VERSION = "2025-11-25";

const HELP = `floorcraft mcp
Starts a stdio Model Context Protocol (MCP) server (protocol 2025-11-25).
Configure your MCP host to run: node <path>/scripts/cli.mjs mcp (or npx floorcraft mcp).`;

const READ_ONLY_LOCAL = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS = [
  {
    name: "floorcraft_detect",
    description: "Run the Floorcraft static UI detector on file/directory paths or inline source code. Returns floor, reflex, and finish findings.",
    inputSchema: {
      type: "object",
      properties: {
        paths: { type: "array", items: { type: "string" }, description: "Files or directories to scan." },
        source: { type: "string", description: "Optional inline source text to lint instead of reading paths from disk." },
        filename: { type: "string", description: "Virtual filename when linting inline source (default: component.tsx)." },
        cwd: { type: "string", description: "Base working directory (defaults to server cwd)." },
        engine: { type: "string", enum: ["auto", "regex", "ast"], description: "Detector engine (default: auto)." },
        includeTests: { type: "boolean", description: "Include test, fixture, mock, and story files." },
        reportUnusedIgnores: { type: "boolean", description: "Include stale floorcraft-ignore directives." },
        format: { type: "string", enum: ["json", "sarif"], description: "Output shape (default: json)." },
      },
    },
    annotations: READ_ONLY_LOCAL,
  },
  {
    name: "floorcraft_render",
    description: "Run the Playwright + axe-core rendered browser audit on URLs or HTML files across mobile, tablet, and desktop viewports.",
    inputSchema: {
      type: "object",
      required: ["targets"],
      properties: {
        targets: { type: "array", items: { type: "string" }, description: "URLs or HTML file paths to audit." },
        viewports: { type: "array", items: { type: "string", enum: ["mobile", "tablet", "desktop"] }, description: "Viewports to audit (default: all three)." },
        strict: { type: "boolean", description: "Ignore DESIGN.md waivers." },
        out: { type: "string", description: "Output directory for screenshots and report.json." },
        storageState: { type: "string", description: "Path to Playwright storageState JSON for authenticated pages." },
        connectCdp: { type: "string", description: "CDP WebSocket/HTTP endpoint of an existing browser." },
        cwd: { type: "string", description: "Base working directory." },
        format: { type: "string", enum: ["json", "sarif"], description: "Output shape (default: json)." },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
  {
    name: "floorcraft_design_check",
    description: "Load and validate the nearest DESIGN.md from a directory upward, reporting format, tokens, allowed fonts, waivers, scan rules, and problems.",
    inputSchema: {
      type: "object",
      properties: {
        dir: { type: "string", description: "Directory to start searching upward for DESIGN.md." },
      },
    },
    annotations: READ_ONLY_LOCAL,
  },
  {
    name: "floorcraft_judge_packet",
    description: "Build a Floorcraft rubric evaluation packet from source paths and optional render-audit output.",
    inputSchema: {
      type: "object",
      properties: {
        src: { type: "array", items: { type: "string" }, description: "Source files or directories to inspect." },
        renderDir: { type: "string", description: "Render audit directory (default: .floorcraft/render)." },
        surface: { type: "string", enum: ["admin", "product", "marketing"], description: "Optional surface filter." },
        full: { type: "boolean", description: "Return full packet instead of compact packet." },
        cwd: { type: "string", description: "Base working directory." },
      },
    },
    annotations: READ_ONLY_LOCAL,
  },
  {
    name: "floorcraft_judge_verify",
    description: "Verify a judge verdicts JSON object or file against Floorcraft's rubric and evidence schema.",
    inputSchema: {
      type: "object",
      properties: {
        verdicts: { type: "object", description: "Verdicts JSON object ({ version: 1, verdicts: [...] })." },
        verdictsFile: { type: "string", description: "Path to a verdicts.json file (alternative to inline verdicts)." },
        packetFile: { type: "string", description: "Optional packet.json path to verify completeness." },
        surface: { type: "string", enum: ["admin", "product", "marketing"] },
        strict: { type: "boolean", description: "Report whether any gating rubric failed." },
        cwd: { type: "string" },
      },
    },
    annotations: READ_ONLY_LOCAL,
  },
  {
    name: "floorcraft_list_rules",
    description: "List Floorcraft catalog and rendered rules, optionally filtered by tier, check type, or surface.",
    inputSchema: {
      type: "object",
      properties: {
        tier: { type: "string", enum: ["floor", "reflex", "finish"] },
        detect: { type: "string", enum: ["static", "judge", "render"] },
        surface: { type: "string", enum: ["admin", "product", "marketing"] },
      },
    },
    annotations: READ_ONLY_LOCAL,
  },
  {
    name: "floorcraft_seed",
    description: "Generate up to 3 distinct anti-convergence design direction seeds spaced across the OKLCH hue wheel and typeface classes.",
    inputSchema: {
      type: "object",
      properties: {
        surface: { type: "string", enum: ["admin", "product", "marketing"] },
        count: { type: "integer", minimum: 1, maximum: 3 },
        from: { type: "string", description: "Optional project/screen name for deterministic output." },
        avoidHues: { type: "array", items: { type: "number" }, description: "Hue degrees (0-360) to avoid." },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
];

function toolOk(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function toolErr(message) {
  return {
    content: [{ type: "text", text: String(message) }],
    isError: true,
  };
}

async function callTool(name, args = {}, ctx = {}) {
  const baseCwd = path.resolve(ctx.cwd || process.cwd(), typeof args.cwd === "string" ? args.cwd : ".");

  if (name === "floorcraft_list_rules") {
    let all = [...patterns, ...renderRules.filter((rule) => !patterns.some((entry) => entry.id === rule.id))];
    if (args.tier) all = all.filter((rule) => rule.tier === args.tier);
    if (args.detect) all = all.filter((rule) => rule.detect === args.detect);
    if (args.surface) all = all.filter((rule) => Array.isArray(rule.surfaces) && rule.surfaces.includes(args.surface));
    return toolOk({
      count: all.length,
      rules: all.map(({ id, tier, detect, surfaces, tell, message, fix }) => ({ id, tier, detect, surfaces, tell, message, fix })),
    });
  }

  if (name === "floorcraft_seed") {
    return toolOk(
      generateSeed({
        surface: args.surface || "product",
        count: args.count ?? 3,
        from: args.from || null,
        avoidHues: Array.isArray(args.avoidHues) ? args.avoidHues : [],
      }),
    );
  }

  if (name === "floorcraft_design_check") {
    const dir = path.resolve(ctx.cwd || process.cwd(), typeof args.dir === "string" ? args.dir : ".");
    const context = loadDesignContext(dir);
    if (!context.file) return toolErr(`No DESIGN.md found from ${dir} upward.`);
    const problems = checkDesign(context);
    return toolOk({
      ok: problems.length === 0,
      file: context.file,
      source: context.source,
      allowFonts: context.allowFonts,
      waivers: context.waivers,
      scan: context.scan,
      problems,
    });
  }

  if (name === "floorcraft_detect") {
    const engine = args.engine || "auto";
    let result;
    if (typeof args.source === "string") {
      const filename = typeof args.filename === "string" && args.filename ? args.filename : "component.tsx";
      const context = loadDesignContext(baseCwd);
      const single = lintSource(args.source, filename, context, { engine });
      result = {
        engine: single.engine,
        findings: single.findings,
        unusedIgnores: args.reportUnusedIgnores ? single.unusedIgnores : [],
        errors: [],
        filesScanned: 1,
        skipped: 0,
      };
    } else {
      const targets = Array.isArray(args.paths) && args.paths.length ? args.paths.map((item) => path.resolve(baseCwd, item)) : [baseCwd];
      result = lintPaths(targets, {
        root: baseCwd,
        engine,
        includeTests: Boolean(args.includeTests),
        reportUnusedIgnores: Boolean(args.reportUnusedIgnores),
        tokens: loadDesignContext(baseCwd).tokens,
      });
    }
    if (args.format === "sarif") return toolOk(detectToSarif(result));
    const floor = result.findings.filter((f) => f.tier === "floor").length;
    const reflex = result.findings.filter((f) => f.tier === "reflex").length;
    const finish = result.findings.length - floor - reflex;
    return toolOk({ ...result, summary: { filesScanned: result.filesScanned, floor, reflex, finish, unusedIgnores: result.unusedIgnores.length } });
  }

  if (name === "floorcraft_judge_packet") {
    const src = Array.isArray(args.src) ? args.src : [];
    const options = {
      renderDir: args.renderDir || undefined,
      renderExplicit: Boolean(args.renderDir),
      src,
      surface: args.surface || null,
      cwd: baseCwd,
    };
    const packet = args.full ? buildPacket(options) : buildCompactPacket(options);
    return toolOk(packet);
  }

  if (name === "floorcraft_judge_verify") {
    let data = args.verdicts;
    if (!data && typeof args.verdictsFile === "string") {
      const filePath = path.resolve(baseCwd, args.verdictsFile);
      if (!fs.existsSync(filePath)) return toolErr(`Verdicts file not found: ${filePath}`);
      data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    }
    if (!data || typeof data !== "object") return toolErr("Provide either verdicts object or verdictsFile path.");
    let packet = null;
    if (typeof args.packetFile === "string") {
      const packetPath = path.resolve(baseCwd, args.packetFile);
      if (!fs.existsSync(packetPath)) return toolErr(`Packet file not found: ${packetPath}`);
      packet = JSON.parse(fs.readFileSync(packetPath, "utf8"));
    }
    const report = verifyVerdicts(data, { packet, surface: args.surface || null, strict: Boolean(args.strict) });
    const gatingFails = report.results.filter((item) => item.gates && item.verdict === "fail").length;
    return toolOk({ ...report, gatingFails, ok: report.errors.length === 0 && (!args.strict || gatingFails === 0) });
  }

  if (name === "floorcraft_render") {
    if (!Array.isArray(args.targets) || args.targets.length === 0) return toolErr("targets must be a non-empty array of URLs or HTML paths.");
    const tempOut = args.out ? path.resolve(baseCwd, args.out) : fs.mkdtempSync(path.join(os.tmpdir(), "fc-mcp-render-"));
    const argv = [...args.targets, "--out", tempOut, "--json"];
    if (Array.isArray(args.viewports) && args.viewports.length) argv.push("--viewports", args.viewports.join(","));
    if (args.strict) argv.push("--strict");
    if (typeof args.storageState === "string" && args.storageState) argv.push("--storage-state", args.storageState);
    if (typeof args.connectCdp === "string" && args.connectCdp) argv.push("--connect-cdp", args.connectCdp);
    const out = [];
    const err = [];
    const code = await renderRunCli(argv, { log: (line) => out.push(line), error: (line) => err.push(line), cwd: baseCwd });
    if (code === 1) return toolErr(err.join("\n").trim() || "Render audit failed.");
    const report = JSON.parse(out.join("\n"));
    if (args.format === "sarif") return toolOk(renderToSarif(report));
    return toolOk(report);
  }

  return null;
}

function rpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function rpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

export async function handleMessage(msg, ctx = {}) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return rpcError(msg?.id ?? null, -32600, "Invalid Request");
  }
  const hasId = Object.hasOwn(msg, "id") && msg.id !== undefined;
  const { id, method, params = {} } = msg;

  if (method === "notifications/initialized" || method.startsWith("notifications/")) {
    return null;
  }
  if (!hasId) return null;

  if (method === "initialize") {
    const requested = typeof params?.protocolVersion === "string" ? params.protocolVersion : "";
    const protocolVersion = SUPPORTED_VERSIONS.has(requested) ? requested : DEFAULT_VERSION;
    return rpcResult(id, {
      protocolVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "floorcraft", version: packageVersion() },
    });
  }

  if (method === "ping") {
    return rpcResult(id, {});
  }

  if (method === "tools/list") {
    return rpcResult(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    if (!params || typeof params !== "object" || typeof params.name !== "string" || !params.name) {
      return rpcError(id, -32602, "Invalid params: name is required");
    }
    try {
      const result = await callTool(params.name, params.arguments || {}, ctx);
      if (result === null) return rpcError(id, -32602, `Unknown tool: ${params.name}`);
      return rpcResult(id, result);
    } catch (error) {
      return rpcResult(id, toolErr(error?.message || String(error)));
    }
  }

  return rpcError(id, -32601, `Method not found: ${method}`);
}

export function runServer({ input = process.stdin, output = process.stdout, cwd = process.cwd() } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input, crlfDelay: Infinity });
    let pending = Promise.resolve();
    const write = (payload) => {
      if (payload !== null) output.write(`${JSON.stringify(payload)}\n`);
    };
    rl.on("line", (raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      pending = pending.then(async () => {
        let parsed;
        try {
          parsed = JSON.parse(trimmed);
        } catch {
          write(rpcError(null, -32700, "Parse error"));
          return;
        }
        const reply = await handleMessage(parsed, { cwd });
        write(reply);
      });
    });
    rl.on("close", () => {
      pending.finally(() => resolve(0));
    });
  });
}

export async function runCli(argv = process.argv.slice(2), io = { log: console.log, error: console.error, cwd: process.cwd() }) {
  if (argv.includes("--help") || argv.includes("-h")) {
    io.log(HELP);
    return 0;
  }
  return runServer({ input: io.stdin || process.stdin, output: io.stdout || process.stdout, cwd: io.cwd || process.cwd() });
}

const isMain = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  runCli().then((code) => {
    process.exitCode = code;
  });
}
