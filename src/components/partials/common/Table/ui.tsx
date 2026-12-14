import { SongWithScore } from "@/types/songs/score";
import { getDJRank } from "@/utils/songs/djRank";
import { RefObject } from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SongGoalProgress } from "@/components/partials/common/OptimizerGoalCard/SongGoalProgress";
import SongTendencyBar from "@/components/partials/common/Songs/SongTendencyBar";
import ScoreList from "@/components/ui/complex/list/score-list";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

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
      <Text
        as="span"
        variant="inherit"
        size="10px"
        weight="bold"
        color="green-400"
        marginTop="micro"
        className="flex items-center gap-0.5"
      >
        <TrendingUp className="h-2.5 w-2.5" />+
        {unit === "bpi" ? diff.toFixed(2) : diff}
      </Text>
    );
  }
  if (diff < 0) {
    return (
      <Text
        as="span"
        variant="inherit"
        size="10px"
        weight="bold"
        color="red-400"
        marginTop="micro"
        className="flex items-center gap-0.5"
      >
        <TrendingDown className="h-2.5 w-2.5" />
        {unit === "bpi" ? diff.toFixed(2) : diff}
      </Text>
    );
  }
  return (
    <Inline asChild align="center" gap="micro">
      <Text
        variant="inherit"
        size="10px"
        weight="bold"
        color="muted"
        marginTop="micro"
      >
        <Minus className="h-2.5 w-2.5" />0
      </Text>
    </Inline>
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
      <Text
        variant="inherit"
        as="span"
        key={mode}
        className={cn(
          "text-[10px] text-bpim-text whitespace-nowrap leading-none font-mono max-[380px]:text-[9px]",
          // 極端に狭い画面では次のランクを省いて右側のEX/BPIとの重なりを避ける
          mode === "next" && "max-[340px]:hidden",
        )}
      >
        {getDJRank(exScore, maxScore, { mode, output: "label" })}
        <Text variant="inherit" color="muted" marginStart="micro">
          {getDJRank(exScore, maxScore, { mode, output: "value" })}
        </Text>
      </Text>
    ))}
  </>
);

const SongList = ({
  songs,
  compareVersion,
  onSongSelect,
  listRef,
}: {
  songs: SongWithScore[];
  compareVersion?: string;
  onSongSelect: (song: SongWithScore) => void;
  listRef?: RefObject<HTMLDivElement | null>;
}) => {
  const { t } = useTranslation();
  const comparison =
    compareVersion && compareVersion !== "none"
      ? { previousLabel: t("table.prevLabel"), missingLabel: t("table.noData") }
      : undefined;
  return (
    <div ref={listRef}>
      <ScoreList
        caption={t("page.profile.scoreList")}
        songs={songs}
        comparison={comparison}
        onSongSelect={onSongSelect}
        renderDetails={(song) => (
          <>
            {song.goal && <SongGoalProgress goal={song.goal} />}
            {song.tendency && (
              <SongTendencyBar
                tendency={song.tendency}
                exScore={song.exScore}
              />
            )}
          </>
        )}
      />
    </div>
  );
};

export default SongList;
