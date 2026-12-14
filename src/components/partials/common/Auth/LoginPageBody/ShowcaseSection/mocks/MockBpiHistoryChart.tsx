import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPI_HISTORY_MOCK } from "../mocks";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export const MockBpiHistoryChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <DashboardCard className="h-65">
      <Inline gap="none" align="center" justify="between" marginBottom="lg">
        <Text
          variant="inherit"
          as="h3"
          size="xs"
          weight="bold"
          color="muted"
          transform="uppercase"
        >
          {t("login.showcase.growth.chartTitle")}
        </Text>
      </Inline>
      <div className="h-48.75">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={BPI_HISTORY_MOCK}
            margin={{ top: 5, right: 5, left: -28, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={c.grid}
              vertical={false}
            />
            <XAxis
              dataKey="date"
              stroke={c.muted}
              fontSize={9}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[10, 55]}
              stroke={c.muted}
              fontSize={9}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => String(v)}
            />
            <YAxis yAxisId={1} hide domain={[0, 30]} />
            <Bar
              yAxisId={1}
              dataKey="count"
              barSize={4}
              fill={c.primary}
              opacity={0.2}
              radius={[2, 2, 0, 0]}
            />
            <Line
              type="monotone"
              dataKey="bpi"
              stroke={c.primary}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: c.surface,
                stroke: c.primary,
                strokeWidth: 2,
              }}
              connectNulls
              animationDuration={1500}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </DashboardCard>
  );
};
