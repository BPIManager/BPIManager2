import { describe, expect, it } from "vitest";
import { formatFeedCursor, parseFeedCursor } from "@/lib/db/aggregates/rivalScores/feedCursor";

describe("feedCursor", () => {
  it("(lastPlayed, logId) を往復できる", () => {
    const raw = formatFeedCursor("2026-12-01T10:00:00.000Z", 42);
    expect(raw).toBe("2026-12-01T10:00:00.000Z|42");
    expect(parseFeedCursor(raw)).toEqual({ lastPlayed: new Date("2026-12-01T10:00:00.000Z"), logId: 42 });
  });
  it("旧形式（ISO のみ）は同時刻の行を落とさないよう logId を最大にする", () => {
    expect(parseFeedCursor("2026-12-01T10:00:00.000Z")?.logId).toBe(Number.MAX_SAFE_INTEGER);
  });
  it("不正な値や未指定は null", () => {
    expect(parseFeedCursor(undefined)).toBeNull();
    expect(parseFeedCursor("x|1")).toBeNull();
    expect(parseFeedCursor("2026-12-01T10:00:00.000Z|abc")).toBeNull();
  });
});
