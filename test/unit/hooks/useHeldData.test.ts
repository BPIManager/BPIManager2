// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useHeldData } from "@/hooks/common/useHeldData";

type Props = { data?: number; isLoading: boolean; owner?: string };
const setup = (initialProps: Props) =>
  renderHook((p: Props) => useHeldData(p.data, p.isLoading, p.owner), {
    initialProps,
  });

describe("useHeldData", () => {
  it("取り直す間は前の値を返し、届いたら新しい値に替える", () => {
    const { result, rerender } = setup({
      data: 1,
      isLoading: false,
      owner: "a",
    });
    expect(result.current).toEqual({ data: 1, isStale: false });
    rerender({ isLoading: true, owner: "a" });
    expect(result.current).toEqual({ data: 1, isStale: true });
    rerender({ data: 2, isLoading: false, owner: "a" });
    expect(result.current).toEqual({ data: 2, isStale: false });
  });

  it("別のユーザーに変わったら、前のユーザーの値を出さない", () => {
    const { result, rerender } = setup({
      data: 1,
      isLoading: false,
      owner: "a",
    });
    rerender({ isLoading: true, owner: "b" });
    expect(result.current).toEqual({ data: undefined, isStale: false });
  });

  it("取得に失敗して読み込みが終わったら、前の値を出さない", () => {
    const { result, rerender } = setup({
      data: 1,
      isLoading: false,
      owner: "a",
    });
    rerender({ isLoading: false, owner: "a" });
    expect(result.current).toEqual({ data: undefined, isStale: false });
  });
});
