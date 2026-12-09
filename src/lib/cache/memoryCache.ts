/**
 * モジュールスコープの Map による簡易メモリキャッシュ。TTL や有効性判定は用途ごとに異なるため持たず、呼び出し側が判断する。
 * maxEntries を超えたら、最後に使われてから最も時間がたったものから捨てる。
 */
export class MemoryCache<K, V> {
  private readonly store = new Map<K, V>();

  constructor(private readonly maxEntries: number = Infinity) {}

  get(key: K): V | undefined {
    const value = this.store.get(key);
    if (value === undefined) return undefined;
    // Map は挿入順を保つので、入れ直して「最近使った」側へ移す
    this.store.delete(key);
    this.store.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    this.store.delete(key);
    this.store.set(key, value);
    while (this.store.size > this.maxEntries) {
      const oldest = this.store.keys().next().value as K;
      this.store.delete(oldest);
    }
  }

  delete(key: K): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}
