import { useMemo, useState } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { fetchElementSongs } from "@/services/swr/stats/elementSongs";
import type { ImportedGoalTarget } from "@/services/swr/analytics";
import type { ElementTendency } from "@/types/stats/elementTendency";
import { tendencyGoalName } from "@/utils/goals/name";
import {
  goalCandidates,
  mergeTendencySongs,
  type GoalLevel,
} from "@/utils/goals/tendencyGoal";
import TendencyGoalSetup, {
  SONG_LEVELS,
  type SongCount,
  type SongLevels,
  type TendencyGoalMode,
} from "./ui";

/** 総合BPIとの差が大きい順（苦手は小さい順）。差のない要素は最後 */
function sortByGap(elements: ElementTendency[], mode: TendencyGoalMode) {
  const sign = mode === "strong" ? -1 : 1;
  return [...elements].sort((a, b) => {
    if (a.bpiGap === null || b.bpiGap === null)
      return Number(a.bpiGap === null) - Number(b.bpiGap === null);
    return sign * (a.bpiGap - b.bpiGap);
  });
}

/** 初めにチェックしておく要素。判定が出ていなければ、差の大きい（小さい）順に上位 2 つ */
function defaultElements(
  elements: ElementTendency[],
  mode: TendencyGoalMode,
): ElementId[] {
  const judged = elements.filter((e) => e.verdict === mode);
  if (judged.length > 0) return judged.map((e) => e.element);
  const sign = mode === "strong" ? -1 : 1;
  return elements
    .filter((e) => e.bpiGap !== null)
    .sort((a, b) => sign * (a.bpiGap! - b.bpiGap!))
    .slice(0, 2)
    .map((e) => e.element);
}

interface TendencyGoalProps {
  mode: TendencyGoalMode;
  onBack: () => void;
  /** 選んだ曲を、カスタム目標の作成画面に渡す */
  onApply: (targets: ImportedGoalTarget[], name: string) => void;
}

/** 得意（苦手）な傾向の曲を、選んだ水準の予想スコアを目標にしてカスタム目標へ取り込む */
function TendencyGoal({ mode, onBack, onApply }: TendencyGoalProps) {
  const { t } = useTranslation();
  const { user, fbUser } = useUser();
  const userId = user?.userId;
  const { data, isError } = useElementTendency(userId, latestVersion);
  const [songLevels, setSongLevels] = useState<SongLevels>("both");
  const [picked, setPicked] = useState<ElementId[] | null>(null);
  const [pickedLevel, setPickedLevel] = useState<GoalLevel | null>(null);
  const [count, setCount] = useState<SongCount>("all");
  const [isLoadingSongs, setIsLoadingSongs] = useState(false);
  const [hasNoCandidates, setHasNoCandidates] = useState(false);

  const elements = useMemo(
    () => sortByGap(data?.elements ?? [], mode),
    [data, mode],
  );
  const selected = useMemo(
    () => picked ?? defaultElements(elements, mode),
    [picked, elements, mode],
  );
  const level = pickedLevel ?? (mode === "strong" ? "high" : "average");

  const toggle = (element: ElementId) => {
    setHasNoCandidates(false);
    setPicked(
      selected.includes(element)
        ? selected.filter((e) => e !== element)
        : [...selected, element],
    );
  };

  const next = async () => {
    if (!userId || isLoadingSongs) return;
    setIsLoadingSongs(true);
    setHasNoCandidates(false);
    try {
      const songs = mergeTendencySongs(
        await fetchElementSongs(
          userId,
          fbUser,
          latestVersion,
          selected,
          SONG_LEVELS[songLevels],
        ),
      );
      const byId = new Map(songs.map((s) => [s.songId, s]));
      const targets = goalCandidates(songs, level)
        .slice(0, count === "all" ? undefined : Number(count))
        .flatMap(({ songId, toExScore }) => {
          const s = byId.get(songId)!;
          const { coef, mu, sigma, residualVar } = s;
          if (
            coef == null ||
            mu == null ||
            sigma == null ||
            residualVar == null
          )
            return [];
          return [
            {
              songId,
              title: s.title,
              difficulty: s.difficulty,
              difficultyLevel: s.difficultyLevel,
              notes: s.notes,
              toExScore,
              wrScore: s.wrScore,
              kaidenAvg: s.kaidenAvg,
              coef,
              mu,
              sigma,
              residualVar,
            },
          ];
        });
      if (targets.length === 0) setHasNoCandidates(true);
      else
        onApply(
          targets,
          tendencyGoalName(
            mode,
            selected.map((e) => ELEMENT_LABELS[e]),
            SONG_LEVELS[songLevels],
          ),
        );
    } catch {
      toast.error(t("tendency.goal.songsFailed"));
    } finally {
      setIsLoadingSongs(false);
    }
  };

  return (
    <TendencyGoalSetup
      mode={mode}
      elements={data ? elements : null}
      error={isError}
      selected={selected}
      onToggle={toggle}
      songLevels={songLevels}
      onSongLevelsChange={(v) => {
        setSongLevels(v);
        setHasNoCandidates(false);
      }}
      level={level}
      onLevelChange={setPickedLevel}
      count={count}
      onCountChange={setCount}
      isLoadingSongs={isLoadingSongs}
      hasNoCandidates={hasNoCandidates}
      onNext={() => void next()}
      onBack={onBack}
    />
  );
}

export default TendencyGoal;
