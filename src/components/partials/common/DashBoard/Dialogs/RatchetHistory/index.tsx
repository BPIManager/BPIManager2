import { useMemo, useState } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import LegendMark from "@/components/ui/complex/data/legend-mark/legend-mark";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { GapAlert } from "./gapAlert";
import { NoGapNotice } from "./noGapNotice";
import { RatchetChart } from "./chart";
import { buildChartSeries } from "./derive";
import { ContributionList } from "./list";
import { GROUP_BY_VALUES, METRIC_DIGITS, type RatchetMetric } from "./types";

const K = "dashboard.currentBpi.ratchetHistory";

export interface Props {
  /** 総合BPIの母数にした譜面の範囲（例: "☆11+☆12"） */
  scopeLabel: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  data?: BpiHistoryItem[];
  isLoading: boolean;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
}

/** 今の推定値がベスト値にどこまで迫っているかと、更新ごとの動きを見る面 */
export const RatchetHistoryDialog = ({
  scopeLabel,
  isOpen,
  onOpenChange,
  data,
  isLoading,
  groupBy,
  onGroupByChange,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const [metric, setMetric] = useState<RatchetMetric>("bpi");
  const { chartData, ticks, startIndex } = useMemo(
    () => buildChartSeries(data),
    [data],
  );
  const latest = chartData[chartData.length - 1];
  const gap = latest ? latest.ratcheted - latest.raw : 0;

  const formatDate = (value: string, index: number) => {
    const [year, ...rest] = value.split("-").map(Number);
    const isNewYear = Number(ticks[index - 1]?.split("-")[0]) !== year;
    if (isNewYear) return [year, ...rest].join("/");
    return groupBy === "month"
      ? tFormat(`${K}.month`, { month: rest[0] })
      : rest.join("/");
  };

  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={onOpenChange}
      title={tFormat(`${K}.title`, { scope: scopeLabel })}
      size="xl"
      height="tall"
    >
      <Flex wrap="wrap" align="center" justify="between" gap={2}>
        <SegmentedControl
          size="sm"
          label={t(`${K}.trigger`)}
          value={metric}
          onChange={setMetric}
          options={[
            { value: "bpi", label: t("dashboard.bpiHistory.totalBpi") },
            { value: "skill", label: t(`${K}.latentSkill`) },
          ]}
        />
        <SegmentedControl
          size="sm"
          label={t(`${K}.sortDate`)}
          value={groupBy}
          onChange={onGroupByChange}
          options={GROUP_BY_VALUES.map((value) => ({
            value,
            label: t(`dashboard.bpiHistory.${value}`),
          }))}
        />
      </Flex>

      {latest &&
        (metric === "skill" ? (
          <CardFigure
            value={latest.skill?.toFixed(METRIC_DIGITS.skill) ?? "-"}
            label={t(`${K}.nowSkill`)}
          />
        ) : (
          <CardFigure
            value={latest.raw.toFixed(2)}
            label={t(`${K}.now`)}
            sub={
              gap >= 0.005
                ? tFormat(`${K}.toBest`, { gap: gap.toFixed(2) })
                : t(`${K}.atBest`)
            }
            aside={[
              {
                label: t(`${K}.ratcheted`),
                value: latest.ratcheted.toFixed(2),
                tone: "primary",
              },
            ]}
          />
        ))}

      {metric === "bpi" &&
        latest &&
        (gap >= 0.005 ? (
          <GapAlert
            causes={data?.[data.length - 1]?.gapCauses ?? []}
            suggestions={data?.[data.length - 1]?.gapSuggestions ?? []}
          />
        ) : (
          <NoGapNotice />
        ))}

      <Flex direction="col" gap={2}>
        {metric === "bpi" && (
          <Flex
            align="center"
            justify="end"
            gap={4}
            textStyle="body"
            tone="muted"
          >
            <Flex align="center" gap={1.5}>
              <LegendMark kind="line" tone="default" />
              <Text>{t(`${K}.raw`)}</Text>
            </Flex>
            <Flex align="center" gap={1.5}>
              <LegendMark kind="line" />
              <Text>{t(`${K}.ratcheted`)}</Text>
            </Flex>
          </Flex>
        )}
        <RatchetChart
          isLoading={isLoading}
          metric={metric}
          chartData={chartData}
          ticks={ticks}
          startIndex={startIndex}
          formatDate={formatDate}
        />
      </Flex>

      <ContributionList data={data} isLoading={isLoading} metric={metric} />
    </ResponsiveSheet>
  );
};

export default RatchetHistoryDialog;
