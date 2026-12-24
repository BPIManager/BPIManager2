import { useState, useRef, useEffect, type ReactNode } from "react";
import DistributionChartSkeleton from "@/components/partials/common/DashBoard/DistributionChart/skeleton";
import DashCard, {
  type CardHue,
} from "@/components/ui/complex/layout/dash-card/dash-card";
import type { CardFigureProps } from "@/components/ui/complex/data/card-figure/card-figure";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useSingleOpen } from "@/hooks/common/useSingleOpen";
import { segmentUnit } from "@/utils/chart/segmentUnit";
import type { ChartData } from "@/types/ui/chart";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BarChart2, PieChartIcon, Percent, Medal } from "lucide-react";
import type { RankDisplayMode } from "@/types/ui/distribution";
import ChartBarUnit from "./ChartBarUnit";
import DistributionPie from "./DistributionPie";
import HistogramStepControl, { type StepControl } from "./HistogramStepControl";
import Flex from "@/components/ui/complex/layout/box/flex";

interface DisplayModeControl {
  mode: RankDisplayMode;
  onModeChange: (mode: RankDisplayMode) => void;
}

interface RivalComparison {
  rivalData: ChartData[];
  rivalName?: string;
}

/** カードの大きな数字と、濃く塗る棒（数字が数えている棒、平均なら平均の入る棒） */
export interface DistributionHeadline extends CardFigureProps {
  labels: string[];
  /** 数字のすぐ下に置く内訳 */
  breakdown?: ReactNode;
}

interface DistributionChartProps {
  title: string;
  /** カードの種類の色 */
  hue: CardHue;
  /** 指定すると大きな数字を出し、数えた棒だけを濃く塗る */
  headline?: DistributionHeadline;
  myData: ChartData[];
  isLoading: boolean;
  /** 絞り込みを変えた直後で、前の条件の値を出している */
  isStale?: boolean;
  /** 円グラフの区間の色。棒は 1 色で、数えた区間を濃くする */
  getColor: (label: string) => string;
  myName?: string;
  skeletonCount?: number;
  stepControl?: StepControl;
  displayMode?: DisplayModeControl;
  rivalComparison?: RivalComparison;
  /** 内部ラベルを表示名へ変換する（ツールチップ・円グラフ用） */
  formatLabel?: (label: string) => string;
  /** 棒の下に出す短い表示名。指定時は全ての棒にラベルを出す */
  formatAxisLabel?: (label: string) => string;
  /** 棒・円のツールチップに出す操作ボタン（ラベルごとに生成。undefined ならボタン無し） */
  getAction?: (
    label: string,
  ) => { label: string; onClick: () => void } | undefined;
}

const DistributionChart = ({
  title,
  hue,
  headline,
  myData,
  isLoading,
  isStale = false,
  getColor,
  myName,
  skeletonCount = 10,
  stepControl,
  displayMode,
  rivalComparison,
  formatLabel,
  formatAxisLabel,
  getAction,
}: DistributionChartProps) => {
  const c = useChartColors();
  const { t, tFormat } = useTranslation();
  const effectiveMyName = myName ?? t("dashboard.me");
  const effectiveRivalName = rivalComparison?.rivalName ?? t("dashboard.rival");
  const rivalData = rivalComparison?.rivalData;
  const { close: closeBars, getProps: getBarOpenProps } = useSingleOpen();
  const [chartType, setChartType] = useState<"bar" | "pie">("bar");
  const containerRef = useRef<HTMLDivElement>(null);
  const maxBarRef = useRef<HTMLDivElement>(null);

  const maxIndex = myData.reduce(
    (maxI, d, i, arr) => (d.count > arr[maxI].count ? i : maxI),
    0,
  );

  useEffect(() => {
    if (!containerRef.current || !maxBarRef.current) return;
    const container = containerRef.current;
    const bar = maxBarRef.current;
    container.scrollLeft =
      bar.offsetLeft - container.offsetWidth / 2 + bar.offsetWidth / 2;
  }, [myData]);

  if (isLoading) return <DistributionChartSkeleton count={skeletonCount} />;
  if (!myData || myData.length === 0) return null;

  const rivalMap = rivalData
    ? new Map(rivalData.map((d) => [d.label, d.count]))
    : null;

  const maxCount = Math.max(
    ...myData.map((d) => d.count),
    ...(rivalData?.map((d) => d.count) ?? []),
    1,
  );

  const countPerSegment = segmentUnit(maxCount);

  const unit: "bpi" | "scoreRate" | undefined =
    stepControl === undefined
      ? undefined
      : displayMode?.mode === "scoreRate"
        ? "scoreRate"
        : "bpi";

  const { breakdown, labels: focused } = headline ?? {};

  return (
    <DashCard hue={hue} gap={3} stale={isStale}>
      <CardLead
        title={title}
        figure={headline}
        description={
          chartType === "bar"
            ? tFormat("dashboard.distribution.perSegment", {
                count: countPerSegment,
              })
            : undefined
        }
        actions={
          <>
            {displayMode && (
              <SegmentedControl
                size="sm"
                iconOnly
                label={title}
                value={displayMode.mode}
                onChange={displayMode.onModeChange}
                options={[
                  {
                    value: "rank",
                    label: t("dashboard.distribution.modeRank"),
                    icon: Medal,
                  },
                  {
                    value: "scoreRate",
                    label: t("dashboard.distribution.modeScoreRate"),
                    icon: Percent,
                  },
                ]}
              />
            )}
            {stepControl && <HistogramStepControl {...stepControl} />}
            <SegmentedControl
              size="sm"
              iconOnly
              label={title}
              value={chartType}
              onChange={setChartType}
              options={[
                {
                  value: "bar",
                  label: t("dashboard.distribution.chartBar"),
                  icon: BarChart2,
                },
                {
                  value: "pie",
                  label: t("dashboard.distribution.chartPie"),
                  icon: PieChartIcon,
                },
              ]}
            />
          </>
        }
      >
        {breakdown}
      </CardLead>

      {rivalData && chartType === "bar" && (
        <Flex justify="end">
          <RivalLegend
            myName={effectiveMyName}
            rivalName={effectiveRivalName}
          />
        </Flex>
      )}

      {chartType === "bar" ? (
        <TooltipProvider>
          <Flex
            ref={containerRef}
            onMouseLeave={closeBars}
            overflowX="auto"
            padX="xs"
            align="start"
            gap={myData.length > 30 ? 0 : 1}
            justify={myData.length > 30 ? undefined : "between"}
          >
            {myData.map((item, i) => {
              const numVal = parseFloat(item.label);
              const dense = myData.length > 30;
              const labelInterval = dense ? 20 : 10;
              const showLabel =
                !!formatAxisLabel ||
                isNaN(numVal) ||
                item.label === "100+" ||
                numVal % labelInterval === 0;
              const showCount = !stepControl || stepControl.step >= 5;
              return (
                <ChartBarUnit
                  key={item.label}
                  label={item.label}
                  displayLabel={formatLabel?.(item.label)}
                  axisLabel={formatAxisLabel?.(item.label)}
                  action={getAction?.(item.label)}
                  {...getBarOpenProps(item.label)}
                  myCount={item.count}
                  rivalCount={rivalMap?.get(item.label)}
                  maxCount={maxCount}
                  countPerSegment={countPerSegment}
                  color="hsl(var(--bpim-primary))"
                  outOfFocus={
                    !!focused && !rivalData && !focused.includes(item.label)
                  }
                  index={i}
                  totalCount={myData.length}
                  primaryColor="hsl(var(--bpim-primary))"
                  warningColor={c.warning}
                  showLabel={showLabel}
                  showCount={showCount}
                  step={stepControl?.step}
                  unit={unit}
                  myName={effectiveMyName}
                  rivalName={effectiveRivalName}
                  dense={myData.length > 30}
                  maxRef={i === maxIndex ? maxBarRef : undefined}
                />
              );
            })}
          </Flex>
        </TooltipProvider>
      ) : (
        <Flex align="start" justify="center" gap={2}>
          <DistributionPie
            data={myData}
            getColor={getColor}
            formatLabel={formatLabel}
            getAction={getAction}
            label={rivalData ? effectiveMyName : ""}
            labelColor={c.primary}
          />
          {rivalData && (
            <DistributionPie
              data={rivalData}
              getColor={getColor}
              formatLabel={formatLabel}
              getAction={getAction}
              label={effectiveRivalName}
              labelColor={c.warning}
            />
          )}
        </Flex>
      )}
    </DashCard>
  );
};

export default DistributionChart;
