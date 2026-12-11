import { usePracticeFilter } from "@/hooks/songs/usePracticeFilter";
import { usePracticeSongs } from "@/hooks/songs/usePracticeSongs";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import PracticeSongsSkeleton from "./skeleton";
import PracticeSongRow from "@/components/partials/common/Songs/PracticeSongRow";
import { PracticeFilter } from "./ui";

/** 練習曲。選んだ要素（縦連・皿など）が強い譜面を、強い順に並べる */
function PracticeSongs() {
  const { element, levels, setElement, toggleLevel } = usePracticeFilter();
  const { songs, isLoading, isError } = usePracticeSongs(element, levels);

  return (
    <div className="flex flex-col gap-4">
      <PracticeFilter element={element} levels={levels} onElement={setElement} onToggleLevel={toggleLevel} />
      {isError ? (
        <FetchErrorState error={isError} className="min-h-64" />
      ) : isLoading ? (
        <PracticeSongsSkeleton />
      ) : songs.length === 0 ? (
        <p className="py-12 text-center text-sm text-bpim-muted">{levels.length === 0 ? "レベルを選んでください" : "条件に一致する練習曲が見つかりませんでした"}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {songs.map((s) => (
            <PracticeSongRow key={s.songId} song={s} element={element} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default PracticeSongs;
