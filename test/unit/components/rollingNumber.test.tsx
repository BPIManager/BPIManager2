// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";

const strips = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("[data-capture-no-anim]")].map(
    (el) => el.style.transform,
  );

describe("RollingNumber", () => {
  afterEach(cleanup);

  it("読み上げには値をそのまま 1 つだけ出す", () => {
    render(<RollingNumber value="38.42" />);
    const el = screen.getByText("38.42");
    expect(el.closest("[aria-hidden]")).toBeNull();
  });

  it("各桁を、その数字が見える位置までずらす", () => {
    const { container } = render(<RollingNumber value="-15.07" />);
    expect(strips(container)).toEqual([
      "translateY(-10%)",
      "translateY(-50%)",
      "translateY(-0%)",
      "translateY(-70%)",
    ]);
  });

  it("桁数が変わっても、同じ位の要素を使い続ける", () => {
    const { container, rerender } = render(<RollingNumber value="9.86" />);
    const last = [...container.querySelectorAll("[data-capture-no-anim]")].at(
      -1,
    );
    rerender(<RollingNumber value="112.05" />);
    expect(
      [...container.querySelectorAll("[data-capture-no-anim]")].at(-1),
    ).toBe(last);
  });
});
