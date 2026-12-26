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
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function ArenaRankChart({ data }: { data: { rank: string; count: number }[] }) {
  const c = useChartColors();
  const { t } = useTranslation();
  return (
    <Flex asChild h={80} direction="col">
      <DashCard gap={3}>
        <Box asChild shrink={0}>
          <CardHeader title={t("siteInfo.arenaRank.title")} />
        </Box>
        <Box flex={1} minH={0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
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
              />
              <YAxis
                type="category"
                dataKey="rank"
                width={60}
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
              />
              <Bar
                dataKey="count"
                name={t("siteInfo.arenaRank.registered")}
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

export default ArenaRankChart;
