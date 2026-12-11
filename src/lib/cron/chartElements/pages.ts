import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { decodeSjis } from "@bpim/textage";
import { fetchTextage } from "@/lib/subhandlers/textage/proxy";

/** 取得したページの置き場所。一度取ったページは取り直さない */
const CACHE_DIR = process.env.TEXTAGE_CACHE_DIR ?? path.join(process.cwd(), ".cache", "textage");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const decode = (b: Buffer) => decodeSjis(new Uint8Array(b).buffer);

/**
 * 譜面ページを読む関数を作る。保存済みならそれを使い、なければ textage から取って保存する。
 * @param limit 新しく取りに行くページ数の上限
 * @param delayMs 取りに行く間隔（ms）
 */
export function createPageLoader(limit: number, delayMs: number) {
  let fetched = 0;
  return async (page: string): Promise<string | null> => {
    const file = path.join(CACHE_DIR, page);
    const saved = await readFile(file).catch(() => null);
    if (saved) return decode(saved);
    if (fetched >= limit) return null;
    if (fetched++ > 0) await sleep(delayMs);
    const res = await fetchTextage(["score", ...page.split("/")]);
    if (!res.ok) return null;
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, res.body);
    return decode(res.body);
  };
}
