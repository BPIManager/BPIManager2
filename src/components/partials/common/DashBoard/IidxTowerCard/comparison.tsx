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
import { Button } from "@/components/ui/button";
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

  const GRANULARITIES = [
    { label: t("dashboard.iidxTower.granularityDay"), value: "day" as const },
    { label: t("dashboard.iidxTower.granularityWeek"), value: "week" as const },
    {
      label: t("dashboard.iidxTower.granularityMonth"),
      value: "month" as const,
    },
  ];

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
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="xl">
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
        <Inline gap="xs" align="stretch">
          {PERIODS.map((p) => (
            <Button
              variant="unstyled"
              key={p.days}
              onClick={() => setPeriodDays(p.days)}
              radius={"base"}
              paddingX={"md"}
              paddingY={"xs"}
              textSize={"10px"}
              textWeight={"bold"}
              transition={"colors"}
              background={periodDays === p.days ? "primary" : undefined}
              foreground={
                !(periodDays === p.days)
                  ? "muted"
                  : periodDays === p.days
                    ? "white"
                    : undefined
              }
              surface={!(periodDays === p.days) ? "raised" : undefined}
              hoverBackground={
                !(periodDays === p.days) ? "surface-3" : undefined
              }
            >
              {p.label}
            </Button>
          ))}
        </Inline>
      </Inline>

      <Inline gap="md" align="stretch" marginBottom="xl">
        {GRANULARITIES.map((g) => (
          <Button
            variant="unstyled"
            key={g.value}
            onClick={() => setGranularity(g.value)}
            className={`${
              granularity === g.value ? "border-bpim-primary/50" : ""
            }`}
            radius={"md"}
            borderSide={"all"}
            paddingX={"md"}
            paddingY={"micro"}
            textSize={"10px"}
            textWeight={"bold"}
            transition={"all"}
            background={
              !(granularity === g.value)
                ? "surface-3"
                : granularity === g.value
                  ? "primary-soft"
                  : undefined
            }
            foreground={
              !(granularity === g.value)
                ? "subtle"
                : granularity === g.value
                  ? "primary"
                  : undefined
            }
            borderColor={!(granularity === g.value) ? "transparent" : undefined}
            hoverForeground={!(granularity === g.value) ? "text" : undefined}
          >
            {g.label}
          </Button>
        ))}
      </Inline>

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
