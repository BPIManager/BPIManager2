"use client";

import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { BPM_CONST } from "@/constants/iidx/bpmBands";
import type { BpmBandBpiItem } from "@/types/stats/distribution";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box
      h={2.5}
      roundedR="sm"
      origin="left"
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
      <Flex direction="col" gap={2}>
        {ordered.map((row, i) => {
          const myColor =
            row.myBpi !== null ? getBpiColorStyle(row.myBpi).bg : "transparent";
          const rivalColor =
            row.rivalBpi !== null
              ? getBpiColorStyle(row.rivalBpi).bg
              : "transparent";

          return (
            <Flex
              key={row.label}
              {...(onShowList
                ? clickableProps(() => onShowList(row.label))
                : {})}
              title={onShowList ? showListLabel : undefined}
              align="center"
              gap={2}
              rounded="md"
              px={1}
              py={0.5}
              transition="colors"
              duration={150}
              cursor={onShowList ? "pointer" : undefined}
              _hover={{ bg: onShowList ? "bpim-overlay" : undefined }}
            >
              <Text
                w={16}
                shrink={0}
                textAlign="right"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-muted"
              >
                {row.label}
              </Text>

              <Flex flex={1} direction="col" gap={0.75}>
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
              </Flex>

              <Flex w={13} shrink={0} direction="col" gap={0.75}>
                {row.myBpi !== null && (
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    leading="[10px]"
                    style={{ color: myColor }}
                  >
                    {row.myBpi.toFixed(1)}
                  </Text>
                )}
                {rivalMap && row.rivalBpi !== null && (
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    leading="[10px]"
                    opacity={70}
                    style={{ color: rivalColor }}
                  >
                    {row.rivalBpi.toFixed(1)}
                  </Text>
                )}
              </Flex>
            </Flex>
          );
        })}

        <Flex mt={1} justify="between" px={17}>
          <Text fontSize="2xs" color="bpim-muted">
            {BPI_MIN}
          </Text>
          <Text fontSize="2xs" color="bpim-muted">
            0
          </Text>
          <Text fontSize="2xs" color="bpim-muted">
            {scaleMax}
          </Text>
        </Flex>
      </Flex>
    </>
  );
};

export default BpmBpiChart;
