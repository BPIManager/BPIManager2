import { describe, it, expect } from "vitest";
import { MemoryCache } from "@/lib/cache/memoryCache";

describe("MemoryCache", () => {
  it("上限を指定しなければ件数で捨てないこと", () => {
    const cache = new MemoryCache<number, number>();
    for (let i = 0; i < 1000; i++) cache.set(i, i);
    expect(cache.get(0)).toBe(0);
    expect(cache.get(999)).toBe(999);
  });

  it("上限を超えたら最後に使われてから最も時間がたったものを捨てること", () => {
    const cache = new MemoryCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.get("a"); // a を最近使った側へ
    cache.set("c", 3);
    expect(cache.get("b")).toBeUndefined();
    expect(cache.get("a")).toBe(1);
    expect(cache.get("c")).toBe(3);
  });

  it("同じキーを入れ直しても件数が増えないこと", () => {
    const cache = new MemoryCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("a", 10);
    expect(cache.get("a")).toBe(10);
    expect(cache.get("b")).toBe(2);
  });

  it("delete で指定したキーだけ消えること", () => {
    const cache = new MemoryCache<string, number>();
    cache.set("a", 1);
    cache.set("b", 2);
    cache.delete("a");
    expect(cache.get("a")).toBeUndefined();
    expect(cache.get("b")).toBe(2);
  });

  it("clear で全件消えること", () => {
    const cache = new MemoryCache<string, number>(2);
    cache.set("a", 1);
    cache.clear();
    expect(cache.get("a")).toBeUndefined();
  });
});
