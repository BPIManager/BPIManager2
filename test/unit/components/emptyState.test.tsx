// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";

afterEach(cleanup);

describe("EmptyState", () => {
  it("見出し・説明・操作を表示する", () => {
    render(
      <EmptyState
        title="スコアがありません"
        description="取り込んでください"
        action={<button>取り込む</button>}
      />,
    );
    expect(screen.getByText("スコアがありません")).toBeTruthy();
    expect(screen.getByText("取り込んでください")).toBeTruthy();
    expect(screen.getByRole("button", { name: "取り込む" })).toBeTruthy();
  });
});
