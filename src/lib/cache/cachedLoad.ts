/** 読み込みの結果を ttlMs の間プロセス内に持つ。同時に呼ばれても読み込みは 1 回で、失敗した結果は持たない */
export function cachedLoad<T>(load: () => Promise<T>, ttlMs: number): { get: () => Promise<T>; clear: () => void } {
  let cache: { data: Promise<T>; at: number } | null = null;
  return {
    get() {
      if (cache && Date.now() - cache.at < ttlMs) return cache.data;
      const entry = { data: load(), at: Date.now() };
      cache = entry;
      entry.data.catch(() => {
        if (cache === entry) cache = null;
      });
      return entry.data;
    },
    clear() {
      cache = null;
    },
  };
}
