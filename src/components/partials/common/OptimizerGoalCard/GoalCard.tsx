import type { ReactNode } from "react";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  countAchievedGoals,
  journeyPct,
  remainingScoreToGoal,
  type GoalStage,
} from "@/utils/goals/progress";
import { Badge } from "@/components/ui/badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch, {
  type SwatchTone,
} from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";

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

const BpiPoint = ({
  label,
  bpi,
  lead,
}: {
  label: string;
  bpi: number;
  /** 現在地。目標・作成時より大きく見せる */
  lead?: boolean;
}) => (
  <Flex direction="col" gap={0.5}>
    <Text textStyle="label" tone="muted">
      {label}
    </Text>
    <Text
      textStyle={lead ? "title" : "heading"}
      numeric
      tone={lead ? "primary" : "default"}
    >
      {bpi.toFixed(2)}
    </Text>
  </Flex>
);

/** 目盛りの上限。自動生成の目標は最大400曲になる */
const GAUGE_MAX = 40;

/** 曲ごとの達成状況。1目盛り＝1曲（多いときは割合） */
export const SongStatusBar = ({ steps }: { steps: GoalSongStep[] }) => {
  if (steps.length === 0) return null;
  return (
    <Text display="block" tone="primary">
      <SegmentGauge
        segments={Math.min(steps.length, GAUGE_MAX)}
        value={countAchievedGoals(steps) / steps.length}
      />
    </Text>
  );
};

/** 目標の詳細の先頭。達成した曲数と、総合BPIの作成時→現在→目標 */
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
  const currentTotalBpi = liveCurrentTotalBpi ?? createdTotalBpi;
  const achieved = countAchievedGoals(steps);
  const pointsLeft = steps.reduce((sum, s) => sum + remainingScoreToGoal(s), 0);
  const isAchieved =
    typeof currentTotalBpi === "number" && currentTotalBpi >= targetTotalBpi;

  return (
    <Flex direction="col" gap={4}>
      {steps.length > 0 && (
        <Flex direction="col" gap={3}>
          <CardFigure
            tone="primary"
            value={String(achieved)}
            unit={tFormat("dashboard.figure.goalsOf", { total: steps.length })}
            label={t("dashboard.figure.goalsDone")}
            aside={[
              {
                label: t("dashboard.figure.goalsLeft"),
                value: tFormat("dashboard.figure.goalPoints", {
                  count: pointsLeft,
                }),
              },
            ]}
          />
          <SongStatusBar steps={steps} />
        </Flex>
      )}

      <Flex direction="col" gap={2}>
        <Flex align="center" gap={2}>
          <Text textStyle="bodyStrong" tone="muted">
            {t("optimizer.bpiJourney.currentTotalBpi")}
          </Text>
          {isAchieved && <AchievedBadge />}
        </Flex>
        <Flex align="end" justify="between" gap={2}>
          {typeof createdTotalBpi === "number" && (
            <BpiPoint
              label={t("optimizer.bpiJourney.created")}
              bpi={createdTotalBpi}
            />
          )}
          {typeof currentTotalBpi === "number" && (
            <BpiPoint
              lead
              label={t("optimizer.bpiJourney.current")}
              bpi={currentTotalBpi}
            />
          )}
          <BpiPoint
            label={t("optimizer.bpiJourney.target")}
            bpi={targetTotalBpi}
          />
        </Flex>
        {typeof currentTotalBpi === "number" && (
          <JourneyTrack
            pct={journeyPct(
              createdTotalBpi ?? currentTotalBpi,
              currentTotalBpi,
              targetTotalBpi,
            )}
            stage={isAchieved ? "achieved" : "progress"}
          />
        )}
      </Flex>
    </Flex>
  );
};
