// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const KEY = "bpim2-share-settings";
const DEFAULTS = {
  tab: "day",
  order: "top",
  shape: "wide",
  showRadar: true,
  showName: true,
  topPeriod: "month",
  target: "summary",
};
const load = async () => {
  vi.resetModules();
  return import("@/hooks/share/useShareSettings");
};

beforeEach(() => localStorage.clear());

describe("useShareSettings", () => {
  it("選んだ内容は、読み直しても残る", async () => {
    const { useShareSettings, setShareSettings } = await load();
    const { result } = renderHook(() => useShareSettings());
    expect(result.current).toEqual(DEFAULTS);
    act(() => setShareSettings({ showRadar: false }));
    act(() => setShareSettings({ shape: "long" }));
    const expected = { ...DEFAULTS, showRadar: false, shape: "long" };
    expect(result.current).toEqual(expected);

    const again = await load();
    expect(renderHook(() => again.useShareSettings()).result.current).toEqual(
      expected,
    );
  });

  it.each([
    ["壊れた JSON", "{", DEFAULTS],
    ["null", "null", DEFAULTS],
    [
      "一部だけ知らない値",
      JSON.stringify({ shape: "round", showRadar: "no", order: "growth" }),
      { ...DEFAULTS, order: "growth" },
    ],
  ])("%s は、その項目だけ既定に戻す", async (_, raw, expected) => {
    localStorage.setItem(KEY, raw);
    const { useShareSettings } = await load();
    expect(renderHook(() => useShareSettings()).result.current).toEqual(
      expected,
    );
  });
});
