import { describe, expect, it } from "vitest";
import { diffOfShown, growthSince } from "@/utils/stats/totalBpiGrowth";

const history = [
  { date: "2026-11-01", totalBpi: 30.004 },
  { date: "2026-11-20", totalBpi: 31.5 },
  { date: "2026-12-02", totalBpi: 33.335 },
];

describe("growthSince", () => {
  it("その日の値、無ければ直前の日の値から、最後の値までの差を返す", () => {
    expect(growthSince(history, "2026-11-20")).toBe(diffOfShown(33.335, 31.5));
    expect(growthSince(history, "2026-11-30")).toBe(growthSince(history, "2026-11-20"));
  });
  it("最後の日より後は 0", () => {
    expect(growthSince(history, "2026-12-31")).toBe(0);
  });
  it("最初の記録より前や、推移が無いときは undefined", () => {
    expect(growthSince(history, "2026-10-31")).toBeUndefined();
    expect(growthSince([], "2026-11-20")).toBeUndefined();
    expect(growthSince(undefined, "2026-11-20")).toBeUndefined();
  });
  it("画面に出る 2 桁どうしで引く", () => {
    expect(diffOfShown(1.006, 1.004)).toBe(0.01);
    expect(diffOfShown(30.1, 30.2)).toBe(-0.1);
  });
});
