// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import BpiTrail from "@/components/ui/complex/media/bpi-trail/bpi-trail";

afterEach(cleanup);

const lineOf = (points: { time: number; bpi: number }[]) =>
  render(<BpiTrail points={points} />)
    .container.querySelector("path[stroke]")
    ?.getAttribute("d");

describe("BpiTrail", () => {
  it("横は時刻、縦は総合BPIの割合で置く", () => {
    expect(
      lineOf([
        { time: 0, bpi: 10 },
        { time: 25, bpi: 15 },
        { time: 100, bpi: 20 },
      ]),
    ).toBe("M0.00 88.00L24.25 55.00L97.00 22.00");
  });
  it("動いていなければ中ほどの平らな線にする", () => {
    expect(
      lineOf([
        { time: 0, bpi: 10 },
        { time: 1, bpi: 10 },
      ]),
    ).toBe("M0.00 55.00L97.00 55.00");
  });
  it("2点に満たなければ描かない", () => {
    expect(lineOf([{ time: 0, bpi: 10 }])).toBeUndefined();
  });
});
