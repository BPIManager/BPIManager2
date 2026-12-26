import { useEffect, useState } from "react";
import { SWRConfig } from "swr";
import { HERO_LEVELS } from "@/constants/dashboard/heroLevels";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { olderVersionOf } from "@/hooks/dashboard/useTotalBpiHero";
import { useTotalBpiStats } from "@/hooks/stats/useCurrentTotalBpi";
import { useTotalBpiHistory } from "@/hooks/stats/useTotalBPIHistory";
import { resolveTotalBpiScope } from "@/utils/stats/totalBpiScope";

/** 最初の表示が落ち着くのを待つ時間 */
const DELAY_MS = 1500;
const NO_REFRESH = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  revalidateIfStale: false,
};

const isSavingData = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection?.saveData;

/** 1 つのレベルの分。取り終えたら、次のレベルを取る */
const PrefetchFrom = ({ userId, index }: { userId: string; index: number }) => {
  const { version, compareVersion, diffs } = useStatsFilter();
  const scope = resolveTotalBpiScope(HERO_LEVELS[index], diffs);
  const older = olderVersionOf(version, compareVersion);
  const now = useTotalBpiStats(userId, version, undefined, scope);
  const history = useTotalBpiHistory(userId, version, scope);
  const final = useTotalBpiStats(
    older ? userId : undefined,
    older,
    undefined,
    scope,
  );
  const isDone = !now.isLoading && !history.isLoading && !final.isLoading;

  return isDone && index + 1 < HERO_LEVELS.length ? (
    <PrefetchFrom userId={userId} index={index + 1} />
  ) : null;
};

/** 総合BPIの面で払って替えるレベルの分を、先に 1 つずつ取っておく。通信量を節約する設定の端末では取らない */
const LevelPrefetch = ({
  userId,
  ready,
}: {
  userId: string;
  ready: boolean;
}) => {
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    if (!ready || isSavingData()) return;
    const timer = setTimeout(() => setIsStarted(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, [ready]);

  return isStarted ? (
    <SWRConfig value={NO_REFRESH}>
      <PrefetchFrom userId={userId} index={0} />
    </SWRConfig>
  ) : null;
};

export default LevelPrefetch;
