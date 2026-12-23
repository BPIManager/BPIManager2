import { useState } from "react";
import type { ElementId } from "@bpim/chart-detect";
import ElementAccordion from "@/components/partials/common/Songs/ElementAccordion";
import LevelCheckboxes from "@/components/ui/complex/form/level-checkboxes/level-checkboxes";
import PracticeSongRow from "@/components/partials/common/Songs/PracticeSongRow";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import type { PracticeSong } from "@/types/songs/practice";
import type { SongPracticeGroup } from "@/types/songs/songElements";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface SongPracticeProps {
  practice: SongPracticeGroup[];
  /** 元の譜面のレベル */
  level: number;
  /** 曲を押したとき。渡さなければ楽曲ページへ移る */
  onOpen?: (song: PracticeSong, element: ElementId) => void;
}

/** その譜面の主な要素を練習できる曲。要素ごとにたたんで並べる */
function SongPractice({ practice, level, onOpen }: SongPracticeProps) {
  const choices = PRACTICE_LEVELS.filter((l) => l <= level);
  const [levels, setLevels] = useState<readonly number[]>(choices);
  const toggle = (l: number) =>
    setLevels((prev) =>
      prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l],
    );
  const groups = practice
    .map((g) => ({
      ...g,
      songs: g.songs.filter((s) => levels.includes(s.difficultyLevel)),
    }))
    .filter((g) => g.songs.length > 0);
  return (
    <Flex direction="col" gap={4}>
      <Text as="p" textStyle="body" tone="muted">
        この曲の主な要素ごとに、その要素が中心の曲を選び、練習に向いている順に並べています。☆
        {level}からは、この曲より簡単な曲だけを選びます。
      </Text>
      <LevelCheckboxes levels={choices} selected={levels} onToggle={toggle} />
      {groups.length === 0 ? (
        <EmptyState
          size="compact"
          title={
            levels.length === 0
              ? "レベルを選んでください"
              : "練習曲が見つかりませんでした"
          }
        />
      ) : (
        <ElementAccordion
          items={groups.map(({ element, songs }) => ({
            key: element,
            count: songs.length,
            content: (
              <Flex as="ul" direction="col" gap={2}>
                {songs.map((s) => (
                  <PracticeSongRow
                    key={s.songId}
                    song={s}
                    element={element}
                    onOpen={onOpen && (() => onOpen(s, element))}
                  />
                ))}
              </Flex>
            ),
          }))}
        />
      )}
    </Flex>
  );
}

export default SongPractice;
