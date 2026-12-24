// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import RankReach from "@/components/ui/complex/iidx/rank-reach/rank-reach";

afterEach(cleanup);

const text = (label: string, shortage: number, ratio: number) =>
  render(
    <RankReach
      exScore={3175}
      maxScore={3474}
      target={{ label, shortage, ratio }}
    />,
  ).container.textContent;

describe("RankReach", () => {
  it("理論値からの差は「MAX-n」、目標までの不足分は「〜まで」で書き分ける", () => {
    expect(text("MAX-", 106, 0.5)).toBe("AAA+87MAX-299MAX-まで106");
  });

  it("目標を超えた分は + で出す", () => {
    expect(text("BPI70", -32, 1)).toContain("BPI70 +32");
  });

  it("理論値に届いているときも、引き算の表記にならない", () => {
    expect(text("MAX", 0, 1)).toMatch(/MAX \+0$/);
  });
});
