import { describe, expect, it } from "vitest";
import { fillRows } from "@/utils/dashboard/fillRows";
import type { WidgetConfig } from "@/types/dashboard/layout";

const run = (widths: string) =>
  fillRows(
    [...widths].map(
      (w): WidgetConfig => ({ id: "activity", visible: true, section: "main", width: w === "F" ? "full" : "half" }),
    ),
  )
    .map((w) => (w.width === "full" ? "F" : "h"))
    .join("");

describe("fillRows", () => {
  it.each([
    ["", ""],
    ["hh", "hh"],
    ["h", "F"],
    ["hhh", "hhF"],
    ["hF", "FF"],
    ["hhFhFhh", "hhFFFhh"],
    ["hhhhhF", "hhhhFF"],
  ])("%s は %s になる", (before, after) => {
    expect(run(before)).toBe(after);
  });
});
