// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";
import { useLayoutConfig } from "@/hooks/dashboard/useLayoutConfig";
import { ALL_WIDGET_IDS, DEFAULT_LAYOUT_CONFIG } from "@/types/dashboard/layout";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const load = (widgets: unknown[]) => {
  localStorage.setItem("bpim2_dashboard_layout_v2", JSON.stringify({ version: 2, mainCols: 1, widgets }));
  return renderHook(() => useLayoutConfig()).result.current.config;
};

describe("useLayoutConfig", () => {
  it("今は無いカード（currentBpi）を外し、ほかの設定と並び順は残す", () => {
    const [first, ...rest] = [...DEFAULT_LAYOUT_CONFIG.widgets].reverse();
    const saved = [{ ...first, visible: false }, { id: "currentBpi", visible: true, section: "main", width: "half" }, ...rest];
    const config = load(saved);
    expect(config.widgets).toEqual([{ ...first, visible: false }, ...rest]);
    expect(config.mainCols).toBe(1);
  });

  it("保存した後に増えたカードを足す", () => {
    const config = load(DEFAULT_LAYOUT_CONFIG.widgets.filter((w) => w.id !== "radar"));
    expect(config.widgets.map((w) => w.id)).toEqual([...ALL_WIDGET_IDS]);
  });
});
