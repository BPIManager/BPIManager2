import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export interface BpiHistoryChartProps {
  title: string;
  bpiLabel: string;
  countLabel: string;
  points: readonly { date: string; bpi: number | null; count: number }[];
}

export default function BpiHistoryChart({
  title,
  bpiLabel,
  countLabel,
  points,
}: BpiHistoryChartProps) {
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <figcaption className="text-sm font-bold text-bpim-text">
        {title}
      </figcaption>
      <Inline asChild wrap align="center" gap="lg">
        <ul className="text-xs text-bpim-muted">
          <Inline asChild align="center" gap="sm">
            <li>
              <Text
                variant="inherit"
                as="span"
                aria-hidden
                className="h-0.5 w-4 bg-bpim-primary"
              />
              {bpiLabel}
            </li>
          </Inline>
          <Inline asChild align="center" gap="sm">
            <li>
              <Text
                variant="inherit"
                as="span"
                aria-hidden
                className="size-2.5 rounded-sm bg-bpim-primary/45"
              />
              {countLabel}
            </li>
          </Inline>
        </ul>
      </Inline>
      <div className="overflow-x-auto overflow-y-hidden">
        {/* The floating tooltip can extend past the plot while Recharts measures it. */}
        <div
          className="h-56 overflow-clip"
          style={{ minWidth: Math.max(280, points.length * 27 + 66) }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={points}
              accessibilityLayer
              margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
            >
              <CartesianGrid
                stroke="hsl(var(--bpim-chart-grid))"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                interval={0}
                tickMargin={6}
                fontSize={10}
                stroke="hsl(var(--bpim-text-muted))"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="bpi"
                width={36}
                domain={["auto", "auto"]}
                fontSize={10}
                stroke="hsl(var(--bpim-text-muted))"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="count"
                width={30}
                orientation="right"
                domain={[0, "auto"]}
                allowDecimals={false}
                fontSize={10}
                stroke="hsl(var(--bpim-text-muted))"
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                isAnimationActive={false}
                formatter={(value, name) => [
                  typeof value === "number" && name === bpiLabel
                    ? value.toFixed(2)
                    : value,
                  name,
                ]}
                contentStyle={{
                  background: "hsl(var(--bpim-bg))",
                  borderColor: "hsl(var(--bpim-border))",
                  color: "hsl(var(--bpim-text))",
                }}
                itemStyle={{ color: "hsl(var(--bpim-text))" }}
              />
              <Bar
                yAxisId="count"
                dataKey="count"
                name={countLabel}
                barSize={8}
                radius={[2, 2, 0, 0]}
                fill="hsl(var(--bpim-primary))"
                opacity={0.45}
                isAnimationActive={false}
              />
              <Line
                yAxisId="bpi"
                type="monotone"
                dataKey="bpi"
                name={bpiLabel}
                stroke="hsl(var(--bpim-primary))"
                strokeWidth={2}
                dot={false}
                connectNulls
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </figure>
  );
}
