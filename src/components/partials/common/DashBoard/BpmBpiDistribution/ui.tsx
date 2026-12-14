"use client";

import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { BPM_CONST } from "@/constants/iidx/bpmBands";
import type { BpmBandBpiItem } from "@/types/stats/distribution";
import { cn } from "@/lib/utils";
import { clickableProps } from "@/utils/common/clickableProps";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface BpmBpiChartProps {
  myData: BpmBandBpiItem[];
  rivalData?: BpmBandBpiItem[];
  /** 指定時のみ、帯の行をクリックで対象曲の一覧へ遷移できる（自分のダッシュボード用） */
  onShowList?: (label: string) => void;
  /** 行のホバー表示（title）に出す説明 */
  showListLabel?: string;
}

const HorizontalBar = ({
  bpi,
  color,
  opacity = 1,
  animDelay = 0,
  scaleMax,
}: {
  bpi: number;
  color: string;
  opacity?: number;
  animDelay?: number;
  scaleMax: number;
}) => {
  const { BPI_MIN } = BPM_CONST;
  const range = scaleMax - BPI_MIN;
  const clampedBpi = Math.max(BPI_MIN, Math.min(scaleMax, bpi));
  const widthPct = ((clampedBpi - BPI_MIN) / range) * 100;

  return (
    <div
      className="h-2.5 rounded-r-sm origin-left"
      style={{
        width: `${widthPct}%`,
        backgroundColor: color,
        opacity,
        animation: `growWidth 0.5s ease-out ${animDelay}s both`,
      }}
    />
  );
};

const BpmBpiChart = ({
  myData,
  rivalData,
  onShowList,
  showListLabel,
}: BpmBpiChartProps) => {
  const { BPI_MAX, BPI_MIN, BPM_BAND_ORDER } = BPM_CONST;
  const rivalMap = rivalData
    ? new Map(rivalData.map((d) => [d.label, d.totalBpi]))
    : null;

  const allBpiValues = [
    ...myData.map((d) => d.totalBpi),
    ...(rivalData?.map((d) => d.totalBpi) ?? []),
  ];
  const dataMax = allBpiValues.length > 0 ? Math.max(...allBpiValues) : BPI_MAX;
  const scaleMax = Math.min(BPI_MAX, Math.ceil((dataMax + 10) / 10) * 10);

  const ordered = BPM_BAND_ORDER.map((label) => ({
    label,
    myBpi: myData.find((d) => d.label === label)?.totalBpi ?? null,
    rivalBpi: rivalMap?.get(label) ?? null,
  })).filter((row) => row.myBpi !== null || row.rivalBpi !== null);

  return (
    <>
      <style>{`@keyframes growWidth { from { width: 0 } }`}</style>
      <Stack gap="md">
        {ordered.map((row, i) => {
          const myColor =
            row.myBpi !== null ? getBpiColorStyle(row.myBpi).bg : "transparent";
          const rivalColor =
            row.rivalBpi !== null
              ? getBpiColorStyle(row.rivalBpi).bg
              : "transparent";

          return (
            <div
              key={row.label}
              {...(onShowList
                ? clickableProps(() => onShowList(row.label))
                : {})}
              title={onShowList ? showListLabel : undefined}
              className={cn(
                "flex items-center gap-2 rounded-md px-1 py-0.5 transition-colors duration-150",
                onShowList && "cursor-pointer hover:bg-bpim-overlay",
              )}
            >
              <Text
                width="16"
                variant="inherit"
                size="11px"
                weight="bold"
                color="muted"
                align="right"
                noShrink
              >
                {row.label}
              </Text>

              <div className="flex flex-1 flex-col gap-0.75">
                {row.myBpi !== null && (
                  <HorizontalBar
                    bpi={row.myBpi}
                    color={myColor}
                    animDelay={i * 0.05}
                    scaleMax={scaleMax}
                  />
                )}
                {rivalMap && row.rivalBpi !== null && (
                  <HorizontalBar
                    bpi={row.rivalBpi}
                    color={rivalColor}
                    opacity={0.45}
                    animDelay={i * 0.05 + 0.02}
                    scaleMax={scaleMax}
                  />
                )}
              </div>

              <div className="flex w-13 shrink-0 flex-col gap-0.75">
                {row.myBpi !== null && (
                  <Text
                    as="span"
                    variant="inherit"
                    size="11px"
                    weight="bold"
                    leading="10px"
                    style={{ color: myColor }}
                  >
                    {row.myBpi.toFixed(1)}
                  </Text>
                )}
                {rivalMap && row.rivalBpi !== null && (
                  <Text
                    as="span"
                    variant="inherit"
                    size="11px"
                    weight="bold"
                    opacity={70}
                    leading="10px"
                    style={{ color: rivalColor }}
                  >
                    {row.rivalBpi.toFixed(1)}
                  </Text>
                )}
              </div>
            </div>
          );
        })}

        <Inline
          paddingX="17"
          gap="none"
          align="stretch"
          justify="between"
          marginTop="xs"
        >
          <Text variant="caption">{BPI_MIN}</Text>
          <Text variant="caption">0</Text>
          <Text variant="caption">{scaleMax}</Text>
        </Inline>
      </Stack>
    </>
  );
};

export default BpmBpiChart;
