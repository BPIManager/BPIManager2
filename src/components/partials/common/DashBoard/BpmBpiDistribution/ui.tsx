"use client";

import ReachBar from "@/components/ui/complex/data/reach-bar/reach-bar";
import { BPM_CONST } from "@/constants/iidx/bpmBands";
import type { BpmBandBpiItem } from "@/types/stats/distribution";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

/** 横棒の 1 目盛りが表す BPI */
const BPI_PER_SEGMENT = 5;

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
  faint = false,
  size,
  animDelay = 0,
  scaleMax,
}: {
  bpi: number;
  color: string;
  faint?: boolean;
  size: "sm" | "lg";
  animDelay?: number;
  scaleMax: number;
}) => {
  const { BPI_MIN } = BPM_CONST;
  const range = scaleMax - BPI_MIN;
  const clampedBpi = Math.max(BPI_MIN, Math.min(scaleMax, bpi));
  const widthPct = ((clampedBpi - BPI_MIN) / range) * 100;

  return (
    <ReachBar
      percent={widthPct}
      segment={(BPI_PER_SEGMENT / range) * 100}
      color={color}
      faint={faint}
      size={size}
      delay={animDelay}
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

  const barSize = rivalMap ? "sm" : "lg";
  const axisPct = (bpi: number) =>
    `${((bpi - BPI_MIN) / (scaleMax - BPI_MIN)) * 100}%`;

  return (
    <Flex direction="col" gap={1}>
      {ordered.map((row, i) => {
        return (
          <Surface
            display="flex"
            key={row.label}
            {...(onShowList ? clickableProps(() => onShowList(row.label)) : {})}
            title={onShowList ? showListLabel : undefined}
            align="center"
            gap={2}
            variant="ghost"
            interactive={!!onShowList}
            pad="xs"
          >
            <Text
              w={16}
              shrink={0}
              textAlign="right"
              textStyle="bodyStrong"
              tone="muted"
            >
              {row.label}
            </Text>

            <Flex flex={1} direction="col" gap={0.5}>
              {row.myBpi !== null && (
                <HorizontalBar
                  bpi={row.myBpi}
                  color="hsl(var(--bpim-primary))"
                  size={barSize}
                  animDelay={i * 0.05}
                  scaleMax={scaleMax}
                />
              )}
              {rivalMap && row.rivalBpi !== null && (
                <HorizontalBar
                  bpi={row.rivalBpi}
                  color="hsl(var(--bpim-warning))"
                  size={barSize}
                  faint
                  animDelay={i * 0.05 + 0.02}
                  scaleMax={scaleMax}
                />
              )}
            </Flex>

            <Flex w={13} shrink={0} direction="col" align="end" gap={0.5}>
              {row.myBpi !== null && (
                <Text textStyle="title" numeric tone="default">
                  {row.myBpi.toFixed(1)}
                </Text>
              )}
              {rivalMap && row.rivalBpi !== null && (
                <Text textStyle="bodyStrong" tone="warning">
                  {row.rivalBpi.toFixed(1)}
                </Text>
              )}
            </Flex>
          </Surface>
        );
      })}

      <Flex gap={2} padX="xs" aria-hidden>
        <Box w={16} shrink={0} />
        <Box position="relative" flex={1} h={4}>
          {[BPI_MIN, 0, scaleMax].map((bpi) => (
            <Text
              key={bpi}
              position="absolute"
              top={0}
              translateX="-1/2"
              textStyle="caption"
              numeric
              tone="muted"
              style={{ left: axisPct(bpi) }}
            >
              {bpi}
            </Text>
          ))}
        </Box>
        <Box w={13} shrink={0} />
      </Flex>
    </Flex>
  );
};

export default BpmBpiChart;
