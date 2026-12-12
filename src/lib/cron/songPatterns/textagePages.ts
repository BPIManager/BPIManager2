import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { decodeSjis, TEXTAGE_ORIGIN } from "@bpim/textage";

/**
 * textage の譜面ページ（score/ 以下のパス）を読む関数を作る。一度取ったページは cacheDir に Shift_JIS のまま保存して使い回し、
 * textage へ取りに行くときは前回から delayMs 空ける（個人運営のサイトに負担をかけないため）
 */
export function createCachedTextageLoader(cacheDir: string, delayMs: number): (path: string) => Promise<string> {
  let lastFetch = 0;
  return async (path) => {
    const file = join(cacheDir, path);
    const cached = await readFile(file).catch(() => null);
    if (cached) return decodeSjis(new Uint8Array(cached).buffer);
    await new Promise((r) => setTimeout(r, Math.max(0, lastFetch + delayMs - Date.now())));
    lastFetch = Date.now();
    const res = await fetch(`${TEXTAGE_ORIGIN}score/${path}`);
    if (!res.ok) throw new Error(`textage ${res.status} ${path}`);
    const bytes = await res.arrayBuffer();
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, new Uint8Array(bytes));
    return decodeSjis(bytes);
  };
}
