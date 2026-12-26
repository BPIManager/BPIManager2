import { BOING_CHART } from "@/lib/motion";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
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
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";

export const MockBpiHistoryChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <Box asChild h={65}>
      <DashCard gap={3}>
        <CardHeader title={t("login.showcase.growth.chartTitle")} />
        <Box h={48.75}>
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
                {...BOING_CHART}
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
        </Box>
      </DashCard>
    </Box>
  );
};
