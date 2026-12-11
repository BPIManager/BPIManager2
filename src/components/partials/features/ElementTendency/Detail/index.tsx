import { useMemo, useState } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import SongsTable from "@/components/partials/common/Table";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { goalCandidates } from "@/utils/goals/tendencyGoal";
import { toSongTendencies } from "@/utils/stats/elementTendency";
import GoalImport from "../GoalImport";
import TendencyDetailSkeleton from "./skeleton";
import TendencyDetailView, { ElementNav, SongListHeader } from "./ui";

interface TendencyDetailProps {
  userId: string;
  version: string;
  element: ElementId;
}

/** 個別の傾向。その傾向の曲を、要素の強さと予想スコアを付けて一覧にする */
function TendencyDetail({ userId, version, element }: TendencyDetailProps) {
  const isOwn = useIsOwnProfile(userId);
  const { data, isLoading, isError, mutate } = useElementTendency(userId, version, element);
  const [isImporting, setIsImporting] = useState(false);
  const label = ELEMENT_LABELS[element];
  const songs = useMemo(() => data?.songs ?? [], [data]);
  const tendencies = useMemo(() => toSongTendencies(songs, label), [songs, label]);
  const candidates = useMemo(() => goalCandidates(songs), [songs]);
  // 目標の進捗は最新バージョンのスコアで測るため、ほかのバージョンからは追加させない
  const canImport = isOwn && version === latestVersion && candidates.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <ElementNav userId={userId} version={version} element={element} />
      {isError ? (
        <FetchErrorState error={isError} className="min-h-64" />
      ) : isLoading || !data ? (
        <TendencyDetailSkeleton />
      ) : (
        <>
          <TendencyDetailView data={data} element={element} />
          <SongListHeader hasPrediction={songs.some((s) => s.predicted)} onImport={canImport ? () => setIsImporting(true) : undefined} />
          <SongsTable userId={userId} version={version} tendencies={tendencies} onScoreSaved={() => void mutate()} />
        </>
      )}
      {isImporting && <GoalImport label={label} candidates={candidates} tendencies={tendencies} onClose={() => setIsImporting(false)} />}
    </div>
  );
}

export default TendencyDetail;
