import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useChartColors } from "@/hooks/common/useChartColors";
import type { ChartData } from "@/types/ui/chart";
import { BarChart2, PieChartIcon, Percent, Medal } from "lucide-react";
import type { RankDisplayMode } from "@/types/ui/distribution";
import ChartBarUnit from "./distribution-bar";
import DistributionPie from "./distribution-pie";
import HistogramStepControl, {
  type StepControl,
} from "./histogram-step-control";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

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
  labels: {
    me: string;
    rival: string;
    modeRank: string;
    modeScoreRate: string;
    chartBar: string;
    chartPie: string;
    zoomOut: string;
    zoomIn: string;
  };
  myData: ChartData[];
  getColor: (label: string) => string;
  myName?: string;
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
  labels,
  myData,
  getColor,
  myName,
  stepControl,
  displayMode,
  rivalComparison,
  formatLabel,
  formatAxisLabel,
  getAction,
}: DistributionChartProps) => {
  const c = useChartColors();
  const effectiveMyName = myName ?? labels.me;
  const effectiveRivalName = rivalComparison?.rivalName ?? labels.rival;
  const rivalData = rivalComparison?.rivalData;
  const [openBar, setOpenBar] = useState<string | null>(null);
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
  }, [myData, chartType]);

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
    <figure aria-label={title} className="min-w-0">
      <style>{animationStyles}</style>

      <Inline gap="md" wrap align="center" justify="between" marginBottom="2xl">
        <Text as="h3" variant="section-eyebrow">
          {title}
        </Text>
        <Inline gap="md" wrap align="center">
          {rivalData && chartType === "bar" && (
            <Inline gap="lg" align="center">
              <Inline gap="xs" align="center">
                <div className="h-2 w-2 rounded-full bg-bpim-primary" />
                <Text variant="inherit" size="xs" color="primary">
                  {effectiveMyName}
                </Text>
              </Inline>
              <Inline gap="xs" align="center">
                <div className="h-2 w-2 rounded-full bg-bpim-warning opacity-60" />
                <Text variant="inherit" size="xs" color="warning">
                  {effectiveRivalName}
                </Text>
              </Inline>
            </Inline>
          )}
          {displayMode && (
            <Inline gap="none" align="center" radius="md" border="default">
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
                aria-label={labels.modeRank}
                title={labels.modeRank}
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
                aria-label={labels.modeScoreRate}
                title={labels.modeScoreRate}
              >
                <Percent />
              </Button>
            </Inline>
          )}
          {stepControl && (
            <HistogramStepControl
              {...stepControl}
              coarserLabel={labels.zoomOut}
              finerLabel={labels.zoomIn}
            />
          )}
          <Inline gap="none" align="center" radius="md" border="default">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setChartType("bar")}
              className={cn("rounded-r-none", chartType === "bar" && "")}
              borderSide={"end"}
              borderColor={"default"}
              surface={chartType === "bar" ? "overlay" : undefined}
              aria-pressed={chartType === "bar"}
              aria-label={labels.chartBar}
            >
              <BarChart2 />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                setOpenBar(null);
                setChartType("pie");
              }}
              surface={chartType === "pie" ? "overlay" : undefined}
              aria-pressed={chartType === "pie"}
              aria-label={labels.chartPie}
            >
              <PieChartIcon />
            </Button>
          </Inline>
        </Inline>
      </Inline>

      {chartType === "bar" ? (
        <div
          ref={containerRef}
          className={cn(
            "relative overflow-x-auto px-1",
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
                open={openBar === item.label}
                onOpenChange={(open) =>
                  setOpenBar((current) =>
                    open ? item.label : current === item.label ? null : current,
                  )
                }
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
      ) : (
        <Inline gap="md" align="start" justify="center">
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
        </Inline>
      )}
    </figure>
  );
};

export default DistributionChart;
