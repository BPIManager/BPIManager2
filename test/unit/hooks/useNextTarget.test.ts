// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const KEY = "bpim2-next-target";
const load = async () => {
  vi.resetModules();
  return import("@/hooks/songs/useNextTarget");
};

beforeEach(() => localStorage.clear());

describe("useNextTarget", () => {
  it("既定は、BPI 対象曲が次の BPI、全曲一覧が次の DJ LEVEL", async () => {
    const { useNextTarget } = await load();
    expect(renderHook(() => useNextTarget("bpi")).result.current.mode).toBe(
      "bpi",
    );
    expect(renderHook(() => useNextTarget("all")).result.current.mode).toBe(
      "rank",
    );
  });

  it("変えると使っている場所へすぐ伝わり、読み直しても残る", async () => {
    const { useNextTarget, setNextTarget } = await load();
    const { result } = renderHook(() => useNextTarget("bpi"));
    act(() => setNextTarget("bpi", { mode: "customBpi", bpi: 70 }));
    expect(result.current).toMatchObject({ mode: "customBpi", bpi: 70 });

    const again = await load();
    const read = (s: "bpi" | "all") =>
      renderHook(() => again.useNextTarget(s)).result.current;
    expect(read("bpi")).toMatchObject({ mode: "customBpi", bpi: 70 });
    expect(read("all").mode).toBe("rank");
  });

  it.each([
    ["壊れた JSON", "{"],
    [
      "知らない種類と範囲外の値",
      '{"all":{"mode":"bpi","rate":500},"bpi":null}',
    ],
  ])("%s は既定に戻す", async (_name, raw) => {
    localStorage.setItem(KEY, raw);
    const { useNextTarget } = await load();
    const { result } = renderHook(() => useNextTarget("all"));
    expect(result.current).toMatchObject({ mode: "rank", rate: 95 });
  });
});
