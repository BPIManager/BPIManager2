import { useState, useRef, useEffect } from "react";
import DistributionChartSkeleton from "@/components/partials/common/DashBoard/DistributionChart/skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useSingleOpen } from "@/hooks/common/useSingleOpen";
import type { ChartData } from "@/types/ui/chart";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BarChart2, PieChartIcon, Percent, Medal } from "lucide-react";
import type { RankDisplayMode } from "@/types/ui/distribution";
import ChartBarUnit from "./ChartBarUnit";
import DistributionPie from "./DistributionPie";
import HistogramStepControl, { type StepControl } from "./HistogramStepControl";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const animationStyles = `
  @keyframes bounceGrow {
    0%   { transform: scaleY(0); }
    60%  { transform: scaleY(1.1); }
    80%  { transform: scaleY(0.95); }
    100% { transform: scaleY(1); }
  }
`;

interface DisplayModeControl {
  mode: RankDisplayMode;
  onModeChange: (mode: RankDisplayMode) => void;
}

interface RivalComparison {
  rivalData: ChartData[];
  rivalName?: string;
}

interface DistributionChartProps {
  title: string;
  myData: ChartData[];
  isLoading: boolean;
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
  myData,
  isLoading,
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
  const { t } = useTranslation();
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

  const unit: "bpi" | "scoreRate" | undefined =
    stepControl === undefined
      ? undefined
      : displayMode?.mode === "scoreRate"
        ? "scoreRate"
        : "bpi";

  return (
    <DashCard gap={6}>
      <style dangerouslySetInnerHTML={{ __html: animationStyles }} />

      <Box asChild>
        <CardHeader
          title={title}
          actions={
            <>
              {rivalData && chartType === "bar" && (
                <RivalLegend
                  myName={effectiveMyName}
                  rivalName={effectiveRivalName}
                />
              )}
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
        />
      </Box>

      {chartType === "bar" ? (
        <TooltipProvider>
          <Flex
            ref={containerRef}
            onMouseLeave={closeBars}
            overflowX="auto"
            px={1}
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
                  color={getColor(item.label)}
                  index={i}
                  totalCount={myData.length}
                  primaryColor={c.primary}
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
