import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  goalProgressPct,
  isGoalAchieved,
  remainingScoreToGoal,
} from "@/utils/goals/progress";
import { AchievedBadge, JourneyTrack } from "./GoalCard";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
    <Inline
      textSize="11px"
      whitespace="nowrap"
      textLeading="none"
      gap="sm"
      align="baseline"
    >
      <Text variant="inherit" color="muted">
        {label}
      </Text>
      {exScore != null ? (
        <>
          <Text variant="inherit" weight="bold" color="text" family="mono">
            {exScore}
          </Text>
          <Text variant="inherit" color="muted" family="mono">
            BPI {bpi.toFixed(2)}
          </Text>
        </>
      ) : (
        <Text variant="inherit" color="subtle">
          {t("optimizer.customGoal.unplayed")}
        </Text>
      )}
    </Inline>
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
    <Stack
      paddingTop="sm"
      paddingRight="md"
      paddingBottom="md"
      paddingLeft="xl"
      lgPaddingRight="xl"
      gap="sm"
    >
      <Inline gap="md" align="center" justify="between">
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
      </Inline>
      <JourneyTrack
        pct={goalProgressPct(goal)}
        achieved={achieved}
        auxLeft={
          gained > 0 && (
            <Inline asChild gap="none" wrap gapX="md">
              <span>
                <span>
                  {tFormat("optimizer.bpiJourney.gainedPoints", {
                    diff: gained,
                  })}
                </span>
                {contribution >= MIN_VISIBLE_CONTRIBUTION && (
                  <Text variant="inherit" color="primary">
                    {tFormat("optimizer.bpiJourney.contribution", {
                      value: contribution.toFixed(2),
                    })}
                  </Text>
                )}
              </span>
            </Inline>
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
    </Stack>
  );
};
