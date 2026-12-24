// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import type { SongWithScore } from "@/types/songs/score";

const push = vi.fn();
const replace = vi.fn();
vi.mock("next/router", () => ({
  useRouter: () => ({ query: { levels: "11" }, isReady: true, push, replace }),
}));

const { useSongFilter } = await import("@/hooks/table/useSongFilter");
const { LocalListQueryProvider, useListQuery } =
  await import("@/contexts/songs/ListQueryContext");

const songs = Array.from(
  { length: 60 },
  (_, i) =>
    ({
      songId: i,
      title: `s${i}`,
      difficulty: "ANOTHER",
      difficultyLevel: i < 45 ? 12 : 11,
      bpm: "150",
      releasedVersion: 30,
      exScore: 1000 + i,
      bpi: i,
      clearState: null,
    }) as unknown as SongWithScore,
);

const wrapper = ({ children }: { children: ReactNode }) => (
  <LocalListQueryProvider initialQuery={{ levels: "12", version: "34" }}>
    {children}
  </LocalListQueryProvider>
);

describe("LocalListQueryProvider の中の useSongFilter", () => {
  it("渡した条件で絞り込み、変更もページ送りも URL を変えない", () => {
    const { result } = renderHook(
      () => ({ filter: useSongFilter(songs), list: useListQuery() }),
      { wrapper },
    );
    expect(result.current.filter.totalCount).toBe(45);

    act(() => result.current.filter.setPage(2));
    expect(result.current.filter.page).toBe(2);

    act(() => result.current.filter.updateParams({ levels: [11] }));
    expect(result.current.filter.totalCount).toBe(15);
    expect(result.current.filter.page).toBe(1);

    act(() => result.current.list.changeVersion("33"));
    expect(result.current.list.query).toMatchObject({
      version: "33",
      levels: "11",
    });

    expect(push).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
