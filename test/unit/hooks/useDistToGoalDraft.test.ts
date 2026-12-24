// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDistToGoalDraft } from "@/hooks/metrics/useDistToGoalDraft";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("useDistToGoalDraft", () => {
  it("開いただけでは親へ何も渡さない", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useDistToGoalDraft(30, onChange));
    act(() => void vi.advanceTimersByTime(1000));
    expect(onChange).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ draftDiff: "30", isPending: false });
  });

  it("続けて入力したら、止まってから最後の値だけを渡す", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useDistToGoalDraft(undefined, onChange));
    act(() => result.current.setDraftDiff("1"));
    act(() => void vi.advanceTimersByTime(300));
    act(() => result.current.setDraftDiff("12"));
    expect(result.current.isPending).toBe(true);
    act(() => void vi.advanceTimersByTime(399));
    expect(onChange).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(onChange.mock.calls).toEqual([[12]]);
    expect(result.current.isPending).toBe(false);
  });

  it("空にしたら絞り込みなし、負の値は 0 にする", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useDistToGoalDraft(5, onChange));
    for (const v of [" ", "-3"]) {
      act(() => result.current.setDraftDiff(v));
      act(() => void vi.advanceTimersByTime(400));
    }
    expect(onChange.mock.calls).toEqual([[undefined], [0]]);
  });

  it("入力の途中で閉じたら渡さない", () => {
    const onChange = vi.fn();
    const { result, unmount } = renderHook(() => useDistToGoalDraft(5, onChange));
    act(() => result.current.setDraftDiff("9"));
    unmount();
    vi.advanceTimersByTime(1000);
    expect(onChange).not.toHaveBeenCalled();
  });
});
