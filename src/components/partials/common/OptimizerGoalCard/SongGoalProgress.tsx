import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  goalProgressPct,
  isGoalAchieved,
  remainingScoreToGoal,
} from "@/utils/goals/progress";
import { AchievedBadge, JourneyTrack } from "./GoalCard";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** これ未満の総合BPIへの寄与は小数第2位に現れないため表示しない */
const MIN_VISIBLE_CONTRIBUTION = 0.005;

const GoalEndpoint = ({
  label,
  exScore,
  bpi,
}: {
  label: string;
  exScore: number | null;
  bpi: number;
}) => {
  const { t } = useTranslation();
  return (
    <Flex
      align="baseline"
      gap={1.5}
      whitespace="nowrap"
      fontSize="xs"
      leading="none"
    >
      <Text color="bpim-muted">{label}</Text>
      {exScore != null ? (
        <>
          <Text fontFamily="mono" fontWeight="bold" color="bpim-text">
            {exScore}
          </Text>
          <Text fontFamily="mono" color="bpim-muted">
            BPI {bpi.toFixed(2)}
          </Text>
        </>
      ) : (
        <Text color="bpim-subtle">{t("optimizer.customGoal.unplayed")}</Text>
      )}
    </Flex>
  );
};

/** 楽曲一覧の行の下に出す、作成時から目標までの距離グラフ */
export const SongGoalProgress = ({ goal }: { goal: GoalSongStep }) => {
  const { t, tFormat } = useTranslation();
  const achieved = isGoalAchieved(goal);
  const gained =
    goal.currentExScore != null && goal.fromExScore != null
      ? goal.currentExScore - goal.fromExScore
      : 0;
  const contribution = goal.contribution ?? 0;

  return (
    <Flex
      direction="col"
      gap={1.5}
      pt={1.5}
      pr={{ base: 2, lg: 4 }}
      pb={2}
      pl={4}
    >
      <Flex align="center" justify="between" gap={2}>
        <GoalEndpoint
          label={t("optimizer.bpiJourney.created")}
          exScore={goal.fromExScore}
          bpi={goal.fromBpi}
        />
        <GoalEndpoint
          label={t("optimizer.bpiJourney.target")}
          exScore={goal.toExScore}
          bpi={goal.toBpi}
        />
      </Flex>
      <JourneyTrack
        pct={goalProgressPct(goal)}
        achieved={achieved}
        auxLeft={
          gained > 0 && (
            <Flex as="span" wrap="wrap" gapX={2}>
              <span>
                {tFormat("optimizer.bpiJourney.gainedPoints", { diff: gained })}
              </span>
              {contribution >= MIN_VISIBLE_CONTRIBUTION && (
                <Text color="bpim-primary">
                  {tFormat("optimizer.bpiJourney.contribution", {
                    value: contribution.toFixed(2),
                  })}
                </Text>
              )}
            </Flex>
          )
        }
        auxRight={
          achieved ? (
            <AchievedBadge />
          ) : (
            tFormat("dashboard.optimizerProgress.remaining", {
              diff: remainingScoreToGoal(goal),
            })
          )
        }
      />
    </Flex>
  );
};
