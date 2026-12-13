import { SongWithScore } from "@/types/songs/score";
import { getDJRank } from "@/utils/songs/djRank";
import { RefObject } from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { clickableProps } from "@/utils/common/clickableProps";
import { SongGoalProgress } from "@/components/partials/common/OptimizerGoalCard/SongGoalProgress";
import SongTendencyBar from "@/components/partials/common/Songs/SongTendencyBar";

export const getLampClass = (clearState: string | null | undefined) => {
  if (!clearState || clearState === "NO PLAY") return "bg-bpim-overlay";
  switch (clearState) {
    case "FAILED":
      return "bg-bpim-subtle";
    case "ASSIST CLEAR":
      return "bg-purple-500";
    case "EASY CLEAR":
      return "bg-green-500";
    case "CLEAR":
      return "bg-bpim-primary";
    case "HARD CLEAR":
      return "bg-bpim-danger";
    case "EX HARD CLEAR":
      return "bg-yellow-500";
    case "FULLCOMBO CLEAR":
      return "bg-gradient-to-b from-white to-yellow-400";
    default:
      return "bg-bpim-overlay";
  }
};

export const DiffBadge = ({
  diff,
  unit = "",
}: {
  diff: number | undefined;
  unit?: string;
}) => {
  if (diff === undefined || diff === null) return null;
  if (diff > 0) {
    return (
      <span className="flex items-center gap-0.5 text-[10px] font-bold text-green-400 mt-0.5">
        <TrendingUp className="h-2.5 w-2.5" />+
        {unit === "bpi" ? diff.toFixed(2) : diff}
      </span>
    );
  }
  if (diff < 0) {
    return (
      <span className="flex items-center gap-0.5 text-[10px] font-bold text-red-400 mt-0.5">
        <TrendingDown className="h-2.5 w-2.5" />
        {unit === "bpi" ? diff.toFixed(2) : diff}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-0.5 text-[10px] font-bold text-bpim-muted mt-0.5">
      <Minus className="h-2.5 w-2.5" />0
    </span>
  );
};

/** 現在ランクからの超過分（例: AAA+12）と次ランクまでの不足分（例: MAX-34）を並べる */
export const DjRankLabels = ({
  exScore,
  maxScore,
}: {
  exScore: number;
  maxScore: number;
}) => (
  <>
    {(["current", "next"] as const).map((mode) => (
      <span
        key={mode}
        className={cn(
          "text-[10px] text-bpim-text whitespace-nowrap leading-none font-mono max-[380px]:text-[9px]",
          // 極端に狭い画面では次のランクを省いて右側のEX/BPIとの重なりを避ける
          mode === "next" && "max-[340px]:hidden",
        )}
      >
        {getDJRank(exScore, maxScore, { mode, output: "label" })}
        <span className="ml-0.5 text-bpim-muted">
          {getDJRank(exScore, maxScore, { mode, output: "value" })}
        </span>
      </span>
    ))}
  </>
);

const SongItem = ({
  song,
  compareVersion,
  onClick,
}: {
  song: SongWithScore;
  compareVersion?: string;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  const lampClass = getLampClass(song.clearState);
  const showCompare =
    compareVersion &&
    compareVersion !== "none" &&
    song.rival !== undefined &&
    song.rival !== null;

  const prevEx = showCompare ? song.rival?.exScore : null;
  const prevBpi = showCompare ? song.rival?.bpi : null;

  return (
    <div
      {...clickableProps(onClick)}
      className={cn(
        "relative w-full mb-2 cursor-pointer transition-colors duration-200 overflow-hidden rounded-sm",
        "bg-bpim-surface hover:bg-bpim-overlay",
        // 傾向の一覧では、未プレーの曲を薄くしてプレー済みの曲を目立たせる
        song.tendency && song.exScore === null && "opacity-50",
      )}
    >
      <div
        className={cn("absolute left-0 top-0 bottom-0 w-1 z-10", lampClass)}
      />

      <div className="grid grid-cols-[1fr_auto]">
        <div className="flex items-center pl-4 pr-3 py-2 min-w-0">
          <div className="flex flex-col gap-0.5 w-full">
            <h3 className="text-sm font-bold text-bpim-text truncate leading-tight">
              {song.title}
            </h3>

            <div className="flex items-center gap-1.5 sm:grid sm:grid-cols-[32px_12px_70px_70px] sm:gap-2">
              <div
                className={cn(
                  "w-8 h-4.5 shrink-0 flex items-center justify-center rounded-sm",
                  diffColors[song.difficulty] || "bg-bpim-surface-2",
                )}
              >
                <span className="text-[11px] font-bold text-white leading-none">
                  {song.difficultyLevel}
                </span>
              </div>

              <span className="shrink-0 text-xs font-bold text-bpim-muted leading-none sm:text-center">
                {song.difficulty.charAt(0)}
              </span>

              {song.exScore !== null && (
                <DjRankLabels
                  exScore={Number(song.exScore)}
                  maxScore={song.notes * 2}
                />
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center bg-bpim-bg/30 p-2 lg:p-4 shrink-0">
          <div className="flex items-end gap-3 font-mono">
            <div className="flex flex-col items-end min-w-12">
              <span className="text-[10px] text-bpim-muted leading-none mb-0.5 uppercase">
                EX
              </span>
              <span className="text-sm lg:text-lg font-bold text-bpim-text leading-none">
                {song.exScore !== null ? song.exScore : "---"}
              </span>
              {showCompare && (
                <div className="flex flex-col items-end">
                  {prevEx !== null && prevEx !== undefined ? (
                    <>
                      <span className="text-[9px] text-bpim-muted leading-none">
                        {t("table.prevLabel")}{prevEx}
                      </span>
                      <DiffBadge diff={song.exDiff} />
                    </>
                  ) : (
                    <span className="text-[9px] text-bpim-muted">{t("table.prevLabel")}{t("table.noData")}</span>
                  )}
                </div>
              )}
              {!showCompare && song.exDiff !== undefined && song.exDiff > 0 && (
                <span className="text-[10px] font-bold text-bpim-success mt-0.5">
                  +{song.exDiff}
                </span>
              )}
            </div>

            <div className="flex flex-col items-end min-w-13">
              <span className="text-[10px] text-bpim-muted leading-none mb-0.5 uppercase">
                BPI
              </span>
              <span className="text-sm lg:text-lg font-bold text-bpim-text leading-none">
                {song.bpi != null ? song.bpi.toFixed(2) : "---"}
              </span>
              {showCompare && (
                <div className="flex flex-col items-end">
                  {prevBpi !== null && prevBpi !== undefined ? (
                    <>
                      <span className="text-[9px] text-bpim-muted leading-none">
                        {t("table.prevLabel")}{prevBpi.toFixed(2)}
                      </span>
                      <DiffBadge diff={song.bpiDiff} unit="bpi" />
                    </>
                  ) : (
                    <span className="text-[9px] text-bpim-muted">{t("table.prevLabel")}{t("table.noData")}</span>
                  )}
                </div>
              )}
              {!showCompare &&
                song.bpiDiff !== undefined &&
                song.bpiDiff > 0 && (
                  <span className="text-[10px] font-bold text-bpim-success mt-0.5">
                    +{song.bpiDiff.toFixed(2)}
                  </span>
                )}
            </div>
          </div>
        </div>
      </div>

      {song.goal && <SongGoalProgress goal={song.goal} />}
      {song.tendency && <SongTendencyBar tendency={song.tendency} exScore={song.exScore} />}
    </div>
  );
};

const SongList = ({
  songs,
  compareVersion,
  onSongSelect,
  listRef,
}: {
  songs: SongWithScore[];
  compareVersion?: string;
  onSongSelect: (s: SongWithScore) => void;
  listRef?: RefObject<HTMLDivElement | null>;
}) => {
  return (
    <div className="@container w-full p-2 flex flex-col" ref={listRef}>
      {songs.map((song) => (
        <SongItem
          key={`${song.songId}-${song.difficulty}-${song.areaId ?? ""}`}
          song={song}
          compareVersion={compareVersion}
          onClick={() => onSongSelect(song)}
        />
      ))}
    </div>
  );
};

export default SongList;
