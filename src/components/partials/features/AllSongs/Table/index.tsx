"use client";

import type { SongWithScore } from "@/types/songs/score";
import ScoreRow from "@/components/ui/complex/row/score-row";
import ScoreList from "@/components/ui/complex/list/score-list";
import { useTranslation } from "@/hooks/common/useTranslation";

export const AllSongItem = ({ song, compareVersion, onClick }: {
  song: SongWithScore;
  compareVersion?: string;
  onClick: () => void;
}) => <ScoreRow mode="rate" song={song} comparing={!!compareVersion && compareVersion !== "none"} onSelect={onClick} />;

export const AllSongList = ({ songs, compareVersion, onSongSelect }: {
  songs: SongWithScore[];
  compareVersion?: string;
  onSongSelect: (song: SongWithScore) => void;
}) => {
  const { t } = useTranslation();
  return <ScoreList caption={t("page.profile.scoreList")} mode="rate" songs={songs} comparing={!!compareVersion && compareVersion !== "none"} onSongSelect={onSongSelect} />;
};
