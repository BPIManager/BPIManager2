// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SearchInput from "@/components/partials/common/UserList/Filter/searchInput";
import { FilterSearchInput } from "@/components/partials/common/ListControls/FilterControls";

vi.mock("@/hooks/common/useTranslation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("shared search fields", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("keeps in-progress rival input when the URL changes, and searches after 500ms", () => {
    const onSearch = vi.fn();
    const { rerender } = render(<SearchInput initialValue="old" onSearch={onSearch} />);
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    input.focus();
    fireEvent.change(input, { target: { value: "typing" } });
    rerender(<SearchInput initialValue="from-url" onSearch={onSearch} />);
    expect(input.value).toBe("typing");
    act(() => vi.advanceTimersByTime(500));
    expect(onSearch).toHaveBeenCalledWith("typing");
  });

  it("debounces score search and synchronizes external resets", () => {
    const onChange = vi.fn();
    const { rerender } = render(<FilterSearchInput value="" onChange={onChange} />);
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "song" } });
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(500));
    expect(onChange).toHaveBeenCalledWith("song");
    rerender(<FilterSearchInput value="reset" onChange={onChange} />);
    expect(input.value).toBe("reset");
  });
});
