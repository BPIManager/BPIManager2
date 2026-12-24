// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";

const OPTIONS = [
  { value: "day", label: "日" },
  { value: "week", label: "週" },
  { value: "season", label: "シーズン" },
] as const;

describe("SegmentedControl", () => {
  afterEach(cleanup);

  it("選択中の項目だけ aria-checked で、Tab で止まるのも選択中の項目だけ", () => {
    render(
      <SegmentedControl
        options={OPTIONS}
        value="week"
        onChange={() => {}}
        label="期間"
      />,
    );
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual([
      "false",
      "true",
      "false",
    ]);
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
    expect(screen.getByRole("radiogroup", { name: "期間" })).toBeTruthy();
  });

  it("クリックで値を通知する", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        options={OPTIONS}
        value="day"
        onChange={onChange}
        label="期間"
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "シーズン" }));
    expect(onChange).toHaveBeenCalledWith("season");
  });

  it("矢印キーで前後の項目へ移り、端では反対側へ回る", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        options={OPTIONS}
        value="day"
        onChange={onChange}
        label="期間"
      />,
    );
    const first = screen.getByRole("radio", { name: "日" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    expect(onChange.mock.calls).toEqual([["week"], ["season"]]);
  });

  it("iconOnly ではラベルを読み上げ名に回す", () => {
    const Icon = () => <svg />;
    render(
      <SegmentedControl
        options={[{ value: "bar", label: "棒グラフ", icon: Icon }]}
        value="bar"
        onChange={() => {}}
        label="種類"
        iconOnly
      />,
    );
    const radio = screen.getByRole("radio", { name: "棒グラフ" });
    expect(radio.textContent).toBe("");
  });

  it("more にまとめた選択肢はメニューから選べ、選んだ名前がボタンに出る", async () => {
    const onChange = vi.fn();
    const more = { label: "その他", options: [{ value: "year", label: "年" }] };
    const { rerender } = render(
      <SegmentedControl<string> options={OPTIONS} value="day" onChange={onChange} label="期間" more={more} />,
    );
    const trigger = screen.getByRole("radio", { name: "その他" });
    expect(trigger.getAttribute("aria-checked")).toBe("false");
    fireEvent.keyDown(trigger, { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "年" }));
    expect(onChange).toHaveBeenCalledWith("year");

    rerender(<SegmentedControl<string> options={OPTIONS} value="year" onChange={onChange} label="期間" more={more} />);
    const picked = await screen.findByRole("radio", { name: "年" });
    expect(picked.getAttribute("aria-checked")).toBe("true");
    expect(picked.tabIndex).toBe(0);
    fireEvent.keyDown(picked, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("day");
  });

  it("more の選択肢が空ならボタンを出さない", () => {
    render(<SegmentedControl options={OPTIONS} value="day" onChange={() => {}} label="期間" more={{ label: "その他", options: [] }} />);
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });
});
