/**
 * docs/codemap.md を生成する。API ルート → subhandler → 呼び出し元（hooks/services 等）と、
 * src/lib/db の公開関数 → 呼び出し元の対応表。locator サブエージェントの起点に使う。
 * 実行: pnpm gen-codemap
 */
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, dirname, posix } from "node:path";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..", "..");
const SRC = join(ROOT, "src");
const API_DIR = join(SRC, "pages", "api");
const DB_DIR = join(SRC, "lib", "db");
const OUT = join(ROOT, "docs", "codemap.md");
const MAX_CALLERS = 6;

const rel = (abs: string) => relative(ROOT, abs).split("\\").join("/");
const short = (abs: string) => rel(abs).replace(/^src\//, "");

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx)$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name)) acc.push(p);
  }
  return acc;
}

const allFiles = walk(SRC).sort();
const contents = new Map(allFiles.map((f) => [f, readFileSync(f, "utf8")]));

/** import 指定子を src 配下の実ファイルへ解決する（@/ エイリアスと相対パスのみ） */
function resolveImport(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = join(dirname(from), spec);
  else return null;
  for (const cand of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
    if (existsSync(cand) && statSync(cand).isFile()) return cand;
  }
  return null;
}

type ImportEntry = { names: string[]; target: string };

function parseImports(file: string): ImportEntry[] {
  const src = contents.get(file) ?? "";
  const out: ImportEntry[] = [];
  const re = /import\s+(type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  for (const m of src.matchAll(re)) {
    if (m[1]) continue;
    const target = resolveImport(file, m[3]);
    if (!target) continue;
    const names: string[] = [];
    const braces = m[2].match(/\{([\s\S]*)\}/);
    if (braces) {
      for (const part of braces[1].split(",")) {
        const t = part.trim().replace(/^type\s+/, "");
        if (!t || part.trim().startsWith("type ")) continue;
        names.push(t.split(/\s+as\s+/)[0].trim());
      }
    }
    const def = m[2].replace(/\{[\s\S]*\}/, "").replace(/,/g, "").trim();
    if (def && !def.startsWith("*")) names.push("default");
    out.push({ names, target });
  }
  return out;
}

const importsByFile = new Map(allFiles.map((f) => [f, parseImports(f)]));

// ---------- API ルート ----------

function routeUrl(file: string): string {
  const r = relative(join(SRC, "pages"), file).split("\\").join("/").replace(/\.tsx?$/, "").replace(/\/index$/, "");
  return `/${r}`;
}

function normalizeCallUrl(raw: string): string | null {
  const url = raw
    .replace(/\$\{API_PREFIX\}/g, "/api/v1")
    .replace(/\$\{API_V2_PREFIX\}/g, "/api/v2")
    .replace(/\$\{[^}]*\}/g, "*")
    .split("?")[0]
    .replace(/\/$/, "");
  return url.startsWith("/api/") ? url : null;
}

function matchScore(route: string, call: string): number {
  const rs = route.split("/");
  const cs = call.split("/");
  let score = 0;
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i];
    if (r.startsWith("[...") || r.startsWith("[[...")) return cs.length >= i ? score : -1;
    const c = cs[i];
    if (c === undefined) return -1;
    if (r.startsWith("[")) continue;
    if (c === r) score += 2;
    else if (c === "*") score += 0;
    else return -1;
  }
  return cs.length === rs.length ? score : -1;
}

const routes = allFiles.filter((f) => f.startsWith(API_DIR + "/")).map((f) => ({ file: f, url: routeUrl(f) }));
const callersByRoute = new Map<string, Set<string>>();
const callerSources = allFiles.filter((f) => !f.startsWith(API_DIR + "/") && !f.startsWith(join(SRC, "lib") + "/"));
const literalRe = /`([^`]*\/api\/[^`]*|\$\{API_(?:V2_)?PREFIX\}[^`]*)`|"(\/api\/[^"]*)"|'(\/api\/[^']*)'/g;

for (const f of callerSources) {
  for (const m of (contents.get(f) ?? "").matchAll(literalRe)) {
    const url = normalizeCallUrl(m[1] ?? m[2] ?? m[3]);
    if (!url) continue;
    let best: { file: string; score: number } | null = null;
    for (const r of routes) {
      const s = matchScore(r.url, url);
      if (s >= 0 && (!best || s > best.score)) best = { file: r.file, score: s };
    }
    if (!best) continue;
    if (!callersByRoute.has(best.file)) callersByRoute.set(best.file, new Set());
    callersByRoute.get(best.file)!.add(short(f));
  }
}

function fmtList(items: string[]): string {
  if (items.length === 0) return "—";
  const head = items.slice(0, MAX_CALLERS).map((s) => `\`${s}\``).join(", ");
  return items.length > MAX_CALLERS ? `${head} 他${items.length - MAX_CALLERS}件` : head;
}

const apiLines: string[] = [];
for (const r of routes) {
  const subs = (importsByFile.get(r.file) ?? [])
    .filter((i) => i.target.includes("/lib/subhandlers/") || i.target.includes("/lib/db/"))
    .map((i) => `${short(i.target).replace(/\/index\.ts$/, "").replace(/\.ts$/, "")}{${i.names.join(",")}}`);
  const callers = [...(callersByRoute.get(r.file) ?? [])].sort();
  apiLines.push(`- \`${r.url}\` (${short(r.file)}) → ${subs.length ? subs.join(" ") : "—"} ← ${fmtList(callers)}`);
}

// ---------- src/lib/db ----------

const dbFiles = allFiles.filter((f) => f.startsWith(DB_DIR + "/"));
const importersOf = new Map<string, { file: string; names: string[] }[]>();
for (const [file, imps] of importsByFile) {
  for (const imp of imps) {
    if (!imp.target.startsWith(DB_DIR + "/")) continue;
    if (!importersOf.has(imp.target)) importersOf.set(imp.target, []);
    importersOf.get(imp.target)!.push({ file, names: imp.names });
  }
}

function exportsOf(file: string): string[] {
  const src = contents.get(file) ?? "";
  const names = new Set<string>();
  for (const m of src.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+(\w+)/gm)) names.add(m[1]);
  if (/^export\s+default\b/m.test(src)) names.add("default");
  return [...names];
}

const dbLines: string[] = [];
let currentGroup = "";
for (const f of dbFiles) {
  const exps = exportsOf(f);
  if (exps.length === 0) continue;
  const group = posix.dirname(short(f).replace(/^lib\/db\//, "")).split("/")[0];
  if (group !== currentGroup) {
    currentGroup = group;
    dbLines.push("", `### ${group === "." ? "lib/db" : group}`);
  }
  dbLines.push(`- \`${short(f)}\``);
  const importers = importersOf.get(f) ?? [];
  for (const name of exps) {
    const users = importers.filter((i) => i.names.includes(name));
    const methods = new Map<string, Set<string>>();
    for (const u of users) {
      for (const m of (contents.get(u.file) ?? "").matchAll(new RegExp(`\\b${name}\\.(\\w+)\\s*\\(`, "g"))) {
        if (!methods.has(m[1])) methods.set(m[1], new Set());
        methods.get(m[1])!.add(short(u.file));
      }
    }
    if (methods.size === 0) {
      dbLines.push(`  - \`${name}\` ← ${fmtList(users.map((u) => short(u.file)).sort())}`);
      continue;
    }
    dbLines.push(`  - \`${name}\``);
    for (const [method, files] of [...methods].sort(([a], [b]) => a.localeCompare(b))) {
      dbLines.push(`    - \`.${method}\` ← ${fmtList([...files].sort())}`);
    }
  }
}

const md = [
  "# コードマップ（自動生成）",
  "",
  "`pnpm gen-codemap` で再生成する。手で編集しない。呼び出し元の抽出は文字列リテラル・import の静的解析による近似で、動的に組み立てた URL などは漏れる。",
  "",
  "## API ルート",
  "",
  "形式: `URL` (ルートファイル) → 呼んでいる subhandler / db モジュール{import名} ← 呼び出し元（hooks・services・components 等）",
  "",
  ...apiLines,
  "",
  "## src/lib/db の公開関数と呼び出し元",
  "",
  "リポジトリオブジェクトはメソッド単位（`.method`）で呼び出し元を示す。",
  ...dbLines,
  "",
].join("\n");

writeFileSync(OUT, md);
console.log(`wrote ${rel(OUT)} (${apiLines.length} routes, ${dbFiles.length} db files)`);
