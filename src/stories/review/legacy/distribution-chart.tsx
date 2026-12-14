import { useState, useRef, useEffect } from "react";
import DistributionChartSkeleton from "@/components/partials/common/DashBoard/DistributionChart/skeleton";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useSingleOpen } from "@/hooks/common/useSingleOpen";
import type { ChartData } from "@/types/ui/chart";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BarChart2, PieChartIcon, Percent, Medal } from "lucide-react";
import type { RankDisplayMode } from "@/types/ui/distribution";
import ChartBarUnit from "@/components/partials/common/DashBoard/DistributionChart/ChartBarUnit";
import DistributionPie from "@/components/partials/common/DashBoard/DistributionChart/DistributionPie";
import HistogramStepControl, {
  type StepControl,
} from "@/components/partials/common/DashBoard/DistributionChart/HistogramStepControl";
import Text from "@/components/ui/complex/typography/text";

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
    <DashboardCard>
      <style dangerouslySetInnerHTML={{ __html: animationStyles }} />

      <div className="mb-6 flex items-center justify-between">
        <Text
          variant="inherit"
          as="h3"
          className="text-sm font-bold uppercase text-bpim-muted"
        >
          {title}
        </Text>
        <div className="flex items-center gap-3">
          {rivalData && chartType === "bar" && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-bpim-primary" />
                <Text
                  variant="inherit"
                  as="span"
                  className="text-xs text-bpim-primary"
                >
                  {effectiveMyName}
                </Text>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-bpim-warning opacity-60" />
                <Text
                  variant="inherit"
                  as="span"
                  className="text-xs text-bpim-warning"
                >
                  {effectiveRivalName}
                </Text>
              </div>
            </div>
          )}
          {displayMode && (
            <div className="flex items-center rounded-md border border-bpim-border">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => displayMode.onModeChange("rank")}
                className={cn(
                  "rounded-r-none",
                  displayMode.mode === "rank" && "",
                )}
                borderSide={"end"}
                borderColor={"default"}
                surface={displayMode.mode === "rank" ? "overlay" : undefined}
                aria-pressed={displayMode.mode === "rank"}
                aria-label={t("dashboard.distribution.modeRank")}
                title={t("dashboard.distribution.modeRank")}
              >
                <Medal />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => displayMode.onModeChange("scoreRate")}
                surface={
                  displayMode.mode === "scoreRate" ? "overlay" : undefined
                }
                aria-pressed={displayMode.mode === "scoreRate"}
                aria-label={t("dashboard.distribution.modeScoreRate")}
                title={t("dashboard.distribution.modeScoreRate")}
              >
                <Percent />
              </Button>
            </div>
          )}
          {stepControl && <HistogramStepControl {...stepControl} />}
          <div className="flex items-center rounded-md border border-bpim-border">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setChartType("bar")}
              className={cn("rounded-r-none", chartType === "bar" && "")}
              borderSide={"end"}
              borderColor={"default"}
              surface={chartType === "bar" ? "overlay" : undefined}
              aria-pressed={chartType === "bar"}
              aria-label={t("dashboard.distribution.chartBar")}
            >
              <BarChart2 />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setChartType("pie")}
              surface={chartType === "pie" ? "overlay" : undefined}
              aria-pressed={chartType === "pie"}
              aria-label={t("dashboard.distribution.chartPie")}
            >
              <PieChartIcon />
            </Button>
          </div>
        </div>
      </div>

      {chartType === "bar" ? (
        <TooltipProvider>
          <div
            ref={containerRef}
            onMouseLeave={closeBars}
            className={cn(
              "overflow-x-auto px-1",
              myData.length > 30
                ? "flex items-start gap-0"
                : "flex items-start justify-between gap-1",
            )}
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
          </div>
        </TooltipProvider>
      ) : (
        <div className="flex items-start justify-center gap-2">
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
        </div>
      )}
    </DashboardCard>
  );
};

export default DistributionChart;
