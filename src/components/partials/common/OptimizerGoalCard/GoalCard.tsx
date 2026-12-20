import type { ReactNode } from "react";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  countAchievedGoals,
  journeyPct,
  type GoalStage,
} from "@/utils/goals/progress";
import { Badge } from "@/components/ui/badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch, {
  type SwatchTone,
} from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

export const AchievedBadge = () => {
  const { t } = useTranslation();
  return (
    <Badge variant="success" size="sm">
      {t("dashboard.optimizerProgress.achieved")}
    </Badge>
  );
};

const STAGE_PAINT: Record<GoalStage, SwatchTone> = {
  notStarted: "muted",
  progress: "primary",
  close: "warning",
  achieved: "success",
};

/** 現在地を示すマーカー付きの進捗バー。両端に「伸び幅/残り」を補助表示できる。 */
export const JourneyTrack = ({
  pct,
  stage,
  auxLeft,
  auxRight,
  bubble,
  lead,
}: {
  pct: number;
  stage: GoalStage;
  auxLeft?: ReactNode;
  auxRight?: ReactNode;
  /** マーカーの上に常時表示する吹き出し（現在値など） */
  bubble?: ReactNode;
  /** 吹き出しと同じ行の左端に置く見出し */
  lead?: ReactNode;
}) => {
  const clamped = Math.max(pct, 4);
  const position = `${clamped}%`;
  const paint = STAGE_PAINT[stage];
  // 端では吹き出しが枠外にはみ出さないよう、寄せ方を切り替える
  const bubbleShift = clamped > 85 ? "-100%" : "-50%";
  return (
    <Flex direction="col" gap={1}>
      {bubble && (
        <Box position="relative" w="full" h={6}>
          {lead && (
            <Flex align="center" h="full">
              {lead}
            </Flex>
          )}
          <Box
            position="absolute"
            style={{
              left: `max(${position}, 9rem)`,
              bottom: 0,
              transform: `translateX(${bubbleShift})`,
            }}
          >
            {bubble}
          </Box>
        </Box>
      )}
      <Swatch paint="track" position="relative" h={2.5} w="full">
        <Swatch
          paint={paint}
          as="div"
          display="block"
          h="full"
          style={{ width: position }}
        />
        <Swatch
          position="absolute"
          top="1/2"
          h={4}
          w={4}
          translateX="-1/2"
          translateY="-1/2"
          style={{ left: position }}
          paint={paint}
          shape="marker"
        />
      </Swatch>
      {(auxLeft || auxRight) && (
        <Flex
          align="center"
          justify="between"
          gap={2}
          textStyle="bodyStrong"
          numeric
        >
          <Text tone="success">{auxLeft}</Text>
          <Text shrink={0} tone="muted">
            {auxRight}
          </Text>
        </Flex>
      )}
    </Flex>
  );
};

/** 総合BPIの色付きチップ。「作成時」「現在」「目標」のラベルを必ず併記し、単なる色数字にしない。 */
const BpiTag = ({ label, bpi }: { label: string; bpi: number }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Swatch
      display="inline-flex"
      align="center"
      gap={1}
      numeric
      whitespace="nowrap"
      textStyle="bodyStrong"
      style={{ backgroundColor: bg, color }}
      paint="data"
      shape="bar"
      padX="sm"
      padY="xs"
    >
      <Text textStyle="label" dim="light">
        {label}
      </Text>
      {bpi.toFixed(2)}
    </Swatch>
  );
};

/**
 * 曲ごとの達成状況を面積比の積み上げバーで示す。1曲1ドットだと自動生成プラン（最大400曲）で破綻するため、曲数に依らない比率表現にする。
 */
export const SongStatusBar = ({ steps }: { steps: GoalSongStep[] }) => {
  const total = steps.length;
  if (total === 0) return null;

  const achievedCount = countAchievedGoals(steps);
  const remainingCount = total - achievedCount;
  const achievedPct = (achievedCount / total) * 100;
  const remainingPct = (remainingCount / total) * 100;

  return (
    <Swatch display="flex" paint="track" h={2.5} w="full" overflow="hidden">
      {achievedPct > 0 && (
        <Surface variant="success" style={{ width: `${achievedPct}%` }} />
      )}
      {remainingPct > 0 && (
        <Surface variant="tint" style={{ width: `${remainingPct}%` }} />
      )}
    </Swatch>
  );
};

/**
 * 総合BPIの推移。目標カードは「概観」であることが一目で分かるよう、
 * 曲別カードには無い達成率(n/m曲)と比率バーを先頭に置く。
 */
export const GoalBpiJourney = ({
  memo,
  liveCurrentTotalBpi,
  steps,
}: {
  memo: OptimizeMemoResponse;
  liveCurrentTotalBpi: number | null;
  steps: GoalSongStep[];
}) => {
  const { t, tFormat } = useTranslation();
  const createdTotalBpi = memo.reportData.currentTotalBpi;
  const targetTotalBpi = memo.reportData.targetTotalBpi ?? memo.targetBpi;
  const hasCreated = typeof createdTotalBpi === "number";
  const currentTotalBpi = liveCurrentTotalBpi ?? createdTotalBpi;
  const achievedCount = countAchievedGoals(steps);

  if (
    typeof currentTotalBpi !== "number" ||
    typeof targetTotalBpi !== "number"
  ) {
    return (
      <Surface
        display="flex"
        padding="lg"
        direction="col"
        align="center"
        gap={2}
      >
        <Text textStyle="bodyStrong" tone="muted">
          {t("optimizer.bpiJourney.currentTotalBpi")}
        </Text>
        <BpiTag label={t("optimizer.bpiJourney.target")} bpi={targetTotalBpi} />
      </Surface>
    );
  }

  const start = hasCreated ? createdTotalBpi : currentTotalBpi;
  const isAchieved = currentTotalBpi >= targetTotalBpi;
  const pct = journeyPct(start, currentTotalBpi, targetTotalBpi);

  return (
    <Flex direction="col" gap={2}>
      {steps.length > 0 && (
        <Flex direction="col" gap={1.5}>
          <Flex align="center" justify="between" gap={2}>
            <Text textStyle="bodyStrong" tone="default">
              {tFormat("optimizer.bpiJourney.songsAchieved", {
                achieved: achievedCount,
                total: steps.length,
              })}
            </Text>
          </Flex>
          <SongStatusBar steps={steps} />
        </Flex>
      )}

      <JourneyTrack
        pct={pct}
        lead={
          <Flex align="center" gap={2}>
            <Text textStyle="bodyStrong" tone="muted">
              {t("optimizer.bpiJourney.currentTotalBpi")}
            </Text>
            {isAchieved && <AchievedBadge />}
          </Flex>
        }
        stage={isAchieved ? "achieved" : "progress"}
        bubble={
          <BpiTag
            label={t("optimizer.bpiJourney.current")}
            bpi={currentTotalBpi}
          />
        }
      />
      <Flex align="center" justify={hasCreated ? "between" : "end"} gap={2}>
        {hasCreated && (
          <BpiTag
            label={t("optimizer.bpiJourney.created")}
            bpi={createdTotalBpi}
          />
        )}
        <BpiTag label={t("optimizer.bpiJourney.target")} bpi={targetTotalBpi} />
      </Flex>
    </Flex>
  );
};
