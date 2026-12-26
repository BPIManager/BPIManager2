import { BOING_CHART } from "@/lib/motion";
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import PeriodTabs from "../PeriodTabs";
import type { SiteStatsPeriod, HourlyEntry } from "@/types/siteStats";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function HourlyChart({
  data,
}: {
  data: Record<SiteStatsPeriod, HourlyEntry[]>;
}) {
  const c = useChartColors();
  const { t, tFormat } = useTranslation();
  const [period, setPeriod] = useState<SiteStatsPeriod>("d7");

  return (
    <Flex asChild h={80} direction="col">
      <DashCard gap={3}>
        <Box asChild shrink={0}>
          <CardHeader
            title={t("siteInfo.hourly.title")}
            actions={
              <>
                <PeriodTabs value={period} onChange={setPeriod} />
              </>
            }
          />
        </Box>
        <Box flex={1} minH={0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data[period]}
              margin={{ top: 15, right: -30, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={c.grid}
                vertical={false}
              />
              <XAxis
                dataKey="hour"
                stroke={c.muted}
                fontSize={9}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) =>
                  tFormat("siteInfo.hourly.tick", { hour: v })
                }
              />
              <YAxis
                yAxisId="left"
                stroke={c.warning}
                fontSize={9}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke={c.primary}
                fontSize={9}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: c.surface,
                  border: `1px solid ${c.grid}`,
                  borderRadius: 6,
                  fontSize: 11,
                }}
                labelFormatter={(v) => `${v}:00〜`}
              />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar
                yAxisId="left"
                dataKey="allScores"
                name={t("siteInfo.series.allScores")}
                fill={c.warning}
                opacity={0.85}
                radius={[2, 2, 0, 0]}
                {...BOING_CHART}
              />
              <Bar
                yAxisId="right"
                dataKey="logs"
                name={t("siteInfo.series.batchLogs")}
                fill={c.primary}
                opacity={0.85}
                radius={[2, 2, 0, 0]}
                {...BOING_CHART}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </DashCard>
    </Flex>
  );
}

export default HourlyChart;
