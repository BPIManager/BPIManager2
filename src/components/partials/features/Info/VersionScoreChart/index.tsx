import { BOING_CHART } from "@/lib/motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import type { VersionScoreDistribution } from "@/types/siteStats";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

function VersionScoreChart({ data }: { data: VersionScoreDistribution }) {
  const { t, tFormat } = useTranslation();
  const c = useChartColors();

  return (
    <Flex asChild direction="col">
      <DashCard gap={3}>
        <Box asChild shrink={0}>
          <CardHeader
            title={t("siteInfo.versionScore.title")}
            actions={
              <>
                <Text textStyle="caption" tone="muted">
                  {tFormat("siteInfo.versionScore.total", {
                    total: data.total.toLocaleString(),
                  })}
                </Text>
              </>
            }
          />
        </Box>
        <Box h={56}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.versions}
              layout="vertical"
              margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={c.grid}
                horizontal={false}
              />
              <XAxis
                type="number"
                stroke={c.muted}
                fontSize={9}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) =>
                  v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}M`
                    : v >= 1_000
                      ? `${(v / 1_000).toFixed(0)}K`
                      : String(v)
                }
              />
              <YAxis
                type="category"
                dataKey="version"
                width={28}
                stroke={c.muted}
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
                formatter={(v) => [
                  Number(v).toLocaleString(),
                  t("siteInfo.versionScore.count"),
                ]}
              />
              <Bar
                dataKey="count"
                name={t("siteInfo.versionScore.count")}
                fill={c.primary}
                radius={[0, 2, 2, 0]}
                {...BOING_CHART}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </DashCard>
    </Flex>
  );
}

export default VersionScoreChart;
