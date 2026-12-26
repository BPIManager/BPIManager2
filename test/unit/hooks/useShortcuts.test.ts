// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useShortcuts } from "@/hooks/dashboard/useShortcuts";

const KEY = "bpim2_dashboard_shortcuts";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("useShortcuts", () => {
  it("選んだ枠の中身を替えて次の枠へ進み、保存する", () => {
    const { result } = renderHook(() => useShortcuts());
    act(() => result.current.choose("songs"));
    expect(result.current.ids).toEqual(["songs", "scoreLog", "rivals"]);
    expect(result.current.slot).toBe(1);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(["songs", "scoreLog", "rivals"]);
  });

  it("ほかの枠にあるものを選んだら入れ替える", () => {
    const { result } = renderHook(() => useShortcuts());
    act(() => result.current.choose("rivals"));
    expect(result.current.ids).toEqual(["rivals", "scoreLog", "songList"]);
  });

  it("保存した並びを読み、初期設定に戻せる", () => {
    localStorage.setItem(KEY, JSON.stringify(["goals", "songs", "arena"]));
    const { result } = renderHook(() => useShortcuts());
    expect(result.current.ids).toEqual(["goals", "songs", "arena"]);
    act(() => result.current.reset());
    expect(result.current.ids).toEqual(["songList", "scoreLog", "rivals"]);
  });

  it.each(["{", "[]", '["goals","goals","songs"]', '["goals","songs","gone"]'])("壊れた値 %s は初期設定にする", (saved) => {
    localStorage.setItem(KEY, saved);
    expect(renderHook(() => useShortcuts()).result.current.ids).toEqual(["songList", "scoreLog", "rivals"]);
  });
});
