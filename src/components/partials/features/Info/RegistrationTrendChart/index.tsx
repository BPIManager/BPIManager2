import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

type TrendEntry = {
  date: string;
  logs: number;
  allScores: number;
  scores: number;
};

function getWeekKey(dateStr: string): string {
  const d = new Date(dateStr);
  const diff = d.getDate() - d.getDay();
  return new Date(d.getFullYear(), d.getMonth(), diff)
    .toISOString()
    .slice(0, 10);
}

function RegistrationTrendChart({ data }: { data: TrendEntry[] }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const [groupBy, setGroupBy] = useState<"day" | "week" | "month">("day");

  const grouped = (() => {
    if (groupBy === "day") return data;
    const map = new Map<string, TrendEntry>();
    data.forEach((d) => {
      const key = groupBy === "month" ? d.date.slice(0, 7) : getWeekKey(d.date);
      const e = map.get(key) ?? { date: key, logs: 0, allScores: 0, scores: 0 };
      e.logs += d.logs;
      e.allScores += d.allScores;
      e.scores += d.scores;
      map.set(key, e);
    });
    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  })();

  return (
    <Flex asChild h={80} direction="col">
      <DashCard gap={3}>
        <Box asChild shrink={0}>
          <CardHeader
            title={t("siteInfo.registration.title")}
            actions={
              <>
                <SegmentedControl
                  size="sm"
                  label={t("siteInfo.registration.title")}
                  value={groupBy}
                  onChange={setGroupBy}
                  options={[
                    { value: "day", label: t("siteInfo.registration.day") },
                    { value: "week", label: t("siteInfo.registration.week") },
                    { value: "month", label: t("siteInfo.registration.month") },
                  ]}
                />
              </>
            }
          />
        </Box>
        <Box flex={1} minH={0}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={grouped}
              margin={{ top: 15, right: -30, left: -20, bottom: 0 }}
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
                tickFormatter={(v: string) => v.slice(5)}
                minTickGap={24}
              />
              <YAxis
                yAxisId="left"
                stroke={c.muted}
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
              />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="allScores"
                name={t("siteInfo.registration.allDifficultyScores")}
                stroke={c.warning}
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="scores"
                name={t("siteInfo.registration.level1112Scores")}
                stroke={c.danger}
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="logs"
                name={t("siteInfo.series.batchLogs")}
                stroke={c.primary}
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </DashCard>
    </Flex>
  );
}

export default RegistrationTrendChart;
