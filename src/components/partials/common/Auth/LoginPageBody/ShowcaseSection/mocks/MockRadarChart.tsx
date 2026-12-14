import DashboardCard from "@/components/ui/complex/card/dashboard-card";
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
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export const MockRadarChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="xs">
        <Text
          variant="inherit"
          as="h3"
          size="xs"
          weight="bold"
          color="muted"
          transform="uppercase"
        >
          {t("login.showcase.weakness.radarTitle")}
        </Text>
        <Inline gap="lg" align="center">
          <Inline gap="xs" align="center">
            <div className="h-0.5 w-3 bg-bpim-primary" />
            <Text variant="inherit" size="10px" color="primary">
              {t("login.showcase.weakness.me")}
            </Text>
          </Inline>
          <Inline gap="xs" align="center">
            <div className="h-0.5 w-3 border-t-2 border-dashed border-bpim-warning" />
            <Text variant="inherit" size="10px" color="warning">
              {t("login.showcase.weakness.rival")}
            </Text>
          </Inline>
        </Inline>
      </Inline>
      <div className="h-55">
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
      </div>
    </DashboardCard>
  );
};
