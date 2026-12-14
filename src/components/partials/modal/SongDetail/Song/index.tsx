import { useState } from "react";
import SimilarSongs from "@/components/partials/common/Songs/SimilarSongs";
import SongChartDrawer from "@/components/partials/common/Songs/SongChartDrawer";
import SongPractice from "@/components/partials/common/Songs/SongPractice";
import PatternTab from "@/components/partials/features/Songs/SongDetail/Pattern";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import PanelTabs from "@/components/ui/complex/navigation/panel-tabs";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useSongElements } from "@/hooks/songs/useSongElements";
import { useSongPlayOptions } from "@/hooks/songs/useSongPlayOptions";
import { useUser } from "@/contexts/users/UserContext";
import { usePredictedScore } from "@/hooks/stats/usePredictedScore";
import type { ChartTarget } from "@/types/songs/chartTarget";
import {
  FILTER_OF_OPTION,
  type PatternFilter,
} from "@/types/songs/playOptions";
import SongTabSkeleton from "./skeleton";
import SongTendencyView from "./ui";
import { Stack } from "@/components/ui/complex/layout/layout";

interface SongTabProps {
  song: {
    songId: number;
    title: string;
    difficulty: string;
    difficultyLevel: number;
  };
  version?: string;
  /** 予想スコアを出す人。exScore はこの人の今のスコア */
  owner?: { userId: string; userName?: string };
  exScore: number | null;
}

/** 楽曲の予想スコアと傾向・類似楽曲・練習曲・当たり譜面。曲や要素を押すと、モーダルの上に譜面を開く */
function SongTab({
  song,
  version = latestVersion,
  owner,
  exScore,
}: SongTabProps) {
  const { songId, title, difficulty } = song;
  const level = Number(song.difficultyLevel);
  const [tab, setTab] = useState("tendency");
  const [patternFilter, setPatternFilter] = useState<PatternFilter>("random");
  // 閉じる動きの間も中身を残すため、開いているかは別に持つ
  const [chart, setChart] = useState<ChartTarget | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);
  const { textage, elements, practice, isLoading, isError } =
    useSongElements(songId);
  const { data: prediction, isLoading: isPredictionLoading } =
    usePredictedScore(owner?.userId, version, songId);
  const { fbUser } = useUser();
  const { options: playOptions, vote: voteOption } = useSongPlayOptions(
    songId,
    fbUser ?? null,
  );

  const openChart = (target: ChartTarget) => {
    setChart(target);
    setIsChartOpen(true);
  };

  if (isError) return <FetchErrorState error={isError} className="min-h-64" />;
  return (
    <Stack gap="xl" paddingX="md" paddingY="xl">
      <PanelTabs
        label="譜面情報"
        visual="flat"
        value={tab}
        onValueChange={setTab}
        items={[
          {
            value: "tendency",
            label: "傾向",
            panel:
              isLoading || isPredictionLoading ? (
                <SongTabSkeleton />
              ) : (
                <SongTendencyView
                  songId={songId}
                  level={level}
                  elements={elements}
                  prediction={prediction}
                  playOptions={playOptions}
                  onVoteOption={
                    fbUser
                      ? (side, option, on) => void voteOption(side, option, on)
                      : undefined
                  }
                  onSelectOption={(option) => {
                    const filter = FILTER_OF_OPTION[option];
                    if (!filter) return;
                    setPatternFilter(filter);
                    setTab("pattern");
                  }}
                  ownerName={owner?.userName}
                  exScore={exScore}
                  onOpen={
                    textage
                      ? (e) =>
                          openChart({
                            songId,
                            title,
                            difficulty,
                            textage,
                            element: e.element,
                            measure: e.sections[0]?.from,
                          })
                      : undefined
                  }
                />
              ),
          },
          {
            value: "similar",
            label: "類似楽曲",
            panel: (
              <SimilarSongs
                songId={songId}
                version={version}
                onOpen={({ songId: id, title, difficulty, textage }) =>
                  openChart({ songId: id, title, difficulty, textage })
                }
              />
            ),
          },
          {
            value: "practice",
            label: "練習曲",
            panel: isLoading ? (
              <SongTabSkeleton />
            ) : (
              <SongPractice
                practice={practice}
                level={level}
                onOpen={(s, element) =>
                  openChart({
                    songId: s.bpiSongId,
                    title: s.title,
                    difficulty: s.difficulty,
                    textage: s.textage,
                    element,
                    measure: s.sections[0]?.from,
                  })
                }
              />
            ),
          },
          {
            value: "pattern",
            label: "当たり譜面",
            panel: (
              <PatternTab
                songId={songId}
                song={{ title, difficulty, textage: textage ?? "" }}
                filter={patternFilter}
                onFilterChange={setPatternFilter}
              />
            ),
          },
        ]}
      />
      <SongChartDrawer
        target={chart}
        open={isChartOpen}
        onOpenChange={setIsChartOpen}
      />
    </Stack>
  );
}

export default SongTab;
