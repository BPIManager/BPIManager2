import type { RefObject } from "react";
import SimilarSongRow from "@/components/partials/common/Songs/SimilarSongRow";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

interface SimilarSongsViewProps {
  songs: SimilarSongItem[];
  isReachingEnd: boolean;
  /** 一覧の終わりに置く、続きを読み足す目印 */
  endRef: RefObject<HTMLDivElement | null>;
  onOpen?: (song: SimilarSongItem) => void;
}

function SimilarSongsView({
  songs,
  isReachingEnd,
  endRef,
  onOpen,
}: SimilarSongsViewProps) {
  const list = (items: SimilarSongItem[]) => (
    <Flex as="ul" direction="col" gap={2}>
      {items.map((s) => (
        <li key={s.songId}>
          <SimilarSongRow song={s} onOpen={onOpen && (() => onOpen(s))} />
        </li>
      ))}
    </Flex>
  );
  const confident = songs.filter((s) => s.confident);
  const possible = songs.filter((s) => !s.confident);

  return (
    <Flex direction="col" gap={3}>
      {confident.length > 0 && list(confident)}
      {possible.length > 0 && (
        <>
          <Flex align="center" gap={3} padY="sm">
            <Swatch
              as="span"
              paint="track"
              shape="square"
              h={0.5}
              flex={1}
              aria-hidden
            />
            <Text as="h4" shrink={0} textStyle="bodyStrong" tone="muted">
              ここから下は、似ているかもしれない曲
            </Text>
            <Swatch
              as="span"
              paint="track"
              shape="square"
              h={0.5}
              flex={1}
              aria-hidden
            />
          </Flex>
          {list(possible)}
        </>
      )}
      {!isReachingEnd && (
        <Flex ref={endRef} minH={10} align="center" justify="center">
          <Box asChild tone="default">
            <LoadingSpinner size="md" />
          </Box>
        </Flex>
      )}
    </Flex>
  );
}

export default SimilarSongsView;
