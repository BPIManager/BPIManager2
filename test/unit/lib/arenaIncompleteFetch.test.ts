import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/db/domains/users", () => ({ usersRepo: {} }));
vi.mock("@/lib/db/domains/arenaHistory", () => ({}));

const { isIncompleteArenaFetch } = await import("@/lib/cron/arena/distribution");

describe("isIncompleteArenaFetch", () => {
  it("取得件数が 0 のときは不完全とみなすこと", () => {
    expect(isIncompleteArenaFetch(0, null)).toBe(true);
    expect(isIncompleteArenaFetch(0, 10000)).toBe(true);
  });

  it("前回の半分未満なら不完全、それ以上なら完全とみなすこと", () => {
    expect(isIncompleteArenaFetch(4999, 10000)).toBe(true);
    expect(isIncompleteArenaFetch(5000, 10000)).toBe(false);
  });

  it("前回の記録が無いときは件数があれば完全とみなすこと", () => {
    expect(isIncompleteArenaFetch(10, null)).toBe(false);
  });
});
