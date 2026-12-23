// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SongWithScore } from "@/types/songs/score";
import { setPlaySide } from "@/hooks/songs/usePlaySide";

let query: Record<string, string> = {};
let loaded = true;
const enabledCalls: boolean[] = [];
const items = [{ title: "a", difficulty: "ANOTHER", "1P": ["正規"], "2P": ["MIRROR"] }];

vi.mock("next/router", () => ({ useRouter: () => ({ query, isReady: true, push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/hooks/songs/useRecommendedPlayOptions", () => ({
  useRecommendedPlayOptions: (enabled: boolean) => {
    enabledCalls.push(enabled);
    return { items: enabled && loaded ? items : undefined, error: undefined, isLoading: enabled && !loaded };
  },
}));

const { useSongFilter } = await import("@/hooks/table/useSongFilter");

const data = ["a", "b"].map((title, songId) => ({ songId, title, difficulty: "ANOTHER", difficultyLevel: 12, bpm: "150" })) as unknown as SongWithScore[];
const render = () => renderHook(() => useSongFilter(data)).result;

beforeEach(() => {
  loaded = true;
  enabledCalls.length = 0;
  act(() => setPlaySide("1P"));
});

describe("useSongFilter 推奨オプション", () => {
  it("共通のプレーサイドの推奨で絞り、サイドを変えるとすぐ反映する", () => {
    query = { levels: "12", playOptions: "MIRROR" };
    const result = render();
    expect(result.current.totalCount).toBe(0);
    act(() => setPlaySide("2P"));
    expect(result.current.displaySongs.map((s) => s.title)).toEqual(["a"]);
  });

  it("選んでいなければ取得も絞り込みもしない。知らない値は無視する", () => {
    query = { levels: "12", playOptions: "H-RANDOM" };
    const result = render();
    expect(result.current.params.playOptions).toEqual([]);
    expect(result.current.totalCount).toBe(2);
    expect(enabledCalls).not.toContain(true);
  });

  it("取得中は isFilterLoading を返す", () => {
    loaded = false;
    query = { levels: "12", playOptions: "正規" };
    expect(render().current.isFilterLoading).toBe(true);
  });
});
