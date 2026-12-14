import { useState, useMemo } from "react";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import type { IidxTowerEntry } from "@/hooks/iidxTower/useIidxTower";
import {
  ChevronDown,
  ChevronUp,
  BarChart2,
  Download,
  Import,
} from "lucide-react";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import type { Formatter } from "recharts/types/component/DefaultTooltipContent";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

interface Props {
  data: IidxTowerEntry[];
  showImportAlert?: boolean;
  defaultPeriod?: number;
}

const fmt = (n: number) => n.toLocaleString("ja-JP");

const StatHeader = ({
  title,
  latestCount,
  rank,
  totalCount,
  color,
}: {
  title: string;
  latestCount: number;
  rank: number;
  totalCount: number;
  color: "primary" | "warning";
}) => {
  const { t } = useTranslation();
  return (
    <Stack gap="none" justify="between">
      <Inline gap="none" align="end" justify="between">
        <div>
          <Text
            variant="inherit"
            as="h4"
            size="10px"
            weight="bold"
            color="subtle"
            marginBottom="xs"
          >
            {title}
          </Text>
          <Inline gap="md" align="baseline">
            <Text
              as="p"
              variant="inherit"
              size="xl"
              weight="black"
              leading="none"
              color={color}
            >
              {fmt(latestCount)}
            </Text>
            <Text
              as="p"
              variant="inherit"
              size="10px"
              opacity={70}
              color={color}
            >
              #{rank}
            </Text>
          </Inline>
        </div>
        <Text as="div" variant="inherit" align="right">
          <Text
            variant="inherit"
            as="p"
            size="9px"
            color="subtle"
            transform="uppercase"
          >
            {t("dashboard.iidxTower.periodTotal")}
          </Text>
          <Text as="p" variant="strong">
            {fmt(totalCount)}
          </Text>
        </Text>
      </Inline>
    </Stack>
  );
};

const getIntensityStyle = (value: number, max: number, type: "key" | "scr") => {
  if (max === 0) return {};
  const ratio = value / max;
  const opacity = 0.3 + ratio * 0.7;
  const color =
    type === "key"
      ? `rgba(59, 130, 246, ${opacity})`
      : `rgba(245, 158, 11, ${opacity})`;
  return { color };
};

const IidxTowerCard = ({
  data,
  showImportAlert = true,
  defaultPeriod = 30,
}: Props) => {
  const { t } = useTranslation();
  const [periodDays, setPeriodDays] = useState<number>(defaultPeriod);
  const [isExpanded, setIsExpanded] = useState(false);

  const PERIODS = [
    { label: t("dashboard.iidxTower.period7"), days: 7 },
    { label: t("dashboard.iidxTower.period30"), days: 30 },
    { label: t("dashboard.iidxTower.period90"), days: 90 },
    { label: t("dashboard.iidxTower.periodAll"), days: 0 },
  ] as const;

  const processedData = useMemo(() => {
    if (!data || data.length === 0) return null;

    const sorted = [...data].sort((a, b) =>
      a.playDate.localeCompare(b.playDate),
    );
    const filtered =
      periodDays === 0
        ? sorted
        : sorted.filter((d) =>
            dayjs(d.playDate).isAfter(dayjs().subtract(periodDays, "day")),
          );

    const latest = sorted[sorted.length - 1];

    const totals = {
      key: sorted.reduce((s, d) => s + d.keyCount, 0),
      scratch: sorted.reduce((s, d) => s + d.scratchCount, 0),
    };

    const max = {
      key: Math.max(...filtered.map((d) => d.keyCount), 1),
      scr: Math.max(...filtered.map((d) => d.scratchCount), 1),
    };

    const scratchScale = max.key > 0 && max.scr > 0 ? max.key / max.scr : 1;

    const chartData = filtered.map((d) => ({
      date: dayjs(d.playDate).format("MM/DD"),
      key: d.keyCount,
      scr: d.scratchCount > 0 ? -(d.scratchCount * scratchScale) : 0,
      rawScr: d.scratchCount,
    }));

    const keySorted = [...filtered].sort((a, b) => b.keyCount - a.keyCount);
    const scrSorted = [...filtered].sort(
      (a, b) => b.scratchCount - a.scratchCount,
    );

    const keyRanks = new Map(keySorted.map((d, i) => [d.playDate, i + 1]));
    const scrRanks = new Map(scrSorted.map((d, i) => [d.playDate, i + 1]));

    return {
      filtered,
      latest,
      totals,
      max,
      keyRanks,
      scrRanks,
      chartData,
      scratchScale,
    };
  }, [data, periodDays]);

  if (!processedData) {
    return (
      <DashboardCard className="border-2 border-dashed border-bpim-primary/30 bg-bpim-primary/5 p-6 text-center transition-all hover:border-bpim-primary/50">
        <Stack gap="none" align="center">
          <Inline
            position="relative"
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
          <Text
            maxWidth="full"
            as="p"
            variant="supporting-relaxed"
            marginTop="md"
          >
            {t("dashboard.iidxTower.noDataDesc")}
          </Text>
          {showImportAlert && (
            <Link
              href="/import?tab=tower"
              className="mt-5 flex items-center gap-2 rounded-lg bg-bpim-primary/10 px-2 py-2 text-xs font-bold text-bpim-primary transition-all hover:bg-bpim-primary/20"
            >
              <Import className="h-4 w-4" />
              {t("dashboard.iidxTower.import")}
            </Link>
          )}
        </Stack>
      </DashboardCard>
    );
  }

  const {
    filtered,
    latest,
    totals,
    max,
    keyRanks,
    scrRanks,
    chartData,
    scratchScale,
  } = processedData;

  const scratchLabel = t("dashboard.iidxTower.scratch");
  const keyLabel = t("dashboard.iidxTower.key");

  return (
    <DashboardCard>
      <Inline gap="none" align="start" justify="between" marginBottom="xl">
        <Text
          variant="inherit"
          as="p"
          size="10px"
          weight="bold"
          color="muted"
          marginTop="xs"
        >
          {t("dashboard.iidxTower.lastPlayed")}:{" "}
          {dayjs(latest.playDate).format("YYYY/MM/DD")}
        </Text>
        <Inline gap="xs" align="stretch">
          {PERIODS.map((p) => (
            <Button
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

      <Grid
        divide="x"
        divideColor="default"
        gap="xl"
        columns={2}
        marginBottom="3xl"
      >
        <div className="pr-2">
          <StatHeader
            title={keyLabel}
            latestCount={latest.keyCount}
            rank={keyRanks.get(latest.playDate) || 0}
            totalCount={totals.key}
            color="primary"
          />
        </div>
        <div className="pl-4">
          <StatHeader
            title={scratchLabel}
            latestCount={latest.scratchCount}
            rank={scrRanks.get(latest.playDate) || 0}
            totalCount={totals.scratch}
            color="warning"
          />
        </div>
      </Grid>

      {chartData.length > 0 && (
        <div className="h-48 -mx-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 5, right: 15, left: 15, bottom: 0 }}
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
                  return v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v.toString();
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
                    if (nameStr === scratchLabel) {
                      const payload = props.payload as { rawScr: number };
                      return [
                        <Text key="v" variant="inherit" weight="bold" tabular>
                          {fmt(payload.rawScr)}
                        </Text>,
                        nameStr,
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
              <Bar
                dataKey="key"
                name={keyLabel}
                stackId="a"
                fill="var(--color-bpim-primary)"
                radius={[2, 2, 0, 0]}
                barSize={16}
              />
              <Bar
                dataKey="scr"
                name={scratchLabel}
                stackId="a"
                fill="var(--color-bpim-warning)"
                radius={[0, 0, 2, 2]}
                barSize={16}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <Inline gap="none" align="center" justify="end" marginTop="md">
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          background="surface-3"
          textSize="10px"
          foreground="text"
          transition="all"
          display="flex"
          align="center"
          gap="xs"
          paddingX="lg"
          paddingY="xs"
          hoverBrightness="strong"
        >
          {isExpanded
            ? t("dashboard.iidxTower.hideDetail")
            : t("dashboard.iidxTower.showRanking")}
          {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </Button>
      </Inline>

      {isExpanded && (
        <div className="mt-4 overflow-hidden rounded-lg border border-bpim-border">
          <table className="w-full text-left text-[11px]">
            <thead className="bg-bpim-surface-3 text-[9px] uppercase text-bpim-subtle">
              <tr>
                <th className="px-3 py-2 font-medium">
                  {t("dashboard.iidxTower.date")}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {t("dashboard.iidxTower.keyRank")}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {t("dashboard.iidxTower.scratchRank")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bpim-border bg-bpim-surface-1">
              {[...filtered].reverse().map((day) => (
                <tr
                  key={day.playDate}
                  className="transition-colors hover:bg-white/5"
                >
                  <td className="px-3 py-2 font-mono text-bpim-muted">
                    {dayjs(day.playDate).format("MM/DD")}
                  </td>

                  <td
                    className="px-3 py-2 text-right"
                    style={getIntensityStyle(day.keyCount, max.key, "key")}
                  >
                    <Inline asChild inline align="baseline" gap="xs">
                      <div>
                        <Text variant="inherit" weight="bold" tabular>
                          {fmt(day.keyCount)}
                        </Text>
                        <Text
                          width="7"
                          opacity={60}
                          variant="inherit"
                          size="9px"
                          weight="normal"
                          align="left"
                        >
                          #{keyRanks.get(day.playDate)}
                        </Text>
                      </div>
                    </Inline>
                  </td>

                  <td
                    className="px-3 py-2 text-right"
                    style={getIntensityStyle(day.scratchCount, max.scr, "scr")}
                  >
                    <Inline asChild inline align="baseline" gap="xs">
                      <div>
                        <Text variant="inherit" weight="bold" tabular>
                          {fmt(day.scratchCount)}
                        </Text>
                        <Text
                          width="7"
                          opacity={60}
                          variant="inherit"
                          size="9px"
                          weight="normal"
                          align="left"
                        >
                          #{scrRanks.get(day.playDate)}
                        </Text>
                      </div>
                    </Inline>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showImportAlert && (
        <Inline gap="md" align="stretch" marginTop="xl">
          <Link
            href={`/ranking/global?category=iidxTower&towerPeriod=month&towerDate=${dayjs().format(
              "YYYY-MM-DD",
            )}`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-bpim-surface-2 px-3 py-2 text-[11px] font-bold text-bpim-text transition-all hover:brightness-110"
          >
            <BarChart2 size={13} />
            {t("dashboard.iidxTower.viewRanking")}
          </Link>
          <Link
            href="/import?tab=tower"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-bpim-surface-2 px-3 py-2 text-[11px] font-bold text-bpim-text transition-all hover:brightness-110"
          >
            <Download size={13} />
            {t("dashboard.iidxTower.importData")}
          </Link>
        </Inline>
      )}
    </DashboardCard>
  );
};

export default IidxTowerCard;
