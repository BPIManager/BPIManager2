// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SearchField from "@/components/ui/complex/form/search-field/search-field";

afterEach(cleanup);

describe("SearchField", () => {
  it("入力を通知し、値があるときだけ消去ボタンを出す", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SearchField value="" onChange={onChange} label="楽曲名で検索" />,
    );
    expect(screen.queryByRole("button")).toBeNull();

    fireEvent.change(screen.getByRole("searchbox", { name: "楽曲名で検索" }), {
      target: { value: "冥" },
    });
    expect(onChange).toHaveBeenLastCalledWith("冥");

    rerender(
      <SearchField value="冥" onChange={onChange} label="楽曲名で検索" />,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onChange).toHaveBeenLastCalledWith("");
  });
});
