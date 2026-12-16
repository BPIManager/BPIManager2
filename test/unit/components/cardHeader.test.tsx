// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";

afterEach(cleanup);

describe("CardHeader", () => {
  it("見出しを指定のレベルで出し、help があるときだけ ？ ボタンを出す", () => {
    const { rerender } = render(<CardHeader title="総合BPI" />);
    expect(
      screen.getByRole("heading", { level: 3, name: "総合BPI" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<CardHeader title="総合BPI" as="h2" help="説明" />);
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
    expect(screen.getByRole("button")).toBeTruthy();
  });
});
