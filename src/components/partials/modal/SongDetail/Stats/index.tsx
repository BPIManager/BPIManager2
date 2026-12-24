"use client";

import { useEffect, useMemo, useState } from "react";
import { useListQuery } from "@/contexts/songs/ListQueryContext";
import { useUser } from "@/contexts/users/UserContext";
import { useArenaAveragesForSong } from "@/hooks/metrics/useArenaAveragesForSong";
import { useRivalScoresForSong } from "@/hooks/metrics/useRivalScoresForSong";
import { useScoreHistory } from "@/hooks/scores/useScoreLogs";
import { BpiCalculator } from "@/lib/bpi";
import type { SongWithScore } from "@/types/songs/score";
import type { SongCompareTarget } from "@/types/songs/compareTarget";
import { StatsTabView, type ChartDataPoint } from "./ui";
import { useTranslation } from "@/hooks/common/useTranslation";

interface StatsTabProps {
  song: SongWithScore;
  /** 比較対象がある場合の自分のEXスコアと比較対象。指定時は YOU と各比較対象を別色のバーで出す */
  compare?: {
    myEx: number | null;
    targets: SongCompareTarget[];
  };
}

const StatsTab = ({ song, compare }: StatsTabProps) => {
  const { t, tFormat } = useTranslation();
  const { query } = useListQuery();
  const { user } = useUser();

  const [selectedRef, setSelectedRef] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("bpim_arena_rank_select") ?? "";
  });

  useEffect(() => {
    if (selectedRef) {
      localStorage.setItem("bpim_arena_rank_select", selectedRef);
    }
  }, [selectedRef]);

  // selectedRefはユーザーが明示的に選択(または過去にlocalStorageへ保存)した値のみを保持し、
  // 未選択時のフォールバックはrender中にuser.arenaRankから導出する
  const effectiveRef = selectedRef || user?.arenaRank || "";

  const { arenaAverages } = useArenaAveragesForSong(song.songId);
  const needsRivalData =
    effectiveRef === "rival-avg" || effectiveRef === "rival-top";
  const { rivalAvgScore, rivalTopScore } = useRivalScoresForSong(
    song.songId,
    needsRivalData,
  );
  const { historyGroups } = useScoreHistory(
    user?.userId,
    song.songId,
    effectiveRef === "personal-best",
  );

  const personalBest = useMemo(() => {
    if (!historyGroups) return null;
    let bestScore = 0;
    let bestVersion = "";
    for (const [version, scores] of Object.entries(historyGroups)) {
      for (const s of scores) {
        if (s.exScore != null && s.exScore > bestScore) {
          bestScore = s.exScore;
          bestVersion = version;
        }
      }
    }
    return bestScore > 0 ? { score: bestScore, version: bestVersion } : null;
  }, [historyGroups]);

  const refScore = useMemo(() => {
    if (!effectiveRef || effectiveRef === "none") return undefined;
    if (effectiveRef === "rival-avg") return rivalAvgScore ?? undefined;
    if (effectiveRef === "rival-top") return rivalTopScore ?? undefined;
    if (effectiveRef === "personal-best")
      return personalBest?.version !== query.version
        ? (personalBest?.score ?? undefined)
        : undefined;
    if (!arenaAverages) return undefined;
    const raw = arenaAverages[effectiveRef]?.avgExScore;
    return raw != null ? Math.round(raw) : undefined;
  }, [
    effectiveRef,
    arenaAverages,
    rivalAvgScore,
    rivalTopScore,
    personalBest,
    query.version,
  ]);

  const refLabel = useMemo(() => {
    if (!effectiveRef || effectiveRef === "none") return undefined;
    if (effectiveRef === "rival-avg") return t("songDetail.ref.rivalAvg");
    if (effectiveRef === "rival-top") return t("songDetail.ref.rivalTop");
    if (effectiveRef === "personal-best")
      return personalBest
        ? tFormat("songDetail.ref.personalBestVersion", {
            version: personalBest.version,
          })
        : t("songDetail.ref.personalBest");
    return tFormat("songDetail.ref.average", { name: effectiveRef });
  }, [effectiveRef, personalBest, t, tFormat]);

  const chartData = useMemo(() => {
    const data: ChartDataPoint[] = [];
    const bpiBasis = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];

    bpiBasis.forEach((bpiValue) => {
      const targetScore = BpiCalculator.calcFromBPI(bpiValue, song, true);
      if (targetScore === null) return;
      data.push({ label: String(bpiValue), count: targetScore, bpi: bpiValue });
    });

    const youEx = compare ? compare.myEx : song.exScore;
    if (youEx != null && youEx > 0) {
      const youBpi = compare
        ? (BpiCalculator.calc(youEx, song) ?? 0)
        : (song.bpi ?? 0);
      data.push({ label: "YOU", count: youEx, bpi: youBpi, kind: "you" });
    }
    const usedLabels = new Set(["YOU"]);
    (compare?.targets ?? []).forEach((tg, i) => {
      if (tg.exScore == null || tg.exScore <= 0) return;
      let label = tg.label;
      for (let n = 2; usedLabels.has(label); n++) label = `${tg.label} (${n})`;
      usedLabels.add(label);
      data.push({
        label,
        name: tg.name ?? tg.label,
        count: tg.exScore,
        bpi: BpiCalculator.calc(tg.exScore, song) ?? 0,
        kind: "target",
        color: tg.color,
        // 長い名前はX軸で重なるため、番号に短縮して凡例で対応づける
        tick: label.length <= 3 ? label : `#${i + 1}`,
      });
    });
    return data.sort((a, b) => b.count - a.count);
  }, [song, compare]);

  return (
    <StatsTabView
      song={song}
      chartData={chartData}
      maxScore={song.notes * 2}
      refScore={refScore}
      refLabel={refLabel}
      selectedRef={effectiveRef}
      onSelectedRefChange={setSelectedRef}
      arenaAverages={arenaAverages}
    />
  );
};

export default StatsTab;
