import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cachedLoad } from "@/lib/cache/cachedLoad";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("cachedLoad", () => {
  it("期限までは同じ結果を返し、期限が過ぎるか clear すると読み直す", async () => {
    const load = vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(2).mockResolvedValueOnce(3);
    const cache = cachedLoad(load, 1000);
    expect(await Promise.all([cache.get(), cache.get()])).toEqual([1, 1]);
    vi.advanceTimersByTime(1000);
    expect(await cache.get()).toBe(2);
    cache.clear();
    expect(await cache.get()).toBe(3);
  });

  it("失敗した結果は持たず、次の呼び出しで読み直す", async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error("x")).mockResolvedValueOnce(1);
    const cache = cachedLoad(load, 1000);
    await expect(cache.get()).rejects.toThrow("x");
    expect(await cache.get()).toBe(1);
  });
});
