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
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <DashboardCard className="h-80 flex flex-col">
      <Inline
        gap="none"
        align="center"
        justify="between"
        noShrink
        marginBottom="lg"
      >
        <Text as="h3" variant="section-eyebrow">
          {t("siteInfo.registration.title")}
        </Text>
        <Inline
          overflow="hidden"
          radius="base"
          textSize="10px"
          gap="none"
          align="stretch"
          border="default"
        >
          {(["day", "week", "month"] as const).map((g) => (
            <Button
              variant="unstyled"
              radius="control"
              key={g}
              onClick={() => setGroupBy(g)}
              paddingX={"md"}
              paddingY={"micro"}
              transition={"colors"}
              background={groupBy === g ? "primary" : undefined}
              foreground={
                !(groupBy === g)
                  ? "muted"
                  : groupBy === g
                    ? "surface"
                    : undefined
              }
              hoverBackground={!(groupBy === g) ? "overlay-base" : undefined}
            >
              {t(
                g === "day"
                  ? "siteInfo.registration.day"
                  : g === "week"
                    ? "siteInfo.registration.week"
                    : "siteInfo.registration.month",
              )}
            </Button>
          ))}
        </Inline>
      </Inline>
      <div className="flex-1 min-h-0">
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
      </div>
    </DashboardCard>
  );
}

export default RegistrationTrendChart;
