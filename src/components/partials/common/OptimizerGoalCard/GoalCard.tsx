import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  countAchievedGoals,
  isAllGoalsAchieved,
  journeyPct,
} from "@/utils/goals/progress";

export const AchievedBadge = () => {
  const { t } = useTranslation();
  return (
    <span className="shrink-0 rounded-full bg-bpim-success px-2 py-0.5 text-[11px] font-black text-white">
      {t("dashboard.optimizerProgress.achieved")}
    </span>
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
    <div className="flex flex-col gap-1">
      <div className="relative h-2.5 w-full rounded-full bg-bpim-muted/20">
        <div
          className={cn("h-full rounded-full", color)}
          style={{ width: position }}
        />
        <div
          className={cn(
            "absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bpim-bg shadow-sm",
            color,
          )}
          style={{ left: position }}
        />
      </div>
      {(auxLeft || auxRight) && (
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold">
          <span className="text-bpim-success">{auxLeft}</span>
          <span className="shrink-0 text-bpim-muted">{auxRight}</span>
        </div>
      )}
    </div>
  );
};

/** BPIの色付きチップ。「BPI」という文字ラベルを必ず併記し、単なる色数字にしない。 */
const BpiTag = ({ bpi, size = "sm" }: { bpi: number; size?: "sm" | "lg" }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md font-mono font-black",
        size === "lg" ? "px-2.5 py-1 text-base" : "px-1.5 py-0.5 text-xs",
      )}
      style={{ backgroundColor: bg, color }}
    >
      <span
        className={cn(
          "font-bold opacity-80",
          size === "lg" ? "text-xs" : "text-[10px]",
        )}
      >
        BPI
      </span>
      {bpi.toFixed(2)}
    </span>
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
  <div
    className={cn(
      "flex flex-1 flex-col items-center gap-1 rounded-lg p-2 text-center",
      emphasize
        ? "border-2 bg-bpim-bg"
        : "border border-bpim-border/60 bg-bpim-bg/60",
      emphasize &&
        (achieved
          ? "border-bpim-success"
          : "border-bpim-primary/60"),
    )}
  >
    <span
      className={cn(
        "text-[11px] font-bold",
        emphasize ? "text-bpim-text" : "text-bpim-muted",
      )}
    >
      {label}
    </span>
    {children}
  </div>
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
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-bpim-muted/15">
      {achievedPct > 0 && (
        <div className="bg-bpim-success" style={{ width: `${achievedPct}%` }} />
      )}
      {remainingPct > 0 && (
        <div
          className="bg-bpim-muted/30"
          style={{ width: `${remainingPct}%` }}
        />
      )}
    </div>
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
      <div className="flex flex-col items-center gap-2 rounded-xl border border-bpim-border bg-bpim-surface p-4">
        <span className="text-xs font-bold text-bpim-muted">
          {t("optimizer.bpiJourney.target")}
        </span>
        <BpiTag bpi={targetTotalBpi} size="lg" />
      </div>
    );
  }

  const start = hasCreated ? createdTotalBpi : currentTotalBpi;
  const pct = journeyPct(start, currentTotalBpi, targetTotalBpi);
  const isAchieved = isAllGoalsAchieved(steps);

  return (
    <div className="flex flex-col gap-3">
      {steps.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-bpim-text">
              {tFormat("optimizer.bpiJourney.songsAchieved", {
                achieved: achievedCount,
                total: steps.length,
              })}
            </span>
            {isAchieved && <AchievedBadge />}
          </div>
          <SongStatusBar steps={steps} />
        </div>
      )}

      <div className="flex items-stretch gap-2">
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
      </div>

      <JourneyTrack pct={pct} achieved={isAchieved} />
    </div>
  );
};
