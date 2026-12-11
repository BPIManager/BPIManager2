import { useState } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import LevelCheckboxes from "@/components/partials/common/Songs/LevelCheckboxes";
import PracticeSongRow from "@/components/partials/common/Songs/PracticeSongRow";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import type { PracticeSong } from "@/types/songs/practice";
import type { SongPracticeGroup } from "@/types/songs/songElements";

interface SongPracticeProps {
  practice: SongPracticeGroup[];
  /** 元の譜面のレベル */
  level: number;
  /** 曲を押したとき。渡さなければ楽曲ページへ移る */
  onOpen?: (song: PracticeSong, element: ElementId) => void;
}

/** その譜面の主な要素を練習できる曲 */
function SongPractice({ practice, level, onOpen }: SongPracticeProps) {
  const choices = PRACTICE_LEVELS.filter((l) => l <= level);
  const [levels, setLevels] = useState<readonly number[]>(choices);
  const toggle = (l: number) => setLevels((prev) => (prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]));
  const groups = practice.map((g) => ({ ...g, songs: g.songs.filter((s) => levels.includes(s.difficultyLevel)) })).filter((g) => g.songs.length > 0);
  return (
    <div className="flex flex-col gap-4">
      <LevelCheckboxes levels={choices} selected={levels} onToggle={toggle} />
      {groups.length === 0 ? (
        <p className="py-8 text-center text-sm text-bpim-muted">{levels.length === 0 ? "レベルを選んでください" : "練習曲が見つかりませんでした"}</p>
      ) : (
        groups.map(({ element, songs }) => (
          <section key={element} className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-bpim-muted">{ELEMENT_LABELS[element]}</h3>
            <ul className="flex flex-col gap-2">
              {songs.map((s) => (
                <PracticeSongRow key={s.songId} song={s} element={element} onOpen={onOpen && (() => onOpen(s, element))} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

export default SongPractice;
