import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RADAR_MOCK_DATA } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import Box from "@/components/ui/complex/layout/box/box";

export const MockRadarChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <DashCard gap={1}>
      <Box asChild>
        <CardHeader
          title={t("login.showcase.weakness.radarTitle")}
          actions={
            <>
              <RivalLegend
                marker="line"
                myName={t("login.showcase.weakness.me")}
                rivalName={t("login.showcase.weakness.rival")}
              />
            </>
          }
        />
      </Box>
      <Box h={55}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            cx="50%"
            cy="50%"
            outerRadius="75%"
            data={RADAR_MOCK_DATA}
          >
            <PolarGrid stroke={c.grid} />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fill: c.muted, fontSize: 10, fontWeight: "bold" }}
            />
            <PolarRadiusAxis domain={[0, 80]} tick={false} axisLine={false} />
            <Radar
              name="YOU"
              dataKey="value"
              stroke={c.primary}
              strokeWidth={1.5}
              fill={c.primary}
              fillOpacity={0.25}
              dot={false}
              isAnimationActive
            />
            <Radar
              name="RIVAL"
              dataKey="rivalValue"
              stroke={c.warning}
              strokeWidth={1.5}
              fill={c.warning}
              fillOpacity={0.15}
              dot={false}
              isAnimationActive
            />
          </RadarChart>
        </ResponsiveContainer>
      </Box>
    </DashCard>
  );
};
