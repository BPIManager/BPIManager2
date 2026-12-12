import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { decodeSjis } from "@bpim/textage";
import { fetchTextage } from "@/lib/subhandlers/textage/proxy";

/** 取得したページの置き場所。一度取ったページは取り直さない */
const CACHE_DIR = process.env.TEXTAGE_CACHE_DIR ?? path.join(process.cwd(), ".cache", "textage");
/** textage になかった（404）ページと日時。毎週の取得枠を、取れないページで使い切らないために残す */
const FAILED_FILE = path.join(CACHE_DIR, "_failed.json");
/** 取れなかったページを取り直すまでの日数 */
const RETRY_DAYS = 28;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const decode = (b: Buffer) => decodeSjis(new Uint8Array(b).buffer);

/** ページの中身か、読めなかった理由 */
export type PageResult = { html: string } | { reason: string };

type Failed = Record<string, { at: string; status: number }>;

async function readFailed(): Promise<Failed> {
  const text = await readFile(FAILED_FILE, "utf8").catch(() => null);
  return text ? (JSON.parse(text) as Failed) : {};
}

/**
 * 譜面ページを読む関数を作る。保存済みならそれを使い、なければ textage から取って保存する。
 * @param limit 新しく取りに行くページ数の上限
 * @param delayMs 取りに行く間隔（ms）
 */
export function createPageLoader(limit: number, delayMs: number) {
  let fetched = 0;
  const failed = readFailed();
  return async (page: string): Promise<PageResult> => {
    const file = path.join(CACHE_DIR, page);
    const saved = await readFile(file).catch(() => null);
    if (saved) return { html: decode(saved) };
    const miss = (await failed)[page];
    if (miss && Date.now() - Date.parse(miss.at) < RETRY_DAYS * 86_400_000) {
      return { reason: `譜面ページを取れない（${miss.at.slice(0, 10)} に HTTP ${miss.status}。${RETRY_DAYS} 日後に取り直す）` };
    }
    if (fetched >= limit) return { reason: `今回の取得上限（${limit} ページ）に達した` };
    if (fetched++ > 0) await sleep(delayMs);
    const res = await fetchTextage(["score", ...page.split("/")]);
    if (!res.ok && res.status !== 404) return { reason: `譜面ページを取れない（HTTP ${res.status}）` };
    if (!res.ok) {
      const all = await failed;
      all[page] = { at: new Date().toISOString(), status: res.status };
      await mkdir(CACHE_DIR, { recursive: true });
      await writeFile(FAILED_FILE, JSON.stringify(all, null, 1));
      return { reason: `譜面ページを取れない（HTTP ${res.status}）` };
    }
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, res.body);
    return { html: decode(res.body) };
  };
}
