// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import PanelTabs from "@/components/ui/complex/navigation/panel-tabs";

afterEach(cleanup);

it("switches the visible panel while keeping tab semantics", () => {
  function Example() {
    const [value, setValue] = useState("tendency");
    return <PanelTabs label="譜面情報" visual="flat" value={value} onValueChange={setValue} items={[
      { value: "tendency", label: "傾向", panel: "傾向の内容" },
      { value: "pattern", label: "当たり譜面", panel: "当たり譜面の内容" },
    ]} />;
  }
  render(<Example />);
  expect(screen.getByRole("tab", { name: "傾向" }).getAttribute("aria-selected")).toBe("true");
  fireEvent.mouseDown(screen.getByRole("tab", { name: "当たり譜面" }), { button: 0, ctrlKey: false });
  expect(screen.getByRole("tab", { name: "当たり譜面" }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("tabpanel").textContent).toBe("当たり譜面の内容");
});
