import ElementAccordion from "@/components/partials/common/Songs/ElementAccordion";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useSimilarGroups } from "@/hooks/songs/useSimilarSongs";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import SimilarSongsSkeleton from "./skeleton";
import SimilarSongList from "./SimilarSongList";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface SimilarSongsProps {
  songId: number;
  version: string;
  /** 曲を押したとき。渡さなければ楽曲ページへ移る */
  onOpen?: (song: SimilarSongItem) => void;
}

/** 似ている曲を、共通する要素ごとに並べる */
function SimilarSongs({ songId, version, onOpen }: SimilarSongsProps) {
  const { groups, isLoading, isError } = useSimilarGroups(songId, version);
  const list = (group: (typeof groups)[number]["group"]) => (
    <SimilarSongList
      songId={songId}
      version={version}
      group={group}
      onOpen={onOpen}
    />
  );

  if (isError)
    return (
      <Box asChild minH={64}>
        <FetchErrorState error={isError} />
      </Box>
    );
  if (isLoading) return <SimilarSongsSkeleton />;
  if (groups.length === 0)
    return (
      <EmptyState size="compact" title="似ている曲が見つかりませんでした" />
    );
  // 元の曲に主な要素がなければ、分けようがないのでそのまま並べる
  const split = groups.some((g) => g.group !== "other");
  return (
    <Flex direction="col" gap={4}>
      <Text as="p" fontSize="xs" color="bpim-muted">
        皿・階段などの要素の強さと量が近い曲を、同じレベルから選んで似ている順に並べています。
        {split && "どちらの曲でも主な要素になっているものごとに分けています。"}
      </Text>
      {split ? (
        <ElementAccordion
          key={songId}
          items={groups.map(({ group, count }) => ({
            key: group,
            count,
            content: list(group),
          }))}
        />
      ) : (
        list("other")
      )}
    </Flex>
  );
}

export default SimilarSongs;
