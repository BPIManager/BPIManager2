import { useState, useMemo } from "react";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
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
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
  textColorClass,
}: {
  title: string;
  latestCount: number;
  rank: number;
  totalCount: number;
  textColorClass: string;
}) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" justify="between">
      <Flex align="end" justify="between">
        <Flex direction="col" gap={1}>
          <Text as="h4" textStyle="label" tone="subtle">
            {title}
          </Text>
          <Flex align="baseline" gap={2}>
            <Text as="p" textStyle="display" className={textColorClass}>
              {fmt(latestCount)}
            </Text>
            <Text
              as="p"
              textStyle="caption"
              opacity={70}
              className={textColorClass}
            >
              #{rank}
            </Text>
          </Flex>
        </Flex>
        <Box textAlign="right">
          <Text as="p" textStyle="caption" tone="subtle">
            {t("dashboard.iidxTower.periodTotal")}
          </Text>
          <Text as="p" textStyle="heading" tone="default">
            {fmt(totalCount)}
          </Text>
        </Box>
      </Flex>
    </Flex>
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
      <Box
        asChild
        border={2}
        borderStyle="dashed"
        borderColor="bpim-primary/30"
        bg="bpim-primary/5"
        textAlign="center"
        _hover={{ borderColor: "bpim-primary/50" }}
      >
        <DashCard padding="lg">
          <Flex gap={4} direction="col" align="center">
            <Swatch
              display="flex"
              paint="primarySoft"
              position="relative"
              h={14}
              w={14}
              align="center"
              justify="center"
              overflow="hidden"
            >
              <LordiconAnimation
                src="/lottie/ghost.json"
                trigger="loop"
                size={36}
              />
            </Swatch>
            <Text as="h3" textStyle="title" tone="default">
              {t("dashboard.iidxTower.noData")}
            </Text>
            <Text as="p" maxW="full" textStyle="body" prose tone="muted">
              {t("dashboard.iidxTower.noDataDesc")}
            </Text>
            {showImportAlert && (
              <Flex
                asChild
                align="center"
                gap={2}
                rounded="lg"
                bg="bpim-primary/10"
                pad="sm"
                textStyle="bodyStrong"
                tone="primary"
                transition="all"
                _hover={{ bg: "bpim-primary/20" }}
              >
                <Link href="/import?tab=tower">
                  <Box as={Import} h={4} w={4} />
                  {t("dashboard.iidxTower.import")}
                </Link>
              </Flex>
            )}
          </Flex>
        </DashCard>
      </Box>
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
    <DashCard gap={4}>
      <Flex align="start" justify="between">
        <Text as="p" mt={1} textStyle="label" tone="muted">
          {t("dashboard.iidxTower.lastPlayed")}:{" "}
          {dayjs(latest.playDate).format("YYYY/MM/DD")}
        </Text>
        <SegmentedControl
          size="sm"
          label={t("dashboard.iidxTower.strokeCompare")}
          value={periodDays}
          onChange={setPeriodDays}
          options={PERIODS.map((p) => ({ value: p.days, label: p.label }))}
        />
      </Flex>

      <Grid cols={2} gap={4} divideX divideColor="bpim-border">
        <Box padR="sm">
          <StatHeader
            title={keyLabel}
            latestCount={latest.keyCount}
            rank={keyRanks.get(latest.playDate) || 0}
            totalCount={totals.key}
            textColorClass="text-bpim-primary"
          />
        </Box>
        <Box padL="lg">
          <StatHeader
            title={scratchLabel}
            latestCount={latest.scratchCount}
            rank={scrRanks.get(latest.playDate) || 0}
            totalCount={totals.scratch}
            textColorClass="text-bpim-warning"
          />
        </Box>
      </Grid>

      {chartData.length > 0 && (
        <Box h={48}>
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
                        <Text key="v" textStyle="strong" numeric>
                          {fmt(payload.rawScr)}
                        </Text>,
                        nameStr,
                      ];
                    }
                    return [
                      <Text key="v" textStyle="strong" numeric>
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
        </Box>
      )}

      <Flex align="center" justify="end">
        <Flex
          as="button"
          onClick={() => setIsExpanded(!isExpanded)}
          align="center"
          gap={1}
          rounded="full"
          padX="md"
          padY="xs"
          textStyle="caption"
          tone="default"
          transition="all"
          _hover={{ brightness: 110 }}
        >
          {isExpanded
            ? t("dashboard.iidxTower.hideDetail")
            : t("dashboard.iidxTower.showRanking")}
          {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </Flex>
      </Flex>

      {isExpanded && (
        <Surface variant="outline" overflow="hidden">
          <Box asChild w="full" textAlign="left" textStyle="body">
            <table>
              <Box asChild textStyle="caption" tone="subtle">
                <thead>
                  <tr>
                    <Box asChild padX="md" padY="sm">
                      <th>{t("dashboard.iidxTower.date")}</th>
                    </Box>
                    <Box asChild padX="md" padY="sm" textAlign="right">
                      <th>{t("dashboard.iidxTower.keyRank")}</th>
                    </Box>
                    <Box asChild padX="md" padY="sm" textAlign="right">
                      <th>{t("dashboard.iidxTower.scratchRank")}</th>
                    </Box>
                  </tr>
                </thead>
              </Box>
              <Box asChild divideY divideColor="bpim-border">
                <tbody>
                  {[...filtered].reverse().map((day) => (
                    <Box
                      asChild
                      key={day.playDate}
                      transition="colors"
                      _hover={{ bg: "white/5" }}
                    >
                      <tr>
                        <Box asChild padX="md" padY="sm" numeric tone="muted">
                          <td>{dayjs(day.playDate).format("MM/DD")}</td>
                        </Box>

                        <Box asChild padX="md" padY="sm" textAlign="right">
                          <td
                            style={getIntensityStyle(
                              day.keyCount,
                              max.key,
                              "key",
                            )}
                          >
                            <Flex inline align="baseline" gap={1}>
                              <Text textStyle="strong" numeric>
                                {fmt(day.keyCount)}
                              </Text>
                              <Text
                                w={7}
                                textAlign="left"
                                textStyle="caption"
                                opacity={60}
                              >
                                #{keyRanks.get(day.playDate)}
                              </Text>
                            </Flex>
                          </td>
                        </Box>

                        <Box asChild padX="md" padY="sm" textAlign="right">
                          <td
                            style={getIntensityStyle(
                              day.scratchCount,
                              max.scr,
                              "scr",
                            )}
                          >
                            <Flex inline align="baseline" gap={1}>
                              <Text textStyle="strong" numeric>
                                {fmt(day.scratchCount)}
                              </Text>
                              <Text
                                w={7}
                                textAlign="left"
                                textStyle="caption"
                                opacity={60}
                              >
                                #{scrRanks.get(day.playDate)}
                              </Text>
                            </Flex>
                          </td>
                        </Box>
                      </tr>
                    </Box>
                  ))}
                </tbody>
              </Box>
            </table>
          </Box>
        </Surface>
      )}

      {showImportAlert && (
        <Flex gap={2}>
          <Flex
            asChild
            flex={1}
            align="center"
            justify="center"
            gap={1.5}
            rounded="lg"
            bg="bpim-surface-2"
            padX="md"
            padY="sm"
            textStyle="bodyStrong"
            tone="default"
            transition="all"
            _hover={{ brightness: 110 }}
          >
            <Link
              href={`/ranking/global?category=iidxTower&towerPeriod=month&towerDate=${dayjs().format(
                "YYYY-MM-DD",
              )}`}
            >
              <BarChart2 size={13} />
              {t("dashboard.iidxTower.viewRanking")}
            </Link>
          </Flex>
          <Flex
            asChild
            flex={1}
            align="center"
            justify="center"
            gap={1.5}
            rounded="lg"
            bg="bpim-surface-2"
            padX="md"
            padY="sm"
            textStyle="bodyStrong"
            tone="default"
            transition="all"
            _hover={{ brightness: 110 }}
          >
            <Link href="/import?tab=tower">
              <Download size={13} />
              {t("dashboard.iidxTower.importData")}
            </Link>
          </Flex>
        </Flex>
      )}
    </DashCard>
  );
};

export default IidxTowerCard;
