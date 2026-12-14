import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import BpiRadar from "@/components/ui/complex/chart/bpi-radar";

vi.mock("@/hooks/common/useChartColors", () => ({
  useChartColors: () => ({ primary: "blue", warning: "orange", grid: "gray" }),
}));

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  RadarChart: ({ data }: { data: unknown }) => <div data-chart={JSON.stringify(data)} />,
  Radar: () => null,
  PolarGrid: () => null,
  PolarAngleAxis: () => null,
  PolarRadiusAxis: () => null,
  Tooltip: () => null,
}));

describe("BpiRadar", () => {
  it("renders rival categories when the viewer has no radar data", () => {
    const html = renderToStaticMarkup(
      <BpiRadar data={{}} rivalData={{ notes: { totalBpi: 45 } }} />,
    );

    expect(html).toContain("h-80 w-full min-w-0");
    expect(html).toContain("&quot;category&quot;:&quot;NOTES&quot;");
    expect(html).toContain("&quot;rivalValue&quot;:45");
  });

  it("combines category names case-insensitively", () => {
    const html = renderToStaticMarkup(
      <BpiRadar data={{ NOTES: 30 }} rivalData={{ notes: 45 }} />,
    );

    expect(html.match(/&quot;category&quot;:&quot;NOTES&quot;/g)).toHaveLength(1);
    expect(html).toContain("&quot;value&quot;:30");
    expect(html).toContain("&quot;rivalValue&quot;:45");
  });
});
