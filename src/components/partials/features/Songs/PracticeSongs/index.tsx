import { usePracticeFilter } from "@/hooks/songs/usePracticeFilter";
import { usePracticeSongs } from "@/hooks/songs/usePracticeSongs";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import PracticeSongsSkeleton from "./skeleton";
import PracticeSongRow from "@/components/partials/common/Songs/PracticeSongRow";
import { PracticeFilter } from "./ui";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 練習曲。選んだ要素（縦連・皿など）が強い譜面を、強い順に並べる */
function PracticeSongs() {
  const { element, levels, setElement, toggleLevel } = usePracticeFilter();
  const { songs, isLoading, isError } = usePracticeSongs(element, levels);

  return (
    <Flex direction="col" gap={4}>
      <PracticeFilter
        element={element}
        levels={levels}
        onElement={setElement}
        onToggleLevel={toggleLevel}
      />
      {isError ? (
        <Box asChild minH={64}>
          <FetchErrorState error={isError} />
        </Box>
      ) : isLoading ? (
        <PracticeSongsSkeleton />
      ) : songs.length === 0 ? (
        <Text
          as="p"
          padY="3xl"
          textAlign="center"
          textStyle="lead"
          tone="muted"
        >
          {levels.length === 0
            ? "レベルを選んでください"
            : "条件に一致する練習曲が見つかりませんでした"}
        </Text>
      ) : (
        <Flex as="ul" direction="col" gap={2}>
          {songs.map((s) => (
            <PracticeSongRow key={s.songId} song={s} element={element} />
          ))}
        </Flex>
      )}
    </Flex>
  );
}

export default PracticeSongs;
