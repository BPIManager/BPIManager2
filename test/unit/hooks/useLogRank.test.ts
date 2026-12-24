// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useLogRank } from "@/hooks/batches/useLogRank";
import type { BatchDetailItem } from "@/types/logs/batchDetail";

const item = (songId: number, diff: number, isNew = false) =>
  ({
    songId,
    current: { exScore: 1000, bpi: 20 },
    previous: isNew ? null : { exScore: 900, bpi: 20 - diff },
    diff: { exScore: 100, bpi: diff },
  }) as unknown as BatchDetailItem;

const details = [item(1, 2), item(2, 35, true), item(3, 5)];
const ids = (songs: BatchDetailItem[]) => songs.map((s) => s.songId);

describe("useLogRank の新規除外", () => {
  it("伸び幅の順では初めから初プレイを除き、切り替えると含める", () => {
    const { result } = renderHook(() => useLogRank(details, "growth"));
    expect(ids(result.current.visibleSongs)).toEqual([3, 1]);
    act(() => result.current.setHideNewRecords(false));
    expect(ids(result.current.visibleSongs)).toEqual([2, 3, 1]);
  });

  it.each(["top", "overtake", "versionOvertake"] as const)(
    "%s では初めから含める",
    (type) => {
      const { result } = renderHook(() => useLogRank(details, type));
      expect(result.current.visibleSongs).toHaveLength(3);
    },
  );
});
