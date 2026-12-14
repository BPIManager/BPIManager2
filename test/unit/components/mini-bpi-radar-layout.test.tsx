import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import MiniBpiRadar from "@/components/ui/complex/chart/mini-bpi-radar";

vi.mock("@/components/ui/complex/chart/bpi-radar", () => ({
  BpiRadarPlot: ({ compact }: { compact: boolean }) => (
    <span>{compact ? "compact chart" : "chart"}</span>
  ),
}));

it("gives the compact chart the full width and height of a flex card", () => {
  const html = renderToStaticMarkup(
    <div className="flex size-24">
      <MiniBpiRadar data={{ notes: 50 }} rivalData={{ notes: 40 }} />
    </div>,
  );
  expect(html).toContain('class="h-full w-full min-h-0 min-w-0"');
  expect(html).toContain("compact chart");
});
