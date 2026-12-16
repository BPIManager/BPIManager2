// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";

const setWidth = (desktop: boolean) => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: desktop,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ResponsiveSheet", () => {
  it("PC 幅では Dialog として見出し・説明・本文・操作を出す", () => {
    setWidth(true);
    render(
      <ResponsiveSheet
        open
        title="ライバルの管理"
        description="選んでください"
        footer={<button>保存</button>}
      >
        <p>本文</p>
      </ResponsiveSheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "ライバルの管理" });
    expect(dialog.getAttribute("data-slot")).toBe("dialog-content");
    expect(screen.getByText("選んでください")).toBeTruthy();
    expect(screen.getByText("本文")).toBeTruthy();
    expect(screen.getByRole("button", { name: "保存" })).toBeTruthy();
  });

  it("スマホ幅では Drawer として出す", () => {
    setWidth(false);
    render(
      <ResponsiveSheet open title="ライバルの管理">
        <p>本文</p>
      </ResponsiveSheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "ライバルの管理" });
    expect(dialog.getAttribute("data-slot")).toBe("drawer-content");
  });

  it("閉じているときは何も出さない", () => {
    setWidth(true);
    render(
      <ResponsiveSheet open={false} title="ライバルの管理">
        <p>本文</p>
      </ResponsiveSheet>,
    );
    expect(screen.queryByText("本文")).toBeNull();
  });
});
