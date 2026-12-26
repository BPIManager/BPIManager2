// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import LiveTrail from "@/components/ui/complex/media/live-trail/live-trail";

beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: true })));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const rise = (from: number, to: number) => [{ time: 0, bpi: from }, { time: 100, bpi: to }];
const topOf = (el: HTMLElement) => parseFloat(el.querySelector<HTMLElement>("[data-dot]")!.style.top);

describe("LiveTrail（動きを減らす設定）", () => {
  it("右端まで描き、一番下から上へ伸びる", () => {
    const { container } = render(<LiveTrail points={rise(10, 20)} />);
    const line = container.querySelector("path[stroke]")!.getAttribute("d")!;
    expect(line.startsWith("M0.00 88.00L")).toBe(true);
    expect(line.endsWith("L97.00 22.00")).toBe(true);
  });
  it("値が替わったら、最初の伸び幅を基準に高さを変える", () => {
    const { container, rerender } = render(<LiveTrail points={rise(10, 20)} />);
    rerender(<LiveTrail points={rise(40, 47)} />);
    expect(topOf(container)).toBeCloseTo(88 - 66 * 0.7);
  });
  it("動いていなければ中ほどの平らな線にする", () => {
    expect(topOf(render(<LiveTrail points={rise(5, 5)} />).container)).toBe(55);
  });
  it("2点に満たなければ描かない", () => {
    expect(render(<LiveTrail points={[{ time: 0, bpi: 1 }]} />).container.innerHTML).toBe("");
  });
});
