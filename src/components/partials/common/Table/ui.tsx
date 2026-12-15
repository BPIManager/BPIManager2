import { SongWithScore } from "@/types/songs/score";
import { RefObject } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SongGoalProgress } from "@/components/partials/common/OptimizerGoalCard/SongGoalProgress";
import SongTendencyBar from "@/components/partials/common/Songs/SongTendencyBar";
import ScoreList from "@/components/ui/complex/list/score-list";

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
