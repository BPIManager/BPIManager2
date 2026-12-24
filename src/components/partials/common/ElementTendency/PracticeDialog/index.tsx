import { useState } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import LevelCheckboxes from "@/components/ui/complex/form/level-checkboxes/level-checkboxes";
import PracticeSongRow from "@/components/partials/common/Songs/PracticeSongRow";
import SongChartDrawer from "@/components/partials/common/Songs/SongChartDrawer";
import {
  PRACTICE_DEFAULT_LEVELS,
  PRACTICE_LEVELS,
} from "@/constants/iidx/practice";
import { usePracticeSongs } from "@/hooks/songs/usePracticeSongs";
import { toggleArrayItem } from "@/hooks/common/useToggleArray";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartTarget } from "@/types/songs/chartTarget";
import PracticeListSkeleton from "./skeleton";
import PracticeDialogView, { PracticeEmpty } from "./ui";
import Box from "@/components/ui/complex/layout/box/box";

/** その傾向の練習曲の一覧。曲を押すと、上に譜面を開く */
function PracticeDialog({
  element,
  onClose,
}: {
  element: ElementId;
  onClose: () => void;
}) {
  const { t, tFormat } = useTranslation();
  const [levels, setLevels] = useState<number[]>([...PRACTICE_DEFAULT_LEVELS]);
  const { songs, isLoading, isError } = usePracticeSongs(element, levels);
  // 閉じる動きの間も中身を残すため、開いているかは別に持つ
  const [chart, setChart] = useState<ChartTarget | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);

  const openChart = (target: ChartTarget) => {
    setChart(target);
    setIsChartOpen(true);
  };

  return (
    <PracticeDialogView
      title={tFormat("tendency.practice.title", {
        element: ELEMENT_LABELS[element],
      })}
      description={tFormat("tendency.practice.desc", {
        element: ELEMENT_LABELS[element],
      })}
      onClose={onClose}
      filter={
        <LevelCheckboxes
          levels={PRACTICE_LEVELS}
          selected={levels}
          onToggle={(l) => setLevels((prev) => toggleArrayItem(prev, l))}
        />
      }
    >
      {isError ? (
        <Box asChild minH={64}>
          <FetchErrorState error={isError} />
        </Box>
      ) : isLoading ? (
        <PracticeListSkeleton />
      ) : songs.length === 0 ? (
        <PracticeEmpty>
          {levels.length === 0
            ? t("tendency.practice.pickLevel")
            : t("tendency.practice.empty")}
        </PracticeEmpty>
      ) : (
        songs.map((s) => (
          <PracticeSongRow
            key={s.songId}
            song={s}
            element={element}
            onOpen={() =>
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
        ))
      )}
      <SongChartDrawer
        target={chart}
        open={isChartOpen}
        onOpenChange={setIsChartOpen}
      />
    </PracticeDialogView>
  );
}

export default PracticeDialog;
