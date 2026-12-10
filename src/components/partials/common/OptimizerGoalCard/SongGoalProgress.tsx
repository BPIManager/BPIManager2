import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  goalProgressPct,
  isGoalAchieved,
  remainingScoreToGoal,
} from "@/utils/goals/progress";
import { AchievedBadge, JourneyTrack } from "./GoalCard";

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
    <div className="flex items-baseline gap-1.5 whitespace-nowrap text-[11px] leading-none">
      <span className="text-bpim-muted">{label}</span>
      {exScore != null ? (
        <>
          <span className="font-mono font-bold text-bpim-text">{exScore}</span>
          <span className="font-mono text-bpim-muted">BPI {bpi.toFixed(2)}</span>
        </>
      ) : (
        <span className="text-bpim-subtle">
          {t("optimizer.customGoal.unplayed")}
        </span>
      )}
    </div>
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
    <div className="flex flex-col gap-1.5 pt-1.5 pr-2 pb-2 pl-4 lg:pr-4">
      <div className="flex items-center justify-between gap-2">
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
      </div>
      <JourneyTrack
        pct={goalProgressPct(goal)}
        achieved={achieved}
        auxLeft={
          gained > 0 && (
            <span className="flex flex-wrap gap-x-2">
              <span>
                {tFormat("optimizer.bpiJourney.gainedPoints", { diff: gained })}
              </span>
              {contribution >= MIN_VISIBLE_CONTRIBUTION && (
                <span className="text-bpim-primary">
                  {tFormat("optimizer.bpiJourney.contribution", {
                    value: contribution.toFixed(2),
                  })}
                </span>
              )}
            </span>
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
    </div>
  );
};
