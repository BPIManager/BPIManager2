import { describe, expect, it } from "vitest";
import {
  buildChartSeries,
  sortSteps,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/derive";
import {
  changeTone,
  formatChange,
  type HistoryStep,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";

const step = (
  title: string,
  rawDelta: number | null,
  skillDelta: number | null,
) => ({ title, rawDelta, skillDelta }) as HistoryStep;
const STEPS = [
  step("a", 0.1, -0.1),
  step("b", null, null),
  step("c", -0.2, 0.3),
];
const titles = (s: HistoryStep[]) => s.map((x) => x.title).join("");

describe("sortSteps", () => {
  it("選んでいる値の増減で並べ、分からない行は末尾に置く", () => {
    expect(titles(sortSteps(STEPS, "date", "bpi"))).toBe("abc");
    expect(titles(sortSteps(STEPS, "impactDesc", "bpi"))).toBe("acb");
    expect(titles(sortSteps(STEPS, "impactAsc", "bpi"))).toBe("cab");
    expect(titles(sortSteps(STEPS, "impactDesc", "skill"))).toBe("cab");
  });
});

it("buildChartSeries は実力指標が無い点の増減を 0 にする", () => {
  const item = (rawTotalBpi: number, latentSkill: number | null) =>
    ({
      date: "2026-12-01",
      totalBpi: 10,
      rawTotalBpi,
      latentSkill,
    }) as BpiHistoryItem;
  const { chartData } = buildChartSeries([
    item(9, null),
    item(10, 1),
    item(9.5, 1.5),
  ]);
  expect(chartData.map((d) => d.skillDelta)).toEqual([0, 0, 0.5]);
  expect(chartData.map((d) => d.rawDelta)).toEqual([0, 1, -0.5]);
});

it("表示する桁で 0 になる変化は、符号も色も付けない", () => {
  expect(formatChange(-0.0004, "skill")).toBe("0.000");
  expect(changeTone(0.004, "bpi")).toBe("subtle");
  expect(formatChange(0.004, "skill")).toBe("+0.004");
  expect(changeTone(-0.004, "skill")).toBe("danger");
});
