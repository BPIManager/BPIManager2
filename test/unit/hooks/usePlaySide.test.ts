// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});
afterEach(() => vi.restoreAllMocks());

const load = async () => {
  const { setPlaySide, suggestPlaySide, usePlaySide } = await import("@/hooks/songs/usePlaySide");
  return { setPlaySide, suggestPlaySide, side: () => renderHook(() => usePlaySide()).result.current[0] };
};

it("サイドを選んだことがなければ、リンクのサイドで見せる", async () => {
  const { suggestPlaySide, side } = await load();
  suggestPlaySide("2P");
  expect(side()).toBe("2P");
});

it("保存できない環境でも、選んだサイドをリンクで上書きしない", async () => {
  const { setPlaySide, suggestPlaySide, side } = await load();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("QuotaExceeded");
  });
  setPlaySide("2P");
  suggestPlaySide("1P");
  expect(side()).toBe("2P");
});
