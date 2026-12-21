import { useMemo, useState } from "react";
import type { ElementId } from "@bpim/chart-detect";
import type { TendencySong } from "@/types/stats/elementTendency";
import {
  nextContributionSort,
  sortContributions,
  type ContributionSort,
} from "@/utils/stats/elementTendency";
import ContributionDialogView from "./ui";

interface ContributionDialogProps {
  element: ElementId;
  songs: TendencySong[];
  totalBpi: number;
  onClose: () => void;
}

/** 各曲が eBPI に貢献した点数の一覧 */
function ContributionDialog({
  element,
  songs,
  totalBpi,
  onClose,
}: ContributionDialogProps) {
  const [sort, setSort] = useState<ContributionSort>({
    key: "value",
    isDesc: true,
  });
  const sorted = useMemo(() => sortContributions(songs, sort), [songs, sort]);
  return (
    <ContributionDialogView
      element={element}
      songs={sorted}
      totalBpi={totalBpi}
      sort={sort}
      onSort={(key) => setSort((prev) => nextContributionSort(prev, key))}
      onClose={onClose}
    />
  );
}

export default ContributionDialog;
