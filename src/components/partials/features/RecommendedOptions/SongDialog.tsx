import { useMemo } from "react";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useUser } from "@/contexts/users/UserContext";
import { useScoreHistory } from "@/hooks/scores/useScoreLogs";
import type { RecommendedOptionSong } from "@/types/songs/recommendedOptions";
import type { SongWithScore } from "@/types/songs/score";
import SongDetailView from "@/components/partials/modal/SongDetail";

interface SongDialogProps {
  song: RecommendedOptionSong;
  open: boolean;
  onClose: () => void;
}

/** 曲詳細のモーダルを Song タブで開く。一覧はスコアを持たないので、自分の最新バージョンの記録を取りに行く */
function SongDialog({ song, open, onClose }: SongDialogProps) {
  const { fbUser } = useUser();
  const { historyGroups, mutate } = useScoreHistory(
    fbUser?.uid,
    song.songId,
    open,
  );
  const subject = useMemo<SongWithScore>(() => {
    const records = historyGroups?.[latestVersion] ?? [];
    const best = records.reduce<(typeof records)[number] | null>(
      (a, b) => ((b.exScore ?? 0) > (a?.exScore ?? 0) ? b : a),
      null,
    );
    return {
      ...song,
      releasedVersion: null,
      logId: best?.logId ?? null,
      exScore: best?.exScore ?? null,
      bpi: best?.bpi ?? null,
      clearState: best?.clearState ?? null,
      missCount: best?.missCount ?? null,
      scoreAt: best?.lastPlayed ?? null,
    };
  }, [song, historyGroups]);
  return (
    <SongDetailView
      song={subject}
      isOpen={open}
      onClose={onClose}
      defaultTab="song"
      userId={fbUser?.uid}
      version={latestVersion}
      songDomain="bpi"
      onSaved={() => void mutate()}
    />
  );
}

export default SongDialog;
