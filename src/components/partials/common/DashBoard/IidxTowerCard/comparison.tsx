import SegmentedControl from "@/components/ui/complex/filter/segmented-control";
import { getGranularityOptions } from "@/components/ui/complex/filter/filter-labels";
import { useState } from "react";
import { useIidxTowerCompare } from "@/hooks/iidxTower/useIidxTower";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import IidxTowerCardSkeleton from "@/components/partials/common/DashBoard/IidxTowerCard/skeleton";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import type { Formatter } from "recharts/types/component/DefaultTooltipContent";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useComparisonChartData } from "./useComparisonChartData";
import CompareBar from "./CompareBar";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const fmt = (n: number) => n.toLocaleString("ja-JP");

interface Props {
  rivalUserId: string;
  myName?: string;
  rivalName?: string;
  defaultPeriod?: number;
}

type Granularity = "day" | "week" | "month";

const IidxTowerComparisonSection = ({
  rivalUserId,
  myName,
  rivalName,
  defaultPeriod = 0,
}: Props) => {
  const { data, isLoading } = useIidxTowerCompare(rivalUserId);
  const { t } = useTranslation();

  if (isLoading) return <IidxTowerCardSkeleton />;

  return (
    <IidxTowerComparisonCard
      myData={data?.self ?? []}
      rivalData={data?.target ?? []}
      myName={myName ?? t("dashboard.me")}
      rivalName={rivalName ?? t("dashboard.rival")}
      defaultPeriod={defaultPeriod}
    />
  );
};

function IidxTowerComparisonCard({
  myData,
  rivalData,
  myName,
  rivalName,
  defaultPeriod,
}: {
  myData: { playDate: string; keyCount: number; scratchCount: number }[];
  rivalData: { playDate: string; keyCount: number; scratchCount: number }[];
  myName: string;
  rivalName: string;
  defaultPeriod: number;
}) {
  const { t } = useTranslation();
  const [periodDays, setPeriodDays] = useState<number>(defaultPeriod);
  const [granularity, setGranularity] = useState<Granularity>("week");

  const PERIODS = [
    { label: t("dashboard.iidxTower.period7"), days: 7 },
    { label: t("dashboard.iidxTower.period30"), days: 30 },
    { label: t("dashboard.iidxTower.period90"), days: 90 },
    { label: t("dashboard.iidxTower.periodAll"), days: 0 },
  ] as const;

  const keyLabel = t("dashboard.iidxTower.key");
  const scratchLabel = t("dashboard.iidxTower.scratch");

  const { myTotals, rivalTotals, chartData, scratchScale } =
    useComparisonChartData(myData, rivalData, periodDays, granularity);

  const bothEmpty = myData.length === 0 && rivalData.length === 0;

  if (bothEmpty) {
    return (
      <DashboardCard className="border-2 border-dashed border-bpim-primary/30 bg-bpim-primary/5 p-6 text-center">
        <Stack gap="none" align="center">
          <Inline
            height="14"
            width="14"
            overflow="hidden"
            background="primary-soft"
            gap="none"
            align="center"
            justify="center"
            radius="full"
            marginBottom="lg"
          >
            <LordiconAnimation
              src="/lottie/ghost.json"
              trigger="loop"
              size={36}
            />
          </Inline>
          <Text
            variant="inherit"
            as="h3"
            size="base"
            weight="black"
            color="text"
            tracking="tight"
          >
            {t("dashboard.iidxTower.noData")}
          </Text>
        </Stack>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard className="flex flex-col gap-4">
      <Inline gap="md" wrap align="center" justify="between">
        <Text
          variant="inherit"
          as="p"
          size="xs"
          weight="bold"
          color="muted"
          tracking="wide"
          transform="uppercase"
        >
          {t("dashboard.iidxTower.strokeCompare")}
        </Text>
        <SegmentedControl
          label={t("filter.period")}
          value={String(periodDays)}
          onValueChange={(value) => setPeriodDays(Number(value))}
          options={PERIODS.map(({ days, label }) => ({ value: String(days), label }))}
        />
      </Inline>

      <SegmentedControl
        label={t("filter.granularity")}
        value={granularity}
        onValueChange={setGranularity}
        options={getGranularityOptions(t)}
      />

      <div className="rounded-xl border border-bpim-border bg-bpim-surface-1/50 p-4">
        <Stack gap="lg" marginBottom="3xl">
          <CompareBar
            label={t("dashboard.iidxTower.keyTotal")}
            myValue={myTotals.key}
            rivalValue={rivalTotals.key}
            myName={myName}
            rivalName={rivalName}
            myColor="var(--color-bpim-primary)"
            rivalColor="var(--color-bpim-success)"
          />
          <CompareBar
            label={t("dashboard.iidxTower.scratchTotal")}
            myValue={myTotals.scratch}
            rivalValue={rivalTotals.scratch}
            myName={myName}
            rivalName={rivalName}
            myColor="var(--color-bpim-warning)"
            rivalColor="var(--color-bpim-danger)"
          />
        </Stack>

        {chartData.length > 0 && (
          <div className="h-64 -mx-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
                barGap={2}
                stackOffset="sign"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--color-bpim-border)"
                  strokeOpacity={0.4}
                />

                <ReferenceLine
                  y={0}
                  stroke="var(--color-bpim-text)"
                  strokeWidth={1}
                  strokeOpacity={0.3}
                />

                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 9, fill: "var(--color-bpim-subtle)" }}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  tick={{ fontSize: 9, fill: "var(--color-bpim-subtle)" }}
                  tickLine={false}
                  axisLine={false}
                  width={34}
                  tickFormatter={(v) => {
                    if (v === 0) return "0";
                    if (v < 0) {
                      const unscaled = Math.abs(v) / scratchScale;
                      if (unscaled >= 1000) {
                        return `${(unscaled / 1000).toFixed(1).replace(/\.0$/, "")}k`;
                      }
                      return Math.round(unscaled).toString();
                    }
                    return v >= 1000
                      ? `${(v / 1000).toFixed(0)}k`
                      : v.toString();
                  }}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-bpim-surface-2)",
                    border: "1px solid var(--color-bpim-border)",
                    borderRadius: "8px",
                    fontSize: "11px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  }}
                  labelStyle={{
                    color: "var(--color-bpim-text)",
                    fontWeight: "bold",
                    marginBottom: "4px",
                  }}
                  formatter={
                    ((v, name, props) => {
                      const nameStr = String(name);
                      if (nameStr.includes(`(${scratchLabel})`)) {
                        const payload = props.payload as {
                          rawMyScr: number;
                          rawRivalScr: number;
                        };
                        const rawVal = nameStr.includes(myName)
                          ? payload.rawMyScr
                          : payload.rawRivalScr;
                        return [
                          <Text key="v" variant="inherit" weight="bold" tabular>
                            {fmt(rawVal)}
                          </Text>,
                          name,
                        ];
                      }
                      return [
                        <Text key="v" variant="inherit" weight="bold" tabular>
                          {fmt(Number(v))}
                        </Text>,
                        nameStr,
                      ];
                    }) as Formatter
                  }
                  cursor={{ fill: "var(--color-bpim-border)", opacity: 0.1 }}
                />

                <Legend
                  iconSize={8}
                  wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }}
                />

                <Bar
                  dataKey="myKey"
                  stackId="me"
                  name={`${myName} (${keyLabel})`}
                  fill="var(--color-bpim-primary)"
                  radius={[2, 2, 0, 0]}
                  barSize={granularity === "day" ? 8 : 16}
                />
                <Bar
                  dataKey="myScr"
                  stackId="me"
                  name={`${myName} (${scratchLabel})`}
                  fill="var(--color-bpim-warning)"
                  radius={[0, 0, 2, 2]}
                />

                <Bar
                  dataKey="rivalKey"
                  stackId="rival"
                  name={`${rivalName} (${keyLabel})`}
                  fill="var(--color-bpim-success)"
                  radius={[2, 2, 0, 0]}
                  barSize={granularity === "day" ? 8 : 16}
                />
                <Bar
                  dataKey="rivalScr"
                  stackId="rival"
                  name={`${rivalName} (${scratchLabel})`}
                  fill="var(--color-bpim-danger)"
                  radius={[0, 0, 2, 2]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </DashboardCard>
  );
}

export default IidxTowerComparisonSection;
