import type { ReactNode } from "react";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  countAchievedGoals,
  isAllGoalsAchieved,
  journeyPct,
} from "@/utils/goals/progress";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const AchievedBadge = () => {
  const { t } = useTranslation();
  return (
    <Text
      shrink={0}
      rounded="full"
      bg="bpim-success"
      px={2}
      py={0.5}
      fontSize="xs"
      fontWeight="black"
      color="white"
    >
      {t("dashboard.optimizerProgress.achieved")}
    </Text>
  );
};

/** 現在地を示すマーカー付きの進捗バー。両端に「伸び幅/残り」を補助表示できる。 */
export const JourneyTrack = ({
  pct,
  achieved,
  auxLeft,
  auxRight,
}: {
  pct: number;
  achieved: boolean;
  auxLeft?: ReactNode;
  auxRight?: ReactNode;
}) => {
  const position = `${Math.max(pct, 4)}%`;
  const color = achieved ? "bg-bpim-success" : "bg-bpim-primary";
  return (
    <Flex direction="col" gap={1}>
      <Box
        position="relative"
        h={2.5}
        w="full"
        rounded="full"
        bg="bpim-muted/20"
      >
        <Box
          h="full"
          rounded="full"
          className={color}
          style={{ width: position }}
        />
        <Box
          position="absolute"
          top="1/2"
          h={4}
          w={4}
          translateX="-1/2"
          translateY="-1/2"
          rounded="full"
          border={2}
          borderColor="bpim-bg"
          shadow="sm"
          className={color}
          style={{ left: position }}
        />
      </Box>
      {(auxLeft || auxRight) && (
        <Flex
          align="center"
          justify="between"
          gap={2}
          fontSize="xs"
          fontFamily="mono"
          fontWeight="bold"
        >
          <Text color="bpim-success">{auxLeft}</Text>
          <Text shrink={0} color="bpim-muted">
            {auxRight}
          </Text>
        </Flex>
      )}
    </Flex>
  );
};

/** BPIの色付きチップ。「BPI」という文字ラベルを必ず併記し、単なる色数字にしない。 */
const BpiTag = ({ bpi, size = "sm" }: { bpi: number; size?: "sm" | "lg" }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Flex
      as="span"
      inline
      align="center"
      gap={1}
      rounded="md"
      fontFamily="mono"
      fontWeight="black"
      px={size === "lg" ? 2.5 : 1.5}
      py={size === "lg" ? 1 : 0.5}
      fontSize={size === "lg" ? "base" : "xs"}
      style={{ backgroundColor: bg, color }}
    >
      <Text
        fontWeight="bold"
        opacity={80}
        fontSize={size === "lg" ? "xs" : "2xs"}
      >
        BPI
      </Text>
      {bpi.toFixed(2)}
    </Flex>
  );
};

/** 「作成時/現在/目標」いずれかの1カラム。`emphasize`で現在地を目立たせる。 */
const JourneyColumn = ({
  label,
  children,
  emphasize,
  achieved,
}: {
  label: string;
  children: ReactNode;
  emphasize?: boolean;
  achieved?: boolean;
}) => (
  <Flex
    flex={1}
    direction="col"
    align="center"
    gap={1}
    rounded="lg"
    p={2}
    textAlign="center"
    border={emphasize ? 2 : true}
    bg={emphasize ? "bpim-bg" : "bpim-bg/60"}
    borderColor={emphasize && achieved ? "bpim-success" : "bpim-primary/60"}
  >
    <Text
      fontSize="xs"
      fontWeight="bold"
      color={emphasize ? "bpim-text" : "bpim-muted"}
    >
      {label}
    </Text>
    {children}
  </Flex>
);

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
    <Flex h={2.5} w="full" overflow="hidden" rounded="full" bg="bpim-muted/15">
      {achievedPct > 0 && (
        <Box bg="bpim-success" style={{ width: `${achievedPct}%` }} />
      )}
      {remainingPct > 0 && (
        <Box bg="bpim-muted/30" style={{ width: `${remainingPct}%` }} />
      )}
    </Flex>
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
      <Flex
        direction="col"
        align="center"
        gap={2}
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        p={4}
      >
        <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
          {t("optimizer.bpiJourney.target")}
        </Text>
        <BpiTag bpi={targetTotalBpi} size="lg" />
      </Flex>
    );
  }

  const start = hasCreated ? createdTotalBpi : currentTotalBpi;
  const pct = journeyPct(start, currentTotalBpi, targetTotalBpi);
  const isAchieved = isAllGoalsAchieved(steps);

  return (
    <Flex direction="col" gap={3}>
      {steps.length > 0 && (
        <Flex direction="col" gap={1.5}>
          <Flex align="center" justify="between" gap={2}>
            <Text fontSize="xs" fontWeight="black" color="bpim-text">
              {tFormat("optimizer.bpiJourney.songsAchieved", {
                achieved: achievedCount,
                total: steps.length,
              })}
            </Text>
            {isAchieved && <AchievedBadge />}
          </Flex>
          <SongStatusBar steps={steps} />
        </Flex>
      )}

      <Flex align="stretch" gap={2}>
        {hasCreated && (
          <JourneyColumn label={t("optimizer.bpiJourney.created")}>
            <BpiTag bpi={createdTotalBpi} />
          </JourneyColumn>
        )}
        <JourneyColumn
          label={t("optimizer.bpiJourney.currentTotalBpi")}
          emphasize
          achieved={isAchieved}
        >
          <BpiTag bpi={currentTotalBpi} size="lg" />
        </JourneyColumn>
        <JourneyColumn label={t("optimizer.bpiJourney.target")}>
          <BpiTag bpi={targetTotalBpi} />
        </JourneyColumn>
      </Flex>

      <JourneyTrack pct={pct} achieved={isAchieved} />
    </Flex>
  );
};
