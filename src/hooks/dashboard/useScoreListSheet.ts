import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useSheetTarget } from "@/hooks/table/useSheetTarget";
import type { ScoreListTarget } from "@/components/partials/common/DashBoard/ScoreListSheet";

/** グラフの 1 区間から対象曲の一覧を開く。sheetProps を ScoreListSheet へ渡す */
export function useScoreListSheet() {
  const { levels, diffs, version } = useStatsFilter();
  const { open, sheetProps } = useSheetTarget<Omit<ScoreListTarget, "key">>();

  const openList = (title: string, filter: Record<string, string>) =>
    open({
      title,
      version,
      query: {
        ...filter,
        levels: levels.join(","),
        difficulties: diffs.join(","),
      },
    });

  return { openList, sheetProps };
}
