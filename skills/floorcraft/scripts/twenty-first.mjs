#!/usr/bin/env node
/**
 * 21st.dev REST client. Reads API_21ST from the environment.
 * Never prints the key, never writes a .env, never publishes.
 */

import fs from "node:fs";
import path from "node:path";

export const API_BASE = "https://21st.dev/api/v1";

export function skillRootFromHere() {
  return path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
}

export function assertOutsideSkill(outDir, skillRoot = skillRootFromHere()) {
  const resolved = path.resolve(outDir);
  const root = path.resolve(skillRoot);
  if (resolved === root || resolved.startsWith(root + path.sep)) {
    throw new Error("Refusing to write component files inside the Floorcraft skill. Pass --out pointing at the project you are building.");
  }
  return resolved;
}

function authHeaders(env) {
  const key = env.API_21ST;
  if (!key || !String(key).trim()) {
    const error = new Error("API_21ST is not set. Add it to the environment the agent runs in. Create a key at https://21st.dev/mcp. Floorcraft will use shadcn and TanStack Table until then.");
    error.code = "missing_key";
    throw error;
  }
  return { Authorization: `Bearer ${key}`, Accept: "application/json" };
}

async function readJson(response) {
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { message: text.slice(0, 200) };
    }
  }
  if (!response.ok) {
    const error = new Error(body?.message || `21st responded ${response.status}`);
    error.code = body?.error || "http_error";
    error.status = response.status;
    throw error;
  }
  return body;
}

export async function whoami({ env = process.env, fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`${API_BASE}/me`, { headers: authHeaders(env) });
  const body = await readJson(response);
  return {
    plan: body.plan ?? body.user?.plan ?? "unknown",
    requestsRemaining: body.requestsRemaining ?? null,
    displayName: body.user?.displayName ?? null,
  };
}

export async function searchComponents({ query, limit = 10, scope = "public", env = process.env, fetchImpl = fetch } = {}) {
  if (!query || !String(query).trim()) throw new Error("search requires a query.");
  const safeScope = ["public", "mine", "team"].includes(scope) ? scope : "public";
  const url = new URL(`${API_BASE}/components/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("scope", safeScope);
  url.searchParams.set("limit", String(Math.min(Math.max(Number(limit) || 10, 1), 50)));
  const response = await fetchImpl(url, { headers: authHeaders(env) });
  const body = await readJson(response);
  return {
    query,
    scope: body.scope ?? safeScope,
    results: (body.results ?? []).map((item) => ({
      name: item.name,
      slug: item.slug,
      description: item.description ?? "",
      author: item.author ?? "",
      url: item.url ?? "",
      installRef: item.install_ref ?? "",
      previewUrl: item.preview_url ?? "",
      tags: item.tags ?? [],
    })),
  };
}

export async function installComponent({ ref, out, env = process.env, fetchImpl = fetch, skillRoot } = {}) {
  if (!ref || !ref.includes("/")) throw new Error("install requires --ref username/slug.");
  const destination = assertOutsideSkill(out, skillRoot);
  const identity = await whoami({ env, fetchImpl });
  if (identity.requestsRemaining === 0) {
    const error = new Error("21st code retrievals remaining: 0. Search still works. Build this part with the shadcn sidebar and TanStack Table, and record that fallback in DESIGN.md.");
    error.code = "quota";
    throw error;
  }
  const [username, ...rest] = ref.split("/");
  const slug = rest.join("/");
  const response = await fetchImpl(`${API_BASE}/components/install/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`, {
    headers: authHeaders(env),
  });
  const body = await readJson(response);
  fs.mkdirSync(destination, { recursive: true });
  const written = [];
  for (const file of body.files ?? []) {
    const relative = String(file.path || "Component.tsx").replace(/^(\.\.(\/|\\|$))+/, "");
    const target = path.resolve(destination, relative);
    if (target !== destination && !target.startsWith(destination + path.sep)) {
      throw new Error(`Refusing to write outside --out: ${file.path}`);
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, file.content ?? "", "utf8");
    written.push(path.relative(destination, target));
  }
  return {
    name: body.name ?? slug,
    author: body.author ?? username,
    installRef: body.install_ref ?? ref,
    dependencies: body.dependencies ?? [],
    registryDependencies: body.registry_dependencies ?? [],
    files: written,
    destination,
    requestsRemaining: identity.requestsRemaining,
  };
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) out[key] = true;
      else {
        out[key] = next;
        i++;
      }
    } else out._.push(arg);
  }
  return out;
}

export async function runCli(argv = process.argv.slice(2), deps = {}) {
  const args = parseArgs(argv);
  const command = args._[0];
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const log = deps.log ?? console.log;
  const error = deps.error ?? console.error;
  try {
    if (command === "whoami") {
      const me = await whoami({ env, fetchImpl });
      log(`plan: ${me.plan}`);
      log(`requests remaining: ${me.requestsRemaining ?? "unknown"}`);
      if (me.displayName) log(`name: ${me.displayName}`);
      return 0;
    }
    if (command === "search") {
      const result = await searchComponents({
        query: args.q || args.query,
        limit: args.limit,
        scope: args.scope || "public",
        env,
        fetchImpl,
      });
      if (!result.results.length) {
        log(`No public components for "${result.query}".`);
        return 0;
      }
      for (const item of result.results) {
        log(`${item.installRef || `${item.author}/${item.slug}`}  ${item.name}`);
        if (item.description) log(`  ${item.description}`);
        if (item.url) log(`  ${item.url}`);
      }
      return 0;
    }
    if (command === "install") {
      const installed = await installComponent({
        ref: args.ref,
        out: args.out,
        env,
        fetchImpl,
        skillRoot: deps.skillRoot,
      });
      log(`installed ${installed.installRef} by ${installed.author}`);
      log(`files: ${installed.files.join(", ") || "(none)"}`);
      if (installed.dependencies.length) log(`dependencies: ${installed.dependencies.join(", ")}`);
      log("Restyle these files onto the project tokens, then run floorcraft detect. Record the author, URL, and license in DESIGN.md.");
      return 0;
    }
    error("usage: twenty-first.mjs whoami | search --q \"...\" | install --ref user/slug --out <project dir>");
    return 1;
  } catch (err) {
    error(err.message);
    return err.code === "missing_key" || err.code === "quota" ? 1 : 1;
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  runCli().then((code) => process.exit(code));
}
