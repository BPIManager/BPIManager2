// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Import, Settings } from "lucide-react";
import { afterEach, expect, it, vi } from "vitest";
import EmptyState from "@/components/ui/complex/status/empty-state";

afterEach(cleanup);

it("shows each detailed action as a row with its icon, title and caption", () => {
  const onClick = vi.fn();
  render(
    <EmptyState
      title="スコアがありません"
      animationSrc="/lottie/ghost.json"
      actions={[
        { label: "新規インポート", caption: "公式サイトから登録", icon: Import, href: "/import" },
        { label: "データを移行", caption: "旧サービスから引き継ぎ", icon: Settings, onClick },
      ]}
    />,
  );

  const link = screen.getByRole("link", { name: "新規インポート" });
  const button = screen.getByRole("button", { name: "データを移行" });
  expect(link.getAttribute("href")).toBe("/import");
  expect(link.parentElement?.className).toContain("flex-col");
  expect(link.className).toContain("w-full");
  expect(link.className).not.toContain("flex-col");
  expect([...link.children].map((child) => child.tagName.toLowerCase())).toEqual(["svg", "span", "span"]);
  expect(link.getAttribute("aria-describedby")).toBe(link.children[2].id);
  expect(button.className).toContain("w-full");
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});
