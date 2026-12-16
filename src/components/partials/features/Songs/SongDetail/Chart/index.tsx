import { useState } from "react";
import { useRouter } from "next/router";
import { CHART_ELEMENTS, type ElementId } from "@bpim/chart-detect";
import type { ChartFocus } from "@/components/partials/common/Charts/ChartView";
import { revealInChart } from "@/components/partials/common/Charts/ChartView/reveal";
import SongChart from "@/components/partials/common/Songs/SongChart";
import type { SongListItem } from "@/types/songs/songInfo";
import Notes from "../Notes";
import Flex from "@/components/ui/complex/layout/box/flex";

interface ChartTabProps {
  song: SongListItem;
}

/** 譜面タブ。要素や練習曲から開いたときは、選んだ要素（element）と小節（measure）を目立たせる */
function ChartTab({ song }: ChartTabProps) {
  const { query } = useRouter();
  const [jump, setJump] = useState<ChartFocus | null>(null);
  const element = CHART_ELEMENTS.find(
    (e): e is ElementId => e === query.element,
  );
  const measure = Number(query.measure);

  const show = (m: number) => {
    setJump({ kind: "measure", id: m, at: Date.now() });
    revealInChart("measure", m);
  };

  return (
    <Flex direction="col" gap={6}>
      <SongChart
        songId={song.songId}
        textage={song.textage}
        difficulty={song.difficulty}
        element={element}
        measure={measure >= 1 ? measure : undefined}
        jump={jump}
      />
      <Notes songId={song.songId} onSpot={({ measure: m }) => show(m)} />
    </Flex>
  );
}

export default ChartTab;
